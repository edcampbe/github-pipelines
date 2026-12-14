# GitHub Pipelines

Reusable GitHub Actions for application builds, secret detection, and software supply chain checks. Build and scan jobs use read-only access. CodeQL and opt-in release jobs need additional permissions.

## Adopt a workflow

Create `.github/workflows/ci.yml` in a consumer. Replace the example reference with the full SHA of a reviewed release to make updates explicit.

```yaml
name: CI
on: [push, pull_request, workflow_dispatch]
permissions:
  contents: read
jobs:
  security:
    uses: edcampbe/github-pipelines/.github/workflows/security.yml@REVIEWED_SHA
  test:
    uses: edcampbe/github-pipelines/.github/workflows/python-ci.yml@REVIEWED_SHA
```

## Workflow catalog

| Workflow | What it checks |
| --- | --- |
| security | Full Git history with redacted Gitleaks output, actionlint, ShellCheck, and Trivy filesystem vulnerabilities. HIGH and CRITICAL findings fail the dependency job. Syft produces CycloneDX, SPDX and native JSON. Grype scans the native SBOM and blocks high or critical findings. Reports are retained for seven days. |
| codeql | Pass one supported language with build mode none. Grant the job contents and actions read plus security-events write. Use only where code scanning is enabled and default setup is off. |
| static-ci | Parse tracked JSON files and syntax-check JS, MJS and CJS with Node 22. |
| node-ci | Run shared eslint.yml for JavaScript and TypeScript (including JSX and TSX) alongside the project checks. Run npm ci, then available lint, typecheck, test and build scripts. The legacy switch enables the older OpenSSL provider for Webpack 4. |
| python-ci | Ruff lint including import order, bugbear and upgrade checks, format verification and pytest for Python 3.12 projects with a test extra or requirements.txt. |
| java-ci / dotnet-ci / go-ci | Maven verify on Java 21, .NET build and test, or Go vet and test. |
| infrastructure | Hadolint errors block the job. Checkov and Conftest block findings by default. Select `framework` (terraform or kubernetes) and `directory` (defaults to terraform). `advisory: true` softens Checkov alone. |
| docker-build | Build a local image and scan with Trivy and Syft/Grype. Retain reports for seven days without pushing. |

The Node, Maven, .NET and container jobs accept a relative `directory`. Disable the security workflow's `dependencies` input for repositories without supported dependency manifests. Set `scan-secrets` to false only when an existing check already covers full history. Lockfiles improve dependency coverage.

## Upgrading consumers

Existing pins stay unchanged. Before updating, run the stricter lint and policy checks on a branch. Conftest rejects public S3 ACLs, privileged Kubernetes containers and host networking. Point the Kubernetes job at rendered manifests. Use separate calls for Terraform and Kubernetes. The Syft scan fails on an empty inventory.

## Dependabot

Copy the closest [template](templates/dependabot) to `.github/dependabot.yml` on the default branch. Merge existing schedules and set actual package paths for monorepos. Version updates run weekly. Patch and minor updates are grouped. Templates do not change repository settings or merge updates.

## Maintainers

Run actionlint from the checkout root. Review action SHAs and check CLI hashes against official release assets before updating. Test new commits on pilot consumers before promoting a release. Consumers pinned by SHA keep their previous version until their reference changes.

Treat secret findings as sensitive. Revoke exposed credentials before remediation. Do not paste raw matches into issues or logs. A failing check does not enforce merge protection unless configured in the consumer repository.

## Onboarding another checkout

Check out a published release of this project. Run `node scripts/onboard.mjs ../my-project npm` for a root-level npm project. Other profiles are `pip`, `maven`, `nuget`, `gomod`, `docker`, `static`, and `actions`. The script pins this checkout's HEAD, writes files locally and leaves existing configuration alone. Review before committing. For multiple package managers combine the jobs and template entries manually.

For Python set `resolve-python: true` to resolve wheel dependencies with pip before Trivy. For Maven set `resolve-maven: true` to populate the runner's local Maven cache before scanning. The filesystem scan includes development dependencies and fails if no libraries are inventoried. Inspect the SBOM against each expected manifest. A package count alone cannot prove complete coverage.

## Releases and opt-in jobs

- A pushed semantic version tag such as `v1.0.0` triggers the release workflow after verification. Maintain the major tag separately. SHA-pinned consumers receive updates through reviewed pull requests.
- `dependency-review.yml` checks new high-severity or critical dependencies on pull requests where GitHub Dependency Review is available.
- `sign-image.yml` is optional. A trusted release job must provide the digest produced by its own build. It signs the calling repository's GHCR image only on protected version tags. Grant packages write and id-token write only to that signing job. Signing can publish metadata to a public transparency log.
- Existing deployment workflows remain independent. Require checks in branch rules only once findings have been triaged.
For a separate npm service without a lockfile, pass its relative path as `npm-directory` on the security job. It creates a temporary lockfile with lifecycle scripts disabled. This inventory reflects the versions resolved at scan time.
## Signed container releases

On GitHub.com, protect version tags and restrict their creation to trusted maintainers. Replace REVIEWED_SHA with a reviewed commit. This opt-in caller publishes to GHCR and requests a keyless signature for the pushed digest. The build runs with read-only access and passes its scanned image by artifact ID to the publish job. Only the signing job receives OIDC access.

```yaml
name: Release image
on:
  push:
    tags: ['v*']
permissions: {}
jobs:
  release:
    permissions:
      contents: read
      actions: read
      packages: write
      id-token: write
    uses: edcampbe/github-pipelines/.github/workflows/container-release.yml@REVIEWED_SHA
```

Use tags like `v1.2.3`. The self-test verifies image export and reload, lint and policy fixtures, and offline Cosign signing with disposable keys. It never pushes an image or requests production credentials.
