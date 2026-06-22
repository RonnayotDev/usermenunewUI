<script setup>
import { addToast } from '@/helpers/toast';
import ItemImage from '@/components/Element/ItemImage.vue';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useActionLock } from '@/composables/useActionLock';

import dailyIconSrc from '@/assets/images/DailyVector.svg?url';
import countIconSrc from '@/assets/images/Vector-9.svg?url';
import checkIconSrc from '@/assets/images/TrueVector.svg?url';
import lockIconSrc from '@/assets/images/LockVector.svg?url';
import vectorStrokeSrc from '@/assets/images/Vector (Stroke).svg?url';
import starIconSrc from '@/assets/images/star.svg?url';

const SLOT_WIDTH = 110;
const SLOT_GAP = 10;
const SKELETON_SLOT_COUNT = 12;

const model = defineModel({ default: null });
const open = computed({
  get: () => !!model.value,
  set: (v) => !v && (model.value = null),
});

const store = useStore();
const actionLock = useActionLock();

const data = ref(null);
const isFetching = ref(false);
const dayTrackRef = ref(null);
const gridTrackRef = ref(null);
const canScrollLeft = ref(false);
const canScrollRight = ref(false);
let scrollSyncLock = false;

const metadata = computed(() => data.value?.metadata || {});
const items = computed(() => data.value?.items || []);

function normalizeUserTier(tier) {
  if (!tier || tier === 'free') return 'normal';
  return tier;
}

function getItemForTier(entry, uiTier) {
  if (!entry?.items) return null;
  if (uiTier === 'normal') {
    return entry.items.normal ?? entry.items.free ?? null;
  }
  return entry.items[uiTier] ?? null;
}

function toApiTier(uiTier) {
  return uiTier === 'normal' ? 'free' : uiTier;
}

const userTier = computed(() => normalizeUserTier(metadata.value.user_tier));
const isSuperPremium = computed(() => userTier.value === 'super_premium');
const isPremiumUser = computed(() => userTier.value === 'premium' || isSuperPremium.value);
const showPremiumBadgeLock = computed(() => !isPremiumUser.value);
const currentDay = computed(() => Number(metadata.value.current_day) || 1);

const allDays = computed(() =>
  items.value.map((entry) => entry.day).sort((a, b) => a - b),
);

function formatDayTab(day) {
  return `Day ${String(day).padStart(2, '0')}`;
}

function canAccessTier(tier) {
  return tier === 'normal' || userTier.value === 'premium' || userTier.value === 'super_premium';
}

function buildTierCards(tier) {
  const current = currentDay.value;
  return items.value.map((entry) => {
    const item = getItemForTier(entry, tier);
    const day = entry.day;
    const hasItem = !!item;
    const accepted = !!item?.accepted;
    const lockedByTier = tier === 'premium' && !canAccessTier('premium');
    const isFuture = day > current;
    const claimable =
      hasItem &&
      !accepted &&
      !lockedByTier &&
      (isSuperPremium.value ? true : day === current);
    const isPastLocked = day < current && !accepted && !claimable && !lockedByTier;

    return {
      day,
      tier,
      item,
      hasItem,
      accepted,
      lockedByTier,
      isFuture,
      claimable,
      showLock: lockedByTier || isPastLocked,
      count: item?.count || 0,
      label: item?.label || `Day ${day}`,
      name: item?.name || 'item.svg',
    };
  });
}

const normalCards = computed(() => buildTierCards('normal'));
const premiumCards = computed(() => buildTierCards('premium'));

const hasClaimableItems = computed(() =>
  [...normalCards.value, ...premiumCards.value].some((entry) => entry.claimable),
);

function cardStateClass(entry) {
  if (entry.accepted) return 'is-accepted';
  if (entry.claimable) return 'is-claimable';
  if (entry.showLock) return 'is-locked';
  return 'is-default';
}

function syncScroll(source, target) {
  if (scrollSyncLock || !source || !target) return;
  scrollSyncLock = true;
  target.scrollLeft = source.scrollLeft;
  scrollSyncLock = false;
}

