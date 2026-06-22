<script setup>
import bgAirdropCardSrc from '@/assets/images/bg-airdrop-card.svg?url';
import bgAirdropPurgeSrc from '@/assets/images/bg-airdrop-purge.svg?url';
import bgSupplyBoxSrc from '@/assets/images/bg-supply-box.svg?url';
import bgGunShopSrc from '@/assets/images/bg-gun-shop.svg?url';
import bgXqQuizSrc from '@/assets/images/bg-xq-quiz.svg?url';
import bgFallInLuvSrc from '@/assets/images/bg-fall-in-luv.svg?url';
import elementAirdropSrc from '@/assets/images/Element-Airdrop.svg?url';
import rightAngleSrc from '@/assets/images/right-angle.svg?url';
import { toServerUnixSeconds } from '@/utils/serverTime';
import { useActionLock } from '@/composables/useActionLock';

const store = useStore();
const actionLock = useActionLock();
const emit = defineEmits(['close']);

/** Card `key` maps to fetchMetadata.events `name` via kebab-case → snake_case */
const staticCards = [
  { key: 'airdrop-purge', title: 'AIRDROP PURGE', description: 'A chaotic battle for the supply crate - fight, shoot, and survive to secure the prize.', size: 'large', bg: bgAirdropPurgeSrc },
  { key: 'supply-box', title: 'SUPPLY BOX', description: 'Rush to capture the supply crate placed in the middle of the area before your rivals get it first.', size: 'large', bg: bgSupplyBoxSrc },
  { key: 'gun-shop', title: 'GUN SHOP', description: 'Intense combat inside the gun shop - fight for weapons and ammo to survive the battlefield.', size: 'large', bg: bgGunShopSrc },
  { key: 'xo-quiz', title: 'XO QUIZ', description: 'Test your knowledge and quick thinking in the XO quiz game with friends, and compete for rewards.', size: 'large', bg: bgXqQuizSrc, joinLabel: 'JOIN NOW!' },
  { key: 'fall-in-luv', title: 'FALL IN LUV', description: 'Dodge giant falling hearts while racing to survive and collect as many points as possible.', size: 'large', bg: bgFallInLuvSrc, joinLabel: 'JOIN NOW!' },
];

const metadataAirdrops = ref([]);
const metadataEvents = ref([]);

function formatAirdropTitle(label) {
  const type = String(label || 'Airdrop').split(/\s+/)[0];
  return `AIRDROP - ${type.toUpperCase()}`;
}

const airdropCards = computed(() =>
  metadataAirdrops.value.map((drop) => ({
    key: drop.name,
    title: formatAirdropTitle(drop.label),
    description: 'Race to grab the supply crate dropping.',
    size: 'small',
    bg: bgAirdropCardSrc,
  })),
);

function eventNameFromCardKey(cardKey) {
  return String(cardKey || '').replace(/-/g, '_');
}

function buildScheduleFromTimes(times) {
  const slots = Array.isArray(times) ? times : [];
  return {
    times: slots,
    nextTime: getNextSlot(slots) || slots[0] || '',
  };
}

const cardByKey = computed(() => ({
  ...Object.fromEntries(staticCards.map((card) => [card.key, card])),
  ...Object.fromEntries(airdropCards.value.map((card) => [card.key, card])),
}));
const getCard = (key) => cardByKey.value[key];
const isJoinCard = (card) => ['xo-quiz', 'fall-in-luv'].includes(card?.key);

const selectedAirdropDetail = ref(null);
const airdropQueues = ref([]);
const airdropScheduleByCard = ref({});

