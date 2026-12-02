import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import FilterPills from "../components/FilterPills";
import StatusPill from "../components/StatusPill";
import { getHistory } from "../api/client";
import { useUser } from "../context/UserContext";
import { useIntent } from "../context/IntentContext";
import { groupRuns } from "../utils/runs";
import { timeAgo } from "../utils/format";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Done", value: "Done" },
  { label: "Blocked", value: "Blocked" },
  { label: "Failed", value: "Failed" },
];

const DOT = { Done: "bg-volt", Blocked: "bg-warn", Failed: "bg-warn" };

export default function Trail() {
  const { status } = useUser();
  const { version } = useIntent();
  const [runs, setRuns] = useState([]);
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (status !== "ready") return;
    getHistory()
      .then((logs) => {
        const grouped = groupRuns(logs);
        setRuns(grouped);
        if (grouped.length) setOpen((current) => current ?? grouped[0].traceId);
      })
      .catch(() => setRuns([]));
  }, [status, version]);

  const visible = filter ? runs.filter((r) => r.status === filter) : runs;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Action trail" subtitle="Every goal, every step, who ran it and what happened">
        <FilterPills options={FILTERS} value={filter} onChange={setFilter} />
      </PageHeader>

      {visible.length === 0 && <Card className="text-sm text-muted">No runs to show yet.</Card>}

      <div className="flex flex-col gap-3">
        {visible.map((run, i) => {
          const isOpen = open === run.traceId;
          return (
            <motion.div
              key={run.traceId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 10) * 0.03 }}
            >
              <Card pad="p-0" className="overflow-hidden hover:![transform:none]">
                <button
                  onClick={() => setOpen(isOpen ? null : run.traceId)}
                  className="flex w-full items-center gap-4 p-5 text-left"
                >
                  <span aria-hidden="true" className={`h-3 w-3 flex-none rounded-full ${DOT[run.status]}`} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-base font-bold">{run.text}</span>
                    <span className="text-xs text-muted">
                      {run.who} · {run.steps.length} step{run.steps.length === 1 ? "" : "s"} · trace{" "}
                      <span className="font-mono">{run.traceId}</span> · {timeAgo(run.time)}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                      run.status === "Done" ? "bg-volt text-volt-ink" : "bg-warn text-volt-ink"
                    }`}
                  >
                    {run.status}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-muted transition ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-2 border-t border-line p-5">
                        {run.steps.map((step) => (
                          <div
                            key={step.id}
                            className="flex flex-wrap items-start gap-3 rounded-2xl border border-line bg-panel-2 p-3"
                          >
                            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-line-2 text-xs font-extrabold">
                              {step.stepNumber}
                            </span>
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                              <span className="font-mono text-sm font-bold">{step.actionName}</span>
                              <span className="break-words text-[13px] text-muted">{step.details}</span>
                            </div>
                            <StatusPill status={step.status} />
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}