function onDayTrackScroll(e) {
  syncScroll(e.target, gridTrackRef.value);
}

function onGridTrackScroll(e) {
  syncScroll(e.target, dayTrackRef.value);
  updateScrollState();
}

function updateScrollState() {
  const el = gridTrackRef.value;
  if (!el) {
    canScrollLeft.value = false;
    canScrollRight.value = false;
    return;
  }
  canScrollLeft.value = el.scrollLeft > 1;
  canScrollRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
}

function getSlotStride() {
  const row = gridTrackRef.value?.querySelector('.daily-login-dialog__item-row');
  const firstCard = row?.querySelector('.daily-login-card');
  if (!firstCard) return SLOT_WIDTH + SLOT_GAP;

  const secondCard = firstCard.nextElementSibling;
  if (secondCard instanceof HTMLElement) {
    return secondCard.offsetLeft - firstCard.offsetLeft;
  }

  const gap = Number.parseFloat(getComputedStyle(row).columnGap || getComputedStyle(row).gap) || SLOT_GAP;
  return firstCard.offsetWidth + gap;
}

function getVisibleDayIndex() {
  const el = gridTrackRef.value;
  if (!el) return 0;
  const stride = getSlotStride();
  if (!stride) return 0;
  return Math.round(el.scrollLeft / stride);
}

function scrollToDayIndex(index, behavior = 'auto') {
  const el = gridTrackRef.value;
  if (!el || !allDays.value.length) return;

  const stride = getSlotStride();
  const maxIndex = allDays.value.length - 1;
  const safeIndex = Math.min(maxIndex, Math.max(0, index));
  const left = safeIndex * stride;

  el.scrollTo({ left, behavior });
  if (dayTrackRef.value) dayTrackRef.value.scrollTo({ left, behavior });
  nextTick(updateScrollState);
}

function scrollByOneDay(direction) {
  scrollToDayIndex(getVisibleDayIndex() + direction);
}

function scrollPrev() {
  scrollByOneDay(-1);
}

function scrollNext() {
  scrollByOneDay(1);
}

function scrollToCurrentDay() {
  nextTick(() => {
    if (!allDays.value.length) return;
    const index = Math.max(0, currentDay.value - 1);
    const stride = getSlotStride();
    const left = Math.max(0, index * stride - stride * 2);
    const el = gridTrackRef.value;
    if (!el) return;
    el.scrollLeft = left;
    if (dayTrackRef.value) dayTrackRef.value.scrollLeft = left;
    updateScrollState();
  });
}