function applyMetadataSchedules() {
  const schedule = { ...airdropScheduleByCard.value };
  const eventsByName = Object.fromEntries(metadataEvents.value.map((event) => [event.name, event]));

  staticCards.forEach((card) => {
    const event = eventsByName[eventNameFromCardKey(card.key)];
    console.log('[airdrop] metadata times', {
      source: 'events',
      cardKey: card.key,
      eventName: eventNameFromCardKey(card.key),
      times: event?.time || [],
    });
    if (event?.time?.length) {
      schedule[card.key] = buildScheduleFromTimes(event.time);
    }
  });

  metadataAirdrops.value.forEach((drop) => {
    console.log('[airdrop] metadata times', {
      source: 'airdrops',
      cardKey: drop.name,
      eventName: drop.name,
      times: drop?.time || [],
    });
    if (drop.time?.length && !schedule[drop.name]) {
      schedule[drop.name] = buildScheduleFromTimes(drop.time);
    }
  });

  airdropScheduleByCard.value = schedule;
}

async function loadMetadata() {
  const res = await store.sApiSafe('fetchMetadata', {}, false, false, false);
  if (!res?.value) return;

  metadataAirdrops.value = Array.isArray(res.value.airdrops) ? res.value.airdrops : [];
  metadataEvents.value = Array.isArray(res.value.events) ? res.value.events : [];
  applyMetadataSchedules();
}

function formatCountdown(expireTs) {
  const expireSec = toServerUnixSeconds(expireTs);
  const remain = Math.max(0, expireSec - store.serverNowSec());
  const mins = Math.floor(remain / 60);
  const secs = remain % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function loadAirdropDetailQueues(airdropName) {
  if (!airdropName) {
    airdropQueues.value = [];
    return;
  }
  const res = await store.sApiSafe('fetchAirdropEvent', { name: airdropName }, false, false, false);
  if (!res || !Array.isArray(res.value)) {
    airdropQueues.value = [];
    return;
  }
  airdropQueues.value = res.value.map((row, idx) => ({
    name: row.label || `QUEUE - ${idx + 1}`,
    joined: row.players || '0/0',
    countdown: formatCountdown(row.expire),
    value: row.value,
    joinedAny: !!row.joined,
  }));
}

function parseSlotToMinutes(slot) {
  const text = String(slot || '').trim();
  const parts = text.split(':');
  if (parts.length !== 2) return null;
  const hh = Number(parts[0]);
  const mm = Number(parts[1]);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

function getNextSlot(slots) {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const normalized = (Array.isArray(slots) ? slots : [])
    .filter((slot) => parseSlotToMinutes(slot) !== null)
    .sort((a, b) => parseSlotToMinutes(a) - parseSlotToMinutes(b));
  if (!normalized.length) return null;
  const next = normalized.find((slot) => parseSlotToMinutes(slot) >= nowMinutes);
  return next || normalized[0];
}

async function loadAirdropSchedule(airdropName) {
  if (!airdropName) return;
  const res = await store.sApiSafe('fetchAirdropEvent', { name: airdropName }, false, false, false);
  if (!res) return;
  const previous = airdropScheduleByCard.value?.[airdropName] || {};
  const apiTimes = Array.isArray(res?.times) ? res.times : [];
  console.log('[airdrop] api times', {
    endpoint: 'fetchAirdropEvent',
    cardKey: airdropName,
    times: apiTimes,
    hasTimes: apiTimes.length > 0,
  });
  // Some servers return queues without `times`; keep metadata times instead of wiping chips.
  const times = apiTimes.length ? apiTimes : (previous.times || []);
  const nextTime = res?.nextTime || getNextSlot(times) || previous.nextTime || '';
  airdropScheduleByCard.value = {
    ...airdropScheduleByCard.value,
    [airdropName]: { times, nextTime },
  };
}

function getCardTimes(cardKey) {
  return airdropScheduleByCard.value?.[cardKey]?.times || [];
}

function getCardNextTime(cardKey) {
  return airdropScheduleByCard.value?.[cardKey]?.nextTime || '';
}

function openAirdropDetailFromCard(cardKey) {
  const times = getCardTimes(cardKey);
  const time = times[0] || getCardNextTime(cardKey) || '';
  openAirdropDetail(cardKey, time);
}

async function openAirdropDetail(cardKey, timeText) {
  if (
    selectedAirdropDetail.value &&
    selectedAirdropDetail.value.cardKey === cardKey &&
    selectedAirdropDetail.value.time === (timeText || '')
  ) {
    selectedAirdropDetail.value = null;
    return;
  }

  selectedAirdropDetail.value = {
    cardKey,
    title: getCard(cardKey)?.title || 'AIRDROP',
    description: getCard(cardKey)?.description || '',
    time: timeText || '',
  };
  await loadAirdropDetailQueues(cardKey);
}

async function joinAirdropQueue(queue) {
  if (!queue?.value) return;

  await actionLock.withLock('airdropCommit', async () => {
    const res = await store.sApiSafe('actionAirdropEventCommit', { value: queue.value }, false, true, false);
    if (!res) return;
    if (selectedAirdropDetail.value?.cardKey) {
      await loadAirdropDetailQueues(selectedAirdropDetail.value.cardKey);
    }
  });
}

function onKeydown(e) {
  if (e.key === 'Escape') emit('close');
}

const timesViewportRefs = new Map();
const timesScrollStyles = ref({});
const timesScrollActive = ref({});
const timesScrollPlayed = new Set();

function setTimesViewportRef(cardKey, el) {
  if (el) timesViewportRefs.set(cardKey, el);
  else timesViewportRefs.delete(cardKey);
}

async function initTimesScrollAnimations() {
  await nextTick();
  await new Promise((resolve) => requestAnimationFrame(resolve));

  const styles = { ...timesScrollStyles.value };
  const active = { ...timesScrollActive.value };

  timesViewportRefs.forEach((viewport, cardKey) => {
    if (timesScrollPlayed.has(cardKey)) return;

    const track = viewport.querySelector('.event-card__times-track');
    if (!track) return;

    const overflow = track.scrollWidth - viewport.clientWidth;
    if (overflow <= 2) return;

    const duration = Math.min(8, Math.max(4, (overflow / 40) * 2));
    styles[cardKey] = {
      '--times-scroll-distance': `${overflow}px`,
      '--times-scroll-duration': `${duration}s`,
    };
    active[cardKey] = true;
    timesScrollPlayed.add(cardKey);
  });

  timesScrollStyles.value = styles;
  timesScrollActive.value = active;
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown);
  await loadMetadata();
  await Promise.all(airdropCards.value.map((card) => loadAirdropSchedule(card.key)));
  await initTimesScrollAnimations();
});

