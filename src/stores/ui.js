import { extractServerTimestamp, serverMsFromUnixSeconds, toServerUnixSeconds } from '@/utils/serverTime';

export const useStore = defineStore('counter', () => {
  const loading = reactive({});
  const isLoading = computed(() => !Object.values(unref(loading)).every(el => !el));

  function setLoading(key, value) {
    loading[`custom_${key}`] = !!value;
  }

  const passthrough = ref(null);

  /** ms added to `Date.now()` to approximate server clock */
  const timeOffset = ref(0);
  const serverTimeSynced = ref(false);
  const lastServerTimestampSec = ref(0);

  function applyOffsetFromServerSec(serverSec, clientAnchorMs = Date.now()) {
    const sec = toServerUnixSeconds(serverSec);
    if (!sec) return false;

    timeOffset.value = serverMsFromUnixSeconds(sec) - clientAnchorMs;
    lastServerTimestampSec.value = sec;
    serverTimeSynced.value = true;
    return true;
  }

  function ingestServerTimestamp(payload) {
    const sec = extractServerTimestamp(payload);
    if (!sec) return false;
    return applyOffsetFromServerSec(sec);
  }

  /** Sync once on UI ready — `getServerTime` returns epoch ms (Lua * 1000). */
  async function syncServerTime() {
    const t0 = Date.now();
    const req = await api('getServerTime');
    const t1 = Date.now();

    if (!req?.result) return false;

    const serverSec = toServerUnixSeconds(req.time ?? req.server_time ?? req.server_timestamp);
    if (!serverSec) return false;

    const clientMidMs = t0 + (t1 - t0) / 2;
    applyOffsetFromServerSec(serverSec, clientMidMs);
    console.log('[serverTime] synced offset(ms)', timeOffset.value, 'server(s)', serverSec);
    return true;
  }

  function serverNowMs() {
    return Date.now() + timeOffset.value;
  }

  function serverNowSec() {
    return Math.floor(serverNowMs() / 1000);
  }

  async function _onReady() {
    await api('ready');
    await syncServerTime();
  }

  function setPassthrough(value) {
    passthrough.value = value;
  }

  async function _onOpen() {}
  async function _onClose() {}

  async function sApi(path, data) {
    const res = await api(path, { ...data, passthrough: passthrough.value });
    ingestServerTimestamp(res);
    if (res?.value && typeof res.value === 'object') ingestServerTimestamp(res.value);
    if (res?.data && typeof res.data === 'object') ingestServerTimestamp(res.data);
    return res;
  }

  async function sApiSafe(path, data = {}, closeOnFailure = false, withLoading = false, fatalError = false) {
    const loadingKey = `loading-${path}`;
    if (withLoading) loading[loadingKey] = true;

    try {
      const res = await sApi(path, data);

      if (!res.result && closeOnFailure) sApi('close');

      if (!res.result) {
        addToast('destructive', 'ดำเนินการไม่สำเร็จ', res.message);
        if (fatalError) throw Error(res.message);
        return null;
      }

      return res;
    } catch (error) {
      if (closeOnFailure) sApi('close');
      addToast('destructive', 'ดำเนินการไม่สำเร็จ', error.toString());
      if (fatalError) throw Error(error.toString());
    } finally {
      if (withLoading) loading[loadingKey] = false;
    }

    return null;
  }

  const closeCallback = [];

  function onClose(func) {
    closeCallback.push(func);
  }

  function offClose(func) {
    const index = closeCallback.indexOf(func);
    if (index < 0) return;

    closeCallback.splice(index, 1);
  }

  async function close(force) {
    if (!force) {
      if (isLoading.value) return false;

      for (const func of closeCallback) {
        const res = await func();
        if (!res) return false;
      }
    }

    await sApi('close');
  }

  return {
    sApi,
    sApiSafe,
    setLoading,
    isLoading,

    setPassthrough,

    _onReady,
    _onOpen,
    _onClose,

    onClose,
    offClose,
    close,

    syncServerTime,
    ingestServerTimestamp,
    serverTimeSynced,
    lastServerTimestampSec,
    timeOffset,
    serverNowMs,
    serverNowSec,
  };
});
