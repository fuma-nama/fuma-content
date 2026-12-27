import type { ChatMessage, ToolName } from "@/components/editor/use-chat";
import { createGateway } from "@ai-sdk/gateway";
import {
  type LanguageModel,
  type UIMessageStreamWriter,
  createUIMessageStream,
  createUIMessageStreamResponse,
  Output,
  generateText,
  streamText,
  tool,
  toUIMessageStream,
} from "ai";
import { type SlateEditor, createSlateEditor, nanoid } from "@platejs/core";
import { z } from "zod";

import { BaseEditorKit } from "@/components/editor/editor-base-kit";
import { markdownJoinerTransform } from "@/lib/ai/markdown-joiner-transform";

import {
  getChooseToolPrompt,
  getCommentPrompt,
  getEditPrompt,
  getGeneratePrompt,
} from "@/lib/ai/route/prompts";

export async function POST(request: Request) {
  const { apiKey: key, ctx, messages: messagesRaw = [], model } = await request.json();

  const { children, selection, toolName: toolNameParam } = ctx;

  const editor = createSlateEditor({
    plugins: BaseEditorKit,
    selection,
    value: children,
  });

  const apiKey = key || process.env.AI_GATEWAY_API_KEY;

  if (!apiKey) {
    return Response.json({ error: "Missing AI Gateway API key." }, { status: 401 });
  }

  const isSelecting = editor.api.isExpanded();

  const gatewayProvider = createGateway({
    apiKey,
  });

  try {
    const stream = createUIMessageStream<ChatMessage>({
      execute: async ({ writer }) => {
        let toolName = toolNameParam;

        if (!toolName) {
          const { output } = await generateText({
            model: gatewayProvider(model || "google/gemini-2.5-flash"),
            output: Output.choice({
              options: isSelecting
                ? (["generate", "edit", "comment"] as const)
                : (["generate", "comment"] as const),
            }),
            prompt: getChooseToolPrompt(messagesRaw),
          });

          writer.write({
            data: output as ToolName,
            type: "data-toolName",
          });

          toolName = output;
        }

        const stream = streamText({
          experimental_transform: markdownJoinerTransform(),
          model: gatewayProvider(model || "openai/gpt-4o-mini"),
          // Not used
          prompt: "",
          tools: {
            comment: getCommentTool(editor, {
              messagesRaw,
              model: gatewayProvider(model || "google/gemini-2.5-flash"),
              writer,
            }),
          },
          prepareStep: async (step) => {
            if (toolName === "comment") {
              return {
                ...step,
                toolChoice: { toolName: "comment", type: "tool" },
              };
            }

            if (toolName === "edit") {
              const editPrompt = getEditPrompt(editor, {
                isSelecting,
                messages: messagesRaw,
              });

              return {
                ...step,
                activeTools: [],
                messages: [
                  {
                    content: editPrompt,
                    role: "user",
                  },
                ],
              };
            }

            if (toolName === "generate") {
              const generatePrompt = getGeneratePrompt(editor, {
                messages: messagesRaw,
              });

              return {
                ...step,
                activeTools: [],
                messages: [
                  {
                    content: generatePrompt,
                    role: "user",
                  },
                ],
                model: gatewayProvider(model || "openai/gpt-4o-mini"),
              };
            }
          },
        });

        writer.merge(toUIMessageStream({ stream: stream.stream, sendFinish: false }));
      },
    });

    return createUIMessageStreamResponse({ stream });
  } catch {
    return Response.json({ error: "Failed to process AI request" }, { status: 500 });
  }
}

const getCommentTool = (
  editor: SlateEditor,
  {
    messagesRaw,
    model,
    writer,
  }: {
    messagesRaw: ChatMessage[];
    model: LanguageModel;
    writer: UIMessageStreamWriter<ChatMessage>;
  },
) =>
  tool({
    description: "Comment on the content",
    inputSchema: z.object({}),
    execute: async () => {
      const { partialOutputStream } = streamText({
        model,
        prompt: getCommentPrompt(editor, {
          messages: messagesRaw,
        }),
        output: Output.array({
          element: z
            .object({
              blockId: z
                .string()
                .describe(
                  "The id of the starting block. If the comment spans multiple blocks, use the id of the first block.",
                ),
              comment: z.string().describe("A brief comment or explanation for this fragment."),
              content: z
                .string()
                .describe(
                  String.raw`The original document fragment to be commented on.It can be the entire block, a small part within a block, or span multiple blocks. If spanning multiple blocks, separate them with two \n\n.`,
                ),
            })
            .describe("A single comment"),
        }),
      });

      for await (const comments of partialOutputStream) {
        for (const comment of comments) {
          const commentDataId = nanoid();

          writer.write({
            id: commentDataId,
            data: {
              comment,
              status: "streaming",
            },
            type: "data-comment",
          });
        }
      }

      writer.write({
        id: nanoid(),
        data: {
          comment: null,
          status: "finished",
        },
        type: "data-comment",
      });
    },
  });

export function getConfig() {
  return {
    render: "dynamic",
  };
}
