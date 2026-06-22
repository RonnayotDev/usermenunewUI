<script setup>
import { Dialog, DialogContent } from '@/components/ui/dialog';
import ItemImage from '@/components/Element/ItemImage.vue';
import { useActionLock } from '@/composables/useActionLock';

const store = useStore();
const actionLock = useActionLock();

import mailIconSrc from '@/assets/images/VectorMailBox.svg?url';
import delMailSrc from '@/assets/images/DelMail.svg?url';
import unionMailBadgeSrc from '@/assets/images/UnionMailBox.svg?url';
import itemGiveSrc from '@/assets/images/item give.svg?url';
import giftTitleIconSrc from '@/assets/images/Redeem Code.svg?url';
import countIconSrc from '@/assets/images/Vector-9.svg?url';
import trueVectorSrc from '@/assets/images/TrueVector.svg?url';

const model = defineModel({ default: false });
const open = computed({
  get: () => !!model.value,
  set: (v) => {
    model.value = v;
  },
});

const mails = ref([]);
const selectedMailId = ref(null);
const selectedMailDetail = ref(null);
const mailDetailById = ref({});

/** Backend `accept: true` = รับของแล้ว; รองรับ `rewardsClaimed` เก่าด้วย */
function isMessageRewardsClaimed(raw) {
  if (!raw) return false;
  if (raw.accept === true) return true;
  if (raw.rewardsClaimed === true) return true;
  if (typeof raw.value === 'object' && raw.value !== null) {
    if (raw.value.accept === true) return true;
    if (raw.value.rewardsClaimed === true) return true;
  }
  return false;
}

function resolveRewardsClaimed(raw, ...fallbacks) {
  if (isMessageRewardsClaimed(raw)) return true;
  return fallbacks.some(Boolean);
}

function formatMailBodyHtml(body = '') {
  if (!body) return '';
  if (/<\/?[a-z][\s\S]*?>/i.test(body)) return body;
  return body.replace(/\r\n|\r|\n/g, '<br>');
}

function parseMailListDateString(dateStr) {
  if (!dateStr || dateStr === '-') return 0;
  const [datePart, timePart = '00:00'] = String(dateStr).split(', ');
  const [dd, mm, yyyy] = datePart.split('/').map(Number);
  const [hh, min] = timePart.split(':').map(Number);
  if (!Number.isFinite(dd) || !Number.isFinite(mm) || !Number.isFinite(yyyy)) return 0;
  return new Date(yyyy, mm - 1, dd, hh || 0, min || 0).getTime();
}

function sortMailsByNewestFirst(list) {
  return [...list].sort(
    (a, b) => parseMailListDateString(b.date) - parseMailListDateString(a.date),
  );
}

function normalizeMailSummary(m) {
  return {
    id: m.id,
    title: m.title,
    date: m.date || '-',
    claimedAt: m.claimedAt || null,
    read: !!m.read,
    rewardsClaimed: isMessageRewardsClaimed(m),
    hasRewards: !!(m.hasRewards ?? m.has_items ?? m.hasItems),
  };
}

const selectedMail = computed(() => {
  const summary = mails.value.find((m) => m.id === selectedMailId.value);
  if (!summary) return null;
  if (selectedMailDetail.value?.id === summary.id) {
    return {
      ...summary,
      body: selectedMailDetail.value.body,
      rewards: selectedMailDetail.value.rewards,
      rewardsClaimed: selectedMailDetail.value.rewardsClaimed,
    };
  }
  return {
    ...summary,
    body: '',
    rewards: [],
  };
});

const canClaimSelectedMail = computed(() => {
  const mail = selectedMail.value;
  if (!mail?.rewards?.length) return false;
  return !mail.rewardsClaimed;
});

function pickNextMailIdAfterDelete(remaining) {
  if (!remaining.length) return null;
  const unread = remaining.find((m) => !m.read);
  return (unread || remaining[0]).id;
}

