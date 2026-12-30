<template><span style="position: relative; flex: none; align-self: flex-start; display: flex"><Design v-if="post" :d="post.design" square :style="{ width: size + 'px', borderRadius: '8px' }" /><span v-else class="star" :style="{ width: size + 'px', height: size + 'px' }"><Icon name="star" :size="size / 2" /></span><span v-if="!plain" class="net"><Net :n="c.net" :size="16" /></span></span></template>

<script setup>
import { computed } from 'vue'
import { postById } from '../store'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
const props = defineProps({ c: Object, size: { type: Number, default: 44 }, plain: Boolean })
const post = computed(() => postById(props.c.post))
</script>

<style scoped>
.star { border-radius: 8px; background: #FFF3D6; color: #7A4B00; display: flex; align-items: center; justify-content: center; } .net { position: absolute; right: -5px; bottom: -5px; display: flex; border: 2px solid #fff; border-radius: 7px; }
</style>
