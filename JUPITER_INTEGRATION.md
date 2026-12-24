# Jupiter integration

HTTP adapter: `src/lib/gods/jupiter.server.ts` against `https://perps-api.jup.ag/v2` for market-stats, pool-info, positions, trades, increase, decrease, close-all, and TP/SL. The OpenAPI document is served by Jupiter and was not re-vendored in this commit. Treat it as unverified compatibility, not a permanent contract.

Program id used by the instruction allowlist: `PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu`. This matches Jupiter's published perpetuals program. The Anchor IDL is not stored in this repository, so account layout parsing is not claimed.

Position model: Jupiter documents nine position accounts per wallet (SOL, ETH, BTC long, and short with USDC or USDT). This desk does not promise nine concurrent positions. The pilot cap is three, and a second position on the same asset is refused.

An API quote or a serialized transaction is not a fill. `EXECUTED` still requires mainnet confirmation plus a Jupiter position read-back.
