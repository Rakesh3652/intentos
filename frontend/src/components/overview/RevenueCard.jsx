import { motion } from "motion/react";
import Card from "../Card";
import { inr } from "../../utils/format";

const BAR_COLORS = ["bg-volt", "bg-violet"];

export default function RevenueCard({ report }) {
  const entries = report
    ? Object.entries(report.revenueByCategory).sort((a, b) => Number(b[1]) - Number(a[1]))
    : [];
  const max = entries.length ? Number(entries[0][1]) : 1;

  return (
    <Card className="flex flex-col gap-3.5">
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-semibold text-muted">
            Revenue · {report ? `${report.from} to ${report.to}` : "last month"}
          </span>
          <span className="text-[34px] font-extrabold tracking-tight">{report ? inr(report.revenue) : "…"}</span>
        </div>
        {report && (
          <span className="self-start rounded-full bg-volt/15 px-2.5 py-1.5 text-xs font-extrabold text-volt">
            {report.successfulOrders} paid orders
          </span>
        )}
      </div>

      <div className="flex h-[170px] items-end gap-3">
        {entries.map(([category, value], i) => (
          <div key={category} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[11px] font-semibold text-muted">{inr(value)}</span>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(6, (Number(value) / max) * 100)}%` }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
              className={`w-full rounded-t-lg rounded-b-[3px] ${BAR_COLORS[i] ?? "bg-[#262636]"}`}
            />
            <span className="text-xs text-[#d6d6e2]">{category}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}