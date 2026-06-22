<script setup>
import { addToast } from '@/helpers/toast';
import HomeMain from './HomeMain.vue';
import DialogRedeemProvider from '@/components/Dialog/RedeemNew/DialogRedeem.vue';
import MailBoxNew from '@/components/Dialog/MailBoxNew/MailBoxNew.vue';
import DialogSetting from '@/components/Dialog/SettingNew/DialogSetting.vue';
import DialogDailyLogin from '@/components/Dialog/DailyLoginNew/DialogDailyLogin.vue';
import DialogInviteFriend from '@/components/Dialog/InviteFriendNew/DialogInviteFriend.vue';
import AirDropNew from '@/components/AirDropNew/Provider.vue';
import { subscribeUserMenuPatch } from '@/composables/userMenuBridge';
import { mergeUserProfile, normalizeUserProfile } from '@/utils/userProfile';

const newsDescPages = [
  {
    desc:
      '✨ Nova Car คันใหม่ที่ทุกคนต้องมีบอกเลยได้ใช้งานแน่นอน ทั้งงานดำ หรืองานอุ้มห่อ ประสิทธิภาพเหมาะสมกับราคาแน่นอน ดีขนาดนี้ไม่แลกไม่ได้แล้ว ไปจัดกันเลยย ‼สามารถแลกได้ตั้งแต่วันที่ 12 มีนาคม ถึงวันที่ 12 มิถุนายน 2569 เวลา 23.59 น.ติดตามรายละเอียดเพิ่มเติม Discord : Luvtown',
  },
  {
    desc:
      '✨ Nova Car คันใหม่ที่ทุกคนต้องมีบอกเลยได้ใช้งานแน่นอน ทั้งงานดำ ',
  },
  {
    desc:
      '✨ Nova Car คันใหม่ที่ทุกคนต้องมีบอกเลยได้ใช้งานแน่นอน ทั้งงานดำ หรืองานอุ้มห่อ ประสิทธิภาพเหมาะสมกับราคาแน่นอน ดีขนาดนี้ไม่แลกไม่ได้แล้ว ไปจัดกันเลยย ‼สามารถแลกได้ตั้งแต่วันที่ 12 มีนาคม ถึงวันที่ 12 มิถุนายน 2569 เวลา 23.59 น.ติดตามรายละเอียดเพิ่มเติม Discord : Luvtown',
  },
];

const newsPageIndex = ref(0);
const currentNewsDesc = computed(() => newsDescPages[newsPageIndex.value]?.desc ?? '');

const playtime = ref(0);
const rewards = ref([
  { count: 99, name: 'Itemname', seconds: 3 * 3600, itemName: 'item.svg' },
  { count: 99, name: 'Itemname', seconds: 5 * 3600, itemName: 'item.svg' },
  { count: 99, name: 'Itemname', seconds: 8 * 3600, itemName: 'item.svg' },
  { count: 99, name: 'Itemname', seconds: 12 * 3600, itemName: 'item.svg' },
]);

const rightMenus = [
  {
    key: 'activity',
    category: 'LUV MENU',
    title: 'ACTIVITY SCHEDULE',
    description: 'ดูตารางกิจกรรมทั้งหมด พร้อมเวลาและรายละเอียดแบบครบจบในที่เดียว',
  },
  {
    key: 'couple',
    category: 'LUV MENU',
    title: 'COUPLE MENU',
    description: 'กิจกรรมสำหรับคู่รัก เพิ่มความสัมพันธ์และช่วงเวลาดี ๆ ร่วมกัน',
  },
  {
    key: 'daily',
    category: 'LUV MENU',
    title: 'DAILY LOGIN',
    description: 'ล็อกอินทุกวัน รับรางวัลพิเศษและสิทธิ์เพิ่มเติม',
  },
  {
    key: 'invite',
    category: 'LUV MENU',
    title: 'INVITE FRIEND',
    description: 'ชวนเพื่อนมาเล่น รับของรางวัลเมื่อเพื่อนเข้าร่วม',
  },
  {
    key: 'gang',
    category: 'LUV MENU',
    title: 'GANG MANAGMENT',
    description: 'จัดการแก๊งของคุณ ตั้งค่า วางแผน และควบคุมทุกอย่างได้ที่นี่',
  },
];

const currentUser = ref(normalizeUserProfile({}));
const dialogRedeem = ref(false);
const dialogMail = ref(false);
const dialogSetting = ref(false);
const dialogDailyLogin = ref(false);
const dialogInviteFriend = ref(false);
const dialogAirDropNew = ref(false);
const storeSections = ref([]);
const unreadMailCount = ref(0);

const store = useStore();
const { isLoading } = storeToRefs(store);

/** synchronous locks — set before await so rapid double-clicks cannot race store.isLoading */
let loading_openCoupleMenu = false;
let loading_openGangManagement = false;

function isInteractionLocked() {
  return loading_openCoupleMenu || loading_openGangManagement;
}

async function handleEscCloseStack() {
  if (isLoading.value || isInteractionLocked()) return false;

  if (dialogAirDropNew.value) {
    dialogAirDropNew.value = false;
    return false;
  }
  if (dialogMail.value) {
    dialogMail.value = false;
    return false;
  }
  if (dialogRedeem.value) {
    dialogRedeem.value = false;
    return false;
  }
  if (dialogSetting.value) {
    dialogSetting.value = false;
    return false;
  }
  if (dialogDailyLogin.value) {
    dialogDailyLogin.value = false;
    return false;
  }
  if (dialogInviteFriend.value) {
    dialogInviteFriend.value = false;
    return false;
  }
  return true;
}

