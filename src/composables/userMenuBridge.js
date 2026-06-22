const patchListeners = new Set();

/** @param {(patch: { profile?: object, metadata?: object }) => void} fn */
export function subscribeUserMenuPatch(fn) {
  patchListeners.add(fn);
  return () => patchListeners.delete(fn);
}

/** Called from App.vue when Lua sends SendNUIMessage partial updates */
export function applyUserMenuPatch(patch) {
  if (!patch || typeof patch !== 'object') return;
  patchListeners.forEach((fn) => {
    try {
      fn(patch);
    } catch (err) {
      console.error('[userMenuBridge] patch listener failed', err);
    }
  });
}
