# Runbook

## Arm signals

1. Save a public watch address on System. Do not paste a seed.
2. Set maximum trading capital on Capital. That number is the hard cap.
3. Approve markets and strategies.
4. Press Arm signals. Authorization lasts 24 hours. Broadcast stays blocked.

## When something looks wrong

- Jupiter down: new builds are rejected. Open positions are left untouched.
- Stale mark or a 2% disagreement with the reference close: no new intent.
- Emergency: blocks entries and reopens. It does not sign a close. Clear emergency leaves the engine stopped.
- A signature that is missing on mainnet stays SUBMITTED.
- A successful signature whose Jupiter position does not match stays CONFIRMED_UNRECONCILED, not EXECUTED.

## Close

Build close or TP/SL from Capital. Sign that transaction in your own wallet, then paste the signature on System. The position is not closed in this app until Jupiter's book agrees.

## Fees

Default platform fee is zero. Setting a treasury and a USD fee only affects the next quote. Verify payment after the SOL transfer confirms. Admin fee edits do not seize collateral.

## What this process is not

The worker is inside this server. If the server stops, ticks stop until the next boot. There is no separate always-on worker and no KMS signer to add without new infrastructure.