watch(
  () => airdropScheduleByCard.value,
  () => initTimesScrollAnimations(),
  { deep: true },
);

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <section class="airdrop-new bai-jamjuree" @click="emit('close')">
    <div class="airdrop-new__panel" @click.stop>
      <div class="airdrop-new__content">
        <div class="airdrop-new__column airdrop-new__column--small">
          <article v-for="card in airdropCards"
            :key="card.key" class="event-card event-card--small"
            :class="{ 'event-card--join': isJoinCard(card) }">
            <img class="event-card__bg" :src="card.bg" alt="" aria-hidden="true" />
            <div class="event-card__overlay"></div>
            <div class="event-card__gradient-bottom" aria-hidden="true"></div>
            <div class="event-card__hover-glow"></div>
            <img class="event-card__element" :src="elementAirdropSrc" alt="" aria-hidden="true" />

            <div class="event-card__body">
              <div class="event-card__content-main">
                <div class="event-card__meta">
                  <span>ACTIVITY</span>
                  <span class="event-card__meta-dot" aria-hidden="true">
                    <span class="event-card__meta-dot-inner"></span>
                  </span>
                </div>
                <h3 class="event-card__title bai-jamjuree">{{ card.title }}</h3>
                <p>{{ card.description }}</p>
              </div>

              <div class="event-card__footer">
                <div class="event-card__next">
                  <span class="label">NEXT</span>
                  <img class="event-card__next-arrow" :src="rightAngleSrc" alt="" aria-hidden="true" />
                  <span class="value">{{ getCardNextTime(card.key) }}</span>
                </div>

                <div
                  class="event-card__times-viewport"
                  :ref="(el) => setTimesViewportRef(card.key, el)"
                >
                  <div
                    class="event-card__times-track"
                    :class="{ 'event-card__times-track--scroll-once': timesScrollActive[card.key] }"
                    :style="timesScrollStyles[card.key]"
                  >
                    <span
                      v-for="(time, index) in getCardTimes(card.key)"
                      :key="`${card.key}-${index}`"
                      class="time-chip"
                    >
                      <span class="time-label">{{ time }}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="event-card__go-btn bai-jamjuree"
              @click.stop="openAirdropDetailFromCard(card.key)"
            >
              GO
            </button>
          </article>
        </div>

        <div v-if="selectedAirdropDetail" class="airdrop-new__column airdrop-detail">
          <div class="airdrop-detail__box">
            <div class="airdrop-detail__meta">
              <h3 class="airdrop-detail__title bai-jamjuree">{{ selectedAirdropDetail.title }}</h3>
              <p class="airdrop-detail__desc">{{ selectedAirdropDetail.description }}</p>
            </div>

            <div class="airdrop-detail__list">
              <div v-for="(queue, idx) in airdropQueues" :key="`${queue.name}-${idx}`" class="airdrop-row">
                <div class="airdrop-row__left">
                  <div class="airdrop-row__top">
                    <span class="airdrop-row__name bai-jamjuree">{{ queue.name }}</span>
                    <span class="airdrop-row__joined">เข้าร่วม <strong>{{ queue.joined }}</strong></span>
                  </div>
                  <span class="airdrop-row__countdown">Coming in : {{ queue.countdown }}</span>
                </div>
                <button type="button" class="airdrop-row__join bai-jamjuree" @click="joinAirdropQueue(queue)">JOIN</button>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="airdrop-new__column airdrop-new__column--double">
          <article v-for="cardKey in ['airdrop-purge', 'xo-quiz']" :key="cardKey" class="event-card event-card--large"
            :class="{ 'event-card--join': isJoinCard(getCard(cardKey)) }" :data-card-key="cardKey">
            <img class="event-card__bg" :src="getCard(cardKey).bg" alt="" aria-hidden="true" />
            <div class="event-card__overlay"></div>
            <div class="event-card__hover-glow"></div>
            <img class="event-card__element" :src="elementAirdropSrc" alt="" aria-hidden="true" />
            <div class="event-card__body">
              <div class="event-card__meta"><span>ACTIVITY</span><span class="event-card__meta-dot"
                  aria-hidden="true"><span class="event-card__meta-dot-inner"></span></span></div>
              <h3 class="event-card__title bai-jamjuree">{{ getCard(cardKey).title }}</h3>
              <p>{{ getCard(cardKey).description }}</p>
              <div class="event-card__next">
                <span class="label">NEXT</span><img class="event-card__next-arrow" :src="rightAngleSrc" alt=""
                  aria-hidden="true" /><span class="value">{{ getCardNextTime(cardKey) }}</span>
              </div>
              <div class="event-card__times"
                :class="{ 'event-card__times--single': getCardTimes(cardKey).length === 1 }">
                <span v-for="(time, index) in getCardTimes(cardKey)" :key="`${cardKey}-${index}`">{{ time }}</span>
              </div>
            </div>
            <button v-if="getCard(cardKey).joinLabel" class="event-card__join" type="button">{{
              getCard(cardKey).joinLabel }}</button>
          </article>
        </div>

        <div class="airdrop-new__column airdrop-new__column--double">
          <article v-for="cardKey in ['supply-box', 'fall-in-luv']" :key="cardKey" class="event-card event-card--large"
            :class="{ 'event-card--join': isJoinCard(getCard(cardKey)) }" :data-card-key="cardKey">
            <img class="event-card__bg" :src="getCard(cardKey).bg" alt="" aria-hidden="true" />
            <div class="event-card__overlay"></div>
            <div class="event-card__hover-glow"></div>
            <img class="event-card__element" :src="elementAirdropSrc" alt="" aria-hidden="true" />
            <div class="event-card__body">
              <div class="event-card__meta"><span>ACTIVITY</span><span class="event-card__meta-dot"
                  aria-hidden="true"><span class="event-card__meta-dot-inner"></span></span></div>
              <h3 class="event-card__title bai-jamjuree">{{ getCard(cardKey).title }}</h3>
              <p>{{ getCard(cardKey).description }}</p>
              <div class="event-card__next">
                <span class="label">NEXT</span><img class="event-card__next-arrow" :src="rightAngleSrc" alt=""
                  aria-hidden="true" /><span class="value">{{ getCardNextTime(cardKey) }}</span>
              </div>
              <div class="event-card__times"
                :class="{ 'event-card__times--single': getCardTimes(cardKey).length === 1 }">
                <span v-for="(time, index) in getCardTimes(cardKey)" :key="`${cardKey}-${index}`">{{ time }}</span>
              </div>
            </div>
            <button v-if="getCard(cardKey).joinLabel" class="event-card__join" type="button">{{
              getCard(cardKey).joinLabel }}</button>
          </article>
        </div>

        <div class="airdrop-new__column airdrop-new__column--single">
          <article class="event-card event-card--large" :class="{ 'event-card--join': isJoinCard(getCard('gun-shop')) }"
            data-card-key="gun-shop">
            <img class="event-card__bg" :src="getCard('gun-shop').bg" alt="" aria-hidden="true" />
            <div class="event-card__overlay"></div>
            <div class="event-card__hover-glow"></div>
            <img class="event-card__element" :src="elementAirdropSrc" alt="" aria-hidden="true" />
            <div class="event-card__body">
              <div class="event-card__meta"><span>ACTIVITY</span><span class="event-card__meta-dot"
                  aria-hidden="true"><span class="event-card__meta-dot-inner"></span></span></div>
              <h3 class="event-card__title bai-jamjuree">{{ getCard('gun-shop').title }}</h3>
              <p>{{ getCard('gun-shop').description }}</p>
              <div class="event-card__next">
                <span class="label">NEXT</span><img class="event-card__next-arrow" :src="rightAngleSrc" alt=""
                  aria-hidden="true" /><span class="value">{{ getCardNextTime('gun-shop') }}</span>
              </div>
              <div class="event-card__times"
                :class="{ 'event-card__times--single': getCardTimes('gun-shop').length === 1 }">
                <span v-for="(time, index) in getCardTimes('gun-shop')" :key="`gun-shop-${index}`">{{ time }}</span>
              </div>
            </div>
            <button v-if="getCard('gun-shop').joinLabel" class="event-card__join" type="button">{{
              getCard('gun-shop').joinLabel }}</button>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.airdrop-new {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.62);
  display: flex;
  align-items: center;
  justify-content: center;
}