function onGridWheel(e) {
  const el = gridTrackRef.value;
  if (!el || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
  e.preventDefault();
  el.scrollBy({ left: e.deltaY, behavior: 'auto' });
}

watch(open, (isOpen) => {
  if (!isOpen) {
    data.value = null;
    isFetching.value = false;
    return;
  }
  fetchDailyLogin();
}, { flush: 'sync' });

watch(items, () => {
  nextTick(updateScrollState);
});

function prevent(e) {
  e.preventDefault();
}

async function fetchDailyLogin({ preserveScroll = false } = {}) {
  const gridLeft = preserveScroll ? gridTrackRef.value?.scrollLeft ?? 0 : null;
  const dayLeft = preserveScroll ? dayTrackRef.value?.scrollLeft ?? 0 : null;

  isFetching.value = true;
  try {
    const res = await store.sApiSafe('fetchDailyLogin', {}, false, true, false);
    data.value = res?.value || null;

    if (preserveScroll) {
      nextTick(() => {
        if (gridTrackRef.value) gridTrackRef.value.scrollLeft = gridLeft;
        if (dayTrackRef.value) dayTrackRef.value.scrollLeft = dayLeft;
        updateScrollState();
      });
      return;
    }

    scrollToCurrentDay();
  } finally {
    isFetching.value = false;
  }
}

async function claimItem(day, tier) {
  const cards = tier === 'premium' ? premiumCards.value : normalCards.value;
  const target = cards.find((entry) => entry.day === day);
  if (!target?.claimable) return;

  await actionLock.withLock(`dailyLoginClaim-${tier}`, async () => {
    const res = await store.sApiSafe(
      'actionDailyLoginClaim',
      { tier: toApiTier(tier), day },
      false,
      true,
      false,
    );
    if (!res) return;

    await fetchDailyLogin({ preserveScroll: true });
    const tierLabel = tier === 'premium' ? 'Premium' : 'Normal';
    addToast('success', 'รับรางวัลสำเร็จ', `รับรางวัล ${tierLabel} วันที่ ${day} เรียบร้อยแล้ว`);
  });
}

async function claimAll() {
  if (!hasClaimableItems.value) return;

  await actionLock.withLock('dailyLoginClaimAll', async () => {
    const res = await store.sApiSafe('actionDailyLoginClaimAll', {}, false, true, false);
    if (!res) return;

    await fetchDailyLogin({ preserveScroll: true });
    addToast('success', 'รับรางวัลสำเร็จ', 'รับรางวัลทั้งหมดเรียบร้อยแล้ว');
  });
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="daily-login-dialog line-seed-th max-w-none !w-[1552px] !max-w-[1552px]"
      :class="isSuperPremium ? 'daily-login-dialog--super !h-[524px] !p-0' : '!h-[418px] !p-6 !gap-6'"
      :disable-outside-pointer-events="true"
      :onCloseAutoFocus="prevent"
      :onOpenAutoFocus="prevent"
      :close-btn="false"
    >
      <div class="daily-login-dialog__shell">
        <div v-if="isSuperPremium" class="daily-login-dialog__gold-bar">
          <div class="daily-login-dialog__super-badge">
            <span>Super Premium</span>
            <img :src="starIconSrc" alt="" aria-hidden="true" />
          </div>
        </div>

        <div
          class="daily-login-dialog__inner"
          :class="{ 'daily-login-dialog__inner--super': isSuperPremium }"
        >
          <div class="daily-login-dialog__head">
            <div class="daily-login-dialog__head-icon-wrap">
              <img class="daily-login-dialog__head-icon" :src="dailyIconSrc" alt="" aria-hidden="true" />
            </div>
            <div class="daily-login-dialog__head-text">
              <div class="daily-login-dialog__small">LUV TOWN</div>
              <div class="daily-login-dialog__title">DAILY LOGIN</div>
            </div>
          </div>

          <div
            class="daily-login-dialog__content"
            :class="{ 'daily-login-dialog__content--super': isSuperPremium }"
          >
            <div
              v-if="isSuperPremium && !isFetching"
              class="daily-login-dialog__claim-all-row"
            >
              <p class="daily-login-dialog__claim-all-text">
                คุณเป็นสมาชิก Super Premium รับสิทธิ์ไอเทมทั้งหมดได้ทันที
              </p>
              <button
                type="button"
                class="daily-login-dialog__claim-all-btn"
                :disabled="!hasClaimableItems"
                @click="claimAll"
              >
                Claim all
              </button>
            </div>

            <div
              v-else-if="isFetching && data?.metadata?.user_tier === 'super_premium'"
              class="daily-login-dialog__claim-all-row daily-login-dialog__claim-all-row--skeleton"
            >
              <div class="daily-login-dialog__skeleton daily-login-dialog__skeleton--claim-text" />
              <div class="daily-login-dialog__skeleton daily-login-dialog__skeleton--claim-btn" />
            </div>

            <div v-if="isFetching" class="daily-login-dialog__board daily-login-dialog__board--skeleton">
              <div class="daily-login-dialog__days-row">
                <div class="daily-login-dialog__label-spacer" aria-hidden="true" />
                <div class="daily-login-dialog__days-track-wrap">
                  <div class="daily-login-dialog__days-track">
                    <div
                      v-for="n in SKELETON_SLOT_COUNT"
                      :key="`sk-day-${n}`"
                      class="daily-login-dialog__skeleton daily-login-dialog__skeleton--day-tab"
                    />
                  </div>
                </div>
              </div>

              <div class="daily-login-dialog__divider" aria-hidden="true" />

              <div class="daily-login-dialog__matrix">
                <div class="daily-login-dialog__tier-labels">
                  <div class="daily-login-dialog__tier-label">
                    <div class="daily-login-dialog__skeleton daily-login-dialog__skeleton--tier-badge" />
                  </div>
                  <div class="daily-login-dialog__tier-label">
                    <div class="daily-login-dialog__skeleton daily-login-dialog__skeleton--tier-badge" />
                  </div>
                </div>

                <div class="daily-login-dialog__grid-track-wrap">
                  <div class="daily-login-dialog__grid-body">
                    <div class="daily-login-dialog__item-row">
                      <div
                        v-for="n in SKELETON_SLOT_COUNT"
                        :key="`sk-normal-${n}`"
                        class="daily-login-dialog__skeleton daily-login-dialog__skeleton--card"
                      />
                    </div>
                    <div class="daily-login-dialog__item-row">
                      <div
                        v-for="n in SKELETON_SLOT_COUNT"
                        :key="`sk-premium-${n}`"
                        class="daily-login-dialog__skeleton daily-login-dialog__skeleton--card"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="daily-login-dialog__board">
        <div class="daily-login-dialog__days-row">
          <div class="daily-login-dialog__label-spacer" aria-hidden="true" />
          <div
            ref="dayTrackRef"
            class="daily-login-dialog__days-track-wrap"
            @scroll="onDayTrackScroll"
          >
            <div class="daily-login-dialog__days-track">
              <div
                v-for="day in allDays"
                :key="`day-tab-${day}`"
                class="daily-login-dialog__day-tab"
                :class="{ 'is-current': day === currentDay }"
              >
                {{ formatDayTab(day) }}
              </div>
            </div>
          </div>
        </div>

        <div class="daily-login-dialog__divider" aria-hidden="true" />

        <div class="daily-login-dialog__matrix">
          <div class="daily-login-dialog__tier-labels">
            <div class="daily-login-dialog__tier-label">
              <div class="daily-login-dialog__tier-badge daily-login-dialog__tier-badge--normal">
                <span>Normal</span>
              </div>
            </div>
            <div class="daily-login-dialog__tier-label">
              <div class="daily-login-dialog__tier-badge daily-login-dialog__tier-badge--premium">
                <span>Premium</span>
                <img v-if="showPremiumBadgeLock" :src="lockIconSrc" alt="" aria-hidden="true" />
              </div>
            </div>
          </div>

          <button
            v-if="canScrollLeft"
            type="button"
            class="daily-login-dialog__scroll-btn daily-login-dialog__scroll-btn--left"
            aria-label="Scroll rewards left"
            @click="scrollPrev"
          >
            <img :src="vectorStrokeSrc" alt="" aria-hidden="true" />
          </button>

          <div
            ref="gridTrackRef"
            class="daily-login-dialog__grid-track-wrap"
            @scroll="onGridTrackScroll"
            @wheel="onGridWheel"
          >
            <div class="daily-login-dialog__grid-body">
              <div class="daily-login-dialog__item-row">
                <button
                  v-for="entry in normalCards"
                  :key="`normal-${entry.day}`"
                  type="button"
                  class="daily-login-card"
                  :class="cardStateClass(entry)"
                  :disabled="!entry.claimable"
                  @click="claimItem(entry.day, 'normal')"
                >
                  <div class="daily-login-card__count">
                    <img class="daily-login-card__count-icon" :src="countIconSrc" alt="" aria-hidden="true" />
                    <span>{{ entry.count }}</span>
                  </div>
                  <img
                    v-if="entry.showLock"
                    class="daily-login-card__lock"
                    :src="lockIconSrc"
                    alt=""
                    aria-hidden="true"
                  />
                  <img
                    v-else-if="entry.accepted"
                    class="daily-login-card__accepted"
                    :src="checkIconSrc"
                    alt=""
                    aria-hidden="true"
                  />
                  <ItemImage class="daily-login-card__item-image" :name="entry.name" />
                  <small class="daily-login-card__label">{{ entry.label }}</small>
                </button>
              </div>

              <div class="daily-login-dialog__item-row">
                <button
                  v-for="entry in premiumCards"
                  :key="`premium-${entry.day}`"
                  type="button"
                  class="daily-login-card"
                  :class="cardStateClass(entry)"
                  :disabled="!entry.claimable"
                  @click="claimItem(entry.day, 'premium')"
                >
                  <div class="daily-login-card__count">
                    <img class="daily-login-card__count-icon" :src="countIconSrc" alt="" aria-hidden="true" />
                    <span>{{ entry.count }}</span>
                  </div>
                  <img
                    v-if="entry.showLock"
                    class="daily-login-card__lock"
                    :src="lockIconSrc"
                    alt=""
                    aria-hidden="true"
                  />
                  <img
                    v-else-if="entry.accepted"
                    class="daily-login-card__accepted"
                    :src="checkIconSrc"
                    alt=""
                    aria-hidden="true"
                  />
                  <ItemImage class="daily-login-card__item-image" :name="entry.name" />
                  <small class="daily-login-card__label">{{ entry.label }}</small>
                </button>
              </div>
            </div>
          </div>

          <button
            v-if="canScrollRight"
            type="button"
            class="daily-login-dialog__scroll-btn daily-login-dialog__scroll-btn--right"
            aria-label="Scroll rewards right"
            @click="scrollNext"
          >
            <img :src="vectorStrokeSrc" alt="" aria-hidden="true" />
          </button>
        </div>
            </div>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>

<style lang="scss">
.daily-login-dialog {
  box-sizing: border-box;
  width: 1552px !important;
  max-width: 1552px !important;
  border-radius: 16px;
  background: rgba(0, 0, 0, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.daily-login-dialog--super {
  background: transparent !important;
  border: none !important;
  overflow: visible;
  isolation: isolate;
}

.daily-login-dialog__shell {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.daily-login-dialog__gold-bar {
  position: relative;
  flex: none;
  width: 100%;
  height: 48px;
  margin: -16px 0;
  background: linear-gradient(0deg, rgba(226, 165, 32, 0.4), rgba(226, 165, 32, 0.4)), rgba(0, 0, 0, 0.8);
  border-radius: 16px 16px 0 0;
  z-index: 0;
}

.daily-login-dialog__super-badge {
  position: absolute;
  left: 50%;
  top: 16px;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 99px;
  filter: drop-shadow(0px 0px 10px rgba(226, 165, 32, 0.5));

  span {
    font-size: 14px;
    font-weight: 700;
    line-height: 19px;
    color: #e2a520;
    text-shadow: 0px 0px 10px rgba(226, 165, 32, 0.5);
    white-space: nowrap;
  }

  img {
    width: 12px;
    height: 12px;
    flex: none;
  }
}

.daily-login-dialog__inner {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.daily-login-dialog__inner--super {
  flex: 1;
  height: 492px;
  padding: 24px;
  background: rgba(0, 0, 0, 0.9);
  border-radius: 16px;
  z-index: 1;
}

.daily-login-dialog__content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.daily-login-dialog__content--super {
  gap: 12px;
}

.daily-login-dialog__claim-all-row {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 62px;
  padding: 12px 12px 12px 24px;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.8);
  border-radius: 8px;
  flex: none;
}

.daily-login-dialog__claim-all-text {
  margin: 0;
  flex: 1;
  font-size: 14px;
  font-weight: 400;
  line-height: 19px;
  text-align: left;
  color: rgba(255, 255, 255, 0.5);
}

.daily-login-dialog__claim-all-btn {
  flex: none;
  width: 120px;
  height: 38px;
  border: 2px solid #00b0ff;
  border-radius: 8px;
  padding: 0 16px;
  background: rgba(0, 176, 255, 0.5);
  box-shadow: 0px 0px 10px rgba(0, 176, 255, 0.25);
  font-size: 14px;
  font-weight: 700;
  line-height: 19px;
  color: #fff;
  text-shadow: 0px 0px 4px rgba(0, 176, 255, 0.5);
  cursor: pointer;

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
}

.daily-login-dialog__head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 40px;
}

.daily-login-dialog__head-icon-wrap {
  box-sizing: border-box;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 2px solid #209ce9;
  background: rgba(32, 156, 233, 0.75);
  display: flex;
  justify-content: center;
  align-items: center;
  flex: none;
}

.daily-login-dialog__head-icon {

  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.5));
}

.daily-login-dialog__head-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  height: 36px;
}

.daily-login-dialog__small {
  font-size: 10px;
  font-weight: 700;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.daily-login-dialog__title {
  font-size: 14px;
  font-weight: 700;
  line-height: 18px;
  color: #fff;
}

.daily-login-dialog__board {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  height: 306px;
  padding: 16px;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.8);
  border-radius: 16px;
}

.daily-login-dialog__days-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: 24px;
  min-height: 24px;
}

