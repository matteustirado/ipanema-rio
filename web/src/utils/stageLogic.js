export function clampProgress(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function progressToVideoTime(progress, durationSeconds) {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  const clamped = clampProgress(progress);
  return Math.min(durationSeconds - 0.04, Math.max(0, clamped * durationSeconds));
}

export function formatTimecode(seconds) {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function resolveActiveAct(progress, acts) {
  if (!Array.isArray(acts) || acts.length === 0) return null;
  const clamped = clampProgress(progress);

  for (let i = acts.length - 1; i >= 0; i -= 1) {
    if (clamped >= acts[i].startProgress) {
      return acts[i];
    }
  }

  return acts[0];
}

export function findActByNavTarget(targetId, acts) {
  if (!Array.isArray(acts) || acts.length === 0) return null;

  const byId = acts.find((act) => act.id === targetId);
  if (byId) return byId;

  const byNavTab = acts.find((act) => act.navTab === targetId);
  return byNavTab ?? acts[0];
}