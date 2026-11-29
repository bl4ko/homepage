# 1. Upgrade Alpine packages in the base image

## Status

Accepted

## Context

The `Dockerfile` base stage pins `node:<version>-alpine` by digest. The pinned digest lags Alpine security fixes (for example openssl), so image scans (`osv_image.yml`, Trivy) report CVEs that Alpine has already fixed.

## Decision

The `base` stage in `Dockerfile` runs `apk --no-cache upgrade` right after `FROM`, so every stage starts from the patched Alpine packages.

## Consequences

Builds are not fully reproducible from the digest alone: the package set depends on the Alpine mirror at build time. Removing the upgrade step brings back the scanner findings until Renovate bumps the base digest.
