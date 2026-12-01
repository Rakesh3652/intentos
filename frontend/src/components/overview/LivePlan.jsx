import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";
import Card from "../Card";
import { STEP_DELAY, buildUiLink, useIntent } from "../../context/IntentContext";

const STATUS_STYLE = {
  SUCCESS: { badge: "bg-volt", row: "bg-panel-2 border-line-2", msg: "text-muted", label: "OK" },
  BLOCKED: { badge: "bg-warn", row: "bg-[#24170a] border-[#6b3d0f]", msg: "text-[#ffc58a]", label: "BLOCKED" },
  FAILED: { badge: "bg-warn", row: "bg-[#24170a] border-[#6b3d0f]", msg: "text-[#ffc58a]", label: "FAILED" },
};

export default function LivePlan() {
  const { result, running, error } = useIntent();
  const steps = result?.steps ?? [];
  const answerDelay = steps.length * STEP_DELAY;

  return (
    <Card className="flex min-h-[260px] flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-extrabold">Live plan</span>
        <span className={`text-xs font-extrabold ${running ? "live text-volt" : "text-muted"}`}>
          {running ? "● running" : result ? "✓ done" : "waiting"}
        </span>
      </div>

      {result?.summary && (
        <p className="text-[13px] text-muted">
          Plan: {result.summary} · trace <span className="font-mono">{result.traceId}</span>
        </p>
      )}

      {!result && !running && !error && (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-line-2 p-8 text-center text-sm text-muted">
          Pick a suggestion or type a goal. Switch the role at the top to see the permission check block a step.
        </div>
      )}

      {running && !result && (
        <div className="flex flex-1 items-center justify-center gap-3 text-sm text-muted">
          <span className="live h-2.5 w-2.5 rounded-full bg-volt" />
          Planning your goal…
        </div>
      )}

      {error && <div className="rounded-2xl border border-warn/50 bg-warn/10 p-4 text-sm text-warn">{error}</div>}

      <AnimatePresence mode="popLayout">
        {steps.map((step, i) => {
          const style = STATUS_STYLE[step.status] ?? STATUS_STYLE.FAILED;
          const link = step.status === "SUCCESS" ? buildUiLink(step.ui) : null;
          return (
            <motion.div
              key={`${result.traceId}-${i}`}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * STEP_DELAY, duration: 0.4 }}
              className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 ${style.row}`}
            >
              <span
                className={`flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full text-[13px] font-extrabold text-volt-ink ${style.badge}`}
              >
                {step.stepNumber}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-sm font-bold">{step.action}</span>
                <span className={`text-[13px] ${style.msg}`}>{step.message}</span>
                {step.reason && <span className="text-xs text-muted/80">Why: {step.reason}</span>}
              </div>
              <div className="ml-auto flex flex-none items-center gap-2">
                {link && (
                  <Link
                    to={link}
                    className="rounded-lg border border-line-2 px-2.5 py-1 text-xs font-semibold text-[#d6d6e2] hover:border-volt"
                  >
                    Open
                  </Link>
                )}
                <span className={`rounded-lg px-2 py-1 text-[11px] font-extrabold text-volt-ink ${style.badge}`}>
                  {style.label}
                </span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {result && (result.answer || result.clarification) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: answerDelay, duration: 0.4 }}
          className="flex flex-col gap-2"
        >
          {result.answer && (
            <div className="rounded-2xl border border-violet/50 bg-violet/15 p-4 text-[15px] leading-relaxed">
              {result.answer}
            </div>
          )}
          {result.clarification && (
            <div className="rounded-2xl border border-volt/40 bg-volt/10 p-4 text-sm text-volt">
              <span className="font-bold">IntentOS asks:</span> {result.clarification}
            </div>
          )}
        </motion.div>
      )}
    </Card>
  );
}