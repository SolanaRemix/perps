import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeftRight,
  House,
  Radio,
  Settings,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  fillPaper,
  flattenBook,
  getDesk,
  liftEmergency,
  requestProposal,
  runBacktest,
  saveWallet,
  startAutopilot,
  stopAutopilot,
  tripEmergency,
  updatePolicy,
} from "@/lib/gods/api";
import { STRATEGY_CATALOG } from "@/lib/gods/strategies";
import { HIGH_RISK_PHRASE, type Asset, type DeskView, type Policy, type Side, type StrategyId } from "@/lib/gods/types";

type Tab = "home" | "trade" | "auto" | "signals" | "stats" | "wallet" | "setup";

const TABS: { id: Tab; label: string; icon: typeof House }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "trade", label: "Trade", icon: ArrowLeftRight },
  { id: "auto", label: "Auto", icon: Activity },
  { id: "signals", label: "Signal", icon: Radio },
  { id: "stats", label: "Stats", icon: SlidersHorizontal },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "setup", label: "Setup", icon: Settings },
];

function money(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function price(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const digits = n >= 1000 ? 1 : n >= 1 ? 2 : 4;
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function signed(n: number | null | undefined, digits = 2): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(digits)}%`;
}

function tone(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n) || n === 0) return "text-fg";
  return n > 0 ? "text-up" : "text-down";
}

function clock(iso: string | null): string {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "—";
  return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const primaryBtn =
  "inline-flex h-11 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-ink disabled:opacity-40";
const quietBtn =
  "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface-2 px-4 text-sm font-medium text-fg disabled:opacity-40";
const dangerBtn =
  "inline-flex h-11 items-center justify-center rounded-md bg-down px-4 text-sm font-medium text-fg disabled:opacity-40";

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <h2 className="mb-3 text-sm font-medium text-muted">{title}</h2>
      {children}
    </section>
  );
}

export function DeskApp() {
  const [tab, setTab] = useState<Tab>("home");
  const [desk, setDesk] = useState<DeskView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [asset, setAsset] = useState<Asset>("SOL");
  const [side, setSide] = useState<Side>("long");
  const [collateral, setCollateral] = useState(100);
  const [leverage, setLeverage] = useState(2);
  const [phrase, setPhrase] = useState("");
  const [walletInput, setWalletInput] = useState("");
  const [draft, setDraft] = useState<Policy | null>(null);

  async function refresh() {
    const next = await getDesk();
    setDesk(next);
    setError(null);
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            engine: next.policy.engine,
            emergency: next.policy.emergency,
            haltReason: next.policy.haltReason,
            authorizationExpiresAt: next.policy.authorizationExpiresAt,
            authorizationStartedAt: next.policy.authorizationStartedAt,
            highRiskConfirmedAt: next.policy.highRiskConfirmedAt,
          }
        : next.policy,
    );
    return next;
  }

  useEffect(() => {
    let stop = false;
    const pull = () => {
      getDesk()
        .then((next) => {
          if (stop) return;
          setDesk(next);
          setError(null);
          setDraft((prev) =>
            prev
              ? {
                  ...prev,
                  engine: next.policy.engine,
                  emergency: next.policy.emergency,
                  haltReason: next.policy.haltReason,
                  authorizationExpiresAt: next.policy.authorizationExpiresAt,
                  highRiskConfirmedAt: next.policy.highRiskConfirmedAt,
                }
              : next.policy,
          );
        })
        .catch((err: unknown) => {
          if (!stop) setError(err instanceof Error ? err.message : "Desk unavailable");
        });
    };
    pull();
    const timer = setInterval(pull, 12_000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, []);

  async function run(fn: () => Promise<DeskView>) {
    setPending(true);
    try {
      const next = await fn();
      setDesk(next);
      setDraft(next.policy);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setPending(false);
    }
  }

  const market = desk?.markets.find((row) => row.asset === asset) ?? desk?.markets[0];
  const title =
    tab === "home"
      ? "Desk"
      : tab === "trade"
        ? "Trade ticket"
        : tab === "auto"
          ? "Autopilot"
          : tab === "signals"
            ? "Signals"
            : tab === "stats"
              ? "Analytics"
              : tab === "wallet"
                ? "Wallet"
                : "Limits";

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs text-subtle">JLP perpetuals · paper book</p>
            <h1 className="text-lg font-semibold tracking-tight">Jupiter Gods</h1>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-warn">Paper</span>
            <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-down">Live blocked</span>
          </div>
        </div>
        <div className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 pb-3">
          {(desk?.markets ?? []).map((row) => (
            <button
              key={row.asset}
              type="button"
              onClick={() => {
                setAsset(row.asset);
                setTab("trade");
              }}
              className="min-w-28 rounded-lg border border-line bg-surface px-3 py-2 text-left"
            >
              <span className="block text-xs text-subtle">{row.asset}</span>
              <span className="block font-mono text-sm tabular-nums">{price(row.price)}</span>
              <span className={`block font-mono text-xs tabular-nums ${tone(row.change24h)}`}>
                {signed(row.change24h)}
              </span>
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pt-4 pb-28">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <button type="button" className={quietBtn} disabled={pending} onClick={() => void refresh().catch((err: unknown) => setError(err instanceof Error ? err.message : "Refresh failed"))}>
            Refresh
          </button>
        </div>
        {error ? (
          <p className="rounded-lg border border-line bg-surface px-3 py-3 text-sm text-down">{error}</p>
        ) : null}
        {!desk ? (
          <Panel title="Connecting">
            <p className="text-sm text-muted">Reading Jupiter marks and the paper book.</p>
          </Panel>
        ) : tab === "home" ? (
          <Home desk={desk} />
        ) : tab === "trade" ? (
          <Trade
            desk={desk}
            asset={asset}
            side={side}
            collateral={collateral}
            leverage={leverage}
            phrase={phrase}
            pending={pending}
            onAsset={setAsset}
            onSide={setSide}
            onCollateral={setCollateral}
            onLeverage={setLeverage}
            onPhrase={setPhrase}
            onProposal={() =>
              void run(() => requestProposal({ data: { asset, side, collateralUsd: collateral, leverage, highRiskPhrase: phrase } }))
            }
            onPaper={() =>
              void run(() => fillPaper({ data: { asset, side, collateralUsd: collateral, leverage, highRiskPhrase: phrase } }))
            }
          />
        ) : tab === "auto" ? (
          <Auto desk={desk} draft={draft} setDraft={setDraft} pending={pending} run={run} />
        ) : tab === "signals" ? (
          <Signals desk={desk} />
        ) : tab === "stats" ? (
          <Stats desk={desk} asset={asset} pending={pending} onRun={(strategy) => void run(() => runBacktest({ data: { asset, strategy } }))} />
        ) : tab === "wallet" ? (
          <WalletView
            desk={desk}
            value={walletInput || desk.wallet.address || ""}
            pending={pending}
            onChange={setWalletInput}
            onSave={(address) => void run(() => saveWallet({ data: { address } }))}
          />
        ) : (
          <Setup desk={desk} draft={draft} setDraft={setDraft} pending={pending} run={run} />
        )}
        {market ? (
          <p className="text-xs text-subtle">
            {market.asset} mark {market.observedAt ? clock(market.observedAt) : "unavailable"} · {market.agreement} ·{" "}
            {market.referenceSource ?? "no reference"} · max {market.maxLeverage}x
          </p>
        ) : null}
      </main>

      <nav className="nav-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface" aria-label="Sections">
        <div className="mx-auto flex max-w-3xl">
          {TABS.map((item) => {
            const Icon = item.icon;
            const on = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => setTab(item.id)}
                className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${on ? "text-accent" : "text-subtle"}`}
              >
                <Icon className="size-5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Home({ desk }: { desk: DeskView }) {
  const a = desk.account;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric label="Equity" value={money(a.equityUsd)} />
        <Metric label="Free cash" value={money(a.cashUsd)} />
        <Metric label="Unrealized" value={money(a.unrealizedUsd)} className={tone(a.unrealizedUsd)} />
        <Metric label="Realized" value={money(a.realizedUsd)} className={tone(a.realizedUsd)} />
        <Metric label="Locked" value={money(a.lockedUsd)} />
        <Metric label="Drawdown" value={signed(-Math.abs(a.drawdownPct))} className={a.drawdownPct > 0 ? "text-down" : "text-fg"} />
        <Metric label="Collateral left" value={money(a.availableUsd)} />
        <Metric label="Engine" value={desk.policy.emergency ? "Emergency" : desk.policy.engine === "running" ? "Running" : "Stopped"} />
      </div>
      <Panel title="Authorization">
        <p className="text-sm">{desk.authorization}</p>
        <p className="mt-2 text-sm text-muted">{desk.blockReason}</p>
      </Panel>
      <Panel title="Open paper positions">
        {desk.positions.length === 0 ? (
          <p className="text-sm text-muted">None. The engine does not invent fills.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {desk.positions.map((position) => (
              <article key={position.id} className="rounded-lg border border-line bg-bg p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">
                    {position.asset} {position.side} · {position.leverage}x
                  </p>
                  <p className={`font-mono text-sm tabular-nums ${tone(position.unrealizedUsd)}`}>
                    {money(position.unrealizedUsd)}
                  </p>
                </div>
                <p className="mt-1 font-mono text-xs text-muted tabular-nums">
                  Entry {price(position.entryPrice)} · Mark {price(position.markPrice)} · Liq {price(position.liquidationPrice)} ·{" "}
                  {position.distancePct == null ? "—" : `${position.distancePct.toFixed(2)}% away`}
                </p>
                <p className="mt-1 text-xs text-subtle">{position.strategy} · stop {price(position.stopPrice)} · target {price(position.targetPrice)}</p>
              </article>
            ))}
          </div>
        )}
      </Panel>
      <Panel title="Worker">
        <p className="text-sm">
          {desk.worker.running ? "In-process worker is armed." : "Worker starts with the first read."} Last tick{" "}
          {clock(desk.worker.lastTickAt)} · {desk.worker.tickCount} ticks.
        </p>
        <p className="mt-2 text-sm text-muted">{desk.worker.lastNote ?? "No note yet."}</p>
        <p className="mt-2 text-xs text-subtle">
          Jupiter {desk.provider.jupiter} · Candles {desk.provider.candles}. {desk.provider.detail}
        </p>
      </Panel>
      {desk.notifications.length > 0 ? (
        <Panel title="Notices">
          <ul className="flex flex-col gap-2">
            {desk.notifications.map((note) => (
              <li key={note.id} className="text-sm">
                <span className={note.level === "danger" ? "text-down" : "text-fg"}>{note.title}</span>
                <span className="text-muted"> — {note.body}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}

function Metric({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-3">
      <p className="text-xs text-subtle">{label}</p>
      <p className={`mt-1 font-mono text-lg tabular-nums ${className ?? "text-fg"}`}>{value}</p>
    </div>
  );
}

function Trade(props: {
  desk: DeskView;
  asset: Asset;
  side: Side;
  collateral: number;
  leverage: number;
  phrase: string;
  pending: boolean;
  onAsset: (asset: Asset) => void;
  onSide: (side: Side) => void;
  onCollateral: (n: number) => void;
  onLeverage: (n: number) => void;
  onPhrase: (value: string) => void;
  onProposal: () => void;
  onPaper: () => void;
}) {
  const size = props.collateral * props.leverage;
  return (
    <>
      <Panel title="Market and side">
        <div className="grid grid-cols-3 gap-2">
          {props.desk.markets.map((row) => (
            <button
              key={row.asset}
              type="button"
              onClick={() => props.onAsset(row.asset)}
              className={`h-11 rounded-md border text-sm ${props.asset === row.asset ? "border-accent text-accent" : "border-line text-fg"}`}
            >
              {row.asset}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["long", "short"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => props.onSide(item)}
              className={`h-11 rounded-md border text-sm ${props.side === item ? "border-accent text-accent" : "border-line"}`}
            >
              {item === "long" ? "Long" : "Short"}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Size">
        <label className="block text-xs text-subtle" htmlFor="collateral">
          Collateral, USD
        </label>
        <input
          id="collateral"
          inputMode="decimal"
          className="mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono"
          value={props.collateral}
          onChange={(event) => props.onCollateral(Number(event.target.value))}
        />
        <label className="mt-3 block text-xs text-subtle" htmlFor="leverage">
          Leverage {props.leverage.toFixed(1)}x · notional {money(size)}
        </label>
        <input
          id="leverage"
          type="range"
          min={1.1}
          max={250}
          step={0.1}
          value={props.leverage}
          onChange={(event) => props.onLeverage(Number(event.target.value))}
          className="mt-2 w-full"
        />
        <p className="mt-2 text-xs text-muted">
          JLP docs list 1.1x–250x on SOL, ETH, and wBTC. Autopilot will not use this slider. Above 5x needs the phrase in Setup.
        </p>
        {props.leverage > 5 ? (
          <input
            className="mt-3 h-11 w-full rounded-md border border-line bg-bg px-3 text-sm"
            placeholder={HIGH_RISK_PHRASE}
            value={props.phrase}
            onChange={(event) => props.onPhrase(event.target.value)}
            autoComplete="off"
          />
        ) : null}
      </Panel>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onProposal}>
          Request unsigned quote
        </button>
        <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onPaper}>
          Paper fill at mark
        </button>
      </div>
      <Panel title="Latest Jupiter proposal">
        {props.desk.proposals.length === 0 ? (
          <p className="text-sm text-muted">None yet. A proposal is not a fill and is never broadcast from this desk.</p>
        ) : (
          props.desk.proposals.map((proposal) => (
            <article key={proposal.id} className="mb-3 last:mb-0">
              <p className="text-sm">{proposal.status}</p>
              <p className="mt-1 text-sm text-muted">{proposal.detail}</p>
              {proposal.txPreview ? (
                <p className="mt-1 break-all font-mono text-xs text-subtle">{proposal.txPreview}</p>
              ) : null}
            </article>
          ))
        )}
      </Panel>
    </>
  );
}

function Auto({
  desk,
  draft,
  setDraft,
  pending,
  run,
}: {
  desk: DeskView;
  draft: Policy | null;
  setDraft: (policy: Policy) => void;
  pending: boolean;
  run: (fn: () => Promise<DeskView>) => void;
}) {
  const policy = draft ?? desk.policy;
  return (
    <>
      <Panel title="Engine">
        <p className="text-sm">{desk.authorization}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className={primaryBtn} disabled={pending || policy.emergency} onClick={() => run(() => startAutopilot())}>
            Start paper
          </button>
          <button type="button" className={quietBtn} disabled={pending} onClick={() => run(() => stopAutopilot())}>
            Stop entries
          </button>
          <button type="button" className={dangerBtn} disabled={pending} onClick={() => run(() => tripEmergency())}>
            Emergency
          </button>
          <button type="button" className={quietBtn} disabled={pending || !policy.emergency} onClick={() => run(() => liftEmergency())}>
            Clear emergency
          </button>
        </div>
        <button type="button" className={`${quietBtn} mt-2 w-full`} disabled={pending || desk.positions.length === 0} onClick={() => run(() => flattenBook())}>
          Flatten paper book
        </button>
        <p className="mt-3 text-xs text-muted">
          Stops and liquidation exits still run while entries are stopped. Emergency blocks new risk and refuses automatic reopening. Nothing here signs a Solana transaction.
        </p>
      </Panel>
      <Panel title="Strategies">
        <div className="flex flex-col gap-2">
          {STRATEGY_CATALOG.map((strategy) => (
            <button
              key={strategy.id}
              type="button"
              aria-pressed={policy.strategies[strategy.id]}
              onClick={() => setDraft({ ...policy, strategies: { ...policy.strategies, [strategy.id]: !policy.strategies[strategy.id] } })}
              className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-line bg-bg px-3 py-2 text-left"
            >
              <span>
                <span className="block text-sm">{strategy.name}</span>
                <span className="block text-xs text-subtle">{strategy.summary}</span>
              </span>
              <span className={policy.strategies[strategy.id] ? "text-accent" : "text-subtle"}>
                {policy.strategies[strategy.id] ? "On" : "Off"}
              </span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Authorized markets">
        <div className="grid grid-cols-3 gap-2">
          {(["SOL", "ETH", "BTC"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={policy.markets[item]}
              onClick={() => setDraft({ ...policy, markets: { ...policy.markets, [item]: !policy.markets[item] } })}
              className={`h-11 rounded-md border text-sm ${policy.markets[item] ? "border-accent text-accent" : "border-line text-subtle"}`}
            >
              {item}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Reopen">
        <div className="grid grid-cols-2 gap-2">
          {(["off", "conditional"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setDraft({ ...policy, reopen: item })}
              className={`h-11 rounded-md border text-sm ${policy.reopen === item ? "border-accent text-accent" : "border-line"}`}
            >
              {item === "off" ? "Do not reopen" : "After targets"}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">A stop, liquidation, or emergency never reopens inside the same authorization.</p>
      </Panel>
      <button
        type="button"
        className={primaryBtn}
        disabled={pending}
        onClick={() => run(() => updatePolicy({ data: { strategies: policy.strategies, markets: policy.markets, reopen: policy.reopen } }))}
      >
        Save autopilot
      </button>
    </>
  );
}

function Signals({ desk }: { desk: DeskView }) {
  const rows = desk.signals.filter((row) => row.asset === "SOL" || desk.policy.markets[row.asset] || row.actionable);
  const shown = rows.length ? rows : desk.signals;
  return (
    <Panel title="Deterministic reads">
      <p className="mb-3 text-xs text-muted">
        The ensemble is code, not a chat command. External text cannot open a position. Version 1.0.0.
      </p>
      <div className="flex flex-col gap-2">
        {shown.map((row) => (
          <article key={`${row.asset}-${row.strategy}`} className="rounded-lg border border-line bg-bg p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm">
                {row.asset} · {row.name}
              </p>
              <p className={row.strategy === "ai" ? "text-xs text-ai" : "text-xs text-subtle"}>
                {row.side} · {(row.confidence * 100).toFixed(0)}%
              </p>
            </div>
            <p className="mt-1 text-sm text-muted">{row.reason}</p>
            <p className="mt-1 text-xs text-subtle">{row.decision}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function Stats({
  desk,
  asset,
  pending,
  onRun,
}: {
  desk: DeskView;
  asset: Asset;
  pending: boolean;
  onRun: (strategy: StrategyId) => void;
}) {
  const series = desk.series[asset] ?? [];
  return (
    <>
      <Panel title={`${asset} reference close`}>
        {series.length < 2 ? (
          <p className="text-sm text-muted">Waiting for 15m candles.</p>
        ) : (
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <XAxis dataKey="t" hide />
                <YAxis hide domain={["auto", "auto"]} />
                <Tooltip
                  formatter={(value) => price(Number(value))}
                  labelFormatter={() => asset}
                  contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-line)", borderRadius: 12 }}
                />
                <Area dataKey="c" stroke="var(--color-accent)" fill="var(--color-accent)" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>
      <Panel title="Paper equity">
        {desk.equity.length < 2 ? (
          <p className="text-sm text-muted">Equity prints after the first ticks.</p>
        ) : (
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={desk.equity}>
                <XAxis dataKey="t" hide />
                <YAxis hide domain={["auto", "auto"]} />
                <Tooltip formatter={(value) => money(Number(value))} contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-line)", borderRadius: 12 }} />
                <Area dataKey="e" stroke="var(--color-up)" fill="var(--color-up)" fillOpacity={0.12} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>
      <Panel title="Closed paper trades">
        {desk.performance.length === 0 ? (
          <p className="text-sm text-muted">No closed paper trades yet.</p>
        ) : (
          desk.performance.map((row) => (
            <p key={row.strategy} className="flex justify-between gap-3 text-sm">
              <span>{row.strategy}</span>
              <span className={`font-mono tabular-nums ${tone(row.pnl)}`}>
                {row.wins}/{row.trades} · {money(row.pnl)}
              </span>
            </p>
          ))
        )}
      </Panel>
      <Panel title="Historical drill">
        <p className="mb-3 text-sm text-muted">Walks stored 15m candles. This is not a promise about the next session.</p>
        <button type="button" className={quietBtn} disabled={pending} onClick={() => onRun("trend")}>
          Backtest trend on {asset}
        </button>
        {desk.backtest ? (
          <p className="mt-3 text-sm">
            {desk.backtest.strategy} {desk.backtest.asset}: {desk.backtest.wins}/{desk.backtest.trades} wins,{" "}
            {money(desk.backtest.pnl)}, max drawdown {desk.backtest.maxDrawdownPct.toFixed(1)}%. Source {desk.backtest.source}.
          </p>
        ) : null}
      </Panel>
    </>
  );
}

function WalletView({
  desk,
  value,
  pending,
  onChange,
  onSave,
}: {
  desk: DeskView;
  value: string;
  pending: boolean;
  onChange: (value: string) => void;
  onSave: (address: string | null) => void;
}) {
  return (
    <>
      <Panel title="Watch address">
        <p className="mb-3 text-sm text-muted">
          Public address only. This desk reads Jupiter positions for it. It cannot sign, and it will reject anything that looks like a seed phrase.
        </p>
        <input
          className="h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm"
          value={value}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Solana public address"
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className={primaryBtn} disabled={pending} onClick={() => onSave(value.trim() || null)}>
            Save address
          </button>
          <button type="button" className={quietBtn} disabled={pending} onClick={() => onSave(null)}>
            Clear
          </button>
        </div>
      </Panel>
      <Panel title="Jupiter positions">
        <p className="text-sm text-muted">{desk.jupiterPositions.detail}</p>
        <div className="mt-3 flex flex-col gap-2">
          {desk.jupiterPositions.rows.map((row, index) => (
            <p key={`${row.asset}-${index}`} className="font-mono text-xs text-fg">
              {row.asset} {row.side} · {row.leverage}x · size {row.sizeUsd} · pnl {row.pnl}
            </p>
          ))}
        </div>
      </Panel>
      <Panel title="Automation signer">
        <p className="text-sm text-down">Blocked</p>
        <p className="mt-2 text-sm text-muted">{desk.blockReason}</p>
      </Panel>
    </>
  );
}

function Setup({
  desk,
  draft,
  setDraft,
  pending,
  run,
}: {
  desk: DeskView;
  draft: Policy | null;
  setDraft: (policy: Policy) => void;
  pending: boolean;
  run: (fn: () => Promise<DeskView>) => void;
}) {
  const policy = draft ?? desk.policy;
  const [phrase, setPhrase] = useState("");
  function setNumber<K extends keyof Policy>(key: K, value: number) {
    setDraft({ ...policy, [key]: value });
  }
  return (
    <>
      <Panel title="Risk limits">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NumberField label="Autopilot leverage cap" value={policy.leverageLimit} onChange={(n) => setNumber("leverageLimit", n)} />
          <NumberField label="Collateral limit" value={policy.collateralLimitUsd} onChange={(n) => setNumber("collateralLimitUsd", n)} />
          <NumberField label="Daily loss limit" value={policy.dailyLossLimitUsd} onChange={(n) => setNumber("dailyLossLimitUsd", n)} />
          <NumberField label="Weekly loss limit" value={policy.weeklyLossLimitUsd} onChange={(n) => setNumber("weeklyLossLimitUsd", n)} />
          <NumberField label="Max open positions" value={policy.maxOpenPositions} onChange={(n) => setNumber("maxOpenPositions", n)} />
          <NumberField label="Max market exposure" value={policy.maxMarketExposureUsd} onChange={(n) => setNumber("maxMarketExposureUsd", n)} />
          <NumberField label="Max drawdown %" value={policy.maxDrawdownPct} onChange={(n) => setNumber("maxDrawdownPct", n)} />
          <NumberField label="Max consecutive losses" value={policy.maxConsecutiveLosses} onChange={(n) => setNumber("maxConsecutiveLosses", n)} />
          <NumberField label="Max slippage bps" value={policy.maxSlippageBps} onChange={(n) => setNumber("maxSlippageBps", n)} />
          <NumberField label="Min 24h volume" value={policy.minLiquidityUsd} onChange={(n) => setNumber("minLiquidityUsd", n)} />
          <NumberField label="Max trades per day" value={policy.maxDailyTrades} onChange={(n) => setNumber("maxDailyTrades", n)} />
        </div>
        <p className="mt-3 text-xs text-muted">
          Autopilot leverage saves between 1.1x and 10x. 250x stays on the manual ticket and still needs the phrase. Default book is {money(policy.paperEquitySeed)} of paper cash.
        </p>
        <label className="mt-3 block text-xs text-subtle" htmlFor="phrase">
          High-risk phrase
        </label>
        <input
          id="phrase"
          className="mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 text-sm"
          value={phrase}
          placeholder={HIGH_RISK_PHRASE}
          onChange={(event) => setPhrase(event.target.value)}
          autoComplete="off"
        />
        <p className="mt-2 text-xs text-subtle">
          {policy.highRiskConfirmedAt ? `Confirmed ${clock(policy.highRiskConfirmedAt)}.` : "Not confirmed."}
        </p>
      </Panel>
      <button
        type="button"
        className={primaryBtn}
        disabled={pending}
        onClick={() =>
          run(() =>
            updatePolicy({
              data: {
                leverageLimit: policy.leverageLimit,
                collateralLimitUsd: policy.collateralLimitUsd,
                dailyLossLimitUsd: policy.dailyLossLimitUsd,
                weeklyLossLimitUsd: policy.weeklyLossLimitUsd,
                maxOpenPositions: policy.maxOpenPositions,
                maxMarketExposureUsd: policy.maxMarketExposureUsd,
                maxDrawdownPct: policy.maxDrawdownPct,
                maxConsecutiveLosses: policy.maxConsecutiveLosses,
                maxSlippageBps: policy.maxSlippageBps,
                minLiquidityUsd: policy.minLiquidityUsd,
                maxDailyTrades: policy.maxDailyTrades,
                advancedLeverageAuthorized: policy.leverageLimit > 3,
                highRiskPhrase: phrase || undefined,
              },
            }),
          )
        }
      >
        Save limits
      </button>
      <Panel title="What this build will not do">
        <p className="text-sm text-muted">
          It will not ask for a seed phrase, store a private key, broadcast a transaction, or describe paper results as live profit. Funding, custody, and Cloud Run hosting are outside this deployment.
        </p>
      </Panel>
    </>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block text-xs text-subtle">
      {label}
      <input
        inputMode="decimal"
        className="mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm text-fg"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