.daily-login-dialog__label-spacer {
  flex: none;
  width: 32px;
  margin-right: 10px;
}

.daily-login-dialog__days-track-wrap {
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.daily-login-dialog__days-track {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
  width: max-content;
  min-height: 24px;
  padding: 0 4px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}

.daily-login-dialog__day-tab {
  flex: none;
  width: 110px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  line-height: 13px;
  color: rgba(255, 255, 255, 0.2);
}

.daily-login-dialog__day-tab.is-current {
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)), rgba(0, 0, 0, 0.8);
  color: #fff;
}

.daily-login-dialog__divider {
  width: 100%;
  height: 0;
  border-top: 1px dashed rgba(255, 255, 255, 0.1);
  flex: none;
}

.daily-login-dialog__matrix {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  height: 230px;
  min-height: 0;
}

.daily-login-dialog__tier-labels {
  flex: none;
  width: 32px;
  height: 230px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.daily-login-dialog__tier-label {
  flex: none;
  width: 32px;
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.daily-login-dialog__tier-badge {
  flex: none;
  width: 110px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transform: rotate(-90deg);

  span {
    font-size: 14px;
    font-weight: 700;
    line-height: 19px;
    white-space: nowrap;
  }

  img {
    width: 10px;
    height: 12px;
    flex: none;
  }
}

.daily-login-dialog__tier-badge--normal {
  background: linear-gradient(0deg, rgba(32, 152, 226, 0.2), rgba(32, 152, 226, 0.2)), rgba(0, 0, 0, 0.8);

  span {
    color: #2098e2;
    text-shadow: 0px 0px 10px rgba(32, 152, 226, 0.5);
  }
}

.daily-login-dialog__tier-badge--premium {
  background: linear-gradient(0deg, rgba(226, 165, 32, 0.2), rgba(226, 165, 32, 0.2)), rgba(0, 0, 0, 0.8);

  span {
    color: #e2a520;
    text-shadow: 0px 0px 10px rgba(226, 165, 32, 0.5);
  }

  img {
    filter: drop-shadow(0px 0px 10px rgba(226, 165, 32, 0.5))
      brightness(0) saturate(100%) invert(72%) sepia(79%) saturate(462%) hue-rotate(358deg) brightness(92%) contrast(89%);
  }
}

.daily-login-dialog__grid-track-wrap {
  flex: 1;
  min-width: 0;
  height: 230px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.daily-login-dialog__grid-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: max-content;
  min-height: 230px;
}

.daily-login-dialog__item-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;
  height: 110px;
}

.daily-login-dialog__scroll-btn {
  flex: none;
  width: 32px;
  height: 230px;
  border: none;
  border-radius: 8px;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)), rgba(0, 0, 0, 0.8);
  z-index: 2;

}

