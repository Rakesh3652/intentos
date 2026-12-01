import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { runIntent } from "../api/client";
import { useUser } from "./UserContext";

const IntentContext = createContext(null);

export const STEP_DELAY = 0.6;

const pagePath = (page) => (!page || page === "dashboard" ? "/" : `/${page}`);

export function buildUiLink(ui) {
  if (!ui) return null;
  const params = new URLSearchParams();
  Object.entries(ui).forEach(([key, value]) => {
    if (key === "page" || value === null || value === undefined) return;
    params.set(key, Array.isArray(value) ? value.join(",") : String(value));
  });
  const query = params.toString();
  return pagePath(ui.page) + (query ? `?${query}` : "");
}

export function IntentProvider({ children }) {
  const { currentEmail } = useUser();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);
  const [autoFollow, setAutoFollow] = useState(false);
  const [version, setVersion] = useState(0);
  const timers = useRef([]);

  const run = useCallback(
    async (text) => {
      const goal = text.trim();
      if (!goal) return;

      timers.current.forEach(clearTimeout);
      timers.current = [];
      setRunning(true);
      setError(null);
      setResult(null);

      try {
        const data = await runIntent(goal, currentEmail);
        setResult(data);

        const revealMs = (data.steps.length + 1) * STEP_DELAY * 1000;
        timers.current.push(
          setTimeout(() => {
            setRunning(false);
            setVersion((v) => v + 1);
          }, revealMs)
        );

        const lastSuccess = [...data.steps].reverse().find((s) => s.status === "SUCCESS" && s.ui);
        if (autoFollow && lastSuccess) {
          timers.current.push(setTimeout(() => navigate(buildUiLink(lastSuccess.ui)), revealMs + 1500));
        }
      } catch (e) {
        setRunning(false);
        setError(e.response?.data?.error || "Couldn't reach the AI engine. Try again in a moment.");
      }
    },
    [currentEmail, autoFollow, navigate]
  );

  return (
    <IntentContext.Provider value={{ result, running, error, run, autoFollow, setAutoFollow, version }}>
      {children}
    </IntentContext.Provider>
  );
}

export function useIntent() {
  return useContext(IntentContext);
}