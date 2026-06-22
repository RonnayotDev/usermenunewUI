<script setup>
import { Icon } from "@iconify/vue";
import Toaster from '@/components/ui/toast/Toaster.vue'
import { applyUserMenuPatch } from '@/composables/userMenuBridge';

const showUI = ref(false);
const screenSize = reactive({ width: 0, height: 0 });
const store = useStore();
const { isLoading } = storeToRefs(store);

function handleMessage({ data }) {
  if (!data) return;

  if (data.action === 'setDisplay') {
    if (data.value) {
      store.setPassthrough(data.passthrough);
      showUI.value = true;
      store._onOpen();
    } else {
      store._onClose();
      showUI.value = false;
    }
    return;
  }

  if (data.action === 'updateUserProfile') {
    applyUserMenuPatch({ profile: data.payload ?? data.value });
    return;
  }

  if (data.action === 'updateMetadata') {
    applyUserMenuPatch({ metadata: data.payload ?? data.value });
    return;
  }
}

function updateScreenSize() {
  screenSize.width = window.innerWidth
  screenSize.height = window.innerHeight
}

const targetSize = { width: 1920, height: 1080 };

const zoomLevel = computed(() => {
  const { width, height } = targetSize;
  const { width: curW, height: curH } = screenSize;

  const scaleX = curW / width;
  const scaleY = curH / height;

  if (scaleY < scaleX) return scaleY;
  return scaleX;
});

const reverseScale = computed(() => {
  const { width, height } = targetSize;
  const { width: curW, height: curH } = screenSize;

  const scaleX = width / curW;
  const scaleY = height / curH;

  if (scaleY > scaleX) return scaleY;
  return scaleX;
});


function handleKeyDown(e) {
  const { code, repeat } = e;

  if (code != 'Escape') return;
  e.preventDefault();

  if (repeat) return;

  store.close();
}

onMounted(() => {
  window.addEventListener('message', handleMessage);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resize', updateScreenSize);
  updateScreenSize();
  nextTick(() => store._onReady());
});

onBeforeUnmount(() => {
  window.removeEventListener('message', handleMessage);
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('resize', updateScreenSize);
});

const delayedLoading = ref(false);
let loadingTimeout = null;

watch(isLoading, (v) => {
  if (loadingTimeout) {
    clearTimeout(loadingTimeout);
    loadingTimeout = null;
  }

  if (v) {
    loadingTimeout = setTimeout(() => {
      delayedLoading.value = true;
      loadingTimeout = null;
    }, 500);
  } else {
    nextTick(() => delayedLoading.value = false);
  }
}, { immediate: true });
</script>

<template>
  <div class="screen-loading" v-if="showUI && delayedLoading">
    <Icon icon="line-md:loading-loop" class="text-[5rem]"
      :style="{ transform: `scale3d(${zoomLevel},${zoomLevel},1)` }" />
  </div>

  <Toaster />

  <Transition name="fadeBackdrop" appear>
    <div class="screen-backdrop" v-if="showUI"></div>
  </Transition>
  <div class="screen-container" :style="{ transform: `scale(${zoomLevel})` }">
    <Transition name="scaleFade" appear>
      <Suspense v-if="showUI">
        <RouterView />
      </Suspense>
    </Transition>
  </div>
</template>

<style scoped lang="scss">
.fadeBackdrop-enter-active,
.fadeBackdrop-leave-active {
  transition: opacity 366ms ease;
}

.fadeBackdrop-enter-from,
.fadeBackdrop-leave-to {
  opacity: 0;
}

.screen-loading {
  position: fixed;
  top: 0px;
  left: 0px;
  width: 100%;
  height: 100%;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.45);
}

.screen-backdrop {
  position: fixed;
  top: 0px;
  left: 0px;
  width: 100%;
  height: 100%;
  z-index: 1;
  background-color: rgba(0, 0, 0, 0.45);
}

.screen-container {
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  position: fixed;
  top: calc(50% - calc(1080px / 2));
  left: calc(50% - calc(1920px / 2));
  z-index: 2;
}
</style>

<style lang="scss">
.scaleFade-enter-active,
.scaleFade-leave-active {
  transition: transform 166ms ease, opacity 166ms ease;
}

.scaleFade-enter-from,
.scaleFade-leave-to {
  transform: scale(0.95);
  opacity: 0;
}
</style>
