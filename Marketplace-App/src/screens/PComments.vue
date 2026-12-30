<template>
	<Web title="Comments"><template #top><div class="end"><Seg v-model="list" label="Show" :options="LISTS.map(([k, n]) => [k, k === 'new' && fresh.length ? `${n} (${fresh.length})` : n])" /></div></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap">
			<section aria-label="Comments" style="flex: 0 1 400px; min-width: 300px; background: #fff; border-right: 1px solid #E3E4E9"><button v-for="x in rows" :key="x.id" type="button" class="row" :aria-pressed="x === c" @click="id = x.id"><CommentPic :c="x" :size="44" plain /><span class="grow"><span style="display: flex; justify-content: space-between; gap: 8px"><b>{{ x.who }}</b><span class="soft" style="font-size: 13px">{{ ago(x.at) }}</span></span><span style="display: block">{{ x.text }}</span></span><Net :n="x.net" :size="18" /></button><p v-if="!rows.length" class="none">Nothing here right now.</p><p class="soft" style="padding: 0 18px; font-size: 13px">{{ NOTE }}</p></section>
			<main v-if="c" :key="c.id" style="flex: 1 1 480px; min-width: 0; padding: 24px clamp(16px, 3vw, 40px) 40px; box-sizing: border-box"><div style="max-width: 680px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px">
				<div class="card" style="display: flex; align-items: center; gap: 14px; padding: 12px"><CommentPic :c="c" :size="72" plain /><div class="grow"><div style="font-size: 16px; font-weight: 600">{{ about(c) }}</div><span class="soft" style="display: inline-flex; align-items: center; gap: 7px"><Net :n="c.net" :size="18" />{{ NETWORK[c.net] }}</span></div><a v-if="postById(c.post)" :href="`/results/post?id=${c.post}`" class="btn">Open post</a></div>
				<div style="display: flex; gap: 12px"><span class="ring" style="width: 36px; height: 36px">{{ c.who[0] }}</span><div><b>{{ c.who }}</b> <span class="soft">{{ ago(c.at) }}</span><Stars v-if="c.stars" :n="c.stars" /><div style="font-size: 17px; margin-top: 2px">{{ c.text }}</div></div></div>
				<div v-if="c.state === 'new'" data-reply class="card" style="padding: 14px 16px"><div class="head"><label for="reply" style="font-weight: 500">Suggested reply</label><button type="button" class="btn quiet blue" @click="another(c)"><Icon name="wand" :size="16" />Another</button></div><textarea id="reply" v-model="c.reply" rows="3" maxlength="500" class="field" style="font-size: 16px; resize: vertical; display: block" /><div style="display: flex; gap: 8px; margin-top: 12px"><button type="button" class="btn main" @click="answer(c)"><Icon name="send" :size="16" />Save reply</button><button v-if="c.net !== 'g'" type="button" class="btn" @click="hide(c)">Hide comment</button></div></div>
				<div v-else-if="c.state === 'ans'" class="said"><b style="font-size: 14px">{{ brandOf().name }}</b><div>{{ c.reply }}</div><button data-reply type="button" class="btn quiet blue" style="padding: 0; margin-top: 4px" @click="show(c)">Change reply</button></div>
				<div v-else class="card" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px">Hidden<button data-reply type="button" class="btn" @click="show(c)">Show again</button></div>
			</div></main>
		</div>
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { LISTS, NOTE, about, another, answer, hide, show } from '../comments'
import { NETWORK, ago, brandOf, comments, fresh, postById } from '../store'
import CommentPic from '../parts/CommentPic.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Seg from '../parts/Seg.vue'
import Stars from '../parts/Stars.vue'
import Web from '../parts/Web.vue'
const id = ref(useRoute().query.id ?? '')
const list = ref(comments.value.find((x) => x.id === id.value)?.state ?? 'new')
const rows = computed(() => comments.value.filter((x) => x.state === list.value))
const c = computed(() => rows.value.find((x) => x.id === id.value) ?? rows.value[0])
</script>

<style scoped>
b { font-weight: 600; } .row { width: 100%; display: flex; gap: 12px; padding: 15px 18px; border: 0; border-bottom: 1px solid #E3E4E9; background: #fff; color: #101114; font-size: 14px; line-height: 1.45; text-align: left; cursor: pointer; } .row[aria-pressed="true"] { background: #F3F6FF; box-shadow: inset 3px 0 0 #2152F3; } .said { margin-left: 48px; padding: 12px 16px; border-radius: 4px 14px 14px; background: #E9EEFF; font-size: 16px; }
</style>
