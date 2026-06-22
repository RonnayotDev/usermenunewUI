<script setup>
import ItemImage from '@/components/Element/ItemImage.vue';
import mailBoxSrc from '@/assets/images/Mail Box.svg?url';
import redeemCodeSrc from '@/assets/images/Redeem Code.svg?url';
import settingSrc from '@/assets/images/Setting.svg?url';
import profileImgSrc from '@/assets/images/profile-img.svg?url';
import barScreenSrc from '@/assets/images/BarScreen.svg?url';
import line1Src from '@/assets/images/Line 1.svg?url';
import genderIconSrc from '@/assets/images/Gander.svg?url';
import jobIconSrc from '@/assets/images/Union.svg?url';
import phoneIconSrc from '@/assets/images/Phone.svg?url';
import worldIconSrc from '@/assets/images/World.svg?url';
import rectangle2Src from '@/assets/images/Rectangle 2.svg?url';
import map1Src from '@/assets/images/Map1.svg?url';
import logoLuvSrc from '@/assets/images/logo-luv.svg?url';
import tiktokSrc from '@/assets/images/tiktokSrc.svg?url';
import facebookSrc from '@/assets/images/facebookSrc.svg?url';
import discordSrc from '@/assets/images/discordSrc.svg?url';
import storeHeroCitizenGreateOceanSrc from '@/assets/images/RobCitizen_GreateOcean.png?url';
import storeHeroFamilyOilOutsideSrc from '@/assets/images/RobFamily_OilOutside.png?url';
import storeHeroFamilyFarmInsideSrc from '@/assets/images/RobFamily_FarmInSide.png?url';
import storeHeroFamilySeasideSrc from '@/assets/images/RobFamily_Seaside.png?url';
import storeHeroGangLadyPinkLandmarkSrc from '@/assets/images/RobFGang_PinkLandmark.png?url';
import storeHeroGangLadyVespucciSrc from '@/assets/images/RobFGang_Vespucci.png?url';
import storeHeroGangMegaMallSrc from '@/assets/images/RobGang_MegaMall.png?url';
import storeHeroGangSeaTopSrc from '@/assets/images/RobGangSeaTop.png?url';
import storeHeroGangRebelBotSrc from '@/assets/images/RobGang_RebelBot.png?url';
import storeHeroGangRedStoreSrc from '@/assets/images/RobGang_RedStore.png?url';
import storeHeroGangMainBankSrc from '@/assets/images/RobGang_MainBank.png?url';
import storeHeroGangRedLandmarkSrc from '@/assets/images/RobGang_RedLandmark.png?url';
import storeHeroGangStoreOnMountainSrc from '@/assets/images/RobGang_StoreOnMountain.png?url';
import storeHeroGangAirportBotSrc from '@/assets/images/RobGang_AirportBot.png?url';
import storeHeroGangBerryStoreSrc from '@/assets/images/RobGang_BerryStore.png?url';
import storeHeroGangSnowStoneSrc from '@/assets/images/RobGang_SnowStone.png?url';
import storeHeroGangSeasideBotSrc from '@/assets/images/RobGang_SeasideBot.png?url';
import storeIconSrc from '@/assets/images/storeIcon.svg?url';
import vector9Src from '@/assets/images/Vector-9.svg?url';
import trueVectorSrc from '@/assets/images/TrueVector.svg?url';
import map2Src from '@/assets/images/Map2.svg?url';
import vectorStrokeSrc from '@/assets/images/Vector (Stroke).svg?url';
import { toServerUnixSeconds } from '@/utils/serverTime';

import { openExternalUrl } from '@/helpers/openUrl';
import { addToast } from '@/helpers/toast';

const store = useStore();

const props = defineProps({
  currentUser: { type: Object, required: true },
  newsDescPages: { type: Array, required: true },
  newsPageIndex: { type: Number, required: true },
  currentNewsDesc: { type: String, required: true },
  rewards: { type: Array, required: true },
  playtime: { type: Number, default: 0 },
  storeSections: { type: Array, default: () => [] },
  rightMenus: { type: Array, required: true },
  unreadMailCount: { type: Number, default: 0 },
});

const emit = defineEmits([
  'set-news-page',
  'open-redeem',
  'open-mail',
  'open-setting',
  'open-daily-login',
  'open-invite-friend',
  'open-activity-schedule',
  'open-couple-menu',
  'open-gang-management',
]);

const profileImgFallback = profileImgSrc;

const STORE_META_BY_ID = {
  'citizen-1': { name: 'ร้าน Great Ocean', image: storeHeroCitizenGreateOceanSrc },
  'family-1': { name: 'ร้าน ในปั้มนอกเมือง', image: storeHeroFamilyOilOutsideSrc },
  'family-2': { name: 'ร้าน ในไร่', image: storeHeroFamilyFarmInsideSrc },
  'family-3': { name: 'ร้าน ข้างทะเลสาบ', image: storeHeroFamilySeasideSrc },
  'gang_lady-1': { name: 'ร้าน Pink Landmark', image: storeHeroGangLadyPinkLandmarkSrc },
  'gang_lady-2': { name: 'ร้าน Vespucci', image: storeHeroGangLadyVespucciSrc },
  'gang-1': { name: 'ร้าน Mega Mall', image: storeHeroGangMegaMallSrc },
  'gang-2': { name: 'ร้าน ริมทะเลบน', image: storeHeroGangSeaTopSrc },
  'gang-3': { name: 'ร้าน Rebel ล่าง', image: storeHeroGangRebelBotSrc },
  'gang-4': { name: 'ร้าน นี้สีแดง', image: storeHeroGangRedStoreSrc },
  'gang-5': { name: 'ร้าน ธนาคารหลัก', image: storeHeroGangMainBankSrc },
  'gang-6': { name: 'ร้าน Red Landmark', image: storeHeroGangRedLandmarkSrc },
  'gang-7': { name: 'ร้าน ปั้มบนเขา', image: storeHeroGangStoreOnMountainSrc },
  'gang-8': { name: 'ร้าน สนามบินล่าง', image: storeHeroGangAirportBotSrc },
  'gang-9': { name: 'ร้าน Berry', image: storeHeroGangBerryStoreSrc },
  'gang-10': { name: 'ร้าน Snow Stone', image: storeHeroGangSnowStoneSrc },
  'gang-11': { name: 'ร้าน ริมทะเลล่าง', image: storeHeroGangSeasideBotSrc },
};

const DEFAULT_STORE_HERO_SRC = storeHeroCitizenGreateOceanSrc;
const HIDDEN_STORE_IDS = new Set(['citizen-2']);

function applyStoreMeta(storeEntry) {
  const meta = STORE_META_BY_ID[storeEntry.id];
  if (!meta) return storeEntry;
  return {
    ...storeEntry,
    name: meta.name,
    heroImage: meta.image,
  };
}
const avatarLoadFailed = ref(false);

