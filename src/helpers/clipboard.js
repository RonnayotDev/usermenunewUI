function copyWithExecCommand(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.top = '0';
  field.style.left = '0';
  field.style.width = '1px';
  field.style.height = '1px';
  field.style.opacity = '0';
  field.style.pointerEvents = 'none';

  document.body.appendChild(field);
  field.focus();
  field.select();
  field.setSelectionRange(0, text.length);

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }

  document.body.removeChild(field);
  return ok;
}

/** Copy text — works in FiveM NUI where Clipboard API is often blocked. */
export async function copyToClipboard(text) {
  const value = String(text ?? '').trim();
  if (!value) return false;

  // Run synchronously first while the click user-gesture is still active (CEF/NUI).
  if (copyWithExecCommand(value)) return true;

  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // dev browser fallback only
    }
  }

  return false;
}