.daily-login-dialog__scroll-btn--right img {
  transform: rotate(0deg);
}

.daily-login-dialog__scroll-btn--left {
  position: absolute;
  left: 42px;
  top: 0;
  z-index: 3;

  img {
    transform: rotate(-180deg);
  }
}

.daily-login-card {
  box-sizing: border-box;
  width: 110px;
  height: 110px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.75);
  padding: 24px 8px 8px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  position: relative;
  isolation: isolate;
  cursor: default;
}

.daily-login-card.is-default {
  background: rgba(0, 0, 0, 0.75);

  .daily-login-card__label {
    color: #fff;
  }

  .daily-login-card__count {
    color: rgba(255, 255, 255, 0.5);
  }
}

.daily-login-card.is-locked {
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.75);
  opacity: 0.5;

  .daily-login-card__count {
    color: rgba(255, 255, 255, 0.25);
  }

  .daily-login-card__count-icon {
    opacity: 0.25;
  }

  .daily-login-card__label {
    color: rgba(255, 255, 255, 0.5);
  }
}

.daily-login-card.is-claimable {
  border: 1px solid #209ce9;
  background: linear-gradient(0deg, rgba(32, 156, 233, 0.2), rgba(32, 156, 233, 0.2)), rgba(0, 0, 0, 0.75);
  box-shadow: 0px 0px 10px rgba(32, 156, 233, 0.5);
  cursor: pointer;

  &:hover:not(:disabled) {
    background: linear-gradient(0deg, rgba(32, 156, 233, 0.3), rgba(32, 156, 233, 0.3)), rgba(0, 0, 0, 0.75);
  }

  .daily-login-card__item-image {
    filter: drop-shadow(0px 0px 25px rgba(32, 156, 233, 0.25));
  }

  .daily-login-card__label {
    color: #fff;
  }
}

