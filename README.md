# Jupiter Gods

Mainnet desk for Jupiter perpetuals.

The app reads live JLP marks, enforces the capital limit you set, and can build an unsigned Jupiter transaction. It does not paper-trade and it does not sign. A trade is shown as executed only after Solana mainnet confirms the signature and the Jupiter position book matches.

Live broadcast is blocked until a delegated signer exists. That blocker is on purpose.
