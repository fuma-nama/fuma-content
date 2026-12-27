---
"fuma-content": minor
---

Update dependencies

- comark `0.11`: parser options & plugins follow the new version, see [its releases](https://github.com/comarkdown/comark/releases) (e.g. the `html` option is removed, and the `linkify` & `security` plugins are enabled by default).
- js-yaml v5: dates, merge keys and empty documents are parsed as before, but numbers follow YAML 1.2 (`1_000` and `0b11` are now strings), and the `!!set` tag is no longer supported.
- chokidar v6