async function loadUserProfile() {
  const res = await store.sApiSafe('fetchUserProfile', {}, false, true, false);
  if (!res?.value) return;
  currentUser.value = normalizeUserProfile(res.value);
}

function applyUserMenuPartialPatch({ profile, metadata } = {}) {
  if (profile) {
    currentUser.value = mergeUserProfile(currentUser.value, profile);
  }
  if (!metadata) return;

  if (metadata.playtime !== undefined) {
    playtime.value = Math.max(0, Number(metadata.playtime) || 0);
  }
  if (metadata.unread_message !== undefined) {
    unreadMailCount.value = Math.max(0, Number(metadata.unread_message) || 0);
  }
  if (metadata.online_rewards?.length) {
    const mapped = mapOnlineRewards(metadata.online_rewards);
    if (mapped.length) rewards.value = mapped;
  }
  if (metadata.playerOnline !== undefined || metadata.player_online !== undefined) {
    currentUser.value = mergeUserProfile(currentUser.value, metadata);
  }
}

async function loadStoreEvents() {
  const res = await store.sApiSafe('fetchStoreEvents', {}, false, true, false);
  storeSections.value = res?.value?.sections || [];
  console.log('[dev] [fetchStoreEvents] sections', storeSections.value);
}

function mapOnlineRewards(onlineRewards = []) {
  const sorted = [...onlineRewards].sort((a, b) => Number(a.seconds) - Number(b.seconds));
  return sorted.map((reward) => ({
    count: reward?.item?.count ?? 0,
    name: reward?.item?.label || reward?.item?.name || 'Itemname',
    seconds: Number(reward?.seconds) || 0,
    itemName: reward?.item?.name || 'item.svg',
  }));
}

async function loadMetadata() {
  const res = await store.sApiSafe('fetchMetadata', {}, false, true, false);
  if (!res?.value) return;

  playtime.value = Number(res.value.playtime) || 0;
  unreadMailCount.value = Math.max(0, Number(res.value.unread_message) || 0);

  if (res.value.playerOnline !== undefined || res.value.player_online !== undefined) {
    currentUser.value = mergeUserProfile(currentUser.value, res.value);
  }

  const mapped = mapOnlineRewards(res.value.online_rewards);
  if (mapped.length) rewards.value = mapped;
}

watch(dialogMail, (open) => {
  if (!open) loadMetadata();
});

function setNewsPage(index) {
  if (index >= 0 && index < newsDescPages.length) newsPageIndex.value = index;
}

async function openCoupleMenu() {
  if (loading_openCoupleMenu) return;
  loading_openCoupleMenu = true;

  try {
    const res = await store.sApiSafe('fetchCoupleMenu', {}, false, true, false);
    console.log('[dev] [fetchCoupleMenu]', res);
    if (!res) return;

    addToast('success', 'เปิดเมนูสำเร็จ', res.message || 'เปิดเมนูคู่รักเรียบร้อยแล้ว');
    if (res.close) store.close(true);
  } finally {
    loading_openCoupleMenu = false;
  }
}

async function openGangManagement() {
  if (loading_openGangManagement) return;
  loading_openGangManagement = true;

  try {
    const res = await store.sApiSafe('fetchGangManagement', {}, false, true, false);
    console.log('[dev] [fetchGangManagement]', res);
    if (!res) return;

    addToast('success', 'เปิดเมนูสำเร็จ', res.message || 'เปิดเมนูแก๊งเรียบร้อยแล้ว');
    if (res.close) store.close(true);
  } finally {
    loading_openGangManagement = false;
  }
}

let unsubscribeUserMenuPatch;

onMounted(() => {
  store.onClose(handleEscCloseStack);
  unsubscribeUserMenuPatch = subscribeUserMenuPatch(applyUserMenuPartialPatch);
  loadUserProfile();
  loadStoreEvents();
  loadMetadata();
});

onBeforeUnmount(() => {
  store.offClose(handleEscCloseStack);
  unsubscribeUserMenuPatch?.();
});
</script>

<template>
  <HomeMain
    v-if="!dialogMail && !dialogAirDropNew"
    :current-user="currentUser"
    :news-desc-pages="newsDescPages"
    :news-page-index="newsPageIndex"
    :current-news-desc="currentNewsDesc"
    :rewards="rewards"
    :playtime="playtime"
    :store-sections="storeSections"
    :right-menus="rightMenus"
    :unread-mail-count="unreadMailCount"
    @set-news-page="setNewsPage"
    @open-redeem="dialogRedeem = true"
    @open-mail="dialogMail = true"
    @open-setting="dialogSetting = true"
    @open-daily-login="dialogDailyLogin = true"
    @open-invite-friend="dialogInviteFriend = true"
    @open-activity-schedule="dialogAirDropNew = true"
    @open-couple-menu="openCoupleMenu"
    @open-gang-management="openGangManagement"
  />
  <Transition name="scaleFade" appear>
    <AirDropNew v-if="dialogAirDropNew" @close="dialogAirDropNew = false" />
  </Transition>
  <DialogRedeemProvider v-model="dialogRedeem" />
  <MailBoxNew v-model="dialogMail" />
  <DialogSetting v-model="dialogSetting" />
  <DialogDailyLogin v-model="dialogDailyLogin" />
  <DialogInviteFriend v-model="dialogInviteFriend" />
</template>