.airdrop-new__panel {
  position: relative;
  width: 1680px;
  max-width: calc(100vw - 48px);
  height: 760px;
  max-height: calc(100vh - 48px);
  padding: 78px 24px 24px;
  border-radius: 8px;
  overflow: hidden;
}

.airdrop-new__content {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 16px;
  width: 1613px;
  height: 604px;
  overflow: hidden;
  margin: 0 auto;
}

.airdrop-new__column {
  width: 391px;
  flex: 0 0 391px;
}

.airdrop-new__column--small {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 604px;
}

.airdrop-new__column--double {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 604px;
}

.airdrop-new__column--single {
  height: 604px;
  flex: 0 0 391px;
}

.airdrop-detail {
  height: 603px;
  flex: 0 0 391px;
}

.airdrop-detail__box {
  position: relative;
  width: 391px;
  height: 603px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: rgba(0, 0, 0, 0.9);
  border-radius: 8px;
}

.airdrop-detail__meta {
  width: 343px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.airdrop-detail__title {
  margin: 0;
  font-size: 18px;
  line-height: 22px;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0px 0px 10px rgba(255, 255, 255, 0.5);
}

.airdrop-detail__desc {
  margin: 0;
  font-size: 12px;
  line-height: 14px;
  color: rgba(255, 255, 255, 0.5);
}

.airdrop-detail__list {
  width: 343px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.airdrop-row {
  width: 343px;
  height: 73px;
  padding: 16px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  border-radius: 6px;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.01), rgba(255, 255, 255, 0.01)), rgba(18, 18, 18, 0.75);
}

