# Smart wallet

Status: BLOCKED.

The desk stores a public watch address. It does not create a session key, PDA wallet, or delegated signer. `resolveVaultSigner` returns `signer: null` even if a KMS key id is set. Seed phrases and private-key environment names are rejected.

Before any signed transaction is relayed, `inspectTransaction` must see a Jupiter Perps instruction and must not see a system-program transfer. Unknown programs are refused. Transactions that use address lookup tables are not relayed, because those accounts are not visible in the raw message.

Owner permissions that are not implemented: create delegated authority, set spending policies, revoke a session. Closing a live position still requires a signature made outside this process.

No recovery phrase is stored.
