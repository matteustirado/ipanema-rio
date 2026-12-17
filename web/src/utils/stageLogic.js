export function clampProgress(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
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

export function progressToVideoTime(progress, durationSeconds, acts = null) {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  const clamped = clampProgress(progress);
  const maxTime = Math.max(0, durationSeconds - 0.04);

  if (
    Array.isArray(acts) &&
    acts.length > 0 &&
    Number.isFinite(acts[0]?.videoStartSec)
  ) {
    const referenceDuration = acts[acts.length - 1]?.videoEndSec;
    if (Number.isFinite(referenceDuration) && referenceDuration > 0) {
      const active =
        acts.find(
          (act) => clamped >= act.startProgress && clamped <= act.endProgress
        ) || resolveActiveAct(clamped, acts);

      if (
        active &&
        Number.isFinite(active.videoStartSec) &&
        Number.isFinite(active.videoEndSec)
      ) {
        const span = Math.max(0.0001, active.endProgress - active.startProgress);
        const localRatio = Math.max(
          0,
          Math.min(1, (clamped - active.startProgress) / span)
        );
        const mappedRefSec =
          active.videoStartSec +
          localRatio * (active.videoEndSec - active.videoStartSec);
        const scaledSec = (mappedRefSec / referenceDuration) * durationSeconds;
        return Math.min(maxTime, Math.max(0, scaledSec));
      }
    }
  }

  return Math.min(maxTime, Math.max(0, clamped * durationSeconds));
}

export function resolveActVideoTime(act, durationSeconds, acts = null) {
  if (!act || !Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  const maxTime = Math.max(0, durationSeconds - 0.04);
  const referenceDuration =
    Array.isArray(acts) &&
    acts.length > 0 &&
    Number.isFinite(acts[acts.length - 1]?.videoEndSec)
      ? acts[acts.length - 1].videoEndSec
      : durationSeconds;

  const targetRefSec = Number.isFinite(act.mobileJumpSec)
    ? act.mobileJumpSec
    : Number.isFinite(act.videoJumpSec)
      ? act.videoJumpSec
      : null;

  if (targetRefSec !== null && referenceDuration > 0) {
    const scaled = (targetRefSec / referenceDuration) * durationSeconds;
    return Math.min(maxTime, Math.max(0, scaled));
  }

  return progressToVideoTime(act.jumpProgress ?? 0, durationSeconds, acts);
}

export function formatTimecode(seconds) {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function findActByNavTarget(targetId, acts) {
  if (!Array.isArray(acts) || acts.length === 0) return null;

  const byId = acts.find((act) => act.id === targetId);
  if (byId) return byId;

  const byNavTab = acts.find((act) => act.navTab === targetId);
  return byNavTab ?? acts[0];
}
