<template>
	<a :href="to" class="row"><Design :data-art="post.id" :d="post.design" square :style="{ width: size + 'px', flex: 'none', borderRadius: '9px' }" /><span class="grow"><span class="when">{{ whenOf(post) }}</span><span class="title">{{ post.title }}</span></span><slot><span class="nets"><Net v-for="n in post.nets" :key="n" :n="n" :size="net" /></span></slot></a>
</template>

<script setup>
import { whenOf } from '../store'
import Design from './Design.vue'
import Net from './Net.vue'
defineProps({ post: Object, to: String, size: { type: Number, default: 56 }, net: { type: Number, default: 20 } })
</script>

<style scoped>
.row { display: flex; align-items: center; gap: 14px; line-height: 1.35; } .when { display: block; margin-bottom: 2px; font-size: 14px; font-weight: 500; color: #1B43C9; } .title { display: block; font-weight: 500; overflow-wrap: anywhere; }
</style>
