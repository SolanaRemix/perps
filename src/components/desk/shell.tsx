import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeftRight,
  House,
  Settings,
  Shield,
  Wallet,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  closeAll,
  closeOne,
  getDesk,
  liftEmergency,
  protectPosition,
  quoteFee,
  requestProposal,
  runBacktest,
  saveFees,
  saveWallet,
  setProvider,
  startAutopilot,
  stopAutopilot,
  submitSignature,
  testProvider,
  tripEmergency,
  updatePolicy,
  verifyFee,
} from "@/lib/gods/api";
import { STRATEGY_CATALOG } from "@/lib/gods/strategies";
import {
  HIGH_RISK_PHRASE,
  type Asset,
  type DeskView,
  type Policy,
  type Side,
  type StrategyId,
} from "@/lib/gods/types";

type Tab = "home" | "trade" | "auto" | "capital" | "system";

const TABS: { id: Tab; label: string; icon: typeof House }[] = [
  { id: "home", label: "Desk", icon: House },
  { id: "trade", label: "Trade", icon: ArrowLeftRight },
  { id: "auto", label: "Auto", icon: Activity },
  { id: "capital", label: "Capital", icon: Shield },
  { id: "system", label: "System", icon: Settings },
];

function money(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function price(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return "—";
  const digits = n >= 1000 ? 1 : n >= 1 ? 2 : 4;
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}

function tone(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n) || n === 0) return "text-fg";
  return n > 0 ? "text-up" : "text-down";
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

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="text-muted">{label}</span>
      <input
        className="mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-fg"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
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
  const [signature, setSignature] = useState("");
  const [orderId, setOrderId] = useState("");
  const [feeSig, setFeeSig] = useState("");
  const [feeRef, setFeeRef] = useState("");
  const [draft, setDraft] = useState<Policy | null>(null);

  useEffect(() => {
    let stop = false;
    const pull = () => {
      getDesk()
        .then((next) => {
          if (stop) return;
          setDesk(next);
          setError(null);
          setDraft((prev) => prev ?? next.policy);
          if (!orderId && next.executions[0]) setOrderId(next.executions[0].id);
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
  }, [orderId]);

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

  const market = desk?.markets.find((row) => row.asset === asset);
  const policy = draft ?? desk?.policy ?? null;

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-mono text-xs text-subtle">Solana mainnet · JLP</p>
            <h1 className="text-lg font-semibold tracking-tight">Jupiter Gods</h1>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-accent">Mainnet</span>
            <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-warn">Live blocked</span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-4 pb-28">
        {error ? (
          <p className="rounded-xl border border-down/40 bg-surface px-4 py-3 text-sm text-down">{error}</p>
        ) : null}
        {!desk ? (
          <p className="text-sm text-muted">Reading Jupiter mainnet. No simulated book.</p>
        ) : (
          <>
            <p className="rounded-xl border border-warn/40 bg-surface px-4 py-3 text-sm text-warn">
              {desk.blockReason}
            </p>
            {tab === "home" ? <Home desk={desk} /> : null}
            {tab === "trade" && policy ? (
              <Trade
                desk={desk}
                asset={asset}
                side={side}
                collateral={collateral}
                leverage={leverage}
                phrase={phrase}
                market={market}
                pending={pending}
                setAsset={setAsset}
                setSide={setSide}
                setCollateral={setCollateral}
                setLeverage={setLeverage}
                setPhrase={setPhrase}
                onQuote={() =>
                  void run(() =>
                    requestProposal({
                      data: { asset, side, collateralUsd: collateral, leverage, highRiskPhrase: phrase },
                    }),
                  )
                }
                onClose={() => void run(() => closeAll())}
              />
            ) : null}
            {tab === "auto" && policy ? (
              <Auto
                desk={desk}
                policy={policy}
                pending={pending}
                onStart={() => void run(() => startAutopilot())}
                onStop={() => void run(() => stopAutopilot())}
                onEmergency={() => void run(() => tripEmergency())}
                onClear={() => void run(() => liftEmergency())}
                onToggle={(id) =>
                  setDraft({ ...policy, strategies: { ...policy.strategies, [id]: !policy.strategies[id] } })
                }
                onSave={() => void run(() => updatePolicy({ data: { strategies: policy.strategies, reopen: policy.reopen } }))}
                onReopen={(reopen) => setDraft({ ...policy, reopen })}
              />
            ) : null}
            {tab === "capital" && policy ? (
              <Capital
                desk={desk}
                policy={policy}
                pending={pending}
                setPolicy={setDraft}
                onSave={() => void run(() => updatePolicy({ data: policy }))}
                onClose={(id) => void run(() => closeOne({ data: { positionPubkey: id } }))}
                onProtect={(id, requestType) =>
                  void run(() =>
                    protectPosition({
                      data: {
                        positionPubkey: id,
                        requestType,
                        triggerPriceUsd: market?.price ? market.price * (requestType === "tp" ? 1.03 : 0.97) : 1,
                      },
                    }),
                  )
                }
              />
            ) : null}
            {tab === "system" ? (
              <System
                desk={desk}
                pending={pending}
                walletInput={walletInput}
                setWalletInput={setWalletInput}
                signature={signature}
                setSignature={setSignature}
                orderId={orderId}
                setOrderId={setOrderId}
                feeRef={feeRef}
                setFeeRef={setFeeRef}
                feeSig={feeSig}
                setFeeSig={setFeeSig}
                onWallet={() => void run(() => saveWallet({ data: { address: walletInput || null } }))}
                onClearWallet={() => void run(() => saveWallet({ data: { address: null } }))}
                onConfirm={() => void run(() => submitSignature({ data: { orderId, signature } }))}
                onProvider={(id, enabled) => void run(() => setProvider({ data: { id, enabled } }))}
                onTest={(id) => void run(() => testProvider({ data: { id } }))}
                onFees={(patch) => void run(() => saveFees({ data: patch }))}
                onQuote={() => void run(() => quoteFee())}
                onVerify={() => void run(() => verifyFee({ data: { reference: feeRef, signature: feeSig } }))}
                onStudy={() => void run(() => runBacktest({ data: { asset, strategy: "trend" } }))}
              />
            ) : null}
          </>
        )}
      </main>

      <nav className="nav-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-3xl grid-cols-5">
          {TABS.map((item) => {
            const Icon = item.icon;
            const on = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`flex h-14 flex-col items-center justify-center gap-1 text-xs ${on ? "text-accent" : "text-muted"}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={18} />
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
  const sol = desk.markets.find((row) => row.asset === "SOL");
  const chart = (desk.series.SOL ?? []).map((point) => ({ t: point.t, c: point.c }));
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Panel title="Authorized capital">
          <p className="font-mono text-2xl">{money(desk.capital.authorizedUsd)}</p>
          <p className="mt-1 text-xs text-subtle">Hard limit. Not a wallet balance.</p>
        </Panel>
        <Panel title="Available">
          <p className="font-mono text-2xl">{money(desk.capital.availableUsd)}</p>
          <p className="mt-1 text-xs text-subtle">Allocated {money(desk.capital.allocatedUsd)}</p>
        </Panel>
        <Panel title="Unrealized">
          <p className={`font-mono text-2xl ${tone(desk.capital.unrealizedUsd)}`}>{money(desk.capital.unrealizedUsd)}</p>
          <p className="mt-1 text-xs text-subtle">From Jupiter only</p>
        </Panel>
        <Panel title="Realized">
          <p className={`font-mono text-2xl ${tone(desk.capital.realizedUsd)}`}>{money(desk.capital.realizedUsd)}</p>
          <p className="mt-1 text-xs text-subtle">Reconciled closes only</p>
        </Panel>
      </div>
      <Panel title="SOL reference">
        <div className="mb-3 flex items-end justify-between">
          <p className="font-mono text-3xl">{price(sol?.price)}</p>
          <p className={tone(sol?.change24h)}>{sol?.change24h == null ? "—" : `${sol.change24h.toFixed(2)}%`}</p>
        </div>
        <div className="h-36">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chart}>
              <XAxis dataKey="t" hide />
              <YAxis hide domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-line)",
                  borderRadius: 12,
                  color: "var(--color-fg)",
                }}
                labelFormatter={() => "15m"}
              />
              <Area dataKey="c" stroke="var(--color-accent)" fill="var(--color-accent)" fillOpacity={0.16} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-subtle">
          {sol?.agreement === "agree" ? "Mark agrees with the reference close." : "Waiting for two agreeing sources."}{" "}
          Pool long {money(sol?.longLiquidityUsd)} · short {money(sol?.shortLiquidityUsd)}
        </p>
      </Panel>
      <Panel title="Markets">
        <div className="flex flex-col gap-3">
          {desk.markets.map((row) => (
            <div key={row.asset} className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">{row.asset}</p>
                <p className="text-xs text-subtle">{row.tradeable ? "Tradeable on quote" : "Not tradeable right now"}</p>
              </div>
              <div className="text-right">
                <p className="font-mono">{price(row.price)}</p>
                <p className="text-xs text-subtle">{row.agreement}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Latest execution">
        {desk.executions[0] ? (
          <div>
            <p className="font-medium">{desk.executions[0].status}</p>
            <p className="mt-1 text-sm text-muted">{desk.executions[0].detail}</p>
          </div>
        ) : (
          <p className="text-sm text-muted">No execution record yet.</p>
        )}
      </Panel>
    </>
  );
}

function Trade(props: {
  desk: DeskView;
  asset: Asset;
  side: Side;
  collateral: number;
  leverage: number;
  phrase: string;
  market: DeskView["markets"][number] | undefined;
  pending: boolean;
  setAsset: (asset: Asset) => void;
  setSide: (side: Side) => void;
  setCollateral: (value: number) => void;
  setLeverage: (value: number) => void;
  setPhrase: (value: string) => void;
  onQuote: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <Panel title="Trade ticket">
        <p className="mb-3 text-sm text-muted">
          Builds an unsigned Jupiter transaction after the risk engine passes. It does not fill, broadcast, or invent a position.
        </p>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {(["SOL", "ETH", "BTC"] as const).map((id) => (
            <button
              key={id}
              type="button"
              className={props.asset === id ? primaryBtn : quietBtn}
              onClick={() => props.setAsset(id)}
            >
              {id}
            </button>
          ))}
        </div>
        <div className="mb-3 grid grid-cols-2 gap-2">
          <button type="button" className={props.side === "long" ? primaryBtn : quietBtn} onClick={() => props.setSide("long")}>
            Long
          </button>
          <button type="button" className={props.side === "short" ? dangerBtn : quietBtn} onClick={() => props.setSide("short")}>
            Short
          </button>
        </div>
        <div className="grid gap-3">
          <Field label="Collateral USD" value={props.collateral} onChange={props.setCollateral} />
          <Field label="Leverage" value={props.leverage} onChange={props.setLeverage} />
          <label className="block text-sm">
            <span className="text-muted">Phrase for leverage above 5x</span>
            <input
              className="mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 text-fg"
              value={props.phrase}
              placeholder={HIGH_RISK_PHRASE}
              onChange={(event) => props.setPhrase(event.target.value)}
            />
          </label>
        </div>
        <p className="my-3 text-xs text-subtle">
          Mark {price(props.market?.price)} · open fee {props.market?.openFeePercent ?? "—"}% · max impact shown by the pool, not estimated here as a fill.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onQuote}>
            Build unsigned tx
          </button>
          <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onClose}>
            Build close-all
          </button>
        </div>
      </Panel>
      <Panel title="Execution chain">
        <ol className="flex flex-col gap-2 text-sm text-muted">
          {props.desk.executions.map((row) => (
            <li key={row.id} className="rounded-lg border border-line bg-bg px-3 py-2">
              <p className="font-medium text-fg">{row.status}</p>
              <p>{row.detail}</p>
              {row.txPreview ? <p className="mt-1 font-mono text-xs text-subtle">{row.txPreview}</p> : null}
              {row.signature ? <p className="mt-1 font-mono text-xs">sig {row.signature.slice(0, 12)}…</p> : null}
            </li>
          ))}
          {props.desk.executions.length === 0 ? <li>Nothing has been built.</li> : null}
        </ol>
      </Panel>
    </>
  );
}

function Auto(props: {
  desk: DeskView;
  policy: Policy;
  pending: boolean;
  onStart: () => void;
  onStop: () => void;
  onEmergency: () => void;
  onClear: () => void;
  onToggle: (id: StrategyId) => void;
  onSave: () => void;
  onReopen: (value: "off" | "conditional") => void;
}) {
  return (
    <>
      <Panel title="Autopilot">
        <p className="mb-3 text-sm text-muted">{props.desk.authorization}</p>
        <p className="mb-3 text-sm text-muted">
          The worker keeps running after this tab closes. It can approve a risk intent and ask Jupiter for an unsigned transaction. It cannot sign.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onStart}>
            Arm signals
          </button>
          <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onStop}>
            Stop entries
          </button>
          <button type="button" className={dangerBtn} disabled={props.pending} onClick={props.onEmergency}>
            Emergency
          </button>
          <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onClear}>
            Clear emergency
          </button>
        </div>
      </Panel>
      <Panel title="Strategies">
        <div className="flex flex-col gap-2">
          {STRATEGY_CATALOG.map((row) => (
            <button
              key={row.id}
              type="button"
              className="flex items-center justify-between rounded-lg border border-line bg-bg px-3 py-3 text-left"
              onClick={() => props.onToggle(row.id)}
            >
              <span>
                <span className="block text-sm font-medium">{row.name}</span>
                <span className="block text-xs text-subtle">{row.summary}</span>
              </span>
              <span className={props.policy.strategies[row.id] ? "text-accent" : "text-subtle"}>
                {props.policy.strategies[row.id] ? "On" : "Off"}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className={props.policy.reopen === "off" ? primaryBtn : quietBtn} onClick={() => props.onReopen("off")}>
            Reopen off
          </button>
          <button
            type="button"
            className={props.policy.reopen === "conditional" ? primaryBtn : quietBtn}
            onClick={() => props.onReopen("conditional")}
          >
            Conditional
          </button>
        </div>
        <button type="button" className={`${primaryBtn} mt-3 w-full`} disabled={props.pending} onClick={props.onSave}>
          Save autopilot
        </button>
      </Panel>
      <Panel title="Signals">
        <div className="flex flex-col gap-3">
          {props.desk.signals.filter((row) => row.actionable || row.side !== "flat").slice(0, 8).map((row) => (
            <div key={`${row.asset}-${row.strategy}`}>
              <p className="text-sm font-medium">
                {row.asset} · {row.name} · {row.side}
              </p>
              <p className="text-xs text-subtle">{row.decision}</p>
            </div>
          ))}
          {props.desk.signals.length === 0 ? <p className="text-sm text-muted">Waiting for the first tick.</p> : null}
        </div>
      </Panel>
    </>
  );
}

function Capital(props: {
  desk: DeskView;
  policy: Policy;
  pending: boolean;
  setPolicy: (policy: Policy) => void;
  onSave: () => void;
  onClose: (id: string) => void;
  onProtect: (id: string, kind: "tp" | "sl") => void;
}) {
  const set = (patch: Partial<Policy>) => props.setPolicy({ ...props.policy, ...patch });
  return (
    <>
      <Panel title="Your hard limits">
        <p className="mb-3 text-sm text-muted">
          The model cannot raise these. Account balance is not treated as authorized capital. Admin fee changes do not touch this number.
        </p>
        <div className="grid gap-3">
          <Field label="Maximum trading capital" value={props.policy.maxTradingCapitalUsd} onChange={(value) => set({ maxTradingCapitalUsd: value })} />
          <Field label="Max collateral per position" value={props.policy.maxCollateralPerPositionUsd} onChange={(value) => set({ maxCollateralPerPositionUsd: value })} />
          <Field label="Max total collateral" value={props.policy.collateralLimitUsd} onChange={(value) => set({ collateralLimitUsd: value })} />
          <Field label="Autopilot leverage cap (max 10)" value={props.policy.leverageLimit} onChange={(value) => set({ leverageLimit: value })} />
          <Field label="Daily loss" value={props.policy.dailyLossLimitUsd} onChange={(value) => set({ dailyLossLimitUsd: value })} />
          <Field label="Weekly loss" value={props.policy.weeklyLossLimitUsd} onChange={(value) => set({ weeklyLossLimitUsd: value })} />
          <Field label="Max drawdown %" value={props.policy.maxDrawdownPct} onChange={(value) => set({ maxDrawdownPct: value })} />
          <Field label="Min liquidation distance %" value={props.policy.minLiquidationDistancePct} onChange={(value) => set({ minLiquidationDistancePct: value })} />
          <Field label="Max slippage bps" value={props.policy.maxSlippageBps} onChange={(value) => set({ maxSlippageBps: value })} />
          <Field label="Cooldown after close, minutes" value={props.policy.cooldownAfterCloseMinutes} onChange={(value) => set({ cooldownAfterCloseMinutes: value })} />
          <Field label="Cooldown after loss, minutes" value={props.policy.cooldownAfterLossMinutes} onChange={(value) => set({ cooldownAfterLossMinutes: value })} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["SOL", "ETH", "BTC"] as const).map((id) => (
            <button
              key={id}
              type="button"
              className={props.policy.markets[id] ? primaryBtn : quietBtn}
              onClick={() => set({ markets: { ...props.policy.markets, [id]: !props.policy.markets[id] } })}
            >
              {id} {props.policy.markets[id] ? "approved" : "off"}
            </button>
          ))}
        </div>
        <button type="button" className={`${primaryBtn} mt-3 w-full`} disabled={props.pending} onClick={props.onSave}>
          Save capital limits
        </button>
      </Panel>
      <Panel title="Live Jupiter positions">
        <p className="mb-3 text-xs text-subtle">{props.desk.capital.source}</p>
        {props.desk.positions.length === 0 ? (
          <p className="text-sm text-muted">No open Jupiter position for the watch address.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {props.desk.positions.map((row) => (
              <div key={row.id} className="rounded-lg border border-line bg-bg p-3">
                <p className="font-medium">
                  {row.side} {row.asset} · {row.leverage}x
                </p>
                <p className="text-sm text-muted">
                  Size {money(row.sizeUsd)} · collateral {money(row.collateralUsd)} · uPnL {money(row.unrealizedUsd)}
                </p>
                <p className="text-xs text-subtle">
                  Liq {price(row.liquidationPrice)} · distance {row.distancePct == null ? "—" : `${row.distancePct.toFixed(2)}%`} · {row.tpsl}
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <button type="button" className={quietBtn} onClick={() => props.onProtect(row.id, "sl")}>
                    Stop tx
                  </button>
                  <button type="button" className={quietBtn} onClick={() => props.onProtect(row.id, "tp")}>
                    Target tx
                  </button>
                  <button type="button" className={dangerBtn} onClick={() => props.onClose(row.id)}>
                    Close tx
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}

function System(props: {
  desk: DeskView;
  pending: boolean;
  walletInput: string;
  setWalletInput: (value: string) => void;
  signature: string;
  setSignature: (value: string) => void;
  orderId: string;
  setOrderId: (value: string) => void;
  feeRef: string;
  setFeeRef: (value: string) => void;
  feeSig: string;
  setFeeSig: (value: string) => void;
  onWallet: () => void;
  onClearWallet: () => void;
  onConfirm: () => void;
  onProvider: (id: string, enabled: boolean) => void;
  onTest: (id: string) => void;
  onFees: (patch: { planName?: string; monthlyUsd?: number; tradingFeeBps?: number; treasury?: string | null }) => void;
  onQuote: () => void;
  onVerify: () => void;
  onStudy: () => void;
}) {
  const [plan, setPlan] = useState(props.desk.billing.planName);
  const [monthly, setMonthly] = useState(props.desk.billing.monthlyUsd);
  const [bps, setBps] = useState(props.desk.billing.tradingFeeBps);
  const [treasury, setTreasury] = useState(props.desk.billing.treasury ?? "");
  return (
    <>
      <Panel title="Wallet">
        <div className="mb-2 flex items-center gap-2 text-sm">
          <Wallet size={16} />
          <span>{props.desk.custody.model}</span>
        </div>
        <p className="mb-3 text-sm text-muted">{props.desk.custody.disclosure}</p>
        <p className="mb-2 font-mono text-xs text-subtle">{props.desk.wallet.address ?? "No address saved"}</p>
        <input
          className="mb-3 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm text-fg"
          placeholder="Public address only"
          value={props.walletInput}
          onChange={(event) => props.setWalletInput(event.target.value)}
        />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onWallet}>
            Save address
          </button>
          <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onClearWallet}>
            Clear
          </button>
        </div>
      </Panel>
      <Panel title="Confirm a signature">
        <p className="mb-3 text-sm text-muted">
          Paste the mainnet signature after you sign. EXECUTED is set only when the chain succeeds and Jupiter's position book matches.
        </p>
        <input
          className="mb-2 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm"
          placeholder="Order id"
          value={props.orderId}
          onChange={(event) => props.setOrderId(event.target.value)}
        />
        <input
          className="mb-3 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm"
          placeholder="Transaction signature"
          value={props.signature}
          onChange={(event) => props.setSignature(event.target.value)}
        />
        <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onConfirm}>
          Verify on mainnet
        </button>
      </Panel>
      <Panel title="Providers">
        <div className="flex flex-col gap-3">
          {props.desk.providers.map((row) => (
            <div key={row.id} className="rounded-lg border border-line bg-bg p-3">
              <p className="font-medium">{row.name}</p>
              <p className="text-xs text-subtle">{row.description}</p>
              <p className="mt-1 text-xs">
                {row.status} · {row.detail}
              </p>
              <p className="mt-1 text-xs text-accent">
                <a href={row.docsUrl}>{row.docsUrl.replace("https://", "")}</a>
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" className={quietBtn} onClick={() => props.onProvider(row.id, !row.enabled)}>
                  {row.enabled ? "Disable" : "Enable"}
                </button>
                <button type="button" className={quietBtn} onClick={() => props.onTest(row.id)}>
                  Test
                </button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="SOL platform billing">
        <p className="mb-3 text-sm text-muted">{props.desk.billing.note}</p>
        {props.desk.billing.blocker ? <p className="mb-3 text-sm text-warn">{props.desk.billing.blocker}</p> : null}
        <div className="grid gap-3">
          <label className="text-sm text-muted">
            Plan
            <input className="mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 text-fg" value={plan} onChange={(event) => setPlan(event.target.value)} />
          </label>
          <Field label="Monthly platform fee USD" value={monthly} onChange={setMonthly} />
          <Field label="Platform trading fee bps" value={bps} onChange={setBps} />
          <label className="text-sm text-muted">
            Treasury public address
            <input className="mt-1 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-fg" value={treasury} onChange={(event) => setTreasury(event.target.value)} />
          </label>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            className={quietBtn}
            disabled={props.pending}
            onClick={() => props.onFees({ planName: plan, monthlyUsd: monthly, tradingFeeBps: bps, treasury: treasury || null })}
          >
            Save fees
          </button>
          <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onQuote}>
            Quote SOL
          </button>
        </div>
        <input
          className="mt-3 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm"
          placeholder="Payment reference"
          value={props.feeRef}
          onChange={(event) => props.setFeeRef(event.target.value)}
        />
        <input
          className="mt-2 h-11 w-full rounded-md border border-line bg-bg px-3 font-mono text-sm"
          placeholder="Payment signature"
          value={props.feeSig}
          onChange={(event) => props.setFeeSig(event.target.value)}
        />
        <button type="button" className={`${quietBtn} mt-2 w-full`} disabled={props.pending} onClick={props.onVerify}>
          Verify payment
        </button>
        <div className="mt-3 flex flex-col gap-2 text-xs text-subtle">
          {props.desk.billing.rows.map((row) => (
            <p key={row.id}>
              {row.status} · {row.detail}
            </p>
          ))}
        </div>
      </Panel>
      <Panel title="Admin boundary">
        <p className="text-sm text-muted">
          Fee edits apply to the next quote only. They cannot withdraw trading capital or grant signing authority. Emergency stop is the system halt. Worker {props.desk.worker.running ? "is alive" : "is down"} · last note {props.desk.worker.lastNote ?? "—"}.
        </p>
        <p className="mt-2 text-xs text-subtle">Jupiter {props.desk.provider.jupiter} · candles {props.desk.provider.candles} · {props.desk.provider.detail}</p>
      </Panel>
      <Panel title="Historical study">
        <p className="mb-3 text-sm text-muted">
          Walks stored candles. This is not a fill, not account P&L, and not a forecast.
        </p>
        {props.desk.study ? (
          <p className="mb-3 text-sm">
            {props.desk.study.strategy} on {props.desk.study.asset}: {props.desk.study.trades} study trades, {money(props.desk.study.pnl)}. Source {props.desk.study.source}.
          </p>
        ) : null}
        <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onStudy}>
          Run SOL trend study
        </button>
      </Panel>
      <Panel title="Events">
        {props.desk.events.slice(0, 6).map((row) => (
          <p key={row.id} className="mb-2 text-sm text-muted">
            {row.message}
          </p>
        ))}
      </Panel>
    </>
  );
}
