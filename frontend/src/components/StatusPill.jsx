const GOOD = "bg-volt/15 text-volt border-volt/40";
const BAD = "bg-warn/15 text-warn border-warn/40";
const INFO = "bg-violet/15 text-[#c4b5fd] border-violet/40";
const NEUTRAL = "bg-white/5 text-muted border-line-2";

const STYLES = {
  SUCCESS: GOOD,
  PAID: GOOD,
  DELIVERED: GOOD,
  SHIPPED: INFO,
  REFUNDED: INFO,
  FAILED: BAD,
  PAYMENT_FAILED: BAD,
  BLOCKED: BAD,
  PENDING: NEUTRAL,
  PLACED: NEUTRAL,
};

export default function StatusPill({ status }) {
  if (!status) return null;
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-extrabold tracking-wide ${
        STYLES[status] ?? NEUTRAL
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}