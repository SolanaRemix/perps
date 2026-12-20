# Deployment

The app is a TanStack Start service. Preview and production share the same schema migration.

The trading tick runs inside the server process. On a serverless host the tick advances when the desk is open and while the instance stays warm. A always-on worker (Cloud Run or similar) is the production shape and is not provisioned in this build.

Live signing stays blocked until an external KMS is attached and a user explicitly funds a separate automation wallet. Do not point this app at a hot wallet to "finish" that gap.

Release stage: paper. Do not treat a paper fill or an unsigned proposal as mainnet verification.

GitHub Actions workflow: `.github/workflows/ci.yml` (typecheck, unit tests, build).