function formatClaimedAt(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getMailListDate(mail) {
  if (mail.rewardsClaimed && mail.claimedAt) return mail.claimedAt;
  return mail.date;
}

/** @returns {'unread' | 'read' | 'claimed'} */
function getMailItemState(mail) {
  if (!mail.read) return 'unread';
  if (mail.rewardsClaimed) return 'claimed';
  return 'read';
}

async function loadMessages() {
  const res = await store.sApiSafe('fetchMessages', {}, false, false, false);
  console.log('[dev] [mailbox] fetchMessages response', res);
  if (!res) {
    mails.value = [];
    selectedMailId.value = null;
    selectedMailDetail.value = null;
    return;
  }
  mails.value = sortMailsByNewestFirst(
    Array.isArray(res.value) ? res.value.map(normalizeMailSummary) : [],
  );
  mailDetailById.value = {};
  selectedMailId.value = pickNextMailIdAfterDelete(mails.value);
  selectedMailDetail.value = null;
}

async function loadMessageBody(id) {
  if (!id) {
    selectedMailDetail.value = null;
    return;
  }
  const existingSummary = mails.value.find((m) => m.id === id);
  const cachedDetail = mailDetailById.value[id];

  const res = await store.sApiSafe('fetchMessageBody', { id }, false, false, false);
  console.log('[dev] [mailbox] fetchMessageBody', { id, response: res });
  if (!res) return;

  const rewardsClaimed = resolveRewardsClaimed(
    res,
    existingSummary?.rewardsClaimed,
    cachedDetail?.rewardsClaimed,
  );
  const rewards = Array.isArray(res.items) ? res.items : (cachedDetail?.rewards ?? []);

  const detail = {
    id,
    body: res.value || '',
    rewards,
    rewardsClaimed,
  };

  mailDetailById.value[id] = detail;
  selectedMailDetail.value = detail;

  if (existingSummary) {
    existingSummary.read = true;
    existingSummary.rewardsClaimed = rewardsClaimed;
    if (rewards.length) existingSummary.hasRewards = true;
  }
}

watch(open, async (isOpen) => {
  if (!isOpen) return;
  await loadMessages();
  if (selectedMailId.value) await loadMessageBody(selectedMailId.value);
});

async function selectMail(id) {
  selectedMailId.value = id;
  const cachedDetail = mailDetailById.value[id];
  if (cachedDetail) {
    selectedMailDetail.value = cachedDetail;
  }
  await loadMessageBody(id);
}

function prevent(e) {
  e.preventDefault();
}

function onKeydown(e) {
  if (e.key === 'Escape' && open.value) open.value = false;
}

async function onClaim() {
  const mail = selectedMail.value;
  if (!canClaimSelectedMail.value) return;

  await actionLock.withLock('acceptItems', async () => {
    const res = await store.sApiSafe('actionMessageAcceptItems', { id: mail.id }, false, true, false);
    console.log('[dev] [mailbox] actionMessageAcceptItems', { id: mail.id, response: res });
    if (!res) return;

    const claimedAt = res.claimedAt || formatClaimedAt(new Date());
    const summary = mails.value.find((m) => m.id === mail.id);
    if (summary) {
      summary.rewardsClaimed = true;
      summary.read = true;
      summary.claimedAt = claimedAt;
    }

    const currentDetail =
      selectedMailDetail.value?.id === mail.id
        ? selectedMailDetail.value
        : mailDetailById.value[mail.id];

    const claimedDetail = {
      id: mail.id,
      body: currentDetail?.body ?? mail.body ?? '',
      rewards: currentDetail?.rewards ?? mail.rewards ?? [],
      rewardsClaimed: true,
    };
    mailDetailById.value[mail.id] = claimedDetail;
    if (selectedMailDetail.value?.id === mail.id) {
      selectedMailDetail.value = claimedDetail;
    }

    addToast('success', 'รับรางวัลสำเร็จ', 'รับรางวัลจากจดหมายเรียบร้อยแล้ว');
  });
}

async function onDelete() {
  const id = selectedMailId.value;
  if (!id) return;

  await actionLock.withLock('deleteMessage', async () => {
    const res = await store.sApiSafe('actionMessageDelete', { id }, false, true, false);
    console.log('[dev] [mailbox] actionMessageDelete', { id, response: res });
    if (!res) return;
    delete mailDetailById.value[id];
    const remaining = mails.value.filter((m) => m.id !== id);
    mails.value = remaining;
    const nextId = pickNextMailIdAfterDelete(remaining);
    selectedMailId.value = nextId;
    if (nextId) {
      await loadMessageBody(nextId);
    } else {
      selectedMailDetail.value = null;
    }
    addToast('default', 'ลบจดหมาย', 'ดำเนินการลบจดหมายแล้ว');
  });
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="mailbox-dialog line-seed-th max-w-none !w-[1348px] !max-w-[1348px] !h-[760px] !p-0 !gap-0 border-0 bg-transparent shadow-none"
      overlay-class="!bg-transparent backdrop-blur-none"
      :close-btn="false"
      :disable-outside-pointer-events="true"
      :onCloseAutoFocus="prevent"
      :onOpenAutoFocus="prevent"
    >
      <div class="mailbox-dialog__root">
        <aside class="mailbox-dialog__shortkey">
          <div class="mailbox-dialog__head">
            <div class="mailbox-dialog__icon-wrap">
              <img class="mailbox-dialog__icon" :src="mailIconSrc" alt="" aria-hidden="true" />
            </div>
            <div class="mailbox-dialog__head-text">
              <div class="mailbox-dialog__small">LUV TOWN</div>
              <div class="mailbox-dialog__title">YOUR MAIL BOX</div>
            </div>
          </div>

          <div class="mailbox-dialog__listing">
            <div class="mailbox-dialog__filter-label">ข้อความทั้งหมดจากระบบ</div>
            <div class="mailbox-dialog__all-mail">
              <button
                v-for="mail in mails"
                :key="mail.id"
                type="button"
                class="mailbox-dialog__mail-item"
                :class="[
                  `mailbox-dialog__mail-item--${getMailItemState(mail)}`,
                  { 'is-selected': mail.id === selectedMailId },
                ]"
                @click="selectMail(mail.id)"
              >
                <div class="mailbox-dialog__mail-inner">
                  <div class="mailbox-dialog__mail-title-row">
                    <span class="mailbox-dialog__mail-title">{{ mail.title }}</span>
                    <span
                      v-if="getMailItemState(mail) === 'claimed'"
                      class="mailbox-dialog__mail-give"
                      aria-hidden="true"
                    >
                      <img class="mailbox-dialog__mail-give-icon" :src="itemGiveSrc" alt="" />
                    </span>
                    <span
                      v-if="getMailItemState(mail) === 'unread'"
                      class="mailbox-dialog__mail-badge"
                      aria-hidden="true"
                    >
                      <img class="mailbox-dialog__mail-badge-icon" :src="unionMailBadgeSrc" alt="" />
                    </span>
                  </div>
                  <div class="mailbox-dialog__mail-date">{{ getMailListDate(mail) }}</div>
                </div>
              </button>
            </div>
          </div>
        </aside>

        <div class="mailbox-dialog__inventory">
          <template v-if="selectedMail">
            <div class="mailbox-dialog__subject">
              <h2 class="mailbox-dialog__subject-title">{{ selectedMail.title }}</h2>
              <div class="mailbox-dialog__subject-date">{{ selectedMail.date }}</div>
            </div>

            <div class="mailbox-dialog__massagers">
              <div class="mailbox-dialog__body-scroll">
                <div class="mailbox-dialog__body-text" v-html="formatMailBodyHtml(selectedMail.body)" />
              </div>

              <div v-if="selectedMail.rewards?.length" class="mailbox-dialog__rewards-panel">
                <div class="mailbox-dialog__rewards-title">
                  <img class="mailbox-dialog__rewards-title-icon" :src="giftTitleIconSrc" alt="" aria-hidden="true" />
                  <span>ไอเท็มสำหรับคุณ</span>
                </div>
                <div class="mailbox-dialog__rewards-row">
                  <div
                    v-for="(r, idx) in selectedMail.rewards"
                    :key="idx"
                    class="reward-item"
                    :class="{ 'reward-item--muted': selectedMail.rewardsClaimed }"
                  >
                    <div class="reward-item__top">
                      <img class="reward-item__count-icon" :src="countIconSrc" alt="" aria-hidden="true" />
                      <span class="reward-item__count">{{ r.count }}</span>
                    </div>
                    <ItemImage class="reward-item__image" :name="r.name" alt="" />
                    <img
                      v-if="selectedMail.rewardsClaimed"
                      class="reward-item__check"
                      :src="trueVectorSrc"
                      alt=""
                      aria-hidden="true"
                    />
                    <small>{{ r.label }}</small>
                  </div>
                </div>
              </div>
            </div>

            <div class="mailbox-dialog__actions">
              <button type="button" class="mailbox-dialog__btn-delete" @click="onDelete">
                <img :src="delMailSrc" alt="" aria-hidden="true" />
              </button>
              <button
                v-if="selectedMail.rewards?.length"
                type="button"
                class="mailbox-dialog__btn-claim"
                :disabled="!canClaimSelectedMail"
                @click="onClaim"
              >
                Claim reward
              </button>
            </div>
          </template>
          <div v-else class="mailbox-dialog__empty">
            <p class="mailbox-dialog__empty-text">กล่องข้อความว่างเปล่า</p>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>

<style lang="scss">
.mailbox-dialog {
  box-sizing: border-box;
  width: 1348px !important;
  max-width: 1348px !important;
  height: 760px !important;
  padding: 0 !important;
  overflow: visible;
}

.mailbox-dialog__root {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 16px;
  width: 1348px;
  height: 760px;
}

.mailbox-dialog__shortkey {
  box-sizing: border-box;
  width: 372px;
  flex: none;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 16px;
}

.mailbox-dialog__head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  padding: 0 16px 0 0;
  width: 324px;
  height: 40px;
  border-radius: 8px;
}

