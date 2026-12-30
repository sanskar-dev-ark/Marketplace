<template>
	<Phone title="Comments" back="/home">
		<Seg v-model="view.is" label="Show" :options="LISTS" />
		<div class="card" style="margin-top: 14px; padding: 0 14px"><a v-for="(c, i) in rows" :key="c.id" :href="`/comments/reply?id=${c.id}`" :style="{ display: 'flex', gap: '12px', padding: '14px 0', borderTop: i ? '1px solid #E3E4E9' : 0 }"><CommentPic :c="c" :size="52" plain /><span class="grow" style="line-height: 1.4"><span style="display: flex; justify-content: space-between"><b style="font-weight: 600">{{ c.who }}</b><span class="soft" style="font-size: 14px">{{ ago(c.at) }}</span></span><span style="display: block">{{ c.text }}</span></span><Net :n="c.net" :size="22" /></a><p v-if="!rows.length" class="none">Nothing here right now.</p></div>
		<p class="soft" style="font-size: 14px">{{ NOTE }}</p>
	</Phone>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { LISTS, NOTE } from '../comments'
import { ago, comments } from '../store'
import CommentPic from '../parts/CommentPic.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
const view = reactive({ is: 'new' })
const rows = computed(() => comments.value.filter((c) => c.state === view.is))
</script>
