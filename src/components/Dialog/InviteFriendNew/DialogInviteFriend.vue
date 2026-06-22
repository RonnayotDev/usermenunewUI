<script setup>
import { addToast } from '@/helpers/toast';
import ItemImage from '@/components/Element/ItemImage.vue';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

import giftIconSrc from '@/assets/images/GiftVector.svg?url';
import mapBgSrc from '@/assets/images/MapVector.svg?url';
import countIconSrc from '@/assets/images/Vector-9.svg?url';
import checkIconSrc from '@/assets/images/TrueVector.svg?url';
import { useClipboard } from '@vueuse/core';
import { useActionLock } from '@/composables/useActionLock';

const model = defineModel({ default: null });
const open = computed({
  get: () => !!model.value,
  set: (v) => !v && (model.value = null),
});

const store = useStore();
const actionLock = useActionLock();

const inviteCodeInput = ref('');
const data = ref(null);
const isFetching = ref(false);
const SKELETON_MILESTONE_COUNT = 8;

const myCode = computed(() => data.value?.my_code || '-');
const myCodeInputRef = ref(null);
const myCodeForCopy = computed(() => {
  const code = data.value?.my_code;
  return typeof code === 'string' && code.trim() ? code : '';
});
const { copy, isSupported } = useClipboard({ source: myCodeForCopy, legacy: true });
const invitedCount = computed(() => {
  const raw = data.value?.current ?? data.value?.redeemed;
  return Math.max(0, Number(raw) || 0);
});
const totalCount = computed(() => Number(data.value?.total) || 0);

const milestoneRewards = computed(() => {
  const items = Array.isArray(data.value?.items) ? data.value.items : [];
  return [...items]
    .sort((a, b) => Number(a.number) - Number(b.number))
    .map((reward) => {
      const milestone = Number(reward.number) || 0;
      return {
        milestone,
        itemName: reward.name || 'item.svg',
        label: reward.label || 'Itemname',
        count: reward.count ?? 0,
        reached: invitedCount.value >= milestone,
        accepted: !!reward.redeemed,
      };
    });
});

watch(open, async (isOpen) => {
  if (!isOpen) {
    data.value = null;
    isFetching.value = false;
    return;
  }
  inviteCodeInput.value = '';
  await fetchInviteData();
});

function prevent(e) {
  e.preventDefault();
}

async function fetchInviteData() {
  isFetching.value = true;
  try {
    const res = await store.sApiSafe('fetchInviteFriends', {}, false, true, false);
    data.value = res?.value || null;
  } finally {
    isFetching.value = false;
  }
}

async function submitInviteCode() {
  if (!inviteCodeInput.value) return;

  await actionLock.withLock('inviteFriendCode', async () => {
    const res = await store.sApiSafe(
      'actionInviteFriendEnterCode',
      { code: inviteCodeInput.value },
      false,
      true,
      false,
    );
    if (!res) return;
    addToast('success', 'ยืนยันโค้ดสำเร็จ', 'ยืนยันโค้ดเชิญเพื่อนเรียบร้อยแล้ว');
    inviteCodeInput.value = '';
    await fetchInviteData();
  });
}

