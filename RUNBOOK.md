# Runbook

## Start

Open the desk. The first read fetches Jupiter, stores candles, and arms a 15s tick.

## Arm paper trading

1. Setup: confirm collateral, daily loss, and an autopilot cap at or below 10x.
2. Autopilot: enable markets and strategies. Default is SOL and trend.
3. Leave reopen off unless you want another entry after a target.
4. Press Start paper. Authorization lasts 24 hours.

## Stop

Stop entries keeps protective exits. Emergency blocks new risk and reopens. Flatten closes paper positions at the current Jupiter mark. Clear emergency does not start the engine.

## If marks disagree

Entries stop until the Jupiter mark and the 15m reference close are within 2%. Existing paper stops still evaluate when the mark is fresh.

## If the process restarts

Open positions, cash, and the policy are in the database. Pressing nothing leaves the engine in whatever state was saved. A dead `automation_jobs` row older than two minutes is marked dead on the next tick and is not retried blindly.

## Live trades

Do not expect any. There is no signer.