.mailbox-dialog__icon-wrap {
  box-sizing: border-box;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 2px solid #209ce9;
  background: rgba(32, 156, 233, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.mailbox-dialog__icon {
  display: block;
  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.5));
}

.mailbox-dialog__head-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.mailbox-dialog__small {
  font-weight: 700;
  font-size: 10px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.mailbox-dialog__title {
  font-weight: 700;
  font-size: 14px;
  line-height: 18px;
  color: #fff;
}

.mailbox-dialog__listing {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 324px;
  flex: 1;
  min-height: 0;
}

.mailbox-dialog__filter-label {
  font-weight: 400;
  font-size: 12px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.mailbox-dialog__all-mail {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.mailbox-dialog__all-mail::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}

.mailbox-dialog__mail-item {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  width: 324px;
  min-height: 63px;
  padding: 12px 12px 12px 16px;
  gap: 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  text-align: left;
  font: inherit;
  color: inherit;
}

.mailbox-dialog__mail-item--unread {
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)), rgba(0, 0, 0, 0.75);
  opacity: 1;
}

.mailbox-dialog__mail-item--read,
.mailbox-dialog__mail-item--claimed {
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.75);
  opacity: 0.75;
}

.mailbox-dialog__mail-item--read .mailbox-dialog__mail-inner,
.mailbox-dialog__mail-item--claimed .mailbox-dialog__mail-inner {
  opacity: 0.75;
}

