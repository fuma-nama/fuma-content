import {
  binaryTag,
  CORE_SCHEMA,
  legacyMapTag,
  loadAll,
  mergeTag,
  omapTag,
  pairsTag,
  timestampTag,
} from "js-yaml";

/**
 * js-yaml v5 only resolves YAML 1.2 core types by default, this keeps the additional types that content files rely on (e.g. dates & merge keys).
 */
const schema = CORE_SCHEMA.withTags(
  timestampTag,
  mergeTag,
  binaryTag,
  omapTag,
  pairsTag,
  legacyMapTag,
);

/**
 * Parse a single YAML document, return `undefined` if the input is empty.
 */
export function parseYaml(input: string): unknown {
  // `load()` throws on empty input, while `loadAll()` returns an empty array
  const documents = loadAll(input, { schema });
  if (documents.length > 1) {
    throw new Error("expected a single YAML document, but found more");
  }

  return documents[0];
}
