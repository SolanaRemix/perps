import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  House,
  Radio,
  Settings,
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
import {
  liquidationDistance,
  liquidationPrice,
  openFeeUsd,
  planningPrice,
  reviewEntry,
  type EntryRequest,
} from "@/lib/gods/risk";
import { balancedLimits } from "@/lib/gods/risk-profile";
import { STRATEGY_CATALOG } from "@/lib/gods/strategies";
import {
  HIGH_RISK_PHRASE,
  type Asset,
  type DeskView,
  type Policy,
  type Position,
  type Side,
  type StrategyId,
} from "@/lib/gods/types";

type Tab = "home" | "trade" | "auto" | "signal" | "stats" | "wallet" | "setup";

const TABS: { id: Tab; label: string; icon: typeof House }[] = [
  { id: "home", label: "Home", icon: House },
  { id: "trade", label: "Trade", icon: ArrowLeftRight },
  { id: "auto", label: "Auto", icon: Activity },
  { id: "signal", label: "Signal", icon: Radio },
  { id: "stats", label: "Stats", icon: BarChart3 },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "setup", label: "Setup", icon: Settings },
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
  "inline-flex h-11 items-center justify-center rounded-md border border-line bg-surface-2/80 px-4 text-sm font-medium text-fg disabled:opacity-40";
const dangerBtn =
  "inline-flex h-11 items-center justify-center rounded-md bg-down px-4 text-sm font-medium text-fg disabled:opacity-40";
const fieldClass =
  "mt-1 h-11 w-full rounded-md border border-line bg-bg/70 px-3 font-mono text-fg outline-none focus:border-accent";