.airdrop-row__left {
  width: 214px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.airdrop-row__top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.airdrop-row__name {
  font-size: 14px;
  line-height: 18px;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0px 0px 10px rgba(255, 255, 255, 0.25);
}

.airdrop-row__joined {
  font-family: 'Kanit', sans-serif;
  font-size: 13px;
  line-height: 19px;
  color: #209ce9;
  text-shadow: 0px 0px 10px rgba(32, 156, 233, 0.5);
}

.airdrop-row__joined strong {
  font-family: 'Bai Jamjuree', sans-serif;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
}

.airdrop-row__countdown {
  font-size: 13px;
  line-height: 16px;
  color: rgba(255, 255, 255, 0.5);
}

.airdrop-row__join {
  width: 81px;
  height: 40px;
  border-radius: 4px;
  border: 0;
  background: rgba(255, 255, 255, 0.05);
  color: #ffffff;
  font-size: 14px;
  line-height: 18px;
  font-weight: 600;
}

.event-card {
  position: relative;
  width: 391px;
  border-radius: 8px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.75);
}

.event-card--small {
  height: 139px;
  isolation: isolate;
}

.event-card--large {
  height: 294px;
}

.event-card__bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transform: scale(1);
  filter: saturate(0.75) brightness(0.92);
  transition: transform 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94), filter 0.55s ease;
  will-change: transform, filter;
}

