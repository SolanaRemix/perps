# Deployment

The app is the TanStack Start project in this workspace. `npm run dev` serves the desk. `npm run build` is the production bundle.

Release stage: mainnet data and unsigned transaction builds. Live signing is blocked. Do not describe a green build, an unsigned transaction, or a historical study as a verified mainnet fill.

Required before any real autonomous trading:

- A user-authorized signer that can sign without exposing a seed to this app.
- A mainnet RPC you control, still checked against mainnet genesis.
- A treasury address if platform fees are turned on.
- An explicit small-size mainnet test, then reconciliation against `GET /positions`.

Secrets do not belong in the repo. `DATABASE_URL` is injected by the host when present. No `.env` file is created here.
