import { fileURLToPath } from "node:url";
import * as path from "node:path";
import { expect, test } from "vitest";
import { z } from "zod";
import { mdxCollection } from "@/collections/mdx";
import { defineConfig, type GlobalConfig } from "@/config";
import { ValidationError } from "@/utils/validation";
import { Core } from "@/core";
import { parseFrontmatter } from "@/utils/frontmatter";
import { dataCollection } from "@/collections/data";
import { comarkCollection } from "@/collections/comark";

test("format errors", async () => {
  const schema = z.object({
    text: z.string(),
    obj: z.object({
      key: z.number(),
      value: z.number(),
    }),
    value: z.string().max(4),
  });

  const result = await schema["~standard"].validate({
    text: 4,
    obj: {
      value: "string",
    },
    value: "asfdfsdfsdfsd",
  });

  if (result.issues) {
    const error = new ValidationError("in index.mdx:", result.issues);

    expect(error.toString()).toMatchInlineSnapshot(`
      "Error: in index.mdx::
        text: Invalid input: expected string, received number
        obj,key: Invalid input: expected number, received undefined
        obj,value: Invalid input: expected number, received string
        value: Too big: expected string to have <=4 characters"
    `);
  }
});

const baseDir = path.dirname(fileURLToPath(import.meta.url));
const cases: {
  name: string;
  config: GlobalConfig;
}[] = [
  {
    name: "sync",
    config: defineConfig({
      collections: {
        docs: mdxCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
        }),
        blogs: mdxCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
          postprocess: {
            linkReferences: true,
          },
        }),
      },
    }),
  },
  {
    name: "sync-meta",
    config: defineConfig({
      collections: {
        docs: dataCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
        }),
      },
    }),
  },
  {
    name: "comark",
    config: defineConfig({
      collections: {
        docs: comarkCollection({
          dir: path.join(baseDir, "./fixtures/generate-comark"),
        }),
        lazyDocs: comarkCollection({
          dir: path.join(baseDir, "./fixtures/generate-comark"),
          lazy: true,
        }),
      },
    }),
  },
  {
    name: "async",
    config: defineConfig({
      collections: {
        docs: mdxCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
          lazy: true,
        }),
        blogs: mdxCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
          postprocess: {
            linkReferences: true,
          },
          lazy: true,
        }),
      },
    }),
  },
  {
    name: "dynamic",
    config: defineConfig({
      collections: {
        docs: mdxCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
          dynamic: true,
        }),
        blogs: mdxCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
          postprocess: {
            linkReferences: true,
          },
          dynamic: true,
        }),
      },
    }),
  },
  {
    name: "workspace",
    config: defineConfig({
      collections: {
        docs: mdxCollection({
          dir: path.join(baseDir, "./fixtures/generate-index"),
        }),
      },

      workspaces: {
        test: {
          dir: path.join(baseDir, "./fixtures/generate-index-2"),
          config: defineConfig({
            collections: {
              docs: mdxCollection({
                dir: ".",
                lazy: true,
              }),
            },
          }),
        },
      },
    }),
  },
];

for (const { name, config } of cases) {
  test(`generate JS index file: ${name}`, async () => {
    const core = new Core({
      configPath: path.relative(process.cwd(), path.join(baseDir, "./fixtures/config.ts")),
      outDir: path.relative(process.cwd(), path.join(baseDir, "./fixtures")),
    });

    await core.init({
      config: config as Record<string, unknown>,
    });

    const { entries, workspaces } = await core.emit();
    for (const [name, workspace] of Object.entries(workspaces)) {
      for (const item of workspace) {
        item.path = path.join(name, item.path);
        entries.push(item);
      }
    }
    const markdown = entries
      .map((entry) => `\`\`\`ts title="${entry.path}"\n${entry.content}\n\`\`\``)
      .join("\n\n");

    await expect(markdown).toMatchFileSnapshot(`./fixtures/index-${name}.output.md`);
  });
}

test("parse frontmatter", () => {
  expect(
    parseFrontmatter("---\ntitle: hello world\ndescription: I love Fumadocs\n---\nwow looks cool."),
  ).toMatchInlineSnapshot(`
    {
      "content": "wow looks cool.",
      "data": {
        "description": "I love Fumadocs",
        "title": "hello world",
      },
      "matter": "---
    title: hello world
    description: I love Fumadocs
    ---
    ",
    }
  `);

  expect(
    parseFrontmatter(
      "---\r\ntitle: hello world\r\ndescription: I love Fumadocs\r\n---\r\nwow looks cool.",
    ),
  ).toMatchInlineSnapshot(`
    {
      "content": "wow looks cool.",
      "data": {
        "description": "I love Fumadocs",
        "title": "hello world",
      },
      "matter": "---
    title: hello world
    description: I love Fumadocs
    ---
    ",
    }
  `);

  expect(parseFrontmatter("--- \ntitle: hello world\r\n---\r\nwow looks cool."))
    .toMatchInlineSnapshot(`
    {
      "content": "--- 
    title: hello world
    ---
    wow looks cool.",
      "data": {},
      "matter": "",
    }
  `);
});

test("parse frontmatter that ends at the end of the file", () => {
  expect(parseFrontmatter("---\ntitle: Hello\n---")).toEqual({
    matter: "---\ntitle: Hello\n---",
    data: { title: "Hello" },
    content: "",
  });

  // the closing delimiter must be the whole line
  const unclosed = "---\ntitle: Hello\n---text";
  expect(parseFrontmatter(unclosed)).toEqual({ matter: "", data: {}, content: unclosed });
});

test("parse an empty frontmatter", () => {
  expect(parseFrontmatter("---\n---\nBody")).toEqual({
    matter: "---\n---\n",
    data: {},
    content: "Body",
  });

  // a thematic break later in the content is not the end of the frontmatter
  expect(parseFrontmatter("---\r\n---\r\n# Hello\n\ntext\n\n---\n\nmore").content).toBe(
    "# Hello\n\ntext\n\n---\n\nmore",
  );
});

test("parse frontmatter after a UTF-8 byte order mark", () => {
  expect(parseFrontmatter("\uFEFF---\ntitle: Hello\n---\nBody")).toEqual({
    matter: "---\ntitle: Hello\n---\n",
    data: { title: "Hello" },
    content: "Body",
  });
});