function copyMyCode() {
  const code = myCodeForCopy.value;
  if (!code || !isSupported.value) {
    addToast('destructive', 'ไม่สำเร็จ', 'ไม่สามารถคัดลอกโค้ดได้');
    return;
  }

  const el = myCodeInputRef.value;
  if (el) {
    el.focus();
    el.select();
  }

  nextTick(async () => {
    await copy(code);
    addToast('success', 'คัดลอกสำเร็จ', 'คัดลอกโค้ดเรียบร้อยแล้ว');
  });
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="invite-dialog line-seed-th max-w-none !w-[1000px] !max-w-[1000px] !h-[504px] !p-6 !gap-6"
      :disable-outside-pointer-events="true"
      :onCloseAutoFocus="prevent"
      :onOpenAutoFocus="prevent"
      :close-btn="false"
    >
      <div class="invite-dialog__head">
        <div class="invite-dialog__icon-wrap">
          <img class="invite-dialog__icon" :src="giftIconSrc" alt="" aria-hidden="true" />
        </div>

        <div class="invite-dialog__head-text">
          <div class="invite-dialog__small">LUV TOWN</div>
          <div class="invite-dialog__title">INVITE FRIEND</div>
        </div>

        <div class="invite-dialog__copy-wrap">
          <span v-if="isFetching" class="invite-dialog__skeleton invite-dialog__skeleton--code" />
          <input
            v-else
            ref="myCodeInputRef"
            type="text"
            class="invite-dialog__copy-code"
            :value="myCode"
            readonly
            tabindex="-1"
            aria-label="Your invite code"
          />
          <button
            type="button"
            class="invite-dialog__copy-btn"
            :disabled="isFetching"
            @click="copyMyCode"
          >
            Copy
          </button>
        </div>
      </div>

      <div class="invite-dialog__body">
        <img class="invite-dialog__map-bg" :src="mapBgSrc" alt="" aria-hidden="true" />

        <div class="invite-dialog__hero">
          <div class="invite-dialog__hero-title">
            <h3>INVITE FRIEND TO LUV TOWN</h3>
            <p>รับไอเทมเมื่อเพื่อนกรอกรหัสของคุณ</p>
          </div>

          <div class="invite-dialog__input-wrap">
            <input v-model.trim="inviteCodeInput" type="text" placeholder="Enter code here" maxlength="40" />
            <button type="button" @click="submitInviteCode">Confirm</button>
          </div>
        </div>

        <div class="invite-dialog__divider-row">
          <div class="line"></div>
          <span>Already Invited Friends :</span>
          <strong v-if="isFetching" class="invite-dialog__skeleton invite-dialog__skeleton--count" />
          <strong v-else>{{ invitedCount }}/{{ totalCount }}</strong>
          <div class="line"></div>
        </div>

        <div v-if="isFetching" class="invite-dialog__milestone-wrap invite-dialog__milestone-wrap--skeleton">
          <template v-for="n in SKELETON_MILESTONE_COUNT" :key="`sk-milestone-${n}`">
            <div class="invite-milestone">
              <div class="invite-dialog__skeleton invite-dialog__skeleton--label" />
              <div class="invite-dialog__skeleton invite-dialog__skeleton--item" />
            </div>
            <div v-if="n < SKELETON_MILESTONE_COUNT" class="invite-milestone__line" />
          </template>
        </div>

        <div v-else class="invite-dialog__milestone-wrap">
          <template v-for="(reward, idx) in milestoneRewards" :key="`milestone-${reward.milestone}`">
            <div class="invite-milestone">
              <div class="invite-milestone__label">{{ reward.milestone }} Players</div>
              <div
                class="invite-milestone__item"
                :class="{ 'is-reached': reward.reached, 'is-accepted': reward.accepted }"
              >
                <div class="invite-milestone__count">
                  <img class="invite-milestone__count-icon" :src="countIconSrc" alt="" aria-hidden="true" />
                  <span>{{ reward.count }}</span>
                </div>
                <ItemImage class="invite-milestone__image" :name="reward.itemName" />
                <img
                  v-if="reward.accepted"
                  class="invite-milestone__check"
                  :src="checkIconSrc"
                  alt=""
                  aria-hidden="true"
                />
                <small>{{ reward.label }}</small>
              </div>
            </div>

            <div
              v-if="idx < milestoneRewards.length - 1"
              class="invite-milestone__line"
              :class="{ 'is-reached': reward.reached }"
            ></div>
          </template>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>

<style lang="scss">
.invite-dialog {
  width: 1000px !important;
  max-width: 1000px !important;
  height: 504px !important;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.5);
  background: #000;
  padding: 24px !important;
  display: flex;
  flex-direction: column;
  gap: 24px !important;
}

.invite-dialog__head {
  width: 952px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.invite-dialog__icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 2px solid #209ce9;
  background: rgba(32, 156, 233, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
}

.invite-dialog__icon {

  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.5));
}

.invite-dialog__head-text {
  width: 688px;
  height: 36px;
  display: flex;
  flex-direction: column;
}

.invite-dialog__small {
  font-size: 10px;
  line-height: 18px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
}

.invite-dialog__title {
  font-size: 14px;
  line-height: 18px;
  font-weight: 700;
  color: #fff;
}

.invite-dialog__copy-wrap {
  width: 200px;
  height: 40px;
  border-radius: 8px;
  padding: 6px 6px 6px 12px;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 8px;
}

.invite-dialog__copy-code {
  flex-grow: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 17px;
  color: #fff;
  border: none;
  outline: none;
  background: transparent;
  padding: 0;
  font-family: inherit;
  cursor: default;
}

.invite-dialog__copy-btn {
  width: 56px;
  height: 28px;
  border-radius: 4px;
  background: #fff;
  border: none;
  font-size: 10px;
  font-weight: 700;
  line-height: 13px;
  color: #000;
}

.invite-dialog__body {
  width: 952px;
  height: 392px;
  border-radius: 10px;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  background: rgba(255, 255, 255, 0.05);
  padding: 40px 24px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  position: relative;
  overflow: hidden;
}