const hasCustomAvatar = computed(() => {
  const url = props.currentUser?.avatar || props.currentUser?.avatarUrl;
  return typeof url === 'string' && url.trim().length > 0;
});

const avatarSrc = computed(() => {
  if (avatarLoadFailed.value || !hasCustomAvatar.value) return profileImgFallback;
  return (props.currentUser.avatar || props.currentUser.avatarUrl).trim();
});

watch(
  () => props.currentUser?.avatar || props.currentUser?.avatarUrl,
  () => {
    avatarLoadFailed.value = false;
  },
);

function formatPlayerOnline(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return '0';
  return n.toLocaleString('en-US');
}

const socialLinks = {
  tiktok: 'https://www.tiktok.com/@luvtown_official',
  facebook: 'https://www.facebook.com/luvtownofficial',
  discord: 'https://discord.gg/luvtown',
};

const onlineRewardLabels = ['3 Hr.', '5 Hr.', '8 Hr.', '12 Hr.'];
const onlineRewardThresholdsSec = [3, 5, 8, 12].map((hours) => hours * 3600);

function getOnlineRewardThresholdSec(reward, index) {
  const fromReward = Number(reward?.seconds);
  if (Number.isFinite(fromReward) && fromReward > 0) return fromReward;
  return onlineRewardThresholdsSec[index] ?? 0;
}

function isOnlineRewardClaimed(reward, index) {
  return props.playtime >= getOnlineRewardThresholdSec(reward, index);
}

const onlineProgressSteps = computed(() =>
  onlineRewardLabels.map((label, index) => {
    const playtime = Math.max(0, Number(props.playtime) || 0);
    const endSec = getOnlineRewardThresholdSec(props.rewards[index], index);
    const startSec = index === 0 ? 0 : getOnlineRewardThresholdSec(props.rewards[index - 1], index - 1);

    let fill = 0;
    if (endSec > startSec) {
      if (playtime >= endSec) fill = 100;
      else if (playtime > startSec) fill = ((playtime - startSec) / (endSec - startSec)) * 100;
    }

    return {
      label,
      fill,
      reached: playtime >= endSec,
    };
  }),
);

function formatOnlineTime(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return `${hours} H ${minutes} M`;
}
const activeStoreSection = ref(null);
const hasInitializedStoreSection = ref(false);
const highlightedStoreId = ref(null);
const nowTick = ref(Date.now());
let countdownTimer = null;

function formatCountdown(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(minutes).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
}

// Store-rob `endsAt` is Unix seconds from server; countdown uses compensated server clock.
function resolveStoreRuntime(store, serverNowSec) {
  if (store.status === 'in_battle') {
    return { ...store, status: 'in_battle', remaining: 0, displayValue: 'กำลังต่อสู้!' };
  }

  if (store.status === 'in_cooldown' || store.status === 'waiting_for_battle') {
    const endsAtSec = toServerUnixSeconds(store.endsAt);
    const remaining = Math.max(0, endsAtSec - serverNowSec);
    if (remaining > 0) {
      return { ...store, remaining, displayValue: formatCountdown(remaining) };
    }

    return store.status === 'in_cooldown'
      ? { ...store, status: 'ready', remaining: 0, displayValue: 'พร้อมปล้น' }
      : { ...store, status: 'in_battle', remaining: 0, displayValue: 'กำลังต่อสู้!' };
  }

  // 'ready' (and any unknown/static state)
  return { ...store, status: 'ready', remaining: 0, displayValue: 'พร้อมปล้น' };
}

const normalizedStoreSections = computed(() =>
  (props.storeSections || []).map((section) => ({
    ...section,
    stores: Array.isArray(section?.stores) ? section.stores : [],
  })),
);

const visibleStoreSections = computed(() => {
  nowTick.value;
  const serverNowSec = store.serverNowSec();
  return normalizedStoreSections.value.map((section) => ({
    ...section,
    stores: section.stores
      .filter((entry) => !HIDDEN_STORE_IDS.has(entry.id))
      .map((entry) => applyStoreMeta(resolveStoreRuntime(entry, serverNowSec))),
  }));
});

const activeStoreSectionData = computed(() =>
  visibleStoreSections.value.find((section) => section.key === activeStoreSection.value) || null,
);

const featuredStore = computed(() => {
  const globallySelectedStore = visibleStoreSections.value
    .flatMap((section) => section.stores)
    .find((store) => store.id === highlightedStoreId.value);
  if (globallySelectedStore) return globallySelectedStore;

  const activeSection = activeStoreSectionData.value;
  if (activeSection?.stores?.length) {
    return activeSection.stores[0];
  }

  const defaultCitizenStore = visibleStoreSections.value
    .flatMap((section) => section.stores)
    .find((store) => store.id === 'citizen-1');
  if (defaultCitizenStore) return defaultCitizenStore;

  return visibleStoreSections.value[0]?.stores?.[0] || null;
});

const featuredStoreHeroSrc = computed(
  () => featuredStore.value?.heroImage || DEFAULT_STORE_HERO_SRC,
);

watchEffect(() => {
  if (!normalizedStoreSections.value.length) return;

  if (!hasInitializedStoreSection.value) {
    activeStoreSection.value = normalizedStoreSections.value[0].key;
    const initCitizenStore = normalizedStoreSections.value
      .flatMap((section) => section.stores)
      .find((store) => store.id === 'citizen-1');
    highlightedStoreId.value = initCitizenStore?.id || normalizedStoreSections.value[0]?.stores?.[0]?.id || null;
    hasInitializedStoreSection.value = true;
    return;
  }

  if (
    activeStoreSection.value !== null &&
    !normalizedStoreSections.value.some((section) => section.key === activeStoreSection.value)
  ) {
    activeStoreSection.value = normalizedStoreSections.value[0].key;
    highlightedStoreId.value = normalizedStoreSections.value[0]?.stores?.[0]?.id || null;
  }
});

function onStoreMenuClick(sectionKey) {
  if (activeStoreSection.value === sectionKey) {
    activeStoreSection.value = null;
    return;
  }

  activeStoreSection.value = sectionKey;
}

async function onStoreItemSelect(sectionKey, storeEntry) {
  if (!storeEntry?.id) return;

  highlightedStoreId.value = storeEntry.id;
  const res = await store.sApiSafe(
    'actionStoreSelect',
    {
      id: storeEntry.id,
      storeId: storeEntry.storeId,
      section: sectionKey,
      name: storeEntry.name,
      status: storeEntry.status,
    },
    false,
    false,
    false,
  );

  if (res?.result) {
    addToast('success', 'ปักหมุดสำเร็จ', 'ระบบได้ทำการ Mark Waypoint ไปยังจุดของร้านค้าแล้ว');
  }
}

