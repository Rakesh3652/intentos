export function groupRuns(logs) {
  const map = new Map();
  logs.forEach((log) => {
    if (!map.has(log.traceId)) {
      map.set(log.traceId, {
        traceId: log.traceId,
        text: log.intentText,
        who: `${log.userName} · ${log.userRole}`,
        time: log.createdAt,
        steps: [],
      });
    }
    map.get(log.traceId).steps.push(log);
  });

  return [...map.values()].map((run) => {
    const statuses = run.steps.map((s) => s.status);
    const status = statuses.includes("BLOCKED")
      ? "Blocked"
      : statuses.includes("FAILED")
      ? "Failed"
      : "Done";
    return { ...run, steps: [...run.steps].sort((a, b) => a.stepNumber - b.stepNumber), status };
  });
}