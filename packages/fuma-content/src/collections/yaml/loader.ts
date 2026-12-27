import type { Loader } from "@/plugins/loader";
import { parseYaml } from "@/utils/yaml";
import type { DynamicCore } from "@/dynamic";
import { createDataLoader } from "../data/loader";

export function createYamlLoader(core: DynamicCore): Loader {
  return createDataLoader(core, (filePath, source) => {
    try {
      return parseYaml(source) as Record<string, unknown>;
    } catch (e) {
      throw new Error(`invalid data in ${filePath}`, { cause: e });
    }
  });
}
