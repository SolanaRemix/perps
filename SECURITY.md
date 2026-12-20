# Security

- No seed phrase field. Input containing whitespace or the words seed, mnemonic, or private is rejected.
- No private key generation, no plaintext key column, no client-side trading authority.
- Jupiter responses are proposals. `executions.signature` stays null.
- Risk checks run on the server before a paper open.
- Idempotency keys on `orders` suppress a second open for the same asset, strategy, side, and 4-hour bucket.
- Proposal route is limited to 8 requests a minute in the server process.
- Emergency stop is durable. Clearing it does not resume trading.
- Authorization to open paper risk expires 24 hours after Start.
- Platform login and RBAC are not armed. The desk is single-operator. Do not put personal data in it.
- Secrets are not committed. Do not add a `.env` file here.