function onRightMenuClick(menuKey) {
  if (menuKey === 'activity') {
    emit('open-activity-schedule');
    return;
  }
  if (menuKey === 'daily') {
    emit('open-daily-login');
    return;
  }
  if (menuKey === 'invite') {
    emit('open-invite-friend');
    return;
  }
  if (menuKey === 'couple') {
    emit('open-couple-menu');
    return;
  }
  if (menuKey === 'gang') {
    emit('open-gang-management');
  }
}

onMounted(() => {
  countdownTimer = window.setInterval(() => {
    nowTick.value = Date.now();
  }, 1000);
});

onBeforeUnmount(() => {
  if (countdownTimer) window.clearInterval(countdownTimer);
});
</script>

<template>
  <div class="home-main">
    <div class="section-title">
      <div class="title-frame">
        <div class="luv-town">LUV TOWN</div>
        <div class="personal-menu">PERSONAL MENU</div>
      </div>

      <div class="event-box">
        <div class="menu-extra-label">เมนูเพิ่มเติม :</div>
        <div class="menu-extra">
          <button type="button" class="menu-extra__action" aria-label="Redeem Code" @click="emit('open-redeem')">
            <img class="icon" :src="redeemCodeSrc" alt="" aria-hidden="true" />
          </button>
          <button type="button" class="menu-extra__action" aria-label="Mail Box" @click="emit('open-mail')">
            <img class="icon" :src="mailBoxSrc" alt="" aria-hidden="true" />
            <span v-if="props.unreadMailCount > 0" class="menu-extra__badge">
              {{ props.unreadMailCount > 99 ? '99+' : props.unreadMailCount }}
            </span>
          </button>
          <button type="button" class="menu-extra__action" aria-label="Setting" @click="emit('open-setting')">
            <img class="icon" :src="settingSrc" alt="" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>

    <div class="section-content">
      <div class="content-left">
        <div class="content-left__glow"></div>

        <div class="content-left__inner">
          <div class="avatar-frame">
            <div class="avatar-frame__inner">
              <img
                class="avatar-image"
                :class="{ 'avatar-image--photo': hasCustomAvatar && !avatarLoadFailed }"
                :src="avatarSrc"
                alt="Profile"
                @error="avatarLoadFailed = true"
              />
              <div class="avatar-group" aria-hidden="true">
                <span class="avatar-group__vector avatar-group__vector--1"></span>
                <span class="avatar-group__vector avatar-group__vector--2"></span>
                <span class="avatar-group__vector avatar-group__vector--3"></span>
                <span class="avatar-group__vector avatar-group__vector--4"></span>
                <span class="avatar-group__vector avatar-group__vector--5"></span>
                <span class="avatar-group__vector avatar-group__vector--6"></span>
                <span class="avatar-group__vector avatar-group__vector--7"></span>
                <span class="avatar-group__vector avatar-group__vector--8"></span>
                <span class="avatar-group__vector avatar-group__vector--9"></span>
                <span class="avatar-group__vector avatar-group__vector--10"></span>
                <span class="avatar-group__vector avatar-group__vector--11"></span>
                <span class="avatar-group__vector avatar-group__vector--12"></span>
              </div>
            </div>
          </div>

          <div class="detail-activity">
            <div class="detail-activity__name">{{ props.currentUser.name }}</div>
            <div class="detail-activity__id-card">
              <span class="detail-activity__id-label">ID</span>
              <div class="detail-activity__id-value">{{ props.currentUser.id }}</div>
            </div>
          </div>

          <img class="rectangle-171" :src="barScreenSrc" alt="" aria-hidden="true" />
          <img class="line-1" :src="line1Src" alt="" aria-hidden="true" />

          <div class="main-information">
            <div class="main-information__title">Main Information</div>

            <div class="main-information__detail">
              <div class="info-row">
                <img class="info-row__icon" :src="genderIconSrc" alt="Gender" />
                <div class="info-row__label">Gender</div>
                <div class="info-row__value">{{ props.currentUser.gender }}</div>
              </div>

              <div class="info-row">
                <img class="info-row__icon" :src="jobIconSrc" alt="Job" />
                <div class="info-row__label">Job</div>
                <div class="info-row__value">{{ props.currentUser.job }}</div>
              </div>

              <div class="info-row">
                <img class="info-row__icon" :src="phoneIconSrc" alt="Phone Number" />
                <div class="info-row__label">Phone Number</div>
                <div class="info-row__value">{{ props.currentUser.phoneNumber }}</div>
              </div>

              <div class="info-row info-row--active">
                <img class="info-row__icon info-row__icon--world" :src="worldIconSrc" alt="Player Online" />
                <div class="info-row__label-group">
                  <span class="info-row__label info-row__label--active">Player Online</span>
                  <img class="info-row__marker-image" :src="rectangle2Src" alt="" aria-hidden="true" />
                </div>
                <div class="info-row__value info-row__value--active">
                  {{ formatPlayerOnline(props.currentUser.playerOnline) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="content-center">
        <div class="center-event-main">
          <img class="center-event-main__bg" :src="map1Src" alt="" aria-hidden="true" />
          <div class="center-event-main__shade-top"></div>
          <div class="center-event-main__shade-bottom"></div>

          <div class="center-event-main__content">
            <div class="center-news-badge">
              <div class="center-news-badge__icon-wrap">
                <img class="center-news-badge__icon" :src="logoLuvSrc" alt="" aria-hidden="true" />
              </div>
              <div class="center-news-badge__text">
                <div class="center-news-badge__small">LUV TOWN</div>
                <div class="center-news-badge__title">UPDATE &amp; NEWS</div>
              </div>
            </div>

            <div class="center-social">
              <div class="center-social__inner">
                <span class="center-social__label">ติดตามได้ที่ :</span>
                <button
                  type="button"
                  class="center-social__link"
                  aria-label="TikTok"
                  @click="openExternalUrl(socialLinks.tiktok)"
                >
                  <img class="center-social__icon" :src="tiktokSrc" alt="" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="center-social__link"
                  aria-label="Facebook"
                  @click="openExternalUrl(socialLinks.facebook)"
                >
                  <img class="center-social__icon" :src="facebookSrc" alt="" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="center-social__link"
                  aria-label="Discord"
                  @click="openExternalUrl(socialLinks.discord)"
                >
                  <img
                    class="center-social__icon center-social__icon--discord"
                    :src="discordSrc"
                    alt=""
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>

          <div class="center-news-card">
            <div class="center-news-card__hero">
              <img class="center-news-card__hero-image" :src="featuredStoreHeroSrc" alt="Store cover" />
              <div class="center-news-card__hero-shade"></div>
              <div class="center-news-card__featured-row">
                <span class="center-news-card__dot" :class="{
                  'center-news-card__dot--blue': featuredStore?.status === 'waiting_for_battle',
                  'center-news-card__dot--red': featuredStore?.status === 'in_battle',
                  'center-news-card__dot--muted': featuredStore?.status === 'in_cooldown',
                  'center-news-card__dot--green': featuredStore?.status === 'ready',
                }"></span>
                <span class="center-news-card__featured-name">{{ featuredStore?.name || '-' }}</span>
                <span
                  class="center-news-card__featured-time"
                  :class="{
                    'center-news-card__featured-time--wait-start': featuredStore?.status === 'waiting_for_battle',
                    'center-news-card__featured-time--battle': featuredStore?.status === 'in_battle',
                  }"
                >
                  {{ featuredStore?.displayValue || '-- : --' }}
                </span>
              </div>
            </div>

            <div class="center-news-card__content">
              <div class="center-news-card__store-block" v-for="section in visibleStoreSections" :key="section.key">
                <div
                  class="center-news-card__store-menu"
                  :class="{ 'is-active': section.key === activeStoreSection }"
                  @click="onStoreMenuClick(section.key)"
                >
                  <img class="center-news-card__store-icon" :src="storeIconSrc" alt="" aria-hidden="true" />
                  <span class="center-news-card__store-menu-text">{{ `${section.label} [${section.stores.length}]` }}</span>
                  <img
                    class="center-news-card__store-menu-arrow"
                    :class="{ 'is-open': section.key === activeStoreSection }"
                    :src="rectangle2Src"
                    alt=""
                    aria-hidden="true"
                  />
                </div>

                <div v-if="section.key === activeStoreSection" class="center-news-card__list">
                  <div
                    class="center-news-card__list-row"
                    v-for="(event, i) in section.stores"
                    :key="event.id || `${event.status}-${i}`"
                    :class="{ 'is-waiting': event.status === 'waiting_for_battle' }"
                    role="button"
                    tabindex="0"
                    @click="onStoreItemSelect(section.key, event)"
                  >
                    <span class="center-news-card__dot" :class="{
                      'center-news-card__dot--blue': event.status === 'waiting_for_battle',
                      'center-news-card__dot--red': event.status === 'in_battle',
                      'center-news-card__dot--muted': event.status === 'in_cooldown',
                      'center-news-card__dot--green': event.status === 'ready',
                    }"></span>
                    <span class="center-news-card__list-name">{{ event.name }}</span>
                    <span class="center-news-card__list-pill" v-if="event.status !== 'in_battle'">{{ event.displayValue }}</span>
                    <span class="center-news-card__list-battle" v-else>{{ event.displayValue }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="center-online-rewards">
          <div class="center-online-rewards__top">
            <div class="center-online-rewards__meta">
              <div class="center-news-badge">
                <div class="center-news-badge__icon-wrap">
                  <img class="center-news-badge__icon" :src="logoLuvSrc" alt="" aria-hidden="true" />
                </div>
                <div class="center-news-badge__text">
                  <div class="center-news-badge__small">LUV TOWN</div>
                  <div class="center-news-badge__title">ONLINE REWARDS</div>
                </div>
              </div>
              <div class="center-online-rewards__time">
                <span>Your online time :</span>
                <strong>{{ formatOnlineTime(props.playtime) }}</strong>
              </div>
            </div>

            <div class="center-online-rewards__items">
              <div
                v-for="(reward, index) in props.rewards"
                :key="`${reward.name}-${index}`"
                class="reward-item"
                :class="{ 'reward-item--claimed': isOnlineRewardClaimed(reward, index) }"
              >
                <div class="reward-item__header" aria-hidden="true"></div>
                <div class="reward-item__box">
                  <div class="reward-item__top">
                    <img class="reward-item__count-icon" :src="vector9Src" alt="" aria-hidden="true" />
                    <span class="reward-item__count">{{ reward.count }}</span>
                  </div>
                  <ItemImage class="reward-item__image" :name="reward.itemName || 'item.svg'" alt="" />
                  <small>{{ reward.name }}</small>
                  <img
                    v-if="isOnlineRewardClaimed(reward, index)"
                    class="reward-item__check"
                    :src="trueVectorSrc"
                    alt=""
                    aria-hidden="true"
                  />
                </div>
                <span class="reward-item__window">{{ onlineRewardLabels[index] }}</span>
              </div>
            </div>
          </div>

          <div class="center-online-rewards__progress-wrap">
            <div class="center-online-rewards__progress">
              <template v-for="(step, index) in onlineProgressSteps" :key="step.label">
                <div class="bar" :class="`bar-${index + 1}`">
                  <div class="bar__fill" :style="{ width: `${step.fill}%` }" />
                </div>
                <span :class="{ 'is-reached': step.reached }">{{ step.label }}</span>
              </template>
            </div>
          </div>
        </div>
      </div>

      <div class="content-right">
        <div class="content-right__inner">
          <div
            v-for="menu in props.rightMenus"
            :key="menu.key"
            class="right-menu"
            @click="onRightMenuClick(menu.key)"
          >
            <div class="right-menu__orb">
              <div class="right-menu__orb-inner">
                <div class="right-menu__orb-group" aria-hidden="true">
                  <span class="right-menu__orb-vector right-menu__orb-vector--1"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--2"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--3"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--4"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--5"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--6"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--7"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--8"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--9"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--10"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--11"></span>
                  <span class="right-menu__orb-vector right-menu__orb-vector--12"></span>
                </div>
              </div>
            </div>

            <img class="right-menu__top-image" :src="map2Src" alt="" aria-hidden="true" />
            <div class="right-menu__shade-left"></div>
            <div class="right-menu__shade-blue"></div>
            <div class="right-menu__left-glow"></div>

            <div class="right-menu__particles" aria-hidden="true">
              <span class="p p1"></span><span class="p p2"></span><span class="p p3"></span><span class="p p4"></span>
              <span class="p p5"></span><span class="p p6"></span><span class="p p7"></span><span class="p p8"></span>
              <span class="p p9"></span><span class="p p10"></span><span class="p p11"></span><span
                class="p p12"></span>
            </div>

            <div class="right-menu__head">
              <div class="right-menu__category">{{ menu.category }}</div>
              <div class="right-menu__title">{{ menu.title }}</div>
            </div>
            <div class="right-menu__desc">{{ menu.description }}</div>

            <button type="button" class="right-menu__click" @click.stop="onRightMenuClick(menu.key)">
              <img :src="vectorStrokeSrc" alt="" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.home-main {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 16px;
  position: absolute;
  width: 1612px;
  height: 776px;
  left: calc(50% - 1612px / 2);
  top: 114px;
}

.section-title {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0px;
  gap: 16px;
  width: 1612px;
  height: 60px;
}

.title-frame {
  flex: none;
  order: 0;
  align-self: stretch;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding: 0px 16px 0px 0px;
  gap: 6px;
  width: 1273px;
  height: 60px;
  border-radius: 8px;
}

.luv-town {
  width: 68px;
  height: 18px;
  font-style: normal;
  font-weight: 700;
  font-size: 12px;
  line-height: 18px;
  color: #209ce9;
  text-shadow: 0px 0px 10px rgba(10, 174, 251, 0.3);
}

.personal-menu {
  width: 212px;
  height: 32px;
  font-style: normal;
  font-weight: 700;
  font-size: 24px;
  line-height: 32px;
  color: #ffffff;
}

.event-box {
  flex: none;
  order: 1;
  flex-grow: 0;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 8px 20px;
  gap: 0px;
  width: 323px;
  height: 60px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
}

.menu-extra {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0px;
  gap: 16px;
  width: 104px;
  height: 24px;
  flex: none;
}

.menu-extra__action {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  line-height: 0;
  cursor: pointer;
}

.icon {
  width: 24px;
  height: 24px;
  display: block;
}

.menu-extra__badge {
  position: absolute;
  top: -7px;
  right: -9px;
  box-sizing: border-box;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #ff3b30;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
  pointer-events: none;
}

.menu-extra-label {
  margin: 0;
  width: 67px;
  height: 17px;
  font-style: normal;
  font-weight: 400;
  font-size: 13px;
  line-height: 17px;
  color: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  white-space: nowrap;
  flex: none;
}

.section-content {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  padding: 0px;
  gap: 16px;
  width: 1612px;
  height: 700px;
}

.content-left {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 72px 24px 24px;
  gap: 24px;
  width: 360px;
  height: 700px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
  overflow: hidden;
  flex: none;
  order: 0;
  flex-grow: 0;
}

.content-left__glow {
  position: absolute;
  width: 644px;
  height: 644px;
  left: calc(50% - 644px / 2);
  top: -142px;
  background: radial-gradient(50% 50% at 50% 50%, rgba(32, 156, 233, 0.2) 0%, rgba(32, 156, 233, 0) 100%);
  z-index: 0;
}

.content-left__inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 0px;
  gap: 24px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: 604px;
  align-self: stretch;
  flex-grow: 1;
  justify-content: center;
  align-items: center;
}

