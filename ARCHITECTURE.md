# Architecture

What is running, not a target design.

The app is one TanStack Start process. `src/lib/gods/desk.server.ts` owns the desk, the in-process worker, and operator scope. `src/lib/gods/jupiter.server.ts` calls Jupiter Perps HTTP `https://perps-api.jup.ag/v2` for marks, quotes, unsigned transactions, and position reads. `src/lib/gods/venue.ts` refuses any venue name other than `jupiter-jlp`. There is no second trading service and no paper book.

Live broadcast stays blocked. `resolveVaultSigner` returns no signer. `inspectTransaction` refuses system transfers and unknown programs before a signed transaction can be relayed.

AI signals are deterministic reads in `strategies.ts`. They cannot skip `reviewEntry`.

A separate Cloud Run worker, a KMS signer, and a verified Anchor IDL in this repo are not implemented.
