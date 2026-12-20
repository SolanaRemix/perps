# Security

- No seed phrase is requested or stored. `assertPublicAddress` and `assertSolanaSignature` reject whitespace and seed-like text.
- Private keys are not created. Frontend code never receives a signing secret. Unsigned transactions are base64 builds from Jupiter, not keys.
- Custody is a non-custodial watch. Delegated background signing is blocked. The app does not call itself non-custodial while also holding a signer, because it holds no signer.
- Devnet, testnet, and localhost RPC or perps URLs throw before a request.
- Risk checks run on the server before an increase transaction is built.
- Capital limits are server-side. Fee configuration cannot change them.
- Platform fees are a separate SOL transfer to a treasury address. They are not deducted from collateral.
- Gemini API keys are refused rather than encrypted locally, because this process has no KMS.
- Audit rows are append-only inserts. They are not a tamper-proof external log.
- One operator shares this desk database. It is not a multi-tenant login product in this build. Authentication stays off on purpose: turning it on without `user_id` scoping would only hide a shared book behind a login. Real-money broadcast stays blocked until that isolation exists and a signer is authorized.