.avatar-frame {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 10px;
  gap: 10px;
  isolation: isolate;
  width: 180px;
  height: 180px;
  border: 1px solid rgba(32, 156, 233, 0.4);
  filter: drop-shadow(0px 0px 10px rgba(32, 156, 233, 0.5));
  border-radius: 99px;
  flex: none;
  flex-grow: 0;
}

.avatar-frame__inner {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 0px;
  gap: 10px;
  width: 160px;
  height: 160px;
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid #209ce9;
  box-shadow: 0px 0px 10px rgba(32, 156, 233, 0.5);
  border-radius: 99px;
  overflow: visible;
}

.avatar-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  flex: none;
  order: 0;
  flex-grow: 0;
}

.avatar-image--photo {
  object-fit: cover;
  border-radius: 50%;
}

.avatar-group {
  position: absolute;
  width: 170px;
  height: 204.3px;
  left: calc(50% - 80px - 0px);
  top: calc(50% - 102.15px + 0.15px);
  flex: none;
  order: 1;
  flex-grow: 0;
  z-index: 1;
  pointer-events: none;
}

.avatar-group__vector {
  position: absolute;
  background: #209ce9;
}

.avatar-group__vector--1 {
  left: 94.37%;
  right: 2.99%;
  top: 61.85%;
  bottom: 35.51%;
}

