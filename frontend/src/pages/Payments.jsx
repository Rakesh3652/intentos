import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Lock } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import FilterPills from "../components/FilterPills";
import StatusPill from "../components/StatusPill";
import { getPaymentByOrder, getPayments, investigatePayment } from "../api/client";
import { useUser } from "../context/UserContext";
import { useIntent } from "../context/IntentContext";
import { inr } from "../utils/format";

const STATUSES = [
  { label: "All", value: "" },
  { label: "Success", value: "SUCCESS" },
  { label: "Failed", value: "FAILED" },
  { label: "Refunded", value: "REFUNDED" },
];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Payments() {
  const [params, setParams] = useSearchParams();
  const statusFilter = params.get("status") ?? "";
  const focus = params.get("focus");

  const { status, currentUser } = useUser();
  const { run, running, version } = useIntent();
  const [payments, setPayments] = useState([]);
  const [focused, setFocused] = useState(null);
  const [investigation, setInvestigation] = useState(null);
  const locked = currentUser?.role === "VIEWER";

  useEffect(() => {
    if (status !== "ready" || locked) return;
    getPayments(statusFilter || undefined).then(setPayments).catch(() => setPayments([]));
  }, [status, statusFilter, version, locked]);

  useEffect(() => {
    setInvestigation(null);
    if (status !== "ready" || !focus || locked) {
      setFocused(null);
      return;
    }
    getPaymentByOrder(focus)
      .then((payment) => {
        setFocused(payment);
        if (payment.status === "FAILED") {
          investigatePayment(focus).then(setInvestigation).catch(() => {});
        }
      })
      .catch(() => setFocused(null));
  }, [status, focus, version, locked]);

  useEffect(() => {
    if (!focus || payments.length === 0) return;
    document.getElementById(`payment-${focus}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focus, payments]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next);
  };

  if (locked) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title="Payments" />
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warn/15">
            <Lock className="text-warn" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold">Viewers can't open payments</h2>
          <p className="max-w-md text-sm text-muted">
            Switch to Support or Admin at the top to see payments. The AI engine applies the same rule.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Payments" subtitle={`${payments.length} payments`}>
        <FilterPills options={STATUSES} value={statusFilter} onChange={(value) => update({ status: value })} />
      </PageHeader>

      <AnimatePresence>
        {focused && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <Card className="flex flex-col gap-4 border-volt/50">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-extrabold">Order #{focused.orderNumber}</span>
                  <StatusPill status={focused.status} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {focused.status === "SUCCESS" && (
                    <button
                      disabled={running}
                      onClick={() => run(`Refund order ${focused.orderNumber}`)}
                      className="rounded-xl bg-volt px-4 py-2.5 text-[13px] font-extrabold text-volt-ink disabled:opacity-50"
                    >
                      Refund via IntentOS
                    </button>
                  )}
                  <Link
                    to={`/orders?focus=${focused.orderNumber}`}
                    className="rounded-xl border border-line-2 px-4 py-2.5 text-[13px] font-bold hover:border-volt"
                  >
                    Open order
                  </Link>
                  <button
                    onClick={() => update({ focus: "" })}
                    className="rounded-xl px-3 py-2.5 text-[13px] font-semibold text-muted hover:text-white"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
                <div className="rounded-2xl bg-panel-2 p-3">
                  <div className="text-xs text-muted">Amount</div>
                  <div className="text-xl font-extrabold">{inr(focused.amount)}</div>
                </div>
                <div className="rounded-2xl bg-panel-2 p-3">
                  <div className="text-xs text-muted">Method</div>
                  <div className="font-bold">{focused.method.replace("_", " ")}</div>
                </div>
                <div className="rounded-2xl bg-panel-2 p-3">
                  <div className="text-xs text-muted">Attempts</div>
                  <div className="font-bold">{focused.attempts}</div>
                </div>
                <div className="rounded-2xl bg-panel-2 p-3">
                  <div className="text-xs text-muted">Gateway code</div>
                  <div className="font-mono font-bold">{focused.gatewayCode}</div>
                </div>
                <div className="rounded-2xl bg-panel-2 p-3">
                  <div className="text-xs text-muted">Time</div>
                  <div className="font-bold">{formatDate(focused.createdAt)}</div>
                </div>
              </div>

              {investigation && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid gap-3 sm:grid-cols-3"
                >
                  <div className="rounded-2xl border border-warn/40 bg-warn/10 p-4">
                    <div className="text-xs font-bold text-warn">Root cause</div>
                    <div className="mt-1 font-semibold">{investigation.rootCause}</div>
                  </div>
                  <div className="rounded-2xl border border-line-2 bg-panel-2 p-4">
                    <div className="text-xs font-bold text-muted">Same reason, last 7 days</div>
                    <div className="mt-1 text-2xl font-extrabold">{investigation.sameReasonLast7Days}</div>
                  </div>
                  <div className="rounded-2xl border border-volt/40 bg-volt/10 p-4">
                    <div className="text-xs font-bold text-volt">Suggested fix</div>
                    <div className="mt-1 font-semibold">{investigation.suggestedFix}</div>
                  </div>
                </motion.div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Card pad="p-2" className="overflow-hidden hover:![transform:none]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="text-xs text-muted">
                {["Order", "Amount", "Method", "Status", "Reason", "Attempts", "Time"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => {
                const isFocused = String(payment.orderNumber) === focus;
                return (
                  <tr
                    key={payment.id}
                    id={`payment-${payment.orderNumber}`}
                    onClick={() => update({ focus: String(payment.orderNumber) })}
                    className={`cursor-pointer border-t border-line transition ${
                      isFocused ? "bg-volt/10 outline outline-2 -outline-offset-2 outline-volt" : "hover:bg-panel-2"
                    }`}
                  >
                    <td className="px-4 py-3 font-mono font-bold">#{payment.orderNumber}</td>
                    <td className="px-4 py-3 font-semibold">{inr(payment.amount)}</td>
                    <td className="px-4 py-3 text-muted">{payment.method.replace("_", " ")}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={payment.status} />
                    </td>
                    <td className="px-4 py-3 text-muted">{payment.failureReason ?? "—"}</td>
                    <td className="px-4 py-3 text-muted">{payment.attempts}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(payment.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}