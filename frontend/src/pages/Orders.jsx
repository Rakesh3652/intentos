import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import FilterPills from "../components/FilterPills";
import StatusPill from "../components/StatusPill";
import { getOrder, getOrders } from "../api/client";
import { useUser } from "../context/UserContext";
import { useIntent } from "../context/IntentContext";
import { inr } from "../utils/format";

const STATUSES = [
  { label: "All", value: "" },
  { label: "Paid", value: "PAID" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Payment failed", value: "PAYMENT_FAILED" },
  { label: "Refunded", value: "REFUNDED" },
];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const statusFilter = params.get("status") ?? "";
  const focus = params.get("focus");

  const { status } = useUser();
  const { run, running, version } = useIntent();
  const [orders, setOrders] = useState([]);
  const [focused, setFocused] = useState(null);
  const [focusError, setFocusError] = useState(null);

  useEffect(() => {
    if (status !== "ready") return;
    getOrders(statusFilter || undefined).then(setOrders).catch(() => setOrders([]));
  }, [status, statusFilter, version]);

  useEffect(() => {
    if (status !== "ready" || !focus) {
      setFocused(null);
      setFocusError(null);
      return;
    }
    getOrder(focus)
      .then((order) => {
        setFocused(order);
        setFocusError(null);
      })
      .catch((e) => {
        setFocused(null);
        setFocusError(e.response?.data?.error ?? "Order not found");
      });
  }, [status, focus, version]);

  useEffect(() => {
    if (!focus || orders.length === 0) return;
    const row = document.getElementById(`order-${focus}`);
    row?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focus, orders]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Orders" subtitle={`${orders.length} orders${statusFilter ? ` · ${statusFilter.replace("_", " ")}` : ""}`}>
        <FilterPills options={STATUSES} value={statusFilter} onChange={(value) => update({ status: value })} />
      </PageHeader>

      <AnimatePresence>
        {(focused || focusError) && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <Card className="flex flex-wrap items-center gap-6 border-volt/50">
              {focusError && <p className="text-warn">{focusError}</p>}
              {focused && (
                <>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-muted">Focused order</span>
                    <span className="text-4xl font-extrabold">#{focused.orderNumber}</span>
                    <StatusPill status={focused.status} />
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                    <div>
                      <div className="text-xs text-muted">Customer</div>
                      <div className="font-semibold">{focused.customerName}</div>
                      <div className="text-xs text-muted">{focused.customerCity}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted">Product</div>
                      <div className="font-semibold">{focused.productName}</div>
                      <div className="text-xs text-muted">Qty {focused.quantity}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted">Total</div>
                      <div className="text-xl font-extrabold">{inr(focused.totalAmount)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted">Placed</div>
                      <div className="font-semibold">{formatDate(focused.createdAt)}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {focused.status === "PAYMENT_FAILED" && (
                      <button
                        disabled={running}
                        onClick={() => run(`Why did order ${focused.orderNumber} fail?`)}
                        className="rounded-xl bg-volt px-4 py-2.5 text-[13px] font-extrabold text-volt-ink disabled:opacity-50"
                      >
                        Ask why it failed
                      </button>
                    )}
                    <Link
                      to={`/payments?focus=${focused.orderNumber}`}
                      className="rounded-xl border border-line-2 px-4 py-2.5 text-[13px] font-bold hover:border-volt"
                    >
                      Open payment
                    </Link>
                    <button
                      onClick={() => update({ focus: "" })}
                      className="rounded-xl px-3 py-2.5 text-[13px] font-semibold text-muted hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Card pad="p-2" className="overflow-hidden hover:![transform:none]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="text-xs text-muted">
                {["Order", "Customer", "City", "Product", "Qty", "Total", "Status", "Placed"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isFocused = String(order.orderNumber) === focus;
                return (
                  <tr
                    key={order.id}
                    id={`order-${order.orderNumber}`}
                    onClick={() => update({ focus: String(order.orderNumber) })}
                    className={`cursor-pointer border-t border-line transition ${
                      isFocused ? "bg-volt/10 outline outline-2 -outline-offset-2 outline-volt" : "hover:bg-panel-2"
                    }`}
                  >
                    <td className="px-4 py-3 font-mono font-bold">#{order.orderNumber}</td>
                    <td className="px-4 py-3">{order.customerName}</td>
                    <td className="px-4 py-3 text-muted">{order.customerCity}</td>
                    <td className="px-4 py-3">{order.productName}</td>
                    <td className="px-4 py-3 text-muted">{order.quantity}</td>
                    <td className="px-4 py-3 font-semibold">{inr(order.totalAmount)}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(order.createdAt)}</td>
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