.mailbox-dialog__mail-item.is-selected {
  border-color: rgba(255, 255, 255, 0.75);
}

.mailbox-dialog__mail-inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  width: 296px;
  min-height: 39px;
  flex: none;
}

.mailbox-dialog__mail-title-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
  width: 296px;
  height: 20px;
  align-self: stretch;
}

.mailbox-dialog__mail-title {
  flex: 1;
  min-width: 0;
  font-weight: 400;
  font-size: 15px;
  line-height: 20px;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mailbox-dialog__mail-badge {
  box-sizing: border-box;
  flex: none;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  background: rgba(10, 174, 251, 0.2);
}

.mailbox-dialog__mail-badge-icon {
  width: 12px;
  height: 12px;
  display: block;
}

.mailbox-dialog__mail-give {
  flex: none;
  width: 20px;
  height: 20px;
  line-height: 0;
}

.mailbox-dialog__mail-give-icon {
  width: 20px;
  height: 20px;
  display: block;
}

.mailbox-dialog__mail-date {
  font-weight: 400;
  font-size: 11px;
  line-height: 15px;
  color: rgba(255, 255, 255, 0.5);
}

.mailbox-dialog__inventory {
  box-sizing: border-box;
  width: 960px;
  flex: none;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 16px;
  min-height: 0;
}

.mailbox-dialog__subject {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.mailbox-dialog__subject-title {
  margin: 0;
  font-weight: 700;
  font-size: 20px;
  line-height: 32px;
  color: #0aaefb;
  text-shadow: 0px 0px 10px rgba(10, 174, 251, 0.5);
}

.mailbox-dialog__subject-date {
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  color: rgba(255, 255, 255, 0.5);
}

.mailbox-dialog__massagers {
  box-sizing: border-box;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 24px;
  gap: 12px;
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.75);
  border-radius: 10px;
  position: relative;
}

.mailbox-dialog__body-scroll {
  flex: 1;
  min-height: 120px;
  overflow-y: auto;
  padding-right: 12px;
  -ms-overflow-style: none;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
}

.mailbox-dialog__body-scroll::-webkit-scrollbar {
  width: 4px;
}

.mailbox-dialog__body-scroll::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 100px;
}