.invite-dialog__map-bg {
  position: absolute;
  width: 952px;
  height: 607px;
  left: 0;
  top: -74px;
  opacity: 0.6;
}

.invite-dialog__hero {
  width: 452px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  position: relative;
  z-index: 1;
}

.invite-dialog__hero-title {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.invite-dialog__hero-title h3 {
  margin: 0;
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  color: #00b0ff;
  text-shadow: 0px 0px 10px rgba(0, 176, 255, 0.3);
}

.invite-dialog__hero-title p {
  margin: 0;
  width: 452px;
  font-size: 12px;
  line-height: 16px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
}

.invite-dialog__input-wrap {
  width: 340px;
  height: 52px;
  border-radius: 8px;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  background: linear-gradient(0deg, rgba(34, 34, 34, 0.5), rgba(34, 34, 34, 0.5)), rgba(0, 0, 0, 0.9);
  padding: 6px 6px 6px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.invite-dialog__input-wrap input {
  flex-grow: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 12px;
  line-height: 18px;
}

.invite-dialog__input-wrap input::placeholder {
  color: rgba(255, 255, 255, 0.25);
}

.invite-dialog__input-wrap button {
  width: 100px;
  height: 40px;
  border-radius: 4px;
  border: 2px solid #00b0ff;
  background: rgba(0, 176, 255, 0.5);
  box-shadow: 0px 0px 10px rgba(0, 176, 255, 0.25);
  font-size: 15px;
  line-height: 20px;
  font-weight: 700;
  color: #fff;
}

.invite-dialog__divider-row {
  width: 904px;
  height: 18px;
  display: flex;
  align-items: center;
  gap: 4px;
  position: relative;
  z-index: 2;
}

.invite-dialog__divider-row .line {
  flex-grow: 1;
  height: 1px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.invite-dialog__divider-row span {
  font-size: 10px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.invite-dialog__divider-row strong {
  font-size: 10px;
  line-height: 18px;
  font-weight: 700;
  color: #00b0ff;
}

.invite-dialog__milestone-wrap {
  width: 904px;
  height: 138px;
  border-radius: 12px;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)), rgba(0, 0, 0, 0.8);
  padding: 12px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 0;
  position: relative;
  z-index: 3;
}

.invite-milestone {
  width: 88px;
  height: 114px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.invite-milestone__label {
  font-size: 8px;
  line-height: 18px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
}

.invite-milestone__item {
  width: 88px;
  height: 88px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.75);
  padding: 8px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

.invite-milestone__item.is-reached {
  background: linear-gradient(0deg, rgba(32, 156, 233, 0.2), rgba(32, 156, 233, 0.2)), rgba(0, 0, 0, 0.75);
  opacity: 0.75;
}

.invite-milestone__item.is-accepted {
  opacity: 0.5;
}

.invite-milestone__count {
  width: 72px;
  height: 13px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  color: #fff;
  font-size: 10px;
  line-height: 13px;
  opacity: 0.5;
}

.invite-milestone__count-icon {
  width: 8px;
  height: 8px;
}

.invite-milestone__image {
  width: 36px;
  height: 36px;
}

.invite-milestone__check {
  position: absolute;
  width: 20px;
  height: 20px;
  left: calc(50% - 20px / 2);
  top: calc(50% - 20px / 2);
  opacity: 0.7;
}

.invite-milestone__item small {
  width: 72px;
  text-align: center;
  font-size: 10px;
  line-height: 13px;
  color: rgba(255, 255, 255, 0.5);
}

.invite-milestone__line {
  width: 25px;
  height: 88px;
  display: flex;
  align-items: center;
}

.invite-milestone__line::before {
  content: '';
  width: 25px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.invite-milestone__line.is-reached::before {
  background: rgba(32, 156, 233, 0.5);
}

@keyframes invite-skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

.invite-dialog__skeleton {
  display: block;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.04) 0%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.04) 100%
  );
  background-size: 200% 100%;
  animation: invite-skeleton-shimmer 1.4s ease-in-out infinite;
  border-radius: 4px;
}

.invite-dialog__skeleton--code {
  flex-grow: 1;
  height: 17px;
}

.invite-dialog__skeleton--count {
  width: 48px;
  height: 18px;
  flex: none;
}

.invite-dialog__skeleton--label {
  width: 56px;
  height: 18px;
}

.invite-dialog__skeleton--item {
  width: 88px;
  height: 88px;
  border-radius: 8px;
}

.invite-dialog__milestone-wrap--skeleton {
  pointer-events: none;
}

.invite-dialog__copy-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
