import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useIntent } from "../context/IntentContext";
import { useUser } from "../context/UserContext";

export default function IntentDock() {
  const { run, running, result, error } = useIntent();
  const { status } = useUser();
  const [text, setText] = useState("");
  const disabled = running || status !== "ready";

  const message = running
    ? "IntentOS is working on it…"
    : error
    ? error
    : result
    ? result.answer ?? result.clarification
    : null;

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-line bg-panel p-3 lg:flex-row lg:items-center">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!disabled && text.trim()) {
            run(text);
            setText("");
          }
        }}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-volt/60 bg-ink py-1 pl-3 pr-1"
      >
        <Sparkles size={16} className={`text-volt ${running ? "live" : ""}`} aria-hidden="true" />
        <label htmlFor="dock-goal" className="sr-only">
          Ask IntentOS
        </label>
        <input
          id="dock-goal"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask IntentOS to do something…"
          className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={disabled}
          className="h-10 rounded-xl bg-volt px-4 text-[13px] font-extrabold text-volt-ink disabled:opacity-50"
        >
          {running ? "Running…" : "Run"}
        </button>
      </form>

      {message && (
        <div className="min-w-0 flex-1 px-1 text-sm">
          {result && !running && (
            <span className="text-muted">
              Last goal: <span className="font-semibold text-white">{result.intent}</span> ·{" "}
            </span>
          )}
          <span className={`line-clamp-2 inline ${error ? "text-warn" : "text-[#d6d6e2]"}`}>{message}</span>
        </div>
      )}
    </div>
  );
}