.mailbox-dialog__body-text {
  margin: 0;
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  color: #fff;
}

.mailbox-dialog__rewards-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  flex: none;
}

.mailbox-dialog__rewards-title {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  font-weight: 400;
  font-size: 12px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.mailbox-dialog__rewards-title-icon {
  width: 16px;
  height: 16px;
  display: block;
  object-fit: contain;
  opacity: 0.9;
}

.mailbox-dialog__rewards-row {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
}

.mailbox-dialog .reward-item {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  width: 80px;
  height: 80px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: linear-gradient(0deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05)), rgba(0, 0, 0, 0.75);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
}

.mailbox-dialog .reward-item--muted {
  opacity: 0.5;
}

.mailbox-dialog .reward-item__top {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  margin: 0 auto;
  width: 64px;
  height: 13px;
  align-self: stretch;
  z-index: 0;
}

.mailbox-dialog .reward-item__count-icon {
  width: 8px;
  height: 8px;
  flex: none;
}

.mailbox-dialog .reward-item__count {
  width: 12px;
  height: 13px;
  font-style: normal;
  font-weight: 400;
  font-size: 10px;
  line-height: 13px;
  text-align: center;
  color: #ffffff;
  flex: none;
}

.mailbox-dialog .reward-item__check {
  position: absolute;
  width: 20px;
  height: 20px;
  left: calc(50% - 20px / 2);
  top: calc(50% - 20px / 2);
  opacity: 0.7;
  z-index: 2;
}

.mailbox-dialog .reward-item__image {
  margin: 0 auto;
  width: 36px;
  height: 36px;
  object-fit: contain;
  flex: none;
  z-index: 1;
}

.mailbox-dialog .reward-item--muted .reward-item__top {
  opacity: 0.5;
}

.mailbox-dialog .reward-item--muted .reward-item__image,
.mailbox-dialog .reward-item--muted small {
  opacity: 0.5;
}

.mailbox-dialog .reward-item small {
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
  align-self: stretch;
  z-index: 3;
}

.mailbox-dialog__empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 280px;
}

.mailbox-dialog__empty-text {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
}

.mailbox-dialog__actions {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  width: 100%;
  flex: none;
}

.mailbox-dialog__btn-delete {
  box-sizing: border-box;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}

.mailbox-dialog__btn-delete img {

  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.25));
}

.mailbox-dialog__btn-claim {
  box-sizing: border-box;
  width: 170px;
  height: 44px;
  border-radius: 8px;
  border: 2px solid #00b0ff;
  background: rgba(0, 176, 255, 0.5);
  box-shadow: 0px 0px 10px rgba(0, 176, 255, 0.25);
  font-family: 'LINE Seed Sans', sans-serif;
  font-weight: 700;
  font-size: 15px;
  line-height: 20px;
  text-align: center;
  color: #fff;
  text-shadow: 0px 0px 4px rgba(0, 176, 255, 0.5);
  cursor: pointer;
  padding: 0 16px;
}

.mailbox-dialog__btn-claim:hover,
.mailbox-dialog__btn-claim:focus-visible,
.mailbox-dialog__btn-claim:active {
  background: rgba(0, 176, 255, 0.5) !important;
  border-color: #00b0ff !important;
  color: #fff !important;
  box-shadow: 0px 0px 10px rgba(0, 176, 255, 0.25) !important;
}

.mailbox-dialog__btn-claim:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  pointer-events: none;
}
</style>