.avatar-group__vector--2 {
  left: -7.28%;
  right: 104.63%;
  top: 68.79%;
  bottom: 28.56%;
}

.avatar-group__vector--3 {
  left: 101.35%;
  right: -4%;
  top: 71.96%;
  bottom: 25.39%;
}

.avatar-group__vector--4 {
  left: -26.67%;
  right: 124.02%;
  top: 75.77%;
  bottom: 21.58%;
}

.avatar-group__vector--5 {
  left: 84.2%;
  right: 13.15%;
  top: 11.09%;
  bottom: 86.26%;
}

.avatar-group__vector--6 {
  left: -5.33%;
  right: 102.68%;
  top: 48.77%;
  bottom: 48.58%;
}

.avatar-group__vector--7 {
  left: 124.02%;
  right: -26.67%;
  top: 39.53%;
  bottom: 57.82%;
}

.avatar-group__vector--8 {
  left: 63.04%;
  right: 34.31%;
  top: -6.67%;
  bottom: 104.02%;
}

.avatar-group__vector--9 {
  left: -11.5%;
  right: 108.85%;
  top: 104.18%;
  bottom: -6.83%;
}

.avatar-group__vector--10 {
  left: -15.15%;
  right: 112.5%;
  top: -6.58%;
  bottom: 103.93%;
}

.avatar-group__vector--11 {
  left: 79.75%;
  right: 17.6%;
  top: 97.59%;
  bottom: -0.24%;
}

.avatar-group__vector--12 {
  left: -0.96%;
  right: 98.31%;
  top: 96.27%;
  bottom: 1.08%;
}

.detail-activity,
.line-1,
.main-information {
  display: flex;
}

.detail-activity {
  flex-direction: column;
  align-items: center;
  padding: 0px;
  gap: 16px;
  width: 100%;
  min-width: 0;
  height: auto;
  min-height: 73px;
  align-self: stretch;
}

.detail-activity__name {
  width: 199px;
  height: 21px;
  text-align: center;
  font-style: normal;
  font-weight: 700;
  font-size: 16px;
  line-height: 21px;
  color: #ffffff;
  mix-blend-mode: normal;
  text-shadow: 0px 0px 10px rgba(255, 255, 255, 0.25);
}

