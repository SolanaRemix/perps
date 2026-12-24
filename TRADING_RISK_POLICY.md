# Trading risk policy

Balanced pilot numbers are engineering caps. They are not a forecast.

| Cap | Pilot value |
|---|---|
| Planned risk per idea | 0.5% of authorized capital |
| Daily realized loss | 2% of authorized capital |
| Drawdown circuit breaker | 6% |
| Leverage ceiling | 3x |
| Open positions | 3, under Jupiter's 9 position accounts |

`balancedLimits` writes those caps into the existing policy. The owner still has to save them. Applying the profile does not arm the engine and does not sign.

Rules already enforced by `reviewEntry`: no new risk while the kill switch is on, no second position on the same market, no entry on a stale or disagreeing mark, collateral cannot exceed authorized capital. Averaging down is blocked because a second position on the same asset is refused. There is no martingale sizer.

Authorized capital is not wallet equity. Unverified books do not trip the loss breaker.
