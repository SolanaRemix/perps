# API

Base for venue calls: `https://perps-api.jup.ag/v2`.

| Call | Use |
| --- | --- |
| `GET /market-stats?mint=` | Mark, 24h change, high, low, volume |
| `GET /positions?walletAddress=` | Read-only positions for a saved public address |
| `POST /positions/increase` | Build an unsigned increase proposal |

The desk does not call close, TPSL, or limit-order routes yet. Those remain PLANNED. A successful increase body is stored in `orders` with status `unsigned_proposal` and is not submitted to an RPC.

App server functions (same origin, no client-supplied user id):

- `getDesk`
- `updatePolicy`
- `startAutopilot` / `stopAutopilot`
- `tripEmergency` / `liftEmergency`
- `flattenBook`
- `saveWallet`
- `requestProposal`
- `fillPaper`
- `runBacktest`

`GET /api/health` arms the worker and returns tick counters.
