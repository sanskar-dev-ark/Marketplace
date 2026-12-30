<template>
	<Gate v-if="paused || last" :title="mine ? 'Your account is paused' : `${app?.n ?? 'Your app'} is paused`" :text="mine ? 'An admin has stopped this account for now. Your posts, drafts and pictures are kept, and scheduled posts wait until it is open again.' : 'Marketplace is closed for this app for now. Your posts, drafts and pictures are kept, and scheduled posts wait until it is open again.'">
		<template #art><span class="disc" aria-hidden="true"><Icon name="pause" :size="44" bold /></span></template>
		<button type="button" class="btn main" :disabled="busy" @click="again">{{ busy ? 'Checking…' : 'Try again' }}</button>
		<button v-if="app" type="button" class="btn" @click="goBack(app)"><Icon name="back" bold />Back to {{ app.n }}</button>
		<a :href="`mailto:${adm.me.email}?subject=My%20Marketplace%20account`" class="btn">Write to {{ adm.company.name }}</a>
		<button type="button" class="btn" style="background: transparent" @click="logOut">Log out</button>
		<template v-if="still" #note>It is still paused.</template>
	</Gate>
</template>

<script setup>
// Shown in place of every page while the person's own account, or the app they came from, is blocked.
import { computed, ref } from 'vue'
import { logOut } from '../actions'
import { adm } from '../admin'
import { from as app } from '../apps'
import { goBack, paused } from '../entry'
import { go } from '../router'
import Gate from '../parts/Gate.vue'
import Icon from '../parts/Icon.vue'
const last = paused.value, mine = computed(() => (paused.value || last) === 'you')
const busy = ref(false), still = ref(false)
const again = () => { busy.value = true; still.value = false; setTimeout(() => { busy.value = false; if (paused.value) still.value = true; else go('/home') }, 700) }
</script>

<style scoped>
.disc { width: 104px; height: 104px; display: flex; align-items: center; justify-content: center; border-radius: 36px; background: #FFE99A; color: #5C4300; box-shadow: 0 24px 40px -18px rgba(4,14,66,.8); }
</style>
