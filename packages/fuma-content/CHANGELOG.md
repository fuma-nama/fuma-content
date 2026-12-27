# fuma-content

## 1.5.0

### Minor Changes

- 18c05cb: Update dependencies

  - comark `0.11`: parser options & plugins follow the new version, see [its releases](https://github.com/comarkdown/comark/releases) (e.g. the `html` option is removed, and the `linkify` & `security` plugins are enabled by default).
  - js-yaml v5: dates, merge keys and empty documents are parsed as before, but numbers follow YAML 1.2 (`1_000` and `0b11` are now strings), and the `!!set` tag is no longer supported.
  - chokidar v6

### Patch Changes

- 1c455ad: read frontmatter at the end of a file, in an empty block, and after a UTF-8 byte order mark
- a4a56be: obsidian: support the `-` (folded) callout marker and hyphens in custom callout types

## 1.4.0

### Minor Changes

- 6927592: Support comark

### Patch Changes

- c0fff35: fix error without default config

## 1.3.0

### Minor Changes

- 35a8ac9: Bump deps

## 1.2.3

### Patch Changes

- 6058a15: drop type-level private
- 35d4c22: Support nested collections

## 1.2.2

### Patch Changes

- f2b14e8: support custom hook id

## 1.2.1

### Patch Changes

- 9f001fa: Support Vite 8

## 1.2.0

### Minor Changes

- f0762e7: Disable `remark-include` by default

### Patch Changes

- 4565afd: Support Vue loader

## 1.1.5

### Patch Changes

- 22f17c0: improve remark-include preprocessor handling, remove deprecated `preprocess`

## 1.1.4

### Patch Changes

- d454534: Support Obsidian format Markdown

## 1.1.3

### Patch Changes

- e74b61a: support dynamic name for postprocess properties

## 1.1.2

### Patch Changes

- 500e5f2: return new collection store on `.transform()`

## 1.1.1

### Patch Changes

- 53f42c9: Improved Content Studio

## 1.1.0

### Minor Changes

- fd63764: rename meta to data colleciton
- 6ad0b96: **Redesign Collection System**
  - Access collections from `content/<collection_name>` & `content/<collection_name>.<environment>`.
  - Define collections via `mdxCollection()` & `dataCollection()` instead.
  - Support hooks in collections.

## 1.0.3

### Patch Changes

- 86a78b0: add extra type utils
- 7891c02: Implement `cwd` option
- 86a78b0: support Vite 8
- 7891c02: Refine `workspace` config to leverage `cwd` instead

## 1.0.2

### Patch Changes

- 495430b: standardize pipe syntax
- cd6cd7e: Support regions in remark-include
- 5763743: forward types to `/mdx` export

## 1.0.1

### Patch Changes

- 1e887eb: Improve browser integration
- 8bcf1ce: support implicit collection declaration

## 1.0.0

### Major Changes

- d0998f5: v1 release
