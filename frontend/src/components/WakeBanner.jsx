import { useUser } from "../context/UserContext";

export default function WakeBanner() {
  const { status, reload } = useUser();

  if (status === "ready") return null;

  if (status === "loading") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-volt/40 bg-volt/10 px-4 py-3 text-sm text-volt">
        <span className="live h-2.5 w-2.5 rounded-full bg-volt" />
        Waking up the server. Free hosting sleeps when idle, so this can take up to a minute.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warn/50 bg-warn/10 px-4 py-3 text-sm text-warn">
      <span>Can't reach the backend. Check that it's running and that VITE_API_URL is correct.</span>
      <button onClick={reload} className="rounded-xl bg-warn px-4 py-2 font-bold text-volt-ink">
        Try again
      </button>
    </div>
  );
}