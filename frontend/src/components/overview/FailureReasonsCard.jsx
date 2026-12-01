import { motion } from "motion/react";
import Card from "../Card";

const COLORS = ["bg-volt", "bg-violet", "bg-white", "bg-warn", "bg-muted"];

export default function FailureReasonsCard({ report }) {
  const entries = report
    ? Object.entries(report.failureReasons).sort((a, b) => b[1] - a[1])
    : [];
  const max = entries.length ? entries[0][1] : 1;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-extrabold">Why payments failed</span>
        {report && <span className="text-xs text-muted">{report.failureRatePercent}% failure rate</span>}
      </div>

      {report && entries.length === 0 && <p className="text-sm text-muted">No failed payments last month.</p>}

      {entries.map(([reason, count], i) => (
        <div key={reason} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[13px]">
            <span>{reason}</span>
            <span className="text-muted">{count}</span>
          </div>
          <div className="h-2 rounded-full bg-line">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(count / max) * 100}%` }}
              transition={{ duration: 0.8, delay: i * 0.08 }}
              className={`h-2 rounded-full ${COLORS[i % COLORS.length]}`}
            />
          </div>
        </div>
      ))}
    </Card>
  );
}