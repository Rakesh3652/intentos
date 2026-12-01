import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import Card from "../Card";
import { getHistory } from "../../api/client";
import { useIntent } from "../../context/IntentContext";
import { useUser } from "../../context/UserContext";
import { groupRuns } from "../../utils/runs";
import { timeAgo } from "../../utils/format";

export default function TrailMini() {
  const { version } = useIntent();
  const { status } = useUser();
  const [runs, setRuns] = useState([]);

  useEffect(() => {
    if (status !== "ready") return;
    getHistory()
      .then((logs) => setRuns(groupRuns(logs).slice(0, 4)))
      .catch(() => {});
  }, [version, status]);

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-extrabold">Action trail</span>
        <Link to="/trail" className="text-xs text-muted hover:text-white">
          View all
        </Link>
      </div>

      {runs.length === 0 && <p className="text-sm text-muted">No runs yet. Your first goal will show up here.</p>}

      <AnimatePresence initial={false}>
        {runs.map((run) => (
          <motion.div
            key={run.traceId}
            layout
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 rounded-[14px] border border-line bg-panel-2 p-3"
          >
            <span
              aria-hidden="true"
              className={`mt-1.5 h-2.5 w-2.5 flex-none rounded-full ${run.status === "Done" ? "bg-volt" : "bg-warn"}`}
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm font-semibold">{run.text}</span>
              <span className="text-xs text-muted">
                {run.who} · {run.status} · {timeAgo(run.time)}
              </span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </Card>
  );
}