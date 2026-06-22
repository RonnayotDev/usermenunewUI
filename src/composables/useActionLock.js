export function useActionLock() {
  const locks = new Set();

  function isLocked(key = 'default') {
    return locks.has(key);
  }

  function isAnyLocked() {
    return locks.size > 0;
  }

  function tryBegin(key = 'default') {
    if (locks.has(key)) return false;
    locks.add(key);
    return true;
  }

  function end(key = 'default') {
    locks.delete(key);
  }

  async function withLock(key, fn) {
    if (!tryBegin(key)) return null;
    try {
      return await fn();
    } finally {
      end(key);
    }
  }

  return { isLocked, isAnyLocked, tryBegin, end, withLock };
}
