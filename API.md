# API

Server functions in `src/lib/gods/api.ts`. All of them return the desk view or throw a visible error. None of them mark a trade executed from a quote.

- `getDesk`
- `updatePolicy` — user capital and risk limits. The engine cannot raise `maxTradingCapitalUsd`.
- `startAutopilot` / `stopAutopilot`
- `tripEmergency` / `liftEmergency` — clearing the stop does not start the engine.
- `requestProposal` — risk check, then unsigned Jupiter increase. Status `AWAITING_SIGNATURE` or `REJECTED`.
- `closeOne` / `closeAll` — unsigned decrease or close-all. Positions stay open.
- `protectPosition` — unsigned TP/SL. Not active until confirmed on the position.
- `submitSignature` — mainnet `getTransaction`, then Jupiter position reconciliation.
- `relaySigned` — `POST /transaction/execute` with a user-signed payload, then the same confirmation.
- `saveWallet` — public address only.
- `setProvider` / `testProvider`
- `saveFees` — future quotes only. Does not accept a capital field and does not touch collateral.
- `quoteFee` / `verifyFee`
- `runBacktest` — historical study label. Not account P&L.

Health: `GET /api/health`.

Jupiter base: `https://perps-api.jup.ag/v2`.
Mainnet RPC: `https://api.mainnet-beta.solana.com`, rejected unless genesis matches mainnet-beta.
