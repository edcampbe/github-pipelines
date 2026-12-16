# Pipeline explorer

From the repository root, run `node site/build.mjs` and open `site/dist/index.html` in a browser. A custom output folder can be passed as the first argument. No dependencies or server are required.

The eight repositories and all diagnostics are fictional. The map illustrates selected calls, not execution order. Each YAML panel includes the underlying repository files at build time. Caller examples show one job at a time and use a fixed reviewed revision. Dependabot is a separate configuration template.

Update the stack routes in map.js and tool descriptions in catalog.mjs when workflows change. Review the caller pin and regenerate after changes. To check the explorer, select each repository, follow the highlighted branches, switch between Example and YAML, and verify that the selected tool matches the displayed source.

[Open the live explorer](https://edcampbe.github.io/github-pipelines/). The Pages workflow builds and publishes only `site/dist/` when site files, workflows or Dependabot templates change on `main`.
