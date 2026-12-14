# GitHub Pipelines

Reusable GitHub Actions for application builds, secret detection, and software supply chain checks. Each workflow runs against the calling repository with a read-only contents token. Only CodeQL needs permission to publish security events.

## Adopt a workflow

Create `.github/workflows/ci.yml` in a consumer. Replace the example reference with the full SHA of a reviewed release to make updates explicit.

```yaml
name: CI
on: [push, pull_request, workflow_dispatch]
permissions:
  contents: read
jobs:
  security:
    uses: edcampbe/github-pipelines/.github/workflows/security.yml@v1
  test:
    uses: edcampbe/github-pipelines/.github/workflows/python-ci.yml@v1
```

## Workflow catalog

| Workflow | What it checks |
| --- | --- |
| security | Full Git history with redacted Gitleaks output, actionlint, ShellCheck, and Trivy filesystem vulnerabilities. HIGH and CRITICAL findings fail the dependency job. A CycloneDX SBOM is retained for seven days. |
| codeql | Pass one supported language with build mode none. Grant the job contents and actions read plus security-events write. Use only where code scanning is enabled and default setup is off. |
| static-ci | Parse tracked JSON files and syntax-check JS, MJS and CJS with Node 22. |
| node-ci | Run npm ci, then available lint, typecheck, test and build scripts. The legacy switch enables the older OpenSSL provider for Webpack 4. |
| python-ci | Ruff correctness checks and pytest for Python 3.12 projects with a test extra or requirements.txt. |
| java-ci / dotnet-ci / go-ci | Maven verify on Java 21, .NET build and test, or Go vet and test. |
| infrastructure | Hadolint errors block the job. Checkov Terraform findings are advisory during adoption. |
| docker-build | Build a local image and scan with Trivy. No registry push. |

The Node, Maven, .NET and container jobs accept a relative `directory`. Disable the security workflow's `dependencies` input for repositories without supported dependency manifests. Set `scan-secrets` to false only when an existing check already covers full history. Lockfiles improve dependency coverage.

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
