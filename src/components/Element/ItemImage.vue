<script setup>
import { computed } from 'vue';


const { item, name: propName } = defineProps({
  item: { default: null },
  name: { default: null },
});

const name = computed(() => {
  return item?.name || propName || null;
});

const isDev = import.meta.env?.DEV || false;
const itemBase = new URL(`@baseAssets/items/`, import.meta.url).href;

const src = computed(() => {
  if (!name.value) return null;

  const fileName = String(name.value);
  const hasExtension = /\.[a-zA-Z0-9]+$/.test(fileName);
  const assetFileName = hasExtension ? fileName : `${fileName}.png`;

  if (isDev) return itemBase + assetFileName;
  return `https://cfx-nui-broken_base_assets/assets/items/` + assetFileName;
});
</script>

<template>
  <img :src="src">
</template>