.detail-activity__id-card {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 5px 5px 5px 16px;
  gap: 8px;
  width: 114px;
  height: 36px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.detail-activity__id-label {
  width: 13px;
  height: 18px;
  font-style: normal;
  font-weight: 700;
  font-size: 12px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.detail-activity__id-value {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0px 24px;
  gap: 10px;
  min-width: 72px;
  height: 26px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-style: normal;
  font-weight: 700;
  font-size: 13px;
  line-height: 17px;
  color: #ffffff;
}

.info-row__value {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: none;
  flex: none;
  padding: 4px 8px;
  gap: 4px;
  min-height: 26px;
  height: auto;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
  font-style: normal;
  font-weight: 700;
  font-size: 13px;
  line-height: 17px;
  color: #ffffff;
  text-align: center;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.rectangle-171 {
  position: absolute;
  width: 243px;
  height: 7px;
  left: calc(50% - 243px / 2 + 0.5px);
  top: -73px;
  z-index: 2;
}

.line-1 {
  width: 100%;
  max-width: 100%;
  margin-top: 2rem;
  height: 10px;
  align-self: stretch;
  z-index: 3;
}

.main-information {
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 16px;
  width: 100%;
  min-width: 0;
  height: auto;
  min-height: 233px;
  align-self: stretch;
  z-index: 4;
}

.main-information__title {
  width: 106px;
  height: 17px;
  font-style: normal;
  font-weight: 400;
  font-size: 13px;
  line-height: 17px;
  color: rgba(255, 255, 255, 0.5);
}

.main-information__detail {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 8px;
  width: 100%;
  min-width: 0;
  height: auto;
  --info-value-width: 108px;
}

.info-row {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) var(--info-value-width);
  column-gap: 8px;
  align-items: center;
  padding: 8px 8px 8px 12px;
  width: 100%;
  min-width: 0;
  min-height: 44px;
  height: auto;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.info-row__icon {
  grid-column: 1;
  width: 20px;
  height: 20px;
  display: block;
  object-fit: contain;
  justify-self: center;
}

.info-row__icon--world {
  transform: scale(1.2);
  transform-origin: center;
}

.info-row__label {
  grid-column: 2;
  font-style: normal;
  font-weight: 400;
  font-size: 13px;
  line-height: 17px;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.info-row__label-group {
  grid-column: 2;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-start;
  padding: 0px;
  gap: 8px;
  min-width: 0;
  white-space: nowrap;
}

.info-row__label--active {
  font-weight: 700;
  color: #209ce9;
  white-space: nowrap;
  flex-shrink: 0;
}

.info-row__marker-image {
  width: 4px;
  height: 8px;
  display: block;
  flex: none;
  order: 1;
  flex-grow: 0;
}

.info-row__value {
  grid-column: 3;
  font-size: 12px;
  line-height: 16px;
}

.info-row--active {
  box-sizing: border-box;
  background: linear-gradient(0deg, rgba(32, 156, 233, 0.2), rgba(32, 156, 233, 0.2)), linear-gradient(0deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)), rgba(0, 0, 0, 0.75);
  border: 1px solid #209ce9;
}

.info-row__value--active {
  background: #209ce9;
}

.content-center {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 0px;
  gap: 0;
  width: 897px;
  min-height: 700px;
  height: 700px;
  flex: none;
}

.center-event-main {
  position: relative;
  z-index: 1;
  isolation: isolate;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
  padding: 24px;
  gap: 16px;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
  overflow: hidden;
}

.center-event-main__bg {
  position: absolute;
  width: 905px;
  height: 577px;
  left: calc(50% - 905px / 2);
  top: -36px;
  z-index: 0;
}

.center-event-main__shade-top,
.center-event-main__shade-bottom {
  position: absolute;
  z-index: 1;
  pointer-events: none;
}

.center-event-main__shade-top {
  width: 100%;
  height: 100%;
  left: 0px;
  top: 0px;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000000 100%);
  transform: matrix(1, 0, 0, -1, 0, 0);
}

.center-event-main__shade-bottom {
  width: 100%;
  height: 100%;
  left: 0px;
  bottom: 0px;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000000 100%);
}

.center-event-main__content {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 489px;
  height: 456px;
}

.center-news-badge {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0px 16px 0px 0px;
  gap: 12px;
  width: 238px;
  height: 54px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

.center-news-badge__icon-wrap {
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 54px;
  height: 54px;
  background: rgba(32, 156, 233, 0.75);
  border: 2px solid #209ce9;
  border-radius: 8px;
}

.center-news-badge__icon {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.5));
}

.center-news-badge__small {
  font-size: 10px;
  line-height: 18px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.5);
}

.center-news-badge__title {
  font-size: 14px;
  line-height: 18px;
  font-weight: 700;
  color: #fff;
}

.center-social {
  width: 238px;
  height: 60px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
  padding: 8px 16px 8px 8px;
}

.center-social__inner {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 214px;
  height: 44px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  padding: 8px 8px 8px 16px;
}

.center-social__label {
  width: 88px;
  font-size: 13px;
  line-height: 17px;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
  flex-grow: 1;
}

.center-social__link {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  line-height: 0;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  border-radius: 4px;
  transition: opacity 166ms ease;

  &:hover {
    opacity: 0.85;
  }
}

.center-social__icon {
  display: block;
  flex: none;
  object-fit: contain;
  width: 28px;
  height: 28px;
}

.center-social__icon--discord {
  transform: scale(1.6);
  transform-origin: center;
}

.center-news-card {
  position: relative;
  z-index: 4;
  width: 300px;
  height: 456px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
}

.center-news-card__hero {
  position: relative;
  width: 300px;
  height: 150px;
  padding: 8px 16px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
}

.center-news-card__hero-image {
  position: absolute;
  width: 300px;
  height: 150px;
  left: 0;
  top: 0;
  object-fit: cover;
  filter: grayscale(100%);
}

.center-news-card__hero-shade {
  position: absolute;
  width: 300px;
  height: 150px;
  left: 0;
  top: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 45%, rgba(0, 0, 0, 0.72) 100%);
}

.center-news-card__featured-row {
  position: relative;
  z-index: 2;
  box-sizing: border-box;
  width: 268px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)), rgba(0, 0, 0, 0.75);
}

.center-news-card__dot {
  width: 8px;
  height: 8px;
  border-radius: 100px;
  flex: none;
}

.center-news-card__dot--blue {
  background: #209ce9;
  box-shadow: 0px 0px 10px rgba(32, 156, 233, 0.5);
}

.center-news-card__dot--red {
  background: #fd2137;
  box-shadow: 0px 0px 10px rgba(253, 33, 55, 0.5);
}

.center-news-card__dot--muted {
  background: rgba(255, 255, 255, 0.5);
}

.center-news-card__dot--green {
  background: #21d07a;
  box-shadow: 0px 0px 10px rgba(33, 208, 122, 0.5);
}

.center-news-card__featured-name {
  width: 160px;
  font-size: 12px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.75);
  flex-grow: 1;
}

.center-news-card__featured-time {
  width: 56px;
  height: 24px;
  border-radius: 4px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 11px;
  line-height: 15px;
  color: #fff;
}

.center-news-card__featured-time--wait-start {
  border: 1px solid #209ce9;
  background: rgba(32, 156, 233, 0.75);
}

.center-news-card__featured-time--battle {
  width: auto;
  min-width: 56px;
  border: none;
  background: transparent;
  color: #fd2137;
  justify-content: flex-end;
  text-shadow: 0px 0px 10px rgba(253, 33, 55, 0.4);
}

.center-news-card__content {
  width: 300px;
  height: 306px;
  padding: 10px 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  overflow-y: auto;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.center-news-card__content::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}