function Panel({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="glass rounded-xl p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium text-muted">{title}</h2>
        {hint ? <p className="text-xs text-subtle">{hint}</p> : null}
      </div>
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
        className={fieldClass}
        inputMode="decimal"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function Stat({ label, value, detail, className }: { label: string; value: string; detail: string; className?: string }) {
  return (
    <div className="glass rounded-xl p-3">
      <p className="text-xs text-subtle">{label}</p>
      <p className={`mt-1 font-mono text-xl ${className ?? "text-fg"}`}>{value}</p>
      <p className="mt-1 text-xs text-muted">{detail}</p>
    </div>
  );
}

function bookPositions(rows: DeskView["positions"]): Position[] {
  return rows.flatMap((row) => {
    if (row.asset !== "SOL" && row.asset !== "ETH" && row.asset !== "BTC") return [];
    if (row.side !== "long" && row.side !== "short") return [];
    return [
      {
        id: row.id,
        asset: row.asset,
        side: row.side,
        leverage: row.leverage,
        collateralUsd: row.collateralUsd,
        sizeUsd: row.sizeUsd,
        entryPrice: row.entryPrice,
        stopPrice: row.stopPrice ?? row.entryPrice,
        targetPrice: row.targetPrice ?? row.entryPrice,
        liquidationPrice: row.liquidationPrice,
        strategy: "trend",
        openedAt: Date.parse(row.openedAt) || 0,
        deadline: 0,
        openFeeUsd: 0,
        idempotencyKey: row.id,
      },
    ];
  });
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
  const [slippageBps, setSlippageBps] = useState(30);
  const [phrase, setPhrase] = useState("");
  const [walletInput, setWalletInput] = useState("");
  const [signature, setSignature] = useState("");
  const [orderId, setOrderId] = useState("");
  const [feeSig, setFeeSig] = useState("");
  const [feeRef, setFeeRef] = useState("");
  const [draft, setDraft] = useState<Policy | null>(null);

  const [reload, setReload] = useState(0);

  useEffect(() => {
    let stop = false;
    let inflight = false;
    const pull = () => {
      if (inflight) return;
      inflight = true;
      getDesk()
        .then((next) => {
          if (stop) return;
          setDesk(next);
          setError(null);
          setDraft((prev) => prev ?? next.policy);
          setSlippageBps((prev) => (prev > 0 ? prev : next.policy.maxSlippageBps));
          if (!orderId && next.executions[0]) setOrderId(next.executions[0].id);
        })
        .catch((err: unknown) => {
          if (!stop) setError(err instanceof Error ? err.message : "Desk unavailable");
        })
        .finally(() => {
          inflight = false;
        });
    };
    pull();
    const timer = setInterval(pull, 12_000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [orderId, reload]);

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
    <div className="min-h-dvh text-fg">
      <header className="sticky top-0 z-20 border-b border-line/80 bg-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-mono text-xs tracking-wide text-subtle">JLP · Solana mainnet</p>
            <h1 className="text-lg font-semibold tracking-tight">Jupiter Gods</h1>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <span className="rounded-full border border-line bg-surface/70 px-3 py-1 text-xs text-accent">Mainnet marks</span>
            <span className="rounded-full border border-warn/40 bg-surface/70 px-3 py-1 text-xs text-warn">
              {desk?.liveExecution === "READY" ? "Live ready" : "Live blocked"}
            </span>
          </div>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 px-4 pb-3 md:flex">
          {TABS.map((item) => (
            <NavButton key={item.id} item={item} on={tab === item.id} onClick={() => setTab(item.id)} />
          ))}
        </nav>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 pb-28 md:pb-10">
        {error ? (
          <p className="rounded-xl border border-down/40 bg-surface/80 px-4 py-3 text-sm text-down">
            {error}
            <button type="button" className={`${quietBtn} mt-3`} onClick={() => setReload((value) => value + 1)}>
              Retry
            </button>
          </p>
        ) : null}
        {!desk || !policy ? (
          error ? null : (
            <p className="text-sm text-muted">Reading Jupiter mainnet. No simulated book is shown as an account.</p>
          )
        ) : (
          <>
            {tab === "home" ? (
              <Home desk={desk} onTrade={() => setTab("trade")} onKill={() => void run(() => tripEmergency())} />
            ) : null}
            {tab === "trade" ? (
              <Trade
                desk={desk}
                policy={policy}
                asset={asset}
                side={side}
                collateral={collateral}
                leverage={leverage}
                slippageBps={slippageBps}
                phrase={phrase}
                market={market}
                pending={pending}
                setAsset={setAsset}
                setSide={setSide}
                setCollateral={setCollateral}
                setLeverage={setLeverage}
                setSlippageBps={setSlippageBps}
                setPhrase={setPhrase}
                onQuote={() =>
                  void run(() =>
                    requestProposal({
                      data: { asset, side, collateralUsd: collateral, leverage, highRiskPhrase: phrase },
                    }),
                  )
                }
                onClose={() => void run(() => closeAll())}
                onCloseOne={(id) => void run(() => closeOne({ data: { positionPubkey: id } }))}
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
            {tab === "auto" ? (
              <Auto
                desk={desk}
                policy={policy}
                pending={pending}
                setPolicy={setDraft}
                onStart={() => void run(() => startAutopilot())}
                onStop={() => void run(() => stopAutopilot())}
                onEmergency={() => void run(() => tripEmergency())}
                onClear={() => void run(() => liftEmergency())}
                onToggle={(id) =>
                  setDraft({ ...policy, strategies: { ...policy.strategies, [id]: !policy.strategies[id] } })
                }
                onSave={() => void run(() => updatePolicy({ data: policy }))}
              />
            ) : null}
            {tab === "signal" ? <Signals desk={desk} /> : null}
            {tab === "stats" ? (
              <Stats desk={desk} pending={pending} onStudy={() => void run(() => runBacktest({ data: { asset, strategy: "trend" } }))} />
            ) : null}
            {tab === "wallet" ? (
              <WalletTab
                desk={desk}
                pending={pending}
                walletInput={walletInput}
                setWalletInput={setWalletInput}
                signature={signature}
                setSignature={setSignature}
                orderId={orderId}
                setOrderId={setOrderId}
                onWallet={() => void run(() => saveWallet({ data: { address: walletInput || null } }))}
                onClearWallet={() => void run(() => saveWallet({ data: { address: null } }))}
                onConfirm={() => void run(() => submitSignature({ data: { orderId, signature } }))}
              />
            ) : null}
            {tab === "setup" ? (
              <Setup
                desk={desk}
                pending={pending}
                feeRef={feeRef}
                setFeeRef={setFeeRef}
                feeSig={feeSig}
                setFeeSig={setFeeSig}
                onProvider={(id, enabled) => void run(() => setProvider({ data: { id, enabled } }))}
                onTest={(id) => void run(() => testProvider({ data: { id } }))}
                onFees={(patch) => void run(() => saveFees({ data: patch }))}
                onQuote={() => void run(() => quoteFee())}
                onVerify={() => void run(() => verifyFee({ data: { reference: feeRef, signature: feeSig } }))}
              />
            ) : null}
          </>
        )}
      </main>

      <nav className="nav-safe fixed inset-x-0 bottom-0 z-20 border-t border-line/80 bg-bg/80 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-7">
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
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function NavButton({
  item,
  on,
  onClick,
}: {
  item: (typeof TABS)[number];
  on: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm ${
        on ? "bg-accent text-accent-ink" : "text-muted hover:bg-surface"
      }`}
    >
      <Icon size={15} />
      {item.label}
    </button>
  );
}

function Home({ desk, onTrade, onKill }: { desk: DeskView; onTrade: () => void; onKill: () => void }) {
  const sol = desk.markets.find((row) => row.asset === "SOL");
  const chart = (desk.series.SOL ?? []).map((point) => ({ t: point.t, c: point.c }));
  return (
    <>
      <p className="rounded-xl border border-warn/40 bg-surface/70 px-4 py-3 text-sm text-warn">{desk.blockReason}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {desk.markets.map((row) => (
          <article key={row.asset} className="glass rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium">{row.asset}</p>
              <p className={`text-sm ${tone(row.change24h)}`}>
                {row.change24h == null ? "—" : `${row.change24h.toFixed(2)}%`}
              </p>
            </div>
            <p className="mt-2 font-mono text-3xl">{price(row.price)}</p>
            <p className="mt-2 text-xs text-subtle">
              {row.observedAt ? `Jupiter mark · ${row.agreement}` : "Mark unavailable"}
            </p>
            <p className="mt-1 text-xs text-muted">Vol {money(row.volume24h)} · max {row.maxLeverage}x</p>
          </article>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Authorized capital" value={money(desk.capital.authorizedUsd)} detail="Hard limit. Not wallet equity." />
        <Stat
          label="Account equity"
          value={
            !desk.wallet.address
              ? "No address"
              : desk.capital.account.verified && desk.capital.account.equityUsd != null
                ? money(desk.capital.account.equityUsd)
                : desk.capital.account.verified
                  ? "Flat"
                  : "Unavailable"
          }
          detail={desk.capital.account.label}
        />
        <Stat label="Authorized remainder" value={money(desk.capital.availableUsd)} detail="Inside your cap. Not free wallet cash." />
        <Stat label="Free cash" value="Not read" detail="Spot balances are not queried and are not shown as cash." />
        <Stat label="Locked margin" value={money(desk.capital.allocatedUsd)} detail="Open Jupiter collateral only." />
        <Stat
          label="Unrealized"
          value={money(desk.capital.unrealizedUsd)}
          detail={desk.capital.unrealizedUsd == null ? "No verified open book." : "From Jupiter positions."}
          className={tone(desk.capital.unrealizedUsd)}
        />
        <Stat
          label="Realized"
          value={money(desk.capital.realizedUsd)}
          detail="Reconciled closes only."
          className={tone(desk.capital.realizedUsd)}
        />
        <Stat
          label="Drawdown"
          value={
            desk.capital.drawdownPct == null
              ? desk.wallet.address
                ? "Unavailable"
                : "—"
              : `${desk.capital.drawdownPct.toFixed(2)}%`
          }
          detail={
            desk.wallet.address
              ? `Cap ${desk.policy.maxDrawdownPct}%. From reconciled loss only.`
              : "Needs a watch address. Not a failed read."
          }
        />
        <Stat
          label="Engine"
          value={desk.policy.emergency ? "Kill switch" : desk.policy.engine === "running" ? "Armed" : "Stopped"}
          detail={desk.worker.lastNote ?? "Worker note unavailable."}
        />
        <Stat label="Authorization" value={desk.custody.delegatedSigner} detail={desk.authorization} />
        <Stat
          label="Live execution"
          value={desk.liveExecution}
          detail="A passing simulation is still not a fill."
        />
      </div>
      <Panel title="SOL reference" hint={sol?.agreement === "agree" ? "Sources agree" : "Not dual-confirmed"}>
        <div className="h-40">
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
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-subtle">Pool long {money(sol?.longLiquidityUsd)} · short {money(sol?.shortLiquidityUsd)}</p>
          <button type="button" className={primaryBtn} onClick={onTrade}>
            Open ticket
          </button>
          <button type="button" className={dangerBtn} onClick={onKill}>
            Kill switch
          </button>
        </div>
      </Panel>
    </>
  );
}

function Trade(props: {
  desk: DeskView;
  policy: Policy;
  asset: Asset;
  side: Side;
  collateral: number;
  leverage: number;
  slippageBps: number;
  phrase: string;
  market: DeskView["markets"][number] | undefined;
  pending: boolean;
  setAsset: (asset: Asset) => void;
  setSide: (side: Side) => void;
  setCollateral: (value: number) => void;
  setLeverage: (value: number) => void;
  setSlippageBps: (value: number) => void;
  setPhrase: (value: string) => void;
  onQuote: () => void;
  onClose: () => void;
  onCloseOne: (id: string) => void;
  onProtect: (id: string, kind: "tp" | "sl") => void;
}) {
  const preview = useMemo(() => {
    const mark = props.market?.price ?? 0;
    const size = props.collateral * props.leverage;
    const entry = mark > 0 ? planningPrice(mark, props.side, props.slippageBps) : 0;
    const liq = entry > 0 ? liquidationPrice(entry, props.leverage, props.side) : 0;
    const distance = entry > 0 ? liquidationDistance(entry, liq, props.side) : 0;
    const fee = openFeeUsd(size);
    const observed = props.market?.observedAt ? Date.now() - Date.parse(props.market.observedAt) : 60_000;
    const referenceAge =
      props.market?.referencePrice == null ? null : props.market.agreement === "down" ? 50 * 60_000 : 0;
    const request: EntryRequest = {
      asset: props.asset,
      side: props.side,
      leverage: props.leverage,
      collateralUsd: props.collateral,
      slippageBps: props.slippageBps,
      markPrice: mark,
      volume24h: props.market?.volume24h ?? 0,
      referencePrice: props.market?.referencePrice ?? null,
      markAgeMs: Number.isFinite(observed) ? observed : 60_000,
      referenceAgeMs: referenceAge,
      markOk: props.market?.price != null && props.desk.provider.jupiter === "up",
      authorizedRemainingUsd: props.desk.capital.availableUsd,
      openPositions: props.desk.positions.length,
      assetExposureUsd: props.desk.positions
        .filter((row) => row.asset === props.asset)
        .reduce((sum, row) => sum + row.sizeUsd, 0),
      tradesToday: 0,
      mode: "manual",
    };
    const armed =
      props.phrase.trim() === HIGH_RISK_PHRASE
        ? { ...props.policy, highRiskConfirmedAt: props.policy.highRiskConfirmedAt ?? new Date(0).toISOString(), advancedLeverageAuthorized: true }
        : props.policy;
    const review = reviewEntry(armed, request, bookPositions(props.desk.positions));
    return { size, entry, liq, distance, fee, review };
  }, [props]);

  return (
    <>
      <Panel title="Trade ticket" hint="Unsigned until you sign elsewhere">
        <p className="mb-3 text-sm text-muted">
          Risk runs before Jupiter is asked for a transaction. Mainnet simulation runs before the unsigned transaction is stored. A passing simulation is not a fill. Broadcast stays blocked until a signature is confirmed and the position book matches.
        </p>
        <div className="mb-3 grid grid-cols-3 gap-2">
          {(["SOL", "ETH", "BTC"] as const).map((id) => (
            <button key={id} type="button" className={props.asset === id ? primaryBtn : quietBtn} onClick={() => props.setAsset(id)}>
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
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Collateral USD" value={props.collateral} onChange={props.setCollateral} />
          <Field label="Leverage" value={props.leverage} onChange={props.setLeverage} />
          <Field label="Slippage bps" value={props.slippageBps} onChange={props.setSlippageBps} />
        </div>
        <label className="mt-3 block text-sm">
          <span className="text-muted">Phrase for leverage above 5x</span>
          <input
            className={fieldClass}
            value={props.phrase}
            placeholder={HIGH_RISK_PHRASE}
            onChange={(event) => props.setPhrase(event.target.value)}
          />
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm lg:grid-cols-4">
          <Metric label="Planning price" value={price(preview.entry)} />
          <Metric label="Size" value={money(preview.size)} />
          <Metric label="Open fee est." value={money(preview.fee)} />
          <Metric label="Margin" value={money(props.collateral)} />
          <Metric label="Liquidation est." value={price(preview.liq)} />
          <Metric label="Liq distance" value={preview.entry > 0 ? `${(preview.distance * 100).toFixed(2)}%` : "—"} />
          <Metric label="Jupiter open fee" value={props.market?.openFeePercent == null ? "—" : `${props.market.openFeePercent}%`} />
          <Metric label="Risk" value={preview.review.ok ? "Passes preview" : "Blocked"} />
        </div>
        <p className="mt-3 text-xs text-subtle">
          Planning price applies your slippage cap to the Jupiter mark. It is not the executable quote.
        </p>
        {preview.review.reasons.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-1 text-sm text-warn">
            {preview.review.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-up">Preview checks passed. The server still re-checks before building a transaction.</p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className={primaryBtn} disabled={props.pending || !preview.review.ok} onClick={props.onQuote}>
            Build unsigned tx
          </button>
          <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onClose}>
            Build close-all
          </button>
        </div>
      </Panel>
      <Positions desk={props.desk} pending={props.pending} onClose={props.onCloseOne} onProtect={props.onProtect} />
      <Executions desk={props.desk} />
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-subtle">{label}</p>
      <p className="font-mono text-fg">{value}</p>
    </div>
  );
}

function Positions({
  desk,
  pending,
  onClose,
  onProtect,
}: {
  desk: DeskView;
  pending: boolean;
  onClose: (id: string) => void;
  onProtect: (id: string, kind: "tp" | "sl") => void;
}) {
  return (
    <Panel title="Jupiter positions" hint={desk.capital.source}>
      {desk.positions.length === 0 ? (
        <p className="text-sm text-muted">No open Jupiter position for the watch address. Nothing here is a paper fill.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {desk.positions.map((row) => (
            <div key={row.id} className="rounded-lg border border-line bg-bg/50 p-3">
              <p className="font-medium">
                {row.side} {row.asset} · {row.leverage}x
              </p>
              <p className="text-sm text-muted">
                Size {money(row.sizeUsd)} · margin {money(row.collateralUsd)} · uPnL {money(row.unrealizedUsd)}
              </p>
              <p className="text-xs text-subtle">
                Liq {price(row.liquidationPrice)} · distance {row.distancePct == null ? "—" : `${row.distancePct.toFixed(2)}%`} · {row.tpsl}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <button type="button" className={quietBtn} disabled={pending} onClick={() => onProtect(row.id, "sl")}>
                  Stop tx
                </button>
                <button type="button" className={quietBtn} disabled={pending} onClick={() => onProtect(row.id, "tp")}>
                  Target tx
                </button>
                <button type="button" className={dangerBtn} disabled={pending} onClick={() => onClose(row.id)}>
                  Close tx
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

function Executions({ desk }: { desk: DeskView }) {
  return (
    <Panel title="Transaction chain">
      <ol className="flex flex-col gap-2 text-sm text-muted">
        {desk.executions.map((row) => (
          <li key={row.id} className="rounded-lg border border-line bg-bg/50 px-3 py-2">
            <p className="font-medium text-fg">
              {row.status} · {row.kind}
            </p>
            <p>{row.detail}</p>
            {row.txPreview ? <p className="mt-1 font-mono text-xs text-subtle">{row.txPreview}</p> : null}
            {row.signature ? <p className="mt-1 font-mono text-xs">sig {row.signature.slice(0, 12)}…</p> : null}
          </li>
        ))}
        {desk.executions.length === 0 ? <li>Nothing has been built. An empty list is not a successful trade.</li> : null}
      </ol>
    </Panel>
  );
}

function Auto(props: {
  desk: DeskView;
  policy: Policy;
  pending: boolean;
  setPolicy: (policy: Policy) => void;
  onStart: () => void;
  onStop: () => void;
  onEmergency: () => void;
  onClear: () => void;
  onToggle: (id: StrategyId) => void;
  onSave: () => void;
}) {
  const set = (patch: Partial<Policy>) => props.setPolicy({ ...props.policy, ...patch });
  return (
    <>
      <Panel title="Autopilot" hint={props.desk.policy.engine}>
        <p className="mb-3 text-sm text-muted">{props.desk.authorization}</p>
        <p className="mb-3 text-sm text-muted">
          Arming approves signal intents only. The worker cannot sign, broadcast, or raise these limits.
          Balanced pilot is 0.5% of authorized capital, a 3x ceiling, and a 6% drawdown. It does not enable signing.
        </p>
        <button
          type="button"
          className={`${quietBtn} mb-3`}
          onClick={() =>
            set({
              ...balancedLimits(props.policy.maxTradingCapitalUsd),
              maxCollateralPerPositionUsd: Math.min(props.policy.maxCollateralPerPositionUsd, props.policy.maxTradingCapitalUsd),
            })
          }
        >
          Apply balanced pilot
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onStart}>
            Resume
          </button>
          <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onStop}>
            Pause
          </button>
          <button type="button" className={dangerBtn} disabled={props.pending} onClick={props.onEmergency}>
            Emergency stop
          </button>
          <button type="button" className={quietBtn} disabled={props.pending} onClick={props.onClear}>
            Clear emergency
          </button>
        </div>
      </Panel>
      <Panel title="Capital and risk limits">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Maximum capital" value={props.policy.maxTradingCapitalUsd} onChange={(value) => set({ maxTradingCapitalUsd: value })} />
          <Field label="Max position collateral" value={props.policy.maxCollateralPerPositionUsd} onChange={(value) => set({ maxCollateralPerPositionUsd: value })} />
          <Field label="Max leverage" value={props.policy.leverageLimit} onChange={(value) => set({ leverageLimit: value })} />
          <Field label="Daily loss limit" value={props.policy.dailyLossLimitUsd} onChange={(value) => set({ dailyLossLimitUsd: value })} />
          <Field label="Weekly loss limit" value={props.policy.weeklyLossLimitUsd} onChange={(value) => set({ weeklyLossLimitUsd: value })} />
          <Field label="Max drawdown %" value={props.policy.maxDrawdownPct} onChange={(value) => set({ maxDrawdownPct: value })} />
          <Field label="Max concurrent positions" value={props.policy.maxOpenPositions} onChange={(value) => set({ maxOpenPositions: value })} />
          <Field label="Max total collateral" value={props.policy.collateralLimitUsd} onChange={(value) => set({ collateralLimitUsd: value })} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["SOL", "ETH", "BTC"] as const).map((id) => (
            <button
              key={id}
              type="button"
              className={props.policy.markets[id] ? primaryBtn : quietBtn}
              onClick={() => set({ markets: { ...props.policy.markets, [id]: !props.policy.markets[id] } })}
            >
              {id} {props.policy.markets[id] ? "on" : "off"}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className={props.policy.reopen === "off" ? primaryBtn : quietBtn} onClick={() => set({ reopen: "off" })}>
            No reopen
          </button>
          <button
            type="button"
            className={props.policy.reopen === "conditional" ? primaryBtn : quietBtn}
            onClick={() => set({ reopen: "conditional" })}
          >
            Fresh signal required
          </button>
        </div>
        <button type="button" className={`${primaryBtn} mt-3 w-full`} disabled={props.pending} onClick={props.onSave}>
          Save limits
        </button>
      </Panel>
      <Panel title="Strategies">
        <div className="flex flex-col gap-2">
          {STRATEGY_CATALOG.map((row) => (
            <button
              key={row.id}
              type="button"
              className="flex items-center justify-between rounded-lg border border-line bg-bg/40 px-3 py-3 text-left"
              onClick={() => props.onToggle(row.id)}
            >
              <span>
                <span className={`block text-sm font-medium ${row.id === "ai" ? "text-ai" : "text-fg"}`}>{row.name}</span>
                <span className="block text-xs text-subtle">{row.summary}</span>
              </span>
              <span className={props.policy.strategies[row.id] ? "text-accent" : "text-subtle"}>
                {props.policy.strategies[row.id] ? "On" : "Off"}
              </span>
            </button>
          ))}
        </div>
      </Panel>
    </>
  );
}

function Signals({ desk }: { desk: DeskView }) {
  const rows = desk.signals.filter((row) => row.actionable || row.side !== "flat");
  return (
    <Panel title="Signals" hint="Deterministic reads">
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No actionable signal on the last tick. Flat reads are hidden.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row) => (
            <article key={`${row.asset}-${row.strategy}`} className="rounded-lg border border-line bg-bg/40 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">
                  {row.asset} · {row.name}
                </p>
                <p className={row.side === "long" ? "text-up" : row.side === "short" ? "text-down" : "text-muted"}>{row.side}</p>
              </div>
              <p className="mt-1 text-xs text-subtle">{row.decision}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full bg-ai" style={{ width: `${Math.round(row.confidence * 100)}%` }} />
              </div>
              <p className="mt-1 text-xs text-muted">
                {row.regime} · confidence {Math.round(row.confidence * 100)}% · {row.version}
              </p>
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}

function Stats({ desk, pending, onStudy }: { desk: DeskView; pending: boolean; onStudy: () => void }) {
  const chart = (desk.series.SOL ?? []).map((point) => ({ t: point.t, c: point.c }));
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Realized" value={money(desk.capital.realizedUsd)} detail="Reconciled only." className={tone(desk.capital.realizedUsd)} />
        <Stat label="Unrealized" value={money(desk.capital.unrealizedUsd)} detail="Jupiter book or blank." className={tone(desk.capital.unrealizedUsd)} />
      </div>
      <Panel title="SOL mark series" hint="Reference candles">
        <div className="h-48">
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
              />
              <Area dataKey="c" stroke="var(--color-ai)" fill="var(--color-ai)" fillOpacity={0.14} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Historical study" hint="Not account P&L">
        <p className="mb-3 text-sm text-muted">Walks stored candles. This is not a fill and not a forecast.</p>
        {desk.study ? (
          <p className="mb-3 text-sm">
            {desk.study.strategy} on {desk.study.asset}: {desk.study.trades} trades, {money(desk.study.pnl)}, max drawdown{" "}
            {desk.study.maxDrawdownPct.toFixed(2)}%. Source {desk.study.source}.
          </p>
        ) : (
          <p className="mb-3 text-sm text-muted">No study has been run in this session.</p>
        )}
        <button type="button" className={quietBtn} disabled={pending} onClick={onStudy}>
          Run SOL trend study
        </button>
      </Panel>
      <Panel title="Recent events">
        {desk.events.length === 0 ? <p className="text-sm text-muted">No audit events yet.</p> : null}
        {desk.events.slice(0, 8).map((row) => (
          <p key={row.id} className="mb-2 text-sm text-muted">
            {row.message}
          </p>
        ))}
      </Panel>
    </>
  );
}

function WalletTab(props: {
  desk: DeskView;
  pending: boolean;
  walletInput: string;
  setWalletInput: (value: string) => void;
  signature: string;
  setSignature: (value: string) => void;
  orderId: string;
  setOrderId: (value: string) => void;
  onWallet: () => void;
  onClearWallet: () => void;
  onConfirm: () => void;
}) {
  return (
    <>
      <Panel title="Watch wallet" hint="Public address only">
        <p className="mb-2 text-sm text-muted">{props.desk.custody.model}</p>
        <p className="mb-3 text-sm text-muted">{props.desk.custody.disclosure}</p>
        <p className="mb-3 break-all font-mono text-xs text-subtle">{props.desk.wallet.address ?? "No address saved"}</p>
        <input
          className={`${fieldClass} mb-3`}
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
          Paste a mainnet signature after you sign in your own wallet. EXECUTED is set only when the chain succeeds and Jupiter's position book matches. This desk never asks for a seed phrase.
        </p>
        <input
          className={`${fieldClass} mb-2`}
          placeholder="Order id"
          value={props.orderId}
          onChange={(event) => props.setOrderId(event.target.value)}
        />
        <input
          className={`${fieldClass} mb-3`}
          placeholder="Transaction signature"
          value={props.signature}
          onChange={(event) => props.setSignature(event.target.value)}
        />
        <button type="button" className={primaryBtn} disabled={props.pending} onClick={props.onConfirm}>
          Verify on mainnet
        </button>
      </Panel>
      <Executions desk={props.desk} />
    </>
  );
}

function Setup(props: {
  desk: DeskView;
  pending: boolean;
  feeRef: string;
  setFeeRef: (value: string) => void;
  feeSig: string;
  setFeeSig: (value: string) => void;
  onProvider: (id: string, enabled: boolean) => void;
  onTest: (id: string) => void;
  onFees: (patch: { planName?: string; monthlyUsd?: number; tradingFeeBps?: number; treasury?: string | null }) => void;
  onQuote: () => void;
  onVerify: () => void;
}) {
  const [plan, setPlan] = useState(props.desk.billing.planName);
  const [monthly, setMonthly] = useState(props.desk.billing.monthlyUsd);
  const [bps, setBps] = useState(props.desk.billing.tradingFeeBps);
  const [treasury, setTreasury] = useState(props.desk.billing.treasury ?? "");
  return (
    <>
      <Panel title="Security posture">
        <ul className="flex flex-col gap-2 text-sm text-muted">
          <li>Authentication is off. This is a single-operator desk, not a multi-tenant production login.</li>
          <li>Live broadcast is {props.desk.liveExecution}. Delegated signing is {props.desk.custody.delegatedSigner}.</li>
          <li>Seed phrases are refused. No private key is stored in the browser.</li>
          <li>Public real-money trading stays disabled until auth, a signer, and reconciliation are all real.</li>
        </ul>
        <p className="mt-3 text-xs text-subtle">
          Jupiter {props.desk.provider.jupiter} · candles {props.desk.provider.candles} · RPC {props.desk.provider.rpc}. {props.desk.provider.detail}
        </p>
      </Panel>
      <Panel title="Providers">
        <div className="flex flex-col gap-3">
          {props.desk.providers.map((row) => (
            <div key={row.id} className="rounded-lg border border-line bg-bg/40 p-3">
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
      <Panel title="Platform billing">
        <p className="mb-3 text-sm text-muted">{props.desk.billing.note}</p>
        {props.desk.billing.blocker ? <p className="mb-3 text-sm text-warn">{props.desk.billing.blocker}</p> : null}
        <div className="grid gap-3">
          <label className="text-sm text-muted">
            Plan
            <input className={fieldClass} value={plan} onChange={(event) => setPlan(event.target.value)} />
          </label>
          <Field label="Monthly platform fee USD" value={monthly} onChange={setMonthly} />
          <Field label="Platform trading fee bps" value={bps} onChange={setBps} />
          <label className="text-sm text-muted">
            Treasury public address
            <input className={`${fieldClass} font-mono`} value={treasury} onChange={(event) => setTreasury(event.target.value)} />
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
          className={`${fieldClass} mt-3`}
          placeholder="Payment reference"
          value={props.feeRef}
          onChange={(event) => props.setFeeRef(event.target.value)}
        />
        <input
          className={`${fieldClass} mt-2`}
          placeholder="Payment signature"
          value={props.feeSig}
          onChange={(event) => props.setFeeSig(event.target.value)}
        />
        <button type="button" className={`${quietBtn} mt-2 w-full`} disabled={props.pending} onClick={props.onVerify}>
          Verify payment
        </button>
      </Panel>
    </>
  );
}
