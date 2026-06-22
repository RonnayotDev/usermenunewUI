<script setup>
import { addToast } from '@/helpers/toast';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

import settingHeaderIconSrc from '@/assets/images/SettingVector.svg?url';
import heartVectorSrc from '@/assets/images/HeartVector.svg?url';
import twitterVectorSrc from '@/assets/images/TwitterVector.svg?url';
import propVectorSrc from '@/assets/images/PropVector.svg?url';
import crosshairVectorSrc from '@/assets/images/CrosshairVector.svg?url';
import fashionVectorSrc from '@/assets/images/FashionVector.svg?url';
import { useActionLock } from '@/composables/useActionLock';

/** UI presentation keyed by LUA setting `name` from fetchMetadata */
const SETTING_UI_BY_NAME = {
  hp_hud_hide: {
    title: 'Health Bar',
    description: 'ตั้งค่าการเเสดงผลหลอดเลือด',
    icon: heartVectorSrc,
  },
  chat_hide: {
    title: 'Twitter Chat',
    description: 'ตั้งค่าการเเสดงผลเเชททวิตเตอร์',
    icon: twitterVectorSrc,
  },
  prop_disable: {
    title: 'Prop Display',
    description: 'ตั้งค่าการเเสดงผล Prop ต่างๆ',
    icon: propVectorSrc,
  },
  crosshair_hide: {
    title: 'Crosshair Display',
    description: 'ตั้งค่าการเเสดงผลเป้าปืน',
    icon: crosshairVectorSrc,
  },
  fashion_hide: {
    title: 'Fashion Display',
    description: 'ตั้งค่าการเเสดงผลแฟชั่นต่างๆ',
    icon: fashionVectorSrc,
  },
};

/** LUA stores hide/disable flags; UI ON/OFF means display is shown/hidden */
function toDisplayEnabled(apiValue) {
  return !apiValue;
}

function toApiValue(displayEnabled) {
  return !displayEnabled;
}

function mapMetadataSettings(items = []) {
  return items.map((item) => {
    const ui = SETTING_UI_BY_NAME[item.name] || {};
    return {
      key: item.name,
      title: ui.title || item.label || item.name,
      description: ui.description || '',
      icon: ui.icon || heartVectorSrc,
      enabled: toDisplayEnabled(!!item.value),
    };
  });
}

const model = defineModel({ default: null });
const settings = ref([]);
const pendingSettingKey = ref(null);

const store = useStore();
const actionLock = useActionLock();

function isSettingPending(key) {
  return pendingSettingKey.value === key;
}

const open = computed({
  get: () => !!model.value,
  set: (v) => !v && (model.value = null),
});

function prevent(e) {
  e.preventDefault();
}

async function loadSettings() {
  const res = await store.sApiSafe('fetchMetadata', {}, false, true, false);
  if (!res?.value?.settings?.length) return;
  settings.value = mapMetadataSettings(res.value.settings);
}

watch(open, (isOpen) => {
  if (isOpen) loadSettings();
});

async function setSettingValue(settingKey, nextDisplayEnabled) {
  const target = settings.value.find((item) => item.key === settingKey);
  if (!target || target.enabled === nextDisplayEnabled || pendingSettingKey.value) return;

  pendingSettingKey.value = settingKey;
  try {
    const res = await actionLock.withLock(`setting-${settingKey}`, async () =>
      store.sApiSafe(
        'actionSettingSet',
        { name: settingKey, value: toApiValue(nextDisplayEnabled) },
        false,
        true,
        false,
      ),
    );
    if (!res) return;

    target.enabled = nextDisplayEnabled;
    addToast(undefined, 'แจ้งเตือน', `ได้ตั้งค่า "${target.title}" เป็น ${nextDisplayEnabled ? 'เปิด' : 'ปิด'} แล้ว`);
  } finally {
    pendingSettingKey.value = null;
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="setting-dialog line-seed-th max-w-none !w-[640px] !max-w-[640px] !h-[548px] !p-6 !gap-6"
      :disable-outside-pointer-events="true"
      :onCloseAutoFocus="prevent"
      :onOpenAutoFocus="prevent"
    >
      <div class="setting-dialog__head">
        <div class="setting-dialog__head-icon-wrap">
          <img class="setting-dialog__head-icon" :src="settingHeaderIconSrc" alt="" aria-hidden="true" />
        </div>
        <div class="setting-dialog__head-text">
          <div class="setting-dialog__small">LUV TOWN</div>
          <div class="setting-dialog__title">SETTING</div>
        </div>
      </div>

      <div class="setting-dialog__body">
        <div v-for="row in settings" :key="row.key" class="setting-dialog__item">
          <div class="setting-dialog__item-icon-wrap">
            <img class="setting-dialog__item-icon" :src="row.icon" alt="" aria-hidden="true" />
          </div>
          <div class="setting-dialog__item-text">
            <div class="setting-dialog__item-title">{{ row.title }}</div>
            <div class="setting-dialog__item-desc">{{ row.description }}</div>
          </div>
          <div
            class="setting-dialog__actions"
            :class="{
              'is-pending': isSettingPending(row.key),
              'is-blocked': !!pendingSettingKey && !isSettingPending(row.key),
            }"
          >
            <button
              type="button"
              class="setting-dialog__btn"
              :class="{ 'is-active': row.enabled && !isSettingPending(row.key) }"
              :disabled="!!pendingSettingKey"
              @click="setSettingValue(row.key, true)"
            >
              {{ isSettingPending(row.key) ? '...' : 'ON' }}
            </button>
            <button
              type="button"
              class="setting-dialog__btn"
              :class="{ 'is-active': !row.enabled && !isSettingPending(row.key) }"
              :disabled="!!pendingSettingKey"
              @click="setSettingValue(row.key, false)"
            >
              {{ isSettingPending(row.key) ? '...' : 'OFF' }}
            </button>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>

<style lang="scss">
.setting-dialog {
  box-sizing: border-box;
  width: 640px !important;
  max-width: 640px !important;
  height: 548px !important;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.5);
  background: #000;
  padding: 24px !important;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px !important;
}

