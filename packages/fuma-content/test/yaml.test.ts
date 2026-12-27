import { expect, test } from "vitest";
import { parseFrontmatter } from "@/utils/frontmatter";
import { parseYaml } from "@/utils/yaml";

test("yaml: empty input", () => {
  expect(parseYaml("")).toBeUndefined();
  expect(parseYaml("# comment only")).toBeUndefined();
  expect(parseFrontmatter("---\n---\nhello").data).toEqual({});
});

test("yaml: dates & merge keys", () => {
  expect(parseYaml("date: 2024-01-01")).toEqual({ date: new Date("2024-01-01") });
  expect(parseYaml("a: &a { x: 1 }\nb:\n  <<: *a\n  y: 2")).toEqual({
    a: { x: 1 },
    b: { x: 1, y: 2 },
  });
});

test("yaml: multiple documents", () => {
  expect(() => parseYaml("a: 1\n---\nb: 2")).toThrow();
});
