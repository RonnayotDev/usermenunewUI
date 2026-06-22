/** Open URL in FiveM CEF via native bridge; fallback for dev browser. */
export function openExternalUrl(url) {
  const target = String(url || '').trim();
  if (!target) return;

  if (typeof window.invokeNative === 'function') {
    window.invokeNative('openUrl', target);
    return;
  }

  window.open(target, '_blank', 'noopener,noreferrer');
}
