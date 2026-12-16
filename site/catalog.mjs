// Each example points to an actual reusable workflow or configuration template.
const wf = (file) => ".github/workflows/" + file + ".yml";
export const workflows = {
  security: [
    wf("security"),
    "Shared security",
    "Full history, workflow checks and dependency inventory.",
    "Gitleaks Actionlint ShellCheck Trivy Syft Grype",
  ],
  node: [
    wf("node-ci"),
    "Node.js CI",
    "Calls eslint.yml alongside the project’s npm scripts.",
    "ESLint npm",
  ],
  python: [
    wf("python-ci"),
    "Python CI",
    "Checks style before installing test dependencies.",
    "Ruff pytest",
  ],
  java: [
    wf("java-ci"),
    "Java CI",
    "Verifies a Maven project with Java 21.",
    "Maven",
  ],
  dotnet: [
    wf("dotnet-ci"),
    ".NET CI",
    "Builds and tests in Release mode.",
    ".NET",
  ],
  go: [
    wf("go-ci"),
    "Go CI",
    "Vets and tests packages under the module root.",
    "Go",
  ],
  static: [
    wf("static-ci"),
    "Static files",
    "Checks tracked JavaScript and JSON syntax.",
    "Node.js",
  ],
  codeql: [
    wf("codeql"),
    "Code scanning",
    "Runs for the language supplied by the caller.",
    "CodeQL",
  ],
  review: [
    wf("dependency-review"),
    "Dependency review",
    "Compares dependency changes on pull requests.",
    "Dependency-Review",
  ],
  infra: [
    wf("infrastructure"),
    "Infrastructure",
    "Checks Dockerfiles and a Terraform or Kubernetes directory.",
    "Hadolint Checkov Conftest",
  ],
  image: [
    wf("docker-build"),
    "Container build",
    "Builds a local image and retains scan reports.",
    "Docker Trivy Syft Grype",
  ],
  release: [
    wf("container-release"),
    "Signed release",
    "A protected version tag triggers build, publish and signing jobs.",
    "Docker Trivy Syft Grype Cosign",
  ],
  updates: [
    "templates/dependabot/npm.yml",
    "Dependency updates",
    "Separate npm example. Copy this template to the consumer’s .github/dependabot.yml.",
    "Dependabot",
  ],
  hygiene: [
    wf("security"),
    "Repository hygiene",
    "This sample sets dependencies to false for a static site without packages.",
    "Gitleaks Actionlint ShellCheck",
  ],
};
export const examples = {
  Gitleaks: [
    "Scans commit history for accidentally committed secrets.",
    "A token appears in a previous commit.",
    "Revoke the token, rotate it and follow your repository’s cleanup process.",
  ],
  Actionlint: [
    "Validates GitHub Actions syntax and expressions.",
    "A job references a missing dependency.",
    "Match the needs entry to a job ID defined in the workflow.",
  ],
  ShellCheck: [
    "Checks shell scripts for common mistakes.",
    "An unquoted path splits into multiple arguments.",
    "Quote the variable expansion and test with a path containing spaces.",
  ],
  Trivy: [
    "Scans dependencies or a local image for high and critical vulnerabilities.",
    "The base image contains a critical package advisory.",
    "Update the base image to a patched digest, rebuild and scan again.",
  ],
  Syft: [
    "Generates SPDX, CycloneDX and native Syft inventories.",
    "The inventory contains zero packages.",
    "Check the scan directory and include the package manifests and lockfiles.",
  ],
  Grype: [
    "Scans Syft’s inventory and fails at high severity or above.",
    "An indirect dependency has a high severity finding.",
    "Identify its parent package, update the dependency and regenerate the inventory.",
  ],
  ESLint: [
    "Checks JavaScript and TypeScript with the shared lint config.",
    "A component references an undefined variable.",
    "Import or declare the missing variable and rerun ESLint.",
    wf("eslint"),
  ],
  npm: [
    "Installs locked packages and runs the project scripts that exist.",
    "npm ci finds a stale lockfile.",
    "Regenerate the lockfile with the intended npm version and review the diff.",
  ],
  Ruff: [
    "Checks Python lint rules and formatting.",
    "Imports are out of order.",
    "Run ruff check --select I --fix and review the changes.",
  ],
  pytest: [
    "Runs the Python test suite.",
    "An API test expected an empty list but received null.",
    "Check the response contract and correct the serializer or test.",
  ],
  Maven: [
    "Runs the Maven verify lifecycle.",
    "An integration test cannot find a configuration file.",
    "Include the fixture in the test resources and run mvn verify.",
  ],
  ".NET": [
    "Builds and tests the Release configuration.",
    "A unit test fails after a date conversion.",
    "Check the timezone assumption and rerun dotnet test.",
  ],
  Go: [
    "Runs go vet and go test across the module.",
    "A formatting verb expects an integer but gets a string.",
    "Match the formatting verb to the value type and run go vet ./...",
  ],
  "Node.js": [
    "Parses static JSON and checks JavaScript syntax.",
    "A trailing comma breaks a JSON document.",
    "Remove the trailing comma and parse the document again.",
  ],
  CodeQL: [
    "Analyzes application source for security issues.",
    "A query flags user input flowing into a database command.",
    "Use parameterized queries and confirm the alert clears on reanalysis.",
  ],
  "Dependency-Review": [
    "Flags risky dependencies introduced by a pull request.",
    "A new library has a critical advisory.",
    "Choose a patched release and update the lockfile.",
  ],
  Hadolint: [
    "Checks Dockerfile instructions for build issues.",
    "A COPY instruction has multiple sources and an ambiguous destination.",
    "Use a destination directory ending with a slash.",
  ],
  Checkov: [
    "Scans infrastructure configuration. Findings block by default.",
    "A storage resource lacks encryption.",
    "Enable encryption on the resource and rerun the scan.",
  ],
  Conftest: [
    "Applies the repository’s Rego policies to infrastructure files.",
    "A Kubernetes container requests privileged mode.",
    "Remove privileged mode and verify the workload uses only the permissions it needs.",
  ],
  Docker: [
    "Builds a local image before vulnerability scans.",
    "A COPY source is outside the build context.",
    "Set directory to the right build context or move the required file.",
    wf("docker-build"),
  ],
  Cosign: [
    "Signs the published GHCR image by digest with GitHub OIDC.",
    "The signing job cannot obtain an identity token.",
    "Check the trusted release caller’s id-token permission and protected tag settings.",
    wf("sign-image"),
  ],
  Dependabot: [
    "Opens scheduled dependency updates outside the Actions job graph.",
    "A package directory receives no updates.",
    "Point the configuration to the manifest directory and check the schedule.",
  ],
};
