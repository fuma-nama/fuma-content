import { expect, test } from "vitest";
import { remark } from "remark";
import type { Root } from "mdast";
import { transform } from "@/collections/obsidian/utils/transform";
import { flattenNode } from "@/utils/mdast/flatten";
import type { VaultResolver } from "@/collections/obsidian/build-resolver";
import type { ParsedContentFile } from "@/collections/obsidian/build-storage";

const resolver: VaultResolver = {
  resolveName: () => undefined,
  resolvePath: () => undefined,
  resolveAny: () => undefined,
};

function parseCallout(markdown: string) {
  const tree = remark().parse(markdown) as Root;
  const out = transform(tree, { path: "index.md" } as ParsedContentFile, resolver);
  const node = out.children[0] as any;
  expect(node.name).toBe("ObsidianCallout");

  return {
    type: node.attributes[0].value as string,
    title: flattenNode(node.children[0]),
  };
}

test("obsidian callout: foldable markers are not part of the title", () => {
  expect(parseCallout("> [!faq] Title\n> body")).toEqual({ type: "faq", title: "Title" });
  expect(parseCallout("> [!faq]+ Title\n> body")).toEqual({ type: "faq", title: "Title" });
  expect(parseCallout("> [!faq]- Title\n> body")).toEqual({ type: "faq", title: "Title" });
});

test("obsidian callout: custom types may contain hyphens", () => {
  expect(parseCallout("> [!my-callout] Title\n> body")).toEqual({
    type: "my-callout",
    title: "Title",
  });
});