.event-card:hover .event-card__bg {
  transform: scale(1.08);
  filter: saturate(1.1) brightness(1.05);
}

.event-card--small .event-card__bg {
  object-position: center top;
  transform: scale(1);
  transform-origin: center center;
}

.event-card--small:hover .event-card__bg {
  transform: scale(1.12);
}

.event-card__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.9) 100%);
  transition: opacity 0.45s ease;
}

.event-card__hover-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(32, 152, 226, 0) 0%, rgba(32, 152, 226, 0.5) 100%);
  opacity: 0;
  pointer-events: none;
  z-index: 1;
  transition: opacity 0.45s ease;
}

.event-card__gradient-bottom {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, rgba(32, 152, 226, 0.375) 0%, rgba(32, 152, 226, 0.75) 100%);
  opacity: 0;
  pointer-events: none;
  z-index: 1;
  transition: opacity 0.45s ease;
}

.event-card--small .event-card__overlay {
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.675) 0%, rgba(0, 0, 0, 0.75) 100%);
  z-index: 1;
}

.event-card__element {
  position: absolute;
  width: 51.02px;
  height: 45.39px;
  right: 9.98px;
  top: 10px;
  z-index: 3;
  pointer-events: none;
}

.event-card__body {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 24px 16px 8px;
  justify-content: end;
  height: 100%;
}

.event-card__body::before {
  content: '';
  position: absolute;
  left: -16px;
  top: -24px;
  width: calc(100% + 32px);
  height: 96px;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0) 100%);
  pointer-events: none;
  z-index: -1;
}

.event-card__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #209ce9;
}

.event-card__meta-dot {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 8px;
  height: 8px;
  padding: 2px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 99px;
  flex: none;
  order: 1;
  flex-grow: 0;
}

.event-card__meta-dot-inner {
  width: 4px;
  height: 4px;
  background: #209ce9;
  box-shadow: 0px 0px 10px rgba(32, 156, 233, 0.5);
  flex: none;
  order: 0;
  align-self: stretch;
  flex-grow: 0;
}

.event-card__title {
  margin: 0;
  color: #fff;
  font-style: normal;
  font-weight: 700;
  font-size: 18px;
  line-height: 22px;
  mix-blend-mode: normal;
  text-shadow: 0px 0px 10px rgba(255, 255, 255, 0.5);
  flex: none;
  flex-grow: 0;
}

.event-card p {
  margin: 0;
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  line-height: 14px;
  min-height: 14px;
}

.event-card__next {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  letter-spacing: 0.05em;
}