.daily-login-card.is-accepted {
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.75);
  opacity: 0.5;

  .daily-login-card__count,
  .daily-login-card__item-image,
  .daily-login-card__label {
    opacity: 0.5;
  }
}

.daily-login-card:disabled {
  cursor: default;
}

.daily-login-card__count {
  position: absolute;
  top: 8px;
  right: 10px;
  height: 16px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  line-height: 16px;
}

.daily-login-card__count-icon {
  width: 8px;
  height: 8px;
  flex: none;
}

.daily-login-card__lock {
  position: absolute;
  width: 10px;
  height: 12px;
  top: 11px;
  left: 10px;
}

.daily-login-card__accepted {
  position: absolute;
  width: 20px;
  height: 20px;
  left: calc(50% - 10px);
  top: calc(50% - 10px);
  opacity: 0.7;
  z-index: 2;
}

.daily-login-card__item-image {
  width: 56px;
  height: 56px;
  object-fit: contain;
  z-index: 0;
}

.daily-login-card__label {
  width: 100%;
  text-align: center;
  font-size: 12px;
  line-height: 16px;
  z-index: 1;
}

@keyframes daily-login-skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

.daily-login-dialog__skeleton {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.04) 0%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.04) 100%
  );
  background-size: 200% 100%;
  animation: daily-login-skeleton-shimmer 1.4s ease-in-out infinite;
}

.daily-login-dialog__skeleton--day-tab {
  flex: none;
  width: 110px;
  height: 24px;
  border-radius: 6px;
}

.daily-login-dialog__skeleton--tier-badge {
  width: 110px;
  height: 32px;
  border-radius: 8px;
  transform: rotate(-90deg);
}

.daily-login-dialog__skeleton--card {
  flex: none;
  width: 110px;
  height: 110px;
  border-radius: 8px;
}

.daily-login-dialog__claim-all-row--skeleton {
  pointer-events: none;
}

.daily-login-dialog__skeleton--claim-text {
  flex: 1;
  height: 19px;
  border-radius: 4px;
}

.daily-login-dialog__skeleton--claim-btn {
  flex: none;
  width: 120px;
  height: 38px;
  border-radius: 8px;
}
</style>
