<template><div class="cover"><button type="button" class="veil" aria-label="Close" tabindex="-1" @click="$emit('close')" /><div ref="el" v-pull="() => $emit('close')" role="dialog" aria-modal="true" :aria-label="title" class="box" :class="{ plain }" tabindex="-1" @keydown.esc="$emit('close')"><div v-if="!plain" style="display: flex; align-items: center; justify-content: space-between"><h2 style="font-size: 20px">{{ title }}</h2><button type="button" class="btn quiet icon" aria-label="Cancel" @click="$emit('close')"><Icon name="close" /></button></div><slot /></div></div></template>

<script setup>
// A dialog over the page.
import { onMounted, ref } from 'vue'
import Icon from './Icon.vue'
defineProps({ title: String, plain: Boolean }) // plain: the page draws its own heading
defineEmits(['close'])
const el = ref()
onMounted(() => (el.value.querySelector('input:not([type="file"]), textarea') ?? el.value).focus())
</script>

<style scoped>.cover { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; padding: 16px; } .veil { position: absolute; inset: 0; border: 0; background: rgba(16,17,20,.45); } .box { position: relative; width: 480px; max-height: calc(100dvh - 32px); overflow-y: auto; box-sizing: border-box; padding: 20px 22px 22px; border-radius: 18px; background: #fff; box-shadow: 0 30px 80px -20px rgba(16,17,20,.5); display: flex; flex-direction: column; gap: 16px; outline: 0; } @media (max-width: 860px) { .cover { padding: 0; align-items: flex-end; } .box { width: 100%; border-radius: 22px 22px 0 0; padding-bottom: 30px; } }.box.plain { width: 420px; padding: 0; gap: 0; overflow: hidden auto; } @media (max-width: 860px) { .box.plain { width: 100%; } }</style>
