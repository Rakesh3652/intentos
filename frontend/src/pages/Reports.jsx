import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import RevenueCard from "../components/overview/RevenueCard";
import FailureReasonsCard from "../components/overview/FailureReasonsCard";
import { getLastMonthReport, getReport } from "../api/client";
import { useUser } from "../context/UserContext";
import { useIntent } from "../context/IntentContext";
import { inr } from "../utils/format";

function Kpi({ label, value, tone = "text-white", delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="flex flex-col gap-1">
        <span className="text-[13px] font-semibold text-muted">{label}</span>
        <span className={`text-3xl font-extrabold tracking-tight ${tone}`}>{value}</span>
      </Card>
    </motion.div>
  );
}

export default function Reports() {
  const [params, setParams] = useSearchParams();
  const from = params.get("from");
  const to = params.get("to");

  const { status } = useUser();
  const { run, running, version } = useIntent();
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [fromInput, setFromInput] = useState("");
  const [toInput, setToInput] = useState("");

  useEffect(() => {
    if (status !== "ready") return;
    const request = from && to ? getReport(from, to) : getLastMonthReport();
    request
      .then((data) => {
        setReport(data);
        setError(null);
      })
      .catch((e) => setError(e.response?.data?.error ?? "Couldn't load the report"));
  }, [status, from, to, version]);

  useEffect(() => {
    if (report) {
      setFromInput(String(report.from));
      setToInput(String(report.to));
    }
  }, [report]);

  const apply = (e) => {
    e.preventDefault();
    if (fromInput && toInput) setParams({ from: fromInput, to: toInput });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Reports"
        subtitle={report ? `Sales from ${report.from} to ${report.to}` : "Loading report…"}
      >
        <form onSubmit={apply} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-panel p-1.5">
          <label htmlFor="from" className="sr-only">
            From
          </label>
          <input
            id="from"
            type="date"
            value={fromInput}
            onChange={(e) => setFromInput(e.target.value)}
            className="h-10 rounded-xl bg-panel-2 px-3 text-sm outline-none [color-scheme:dark]"
          />
          <span className="text-muted">to</span>
          <label htmlFor="to" className="sr-only">
            To
          </label>
          <input
            id="to"
            type="date"
            value={toInput}
            onChange={(e) => setToInput(e.target.value)}
            className="h-10 rounded-xl bg-panel-2 px-3 text-sm outline-none [color-scheme:dark]"
          />
          <button type="submit" className="h-10 rounded-xl bg-white px-4 text-[13px] font-bold text-ink">
            Apply
          </button>
          <button
            type="button"
            disabled={running || !report}
            onClick={() => run(`Prepare a sales report from ${report.from} to ${report.to}`)}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-volt px-4 text-[13px] font-extrabold text-volt-ink disabled:opacity-50"
          >
            <Sparkles size={14} aria-hidden="true" /> AI summary
          </button>
        </form>
      </PageHeader>

      {error && <Card className="text-warn">{error}</Card>}

      {report && (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
            <Kpi label="Revenue" value={inr(report.revenue)} tone="text-volt" />
            <Kpi label="Total orders" value={report.totalOrders} delay={0.05} />
            <Kpi label="Paid orders" value={report.successfulOrders} delay={0.1} />
            <Kpi label="Failed orders" value={report.failedOrders} tone="text-warn" delay={0.15} />
            <Kpi label="Failure rate" value={`${report.failureRatePercent}%`} delay={0.2} />
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="min-w-0 flex-[999_1_520px]">
              <RevenueCard report={report} />
            </div>
            <div className="flex-[1_1_300px]">
              <FailureReasonsCard report={report} />
            </div>
          </div>

          <Card className="flex flex-col gap-3">
            <span className="text-base font-extrabold">Top products</span>
            {report.topProducts.length === 0 && <p className="text-sm text-muted">No sales in this range.</p>}
            <div className="grid gap-3 sm:grid-cols-3">
              {report.topProducts.map((product, i) => (
                <div key={product} className="flex items-center gap-3 rounded-2xl bg-panel-2 p-4">
                  <span
                    className={`flex h-9 w-9 flex-none items-center justify-center rounded-full text-sm font-extrabold ${
                      i === 0 ? "bg-volt text-volt-ink" : "bg-violet text-white"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="font-semibold">{product}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}