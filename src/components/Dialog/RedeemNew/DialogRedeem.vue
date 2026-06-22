<script setup>
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import redeemIconSrc from '@/assets/images/VectorRedeem.svg?url';
import map3Src from '@/assets/images/Map3.svg?url';
import { useActionLock } from '@/composables/useActionLock';

const store = useStore();
const actionLock = useActionLock();

const model = defineModel({ default: null });
const open = computed({
  get: () => !!model.value,
  set: (v) => !v && (model.value = null)
});

const input = ref('');

watch(open, (v) => {
  if (!v) input.value = '';
});

async function onSubmit() {
  await actionLock.withLock('redeemCode', async () => {
    const res = await store.sApiSafe('actionRedeemCode', { code: input.value }, false, true, false);
    if (!res) return;
    open.value = false;
    addToast('success', 'แลกสำเร็จ', res.message || 'ดำเนินการแลกโค้ดเรียบร้อยแล้ว');
  });
}

function prevent(e) {
  e.preventDefault();
}

function onKeydown(e) {
  if (e.key === 'Escape' && open.value) open.value = false;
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
    <DialogContent class="redeem-dialog line-seed-th max-w-none !w-[640px] !max-w-[640px] !h-[422px] !p-6 !gap-6"
      :disable-outside-pointer-events="true" :onCloseAutoFocus="prevent" :onOpenAutoFocus="prevent">
      <div class="redeem-dialog__head">
        <div class="redeem-dialog__icon-wrap">
          <img class="redeem-dialog__icon" :src="redeemIconSrc" alt="" aria-hidden="true" />
        </div>
        <div class="redeem-dialog__head-text">
          <div class="redeem-dialog__small">LUV TOWN</div>
          <div class="redeem-dialog__title">REDEEM CODE</div>
        </div>
      </div>

      <div class="redeem-dialog__body">
        <img class="redeem-dialog__bg" :src="map3Src" alt="" aria-hidden="true" />
        <form @submit.prevent="onSubmit" class="redeem-dialog__form">
          <div class="redeem-dialog__form-title">
            <h3>ENTER REDEEM CODE</h3>
            <p>
              Lorem ipsum dolor sit amet consectetur. Amet nunc eget varius pulvinar sed egestas.
              Fusce ut risus nibh dolor semper arcu vehicula.
            </p>
          </div>

          <div class="redeem-dialog__input-row">
            <Input id="input" type="text" maxlength="40" required v-model.trim="input" />
            <Button type="submit">Confirm</Button>
          </div>
        </form>
      </div>
    </DialogContent>
  </Dialog>
</template>

<style lang="scss">
.redeem-dialog {
  box-sizing: border-box;
  width: 640px !important;
  max-width: 640px !important;
  height: 422px !important;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.5);
  background: #000;
  padding: 24px !important;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px !important;
}

.redeem-dialog__head {
  width: 592px;
  height: 40px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.redeem-dialog__icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 2px solid #209ce9;
  background: rgba(32, 156, 233, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.redeem-dialog__icon {
  // width: 18px;
  // height: 18px;
  filter: drop-shadow(0px 0px 10px rgba(255, 255, 255, 0.5));
}

.redeem-dialog__head-text {
  display: flex;
  flex-direction: column;
  width: 105px;
  height: 36px;
}

.redeem-dialog__small {
  font-weight: 700;
  font-size: 10px;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.redeem-dialog__title {
  font-weight: 700;
  font-size: 14px;
  line-height: 18px;
  color: #fff;
}

.redeem-dialog__body {
  position: relative;
  width: 592px;
  height: 310px;
  border-radius: 10px;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  background: rgba(255, 255, 255, 0.05);
  overflow: hidden;
}

.redeem-dialog__bg {
  left: calc(50% - 833px / 2 - 29.5px);
  top: -36px;
}

.redeem-dialog__form {
  position: absolute;
  z-index: 1;
  width: 452px;
  left: calc(50% - 452px / 2);
  top: calc(50% - 148px / 2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.redeem-dialog__form-title {
  width: 452px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.redeem-dialog__form-title h3 {
  margin: 0;
  font-weight: 700;
  font-size: 24px;
  line-height: 32px;
  color: #00b0ff;
  text-shadow: 0px 0px 10px rgba(0, 176, 255, 0.3);
}

.redeem-dialog__form-title p {
  margin: 0;
  width: 452px;
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
}

.redeem-dialog__input-row {
  width: 340px;
  height: 52px;
  border-radius: 8px;
  border: 1.5px solid rgba(255, 255, 255, 0.05);
  background: linear-gradient(0deg, rgba(34, 34, 34, 0.5), rgba(34, 34, 34, 0.5)), rgba(0, 0, 0, 0.9);
  padding: 6px 6px 6px 24px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.redeem-dialog__input-row input {
  border: none;
  background: transparent;
  box-shadow: none;
  padding: 0;
  // height: 18px;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
}

.redeem-dialog__input-row input::placeholder {
  color: #fff;
  opacity: 1;
}

.redeem-dialog__input-row button {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin: 0 auto;
  flex: none;
  order: 1;
  flex-grow: 0;
  width: 100px;
  height: 40px;
  border-radius: 4px;
  border: 2px solid #00b0ff;
  background: rgba(0, 176, 255, 0.5);
  box-shadow: 0px 0px 10px rgba(0, 176, 255, 0.25);
  padding: 0px 16px;
  font-family: 'LINE Seed Sans', sans-serif;
  font-style: normal;
  font-size: 15px;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
  color: #fff;
  text-shadow: 0px 0px 4px rgba(0, 176, 255, 0.5);
}

.redeem-dialog__input-row button:hover,
.redeem-dialog__input-row button:focus-visible,
.redeem-dialog__input-row button:active {
  background: rgba(0, 176, 255, 0.5) !important;
  border-color: #00b0ff !important;
  color: #ffffff !important;
  box-shadow: 0px 0px 10px rgba(0, 176, 255, 0.25) !important;
  opacity: 1 !important;
}
</style>