.event-card__next .label {
  color: rgba(255, 255, 255, 0.4);
  font-weight: 700;
}

.event-card__next-arrow {
  object-fit: contain;
}

.event-card__next .value {
  color: #fff;
  font-weight: 700;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.25);
}

.event-card__times {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding-top: 2.5rem;
}

.event-card__times span {
  padding: 5px 12px;
  min-width: 55px;
  height: 32px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.event-card__times--single span {
  width: 359px;
}

.event-card--small .event-card__times-viewport {
  width: 174px;
  height: 32px;
  overflow: hidden;
  flex: 0 0 174px;
}

.event-card--small .event-card__times-track {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 4px;
  will-change: transform;
}

.event-card--small .event-card__times-track--scroll-once {
  animation: times-scroll-once var(--times-scroll-duration, 3.5s) ease-in-out 0.45s 1 forwards;
}

@keyframes times-scroll-once {
  0% {
    transform: translateX(0);
  }

  50% {
    transform: translateX(calc(-1 * var(--times-scroll-distance, 0px)));
  }

  100% {
    transform: translateX(0);
  }
}

.event-card--small .event-card__times-track .time-chip {
  box-sizing: border-box;
  display: inline-flex;
  flex: 0 0 55px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 5px 12px;
  gap: 2px;
  width: 55px;
  min-width: 55px;
  height: 32px;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 4px;
  color: #ffffff;
  font-weight: 600;
  font-size: 12px;
  line-height: 15px;
}

.event-card--small .event-card__times-track .time-label {
  display: block;
  text-align: center;
  color: #ffffff;
  white-space: nowrap;
}

.event-card--small .event-card__body {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  padding: 24px 16px 16px;
  gap: 16px;
  position: relative;
  z-index: 2;
}

.event-card--small .event-card__content-main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  width: 100%;
  flex: none;
}

.event-card--small .event-card__footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}

.event-card--small .event-card__next {
  flex: 0 0 auto;
  white-space: nowrap;
}

.event-card--small .event-card__go-btn {
  box-sizing: border-box;
  position: absolute;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 0 8px;
  gap: 8px;
  width: 80px;
  height: 40px;
  left: calc(50% - 80px / 2 + 0.5px);
  top: calc(50% - 40px / 2 + 0.5px);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  background: #2098e2;
  box-shadow: 0px 0px 20px rgba(32, 152, 226, 0.5);
  color: #ffffff;
  font-style: normal;
  font-weight: 600;
  font-size: 16px;
  line-height: 20px;
  text-align: center;
  text-shadow: 0px 0px 4px rgba(255, 255, 255, 0.5);
  z-index: 6;
  opacity: 0;
  pointer-events: none;
  cursor: pointer;
  transition: opacity 0.35s ease;
}

.event-card--small:hover .event-card__gradient-bottom {
  opacity: 1;
}

.event-card--small:hover .event-card__body {
  opacity: 0.15;
  transition: opacity 0.45s ease;
}

.event-card--small .event-card__body {
  transition: opacity 0.45s ease;
}

.event-card--small:hover .event-card__hover-glow {
  opacity: 0;
}

.event-card--small:hover .event-card__go-btn {
  opacity: 1;
  pointer-events: auto;
}

.event-card__join {
  position: absolute;
  left: 50%;
  width: 140px;
  top: calc(50% - 40px / 2 + 23px);
  height: 40px;
  border-radius: 4px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  background: rgba(32, 152, 226, 0.8);
  box-shadow: 0px 0px 20px rgba(32, 152, 226, 0.5);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  z-index: 6;
  opacity: 0;
  transform: translate(-50%, 4px);
  margin-top: 8px;
  transition: opacity 0.35s ease, transform 0.35s ease;
}

.event-card:hover .event-card__hover-glow {
  opacity: 1;
}

.event-card:hover .event-card__join {
  opacity: 1;
  transform: translate(-50%, 0);
}

.event-card--large .event-card__times {
  margin-top: auto;
  align-self: stretch;
}

.event-card--join:hover .event-card__times {
  transform: none;
}
</style>
