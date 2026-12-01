import { useState } from "react";
import { Sparkles } from "lucide-react";
import Card from "../Card";
import AICore from "../AICore";
import { useIntent } from "../../context/IntentContext";
import { useUser } from "../../context/UserContext";
import { REFUND_DEMO_ORDER } from "../../config";

const CHIPS = [
  "Why did order 1042 fail?",
  "Compare Nova X1, X1 Pro and Zephyr Lite",
  `Refund order ${REFUND_DEMO_ORDER}`,
  "Prepare a sales report using last month's data",
];

export default function IntentHero() {
  const { run, running, autoFollow, setAutoFollow } = useIntent();
  const { status } = useUser();
  const [text, setText] = useState("Why did order 1042 fail?");
  const disabled = running || status !== "ready";

  const submit = (value) => {
    setText(value);
    run(value);
  };

  return (
    <Card pad="p-[26px]" className="flex flex-wrap items-center gap-5">
      <div className="flex min-w-0 flex-[999_1_380px] flex-col gap-4">
        <span className="self-start rounded-full border border-volt/35 bg-volt/10 px-2.5 py-1.5 text-xs font-bold text-volt">
          AI intent engine
        </span>
        <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-[44px]">
          Say the goal.
          <br />
          Watch the console do it.
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!disabled) run(text);
          }}
          className="flex flex-wrap items-center gap-2 rounded-[18px] border border-volt bg-ink py-1.5 pl-4 pr-1.5"
        >
          <Sparkles size={18} className="text-volt" aria-hidden="true" />
          <label htmlFor="goal" className="sr-only">
            What do you want to get done?
          </label>
          <input
            id="goal"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Why did order 1042 fail?"
            className="h-12 min-w-0 flex-[999_1_240px] bg-transparent text-[15px] outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={disabled}
            className="h-12 flex-[1_0_auto] rounded-[13px] bg-volt px-5 text-sm font-extrabold text-volt-ink transition hover:brightness-110 disabled:opacity-50"
          >
            {running ? "Running…" : "Run intent"}
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {CHIPS.map((chip) => (
            <button
              key={chip}
              disabled={disabled}
              onClick={() => submit(chip)}
              className="rounded-xl border border-line-2 bg-panel-2 px-3 py-2 text-[13px] font-semibold text-[#d6d6e2] transition hover:border-volt hover:bg-[#1d1d29] disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-[13px] text-muted">
          <input
            type="checkbox"
            checked={autoFollow}
            onChange={(e) => setAutoFollow(e.target.checked)}
            className="h-4 w-4 accent-[#c8ff3d]"
          />
          Open the result page automatically
        </label>
      </div>

      <div className="flex-[1_0_240px]">
        <AICore busy={running} />
      </div>
    </Card>
  );
}