# 4. OSV-Scanner workflow token permissions

## Status

Accepted

## Context

`.github/workflows/osv.yml` calls the shared OSV-Scanner workflow, which uploads a SARIF file to GitHub code scanning. The SARIF upload in `github/codeql-action` fails without `actions: read` (https://github.com/github/codeql-action/issues/2117).

## Decision

The workflow grants `actions: read` (required by the SARIF upload), `security-events: write` (to write results to the security tab), and `contents: read`, and nothing more.

## Consequences

Do not remove `actions: read` as unused: the upload fails without it.