.center-news-card__store-block {
  width: 252px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.center-news-card__store-menu {
  width: 252px;
  height: 36px;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.15)), rgba(0, 0, 0, 0.75);
  cursor: pointer;
}

.center-news-card__store-menu.is-active {
  border: 1px solid rgba(32, 156, 233, 0.75);
}

.center-news-card__store-icon {
  width: 20px;
  height: 20px;
}

.center-news-card__store-menu-text {
  width: 192px;
  font-weight: 700;
  font-size: 11px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.75);
  flex-grow: 1;
}

.center-news-card__store-menu-arrow {
  width: 4px;
  height: 8px;
  transform: rotate(90deg);
  transition: transform 0.2s ease;
}

.center-news-card__store-menu-arrow.is-open {
  transform: rotate(-90deg);
}

.center-news-card__list {
  width: 252px;
  max-height: 132px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: auto;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.center-news-card__list::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}

.center-news-card__list-row {
  width: 252px;
  height: 40px;
  border-radius: 8px;
  padding: 8px 8px 8px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)), rgba(0, 0, 0, 0.75);
}

.center-news-card__list-row.is-waiting {
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.center-news-card__list-name {
  flex-grow: 1;
  font-size: 12px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.75);
}

.center-news-card__list-pill {
  width: 56px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 11px;
  line-height: 15px;
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.center-news-card__list-row.is-waiting .center-news-card__list-pill {
  border: 1px solid #209ce9;
  background: rgba(32, 156, 233, 0.75);
}

.center-news-card__list-battle {
  font-size: 12px;
  line-height: 18px;
  color: #fd2137;
}

.center-online-rewards {
  box-sizing: border-box;
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding: 24px;
  gap: 16px;
  width: 100%;
  flex: 0 0 180px;
  margin-top: -12px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
}

.center-online-rewards__top {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  width: 849px;
  height: 92px;
}

.center-online-rewards__meta {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 481px;
  height: 80px;
  flex-grow: 1;
}

.center-online-rewards__time {
  display: flex;
  gap: 8px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 700;
}

.center-online-rewards__time span {
  color: rgba(255, 255, 255, 0.5);
}

.center-online-rewards__time strong {
  color: #209ce9;
  text-shadow: 0px 0px 10px rgba(32, 156, 233, 0.3);
}

.center-online-rewards__items {
  display: flex;
  gap: 10px;
}

.reward-item {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  width: 80px;
  height: 92px;
  flex: none;
  border: none;
  background: transparent;
}

.reward-item__header {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 1;
  width: 80px;
  height: 20px;
  border-radius: 8px 8px 0 0;
  pointer-events: none;
}

.reward-item--claimed .reward-item__header {
  background: #2a2d32;
}

.reward-item:not(.reward-item--claimed) .reward-item__header {
  background: #186fa0;
}

.reward-item__window {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 20px;
  font-style: normal;
  font-weight: 400;
  font-size: 8px;
  line-height: 11px;
  text-align: center;
  color: rgba(255, 255, 255, 0.75);
  pointer-events: none;
}

.reward-item__box {
  box-sizing: border-box;
  position: absolute;
  left: 0;
  top: 16px;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  width: 80px;
  height: 80px;
  background: #0c0e11;
  border-radius: 8px;
  z-index: 2;
}

.reward-item--claimed .reward-item__box {
  background: #0c0e11;
}

.reward-item__top {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  padding: 0px;
  gap: 4px;
  margin: 0 auto;
  width: 64px;
  height: 13px;
  align-self: stretch;
  z-index: 0;
}

.reward-item__count-icon {
  width: 8px;
  height: 8px;
  flex: none;
  order: 0;
  flex-grow: 0;
}

.reward-item__count {
  width: 12px;
  height: 13px;
  font-style: normal;
  font-weight: 400;
  font-size: 10px;
  line-height: 13px;
  text-align: center;
  color: #ffffff;
  flex: none;
  order: 1;
  flex-grow: 0;
}

.reward-item__check {
  position: absolute;
  width: 20px;
  height: 20px;
  left: calc(50% - 20px / 2);
  top: calc(50% - 20px / 2);
  padding: 4px;
  box-sizing: border-box;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  object-fit: contain;
  flex: none;
  order: 3;
  flex-grow: 0;
  z-index: 3;
  pointer-events: none;
}

.reward-item__image {
  margin: 0 auto;
  width: 36px;
  height: 36px;
  object-fit: contain;
  flex: none;
  order: 1;
  flex-grow: 0;
  z-index: 1;
}

.reward-item small {
  margin: 0 auto;
  width: 64px;
  height: 13px;
  font-style: normal;
  font-weight: 400;
  font-size: 10px;
  line-height: 13px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  flex: none;
  order: 2;
  align-self: stretch;
  flex-grow: 0;
  z-index: 2;
}

.center-online-rewards__progress-wrap {
  width: 849px;
  height: 36px;
  border-radius: 100px;
  background: rgba(255, 255, 255, 0.05);
  padding: 8px 16px;
}

.center-online-rewards__progress {
  width: 817px;
  height: 8px;
  display: grid;
  grid-template-columns: 191px 27px 80px 27px 80px 26px 299px 31px;
  align-items: center;
  gap: 8px;
}

.center-online-rewards__progress .bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.center-online-rewards__progress .bar-1 {
  border-radius: 10px 0px 0px 10px;
}

.center-online-rewards__progress .bar-4 {
  border-radius: 0px 10px 10px 0px;
}

.center-online-rewards__progress .bar__fill {
  height: 100%;
  background: #209ce9;
  transition: width 0.25s ease;
}

.center-online-rewards__progress .bar-1 .bar__fill {
  border-radius: 10px 0px 0px 10px;
}

.center-online-rewards__progress span {
  font-size: 12px;
  line-height: 16px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
}

.center-online-rewards__progress span.is-reached {
  color: #209ce9;
}

.content-right {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  padding: 0px;
  gap: 4px;
  min-height: 700px;
  height: 700px;
  flex: none;
}

.content-right__inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 16px;
  width: 315px;
  min-height: 700px;
  height: 100%;
}

.right-menu {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  gap: 16px;
  width: 315px;
  height: 127px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
}