.setting-dialog__head {
  width: 592px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 16px;
}

.setting-dialog__head-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 2px solid #209ce9;
  background: rgba(32, 156, 233, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
}

.setting-dialog__head-icon {
  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.5));
}

.setting-dialog__head-text {
  width: 123px;
  height: 36px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.setting-dialog__small {
  font-weight: 700;
  font-size: 10px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.setting-dialog__title {
  font-weight: 700;
  font-size: 14px;
  line-height: 18px;
  color: #fff;
}

.setting-dialog__body {
  box-sizing: border-box;
  width: 592px;
  height: 436px;
  border-radius: 10px;
  padding: 24px;
  gap: 12px;
  display: flex;
  flex-direction: column;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.75);
}

.setting-dialog__item {
  width: 544px;
  height: 68px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
}

.setting-dialog__item-icon-wrap {
  box-sizing: border-box;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.setting-dialog__item-icon {
  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.5));
}

.setting-dialog__item-text {
  width: 284px;
  height: 37px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  flex-grow: 1;
}

.setting-dialog__item-title {
  font-weight: 700;
  font-size: 14px;
  line-height: 19px;
  color: #fff;
}

.setting-dialog__item-desc {
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  color: rgba(255, 255, 255, 0.25);
}

.setting-dialog__actions {
  width: 168px;
  height: 44px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.setting-dialog__btn {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  width: 80px;
  height: 44px;
  padding: 10px 24px;
  gap: 16px;
  border-radius: 8px;
  border: 1px solid #232323;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), rgba(35, 35, 35, 0.65);
  color: #fff;
  font-family: 'Kanit', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 21px;
  text-align: center;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.setting-dialog__btn:hover {
  background:
    linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)),
    linear-gradient(0deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)),
    rgba(35, 35, 35, 0.65);
}

.setting-dialog__btn.is-active {
  padding: 10px;
  gap: 8px;
  border: 1px solid #209ce9;
  background: linear-gradient(0deg, rgba(32, 156, 233, 0.2), rgba(32, 156, 233, 0.2)), rgba(0, 0, 0, 0.75);
  text-shadow: 0px 0px 25px rgba(255, 255, 255, 0.5);
}

.setting-dialog__btn.is-active:hover {
  background: linear-gradient(0deg, rgba(32, 156, 233, 0.3), rgba(32, 156, 233, 0.3)), rgba(0, 0, 0, 0.75);
}

.setting-dialog__actions.is-pending .setting-dialog__btn {
  opacity: 0.4;
  cursor: not-allowed;
  border-color: #232323;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), rgba(35, 35, 35, 0.65);
  color: rgba(255, 255, 255, 0.35);
  text-shadow: none;
}

.setting-dialog__actions.is-pending .setting-dialog__btn:hover {
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), rgba(35, 35, 35, 0.65);
}

.setting-dialog__actions.is-blocked .setting-dialog__btn {
  opacity: 0.35;
  cursor: not-allowed;
}

.setting-dialog__btn:disabled {
  pointer-events: none;
}
</style>
