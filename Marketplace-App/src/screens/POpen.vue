<template>
	<Gate :title="say.title" :text="say.text" :busy="entry.state === 'busy'">
		<template #art><div class="way" :class="entry.state" aria-hidden="true">
			<span class="logo"><BrandMark v-if="app" :brand="markOfApp(app)" :size="76" /><Icon v-else name="lock" :size="34" /></span>
			<span class="road"><i v-for="n in 3" :key="n" /><b v-if="entry.state !== 'busy'"><Icon :name="entry.state === 'done' ? 'check' : 'close'" :size="18" bold /></b></span>
			<span class="logo us"><Icon name="layers" :size="38" bold /></span></div></template>
		<template v-if="!['busy', 'done'].includes(entry.state)">
			<button v-if="app" type="button" class="btn main" @click="goBack(app)"><Icon name="back" bold />Back to {{ app.n }}</button>
			<a href="/login" class="btn" :class="{ main: !app }">Log in to Marketplace</a>
		</template>
		<template v-if="entry.state === 'busy'" #note>Sample sign-in: the server cannot check partner logins yet.</template>
	</Gate>
</template>

<script setup>
// Where a partner app, such as Doctor Diary, sends its users. They come in without a login, or read why not and what to do.
import { computed, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { markOfApp } from '../apps'
import { enter, entry, entryApp as app, goBack, leaveEntry } from '../entry'
import BrandMark from '../parts/BrandMark.vue'
import Gate from '../parts/Gate.vue'
import Icon from '../parts/Icon.vue'
enter(useRoute().query)
onBeforeUnmount(leaveEntry)
const say = computed(() => {
	const n = app.value?.n ?? 'your app'
	return {
		busy: { title: app.value ? `Bringing you in from ${n}` : 'Signing you in', text: 'You do not need to log in again.' },
		done: { title: 'You are in', text: 'Opening your Marketplace.' },
		old: { title: 'This link has expired', text: `For your safety it works once, and only for a short time. Go back to ${n} and open Marketplace again.` },
		bad: { title: 'This link does not work', text: app.value ? `Go back to ${n} and open Marketplace from there.` : 'Open Marketplace from your app again, or log in here.' },
		full: { title: `${n} has no free places`, text: `All ${app.value?.max?.toLocaleString('en-IN')} places for its users are taken. Please ask ${n} for one.` },
		blocked: { title: `${n} cannot open Marketplace now`, text: `Your work is safe. Please ask ${n} when it will be back.` }
	}[entry.state]
})
</script>

<style scoped>
.way { display: flex; align-items: center; } .logo { width: 92px; height: 92px; display: flex; align-items: center; justify-content: center; border-radius: 28px; background: #fff; color: #1237C4; box-shadow: 0 24px 40px -18px rgba(4,14,66,.8); } .us { background: #0B1F6B; color: #fff; } .road { position: relative; width: 88px; display: flex; align-items: center; justify-content: center; gap: 12px; } .road i { width: 9px; height: 9px; border-radius: 50%; background: #fff; opacity: .55; } .road b { position: absolute; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #FFD9DF; color: #9C1238; } .done .road b { background: #C9F2EA; color: #0A5A4C; }
@media (prefers-reduced-motion: no-preference) { .busy .road i { animation: hop 1.1s infinite; } .road i:nth-child(2) { animation-delay: .15s !important; } .road i:nth-child(3) { animation-delay: .3s !important; } @keyframes hop { 0%, 60%, 100% { opacity: .35; } 30% { opacity: 1; transform: translateX(5px) scale(1.35); } } .road b { animation: pop-in .45s cubic-bezier(.3, 1.7, .5, 1) backwards; } .busy .logo:first-child { animation: near 1.6s ease-in-out infinite alternate; } .busy .us { animation: near 1.6s ease-in-out infinite alternate-reverse; } @keyframes near { to { transform: translateY(-5px); } } }
</style>