.right-menu__orb {
  box-sizing: border-box;
  position: absolute;
  width: 180px;
  height: 180px;
  right: -148px;
  top: calc(50% - 180px / 2 + 0.5px);
  opacity: 0.5;
  border: 1px solid rgba(32, 156, 233, 0.4);
  filter: drop-shadow(0px 0px 10px rgba(32, 156, 233, 0.5));
  border-radius: 99px;
  padding: 10px;
  z-index: 0;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.right-menu__orb-inner {
  width: 160px;
  height: 160px;
  border: 2px solid #209ce9;
  filter: drop-shadow(0px 0px 10px rgba(32, 156, 233, 0.5));
  border-radius: 99px;
  position: relative;
}

.right-menu__orb-group {
  position: absolute;
  width: 276px;
  height: 204.3px;
  left: calc(50% - 276px / 2 - 0px);
  top: calc(50% - 204.3px / 2 + 0.15px);
  z-index: 1;
}

.right-menu__orb-vector {
  position: absolute;
  background: #209ce9;
}

.right-menu__orb-vector--1 {
  left: 94.37%;
  right: 2.99%;
  top: 61.85%;
  bottom: 35.51%;
}

.right-menu__orb-vector--2 {
  left: -7.28%;
  right: 104.63%;
  top: 68.79%;
  bottom: 28.56%;
}

.right-menu__orb-vector--3 {
  left: 101.35%;
  right: -4%;
  top: 71.96%;
  bottom: 25.39%;
}

.right-menu__orb-vector--4 {
  left: -26.67%;
  right: 124.02%;
  top: 75.77%;
  bottom: 21.58%;
}

.right-menu__orb-vector--5 {
  left: 84.2%;
  right: 13.15%;
  top: 11.09%;
  bottom: 86.26%;
}

.right-menu__orb-vector--6 {
  left: -5.33%;
  right: 102.68%;
  top: 48.77%;
  bottom: 48.58%;
}

.right-menu__orb-vector--7 {
  left: 124.02%;
  right: -26.67%;
  top: 39.53%;
  bottom: 57.82%;
}

.right-menu__orb-vector--8 {
  left: 63.04%;
  right: 34.31%;
  top: -6.67%;
  bottom: 104.02%;
}

.right-menu__orb-vector--9 {
  left: -11.5%;
  right: 108.85%;
  top: 104.18%;
  bottom: -6.83%;
}

.right-menu__orb-vector--10 {
  left: -15.15%;
  right: 112.5%;
  top: -6.58%;
  bottom: 103.93%;
}

.right-menu__orb-vector--11 {
  left: 79.75%;
  right: 17.6%;
  top: 97.59%;
  bottom: -0.24%;
}

.right-menu__orb-vector--12 {
  left: -0.96%;
  right: 98.31%;
  top: 96.27%;
  bottom: 1.08%;
}

.right-menu__top-image {
  position: absolute;
  width: 455px;
  height: 290px;
  left: 0px;
  top: -154px;
  transform: rotate(180deg);
  z-index: 1;
}

.right-menu__shade-left {
  position: absolute;
  width: 315px;
  height: 127px;
  left: 0px;
  top: 0px;
  background: linear-gradient(270deg, rgba(0, 0, 0, 0) 0%, #000000 100%);
  z-index: 2;
}

.right-menu__shade-blue {
  position: absolute;
  width: 315px;
  height: 127px;
  left: 0px;
  top: 0px;
  background: linear-gradient(90deg, rgba(32, 152, 226, 0.2) 0%, rgba(32, 152, 226, 0) 100%);
  transform: matrix(1, 0, 0, -1, 0, 0);
  z-index: 3;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.right-menu__left-glow {
  position: absolute;
  width: 6px;
  height: 127px;
  left: 0px;
  top: 0px;
  background: rgba(32, 152, 226, 0.05);
  transform: matrix(1, 0, 0, -1, 0, 0);
  z-index: 4;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.right-menu__particles {
  position: absolute;
  width: 268px;
  height: 198.38px;
  left: calc(50% - 268px / 2 - 20.5px);
  top: calc(50% - 198.38px / 2 - 53.31px);
  z-index: 5;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.right-menu__particles .p {
  position: absolute;
  background: rgba(32, 156, 233, 0.5);
}

.right-menu__particles .p1 {
  left: 68.11%;
  right: 30.42%;
  top: 24.21%;
  bottom: 72.14%;
}

.right-menu__particles .p2 {
  left: 11.71%;
  right: 86.82%;
  top: 33.77%;
  bottom: 62.59%;
}

.right-menu__particles .p3 {
  left: 71.98%;
  right: 26.55%;
  top: 38.14%;
  bottom: 58.22%;
}

.right-menu__particles .p4 {
  left: 0.95%;
  right: 97.58%;
  top: 43.37%;
  bottom: 52.99%;
}

.right-menu__particles .p5 {
  left: 62.47%;
  right: 36.06%;
  top: -45.64%;
  bottom: 141.99%;
}

.right-menu__particles .p6 {
  left: 12.79%;
  right: 85.74%;
  top: 6.21%;
  bottom: 90.14%;
}

.right-menu__particles .p7 {
  left: 84.56%;
  right: 13.97%;
  top: -6.51%;
  bottom: 102.86%;
}

.right-menu__particles .p8 {
  left: 50.73%;
  right: 47.8%;
  top: -70.08%;
  bottom: 166.43%;
}

.right-menu__particles .p9 {
  left: 9.37%;
  right: 89.16%;
  top: 82.48%;
  bottom: 13.87%;
}

.right-menu__particles .p10 {
  left: 7.34%;
  right: 91.19%;
  top: -69.96%;
  bottom: 166.31%;
}

.right-menu__particles .p11 {
  left: 60%;
  right: 38.53%;
  top: 73.41%;
  bottom: 22.94%;
}

.right-menu__particles .p12 {
  left: 15.22%;
  right: 83.31%;
  top: 71.58%;
  bottom: 24.77%;
}

.right-menu__head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  width: 275px;
  height: 36px;
  align-self: stretch;
  z-index: 6;
}

.right-menu__category {
  width: 43px;
  height: 18px;
  font-weight: 700;
  font-size: 8px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.right-menu__title {
  height: 18px;
  font-weight: 700;
  font-size: 20px;
  line-height: 18px;
  color: #ffffff;
  transition: color 0.2s ease, text-shadow 0.2s ease;
}

.right-menu:hover .right-menu__title {
  color: #0aaefb;
  text-shadow: 0px 0px 10px rgba(10, 174, 251, 0.3);
}

.right-menu:hover .right-menu__orb,
.right-menu:hover .right-menu__shade-blue,
.right-menu:hover .right-menu__left-glow,
.right-menu:hover .right-menu__particles {
  opacity: 1;
}

.right-menu__desc {
  width: 275px;
  height: 35px;
  font-weight: 400;
  font-size: 12px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
  align-self: stretch;
  flex-grow: 1;
  z-index: 7;
}

.right-menu__click {
  box-sizing: border-box;
  position: absolute;
  width: 24px;
  height: 24px;
  right: 10px;
  bottom: 10px;
  background: rgba(10, 174, 251, 0.75);
  border: 1px solid #0aaefb;
  border-radius: 999px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
  z-index: 8;
}
</style>
