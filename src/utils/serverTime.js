/** @returns {boolean} */
export function isUnixMilliseconds(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 1e12;
}

/** Normalize API timestamps to Unix seconds (backend contract). */
export function toServerUnixSeconds(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  if (isUnixMilliseconds(n)) return Math.floor(n / 1000);
  return Math.floor(n);
}

export function serverMsFromUnixSeconds(seconds) {
  return toServerUnixSeconds(seconds) * 1000;
}

/** Read `server_timestamp` from NUI / callback payloads. */
export function extractServerTimestamp(payload) {
  if (!payload || typeof payload !== 'object') return null;

  const raw =
    payload.server_timestamp ??
    payload.serverTimestamp ??
    payload.server_time ??
    null;

  if (raw === undefined || raw === null) return null;
  return toServerUnixSeconds(raw);
}
