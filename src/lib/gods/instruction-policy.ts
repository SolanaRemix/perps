/** Instruction allowlist. A passing review is not a signature and not a fill. */

const SYSTEM = "11111111111111111111111111111111";
const TOKEN = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022 = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const COMPUTE = "ComputeBudget111111111111111111111111111111";
const ATA = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
export const JUPITER_PERPS_PROGRAM = "PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu";

const KNOWN: Record<string, string> = {
  "0000000000000000000000000000000000000000000000000000000000000000": SYSTEM,
  "06ddf6e1d765a193d9cbe146ceeb79ac1cb485ed5f5b37913a8cf5857eff00a9": TOKEN,
  "06ddf6e1ee758fde18425dbce46ccddab61afc4d83b90d27febdf928d8a18bfc": TOKEN_2022,
  "0306466fe5211732ffecadba72c39be7bc8ce5bbc5f7126b2c439b3a40000000": COMPUTE,
  "8c97258f4e2489f1bb3d1029148e0d830b5a1399daff1084048e7bd8dbe9f859": ATA,
  "05b1f3caf19462ef8760f0abde75cd3d9ee31b3a32c620e894122e9c9b8145fa": JUPITER_PERPS_PROGRAM,
};

const ALLOWED = new Set([TOKEN, TOKEN_2022, COMPUTE, ATA, JUPITER_PERPS_PROGRAM]);

export type InstructionReview = {
  ok: boolean;
  /** Hard failures must not be stored or relayed. Unresolved lookups may be stored, never relayed. */
  hard: boolean;
  reason: string;
  programs: string[];
};

function readCompact(buf: Uint8Array, offset: number): { len: number; offset: number } {
  let len = 0;
  let size = 0;
  while (size < 3) {
    const elem = buf[offset + size];
    if (elem === undefined) throw new Error("truncated");
    len |= (elem & 0x7f) << (size * 7);
    size += 1;
    if ((elem & 0x80) === 0) return { len, offset: offset + size };
  }
  throw new Error("compact");
}

function programName(bytes: Uint8Array): string {
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return KNOWN[hex] ?? `unknown:${hex.slice(0, 8)}`;
}

/** Decode a legacy or v0 transaction. Lookup tables fail closed. */
export function inspectTransaction(base64: string): InstructionReview {
  let buf: Uint8Array;
  try {
    buf = Uint8Array.from(Buffer.from(base64, "base64"));
  } catch {
    return { ok: false, hard: true, reason: "Transaction bytes could not be read.", programs: [] };
  }
  if (buf.length < 64) return { ok: false, hard: true, reason: "Transaction is too short.", programs: [] };
  try {
    let offset = 0;
    const sigs = readCompact(buf, offset);
    offset = sigs.offset + sigs.len * 64;
    if (offset >= buf.length) throw new Error("short");
    const versioned = (buf[offset] & 0x80) !== 0;
    if (versioned) offset += 1;
    offset += 3;
    const keys = readCompact(buf, offset);
    offset = keys.offset;
    const keyBytes: Uint8Array[] = [];
    for (let i = 0; i < keys.len; i += 1) {
      keyBytes.push(buf.slice(offset, offset + 32));
      offset += 32;
    }
    offset += 32;
    const ixs = readCompact(buf, offset);
    offset = ixs.offset;
    const programs: string[] = [];
    let systemTransfer = false;
    for (let i = 0; i < ixs.len; i += 1) {
      const programIndex = buf[offset];
      offset += 1;
      const accounts = readCompact(buf, offset);
      offset = accounts.offset + accounts.len;
      const data = readCompact(buf, offset);
      const dataBytes = buf.slice(data.offset, data.offset + data.len);
      offset = data.offset + data.len;
      const key = keyBytes[programIndex];
      if (!key || key.length !== 32) throw new Error("program index");
      const name = programName(key);
      programs.push(name);
      if (name === SYSTEM && dataBytes.length >= 4 && dataBytes[0] === 2 && dataBytes[1] === 0 && dataBytes[2] === 0 && dataBytes[3] === 0) {
        systemTransfer = true;
      }
    }
    if (versioned) {
      if (offset < buf.length) {
        const lookups = buf[offset];
        if (lookups > 0) {
          return {
            ok: false,
            hard: false,
            reason: "Address lookup tables are not resolved here. Relay is refused. This is not a fill.",
            programs,
          };
        }
      }
    }
    if (systemTransfer) {
      return { ok: false, hard: true, reason: "System program transfers are denied. Nothing was submitted.", programs };
    }
    if (!programs.includes(JUPITER_PERPS_PROGRAM)) {
      return { ok: false, hard: true, reason: "Transaction does not call the Jupiter Perps program.", programs };
    }
    for (const name of programs) {
      if (name === SYSTEM) continue;
      if (!ALLOWED.has(name)) {
        return { ok: false, hard: true, reason: `Program ${name} is not on the instruction allowlist.`, programs };
      }
    }
    return { ok: true, hard: false, reason: "Instruction allowlist passed. Not a signature and not a fill.", programs };
  } catch {
    return { ok: false, hard: true, reason: "Transaction could not be decoded. Relay is refused.", programs: [] };
  }
}

/** Jupiter documents nine position accounts per wallet. The pilot still uses a lower cap. */
export const JUPITER_POSITION_SLOTS = [
  "long SOL",
  "long ETH",
  "long BTC",
  "short SOL USDC",
  "short SOL USDT",
  "short ETH USDC",
  "short ETH USDT",
  "short BTC USDC",
  "short BTC USDT",
] as const;
