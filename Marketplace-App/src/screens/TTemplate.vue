<template>
	<Phone :title="desk.kit ? titled : 'Template'" back="/admin/templates">
		<template v-if="desk.kit" #top><button type="button" class="btn quiet icon" aria-label="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" :size="20" /></button><button type="button" class="btn quiet icon" aria-label="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" :size="20" /></button></template>
		<template v-if="desk.kit">
			<div><KitStage phone class="pin" style="--tall: 40dvh" /><div class="card" style="padding: 6px 14px 18px"><KitTools phone /></div></div>
			<div><div class="head"><h2>See it as</h2></div><LookRow class="plainlooks wide" /></div>
		</template>
		<div v-else-if="desk.missing" class="card none"><Icon name="templates" :size="30" /><p>{{ desk.missing }}</p><a href="/admin/templates" class="btn main">See all templates</a></div>
		<div v-else role="status" class="card none">Opening…</div>
		<template #foot><div v-if="desk.kit" style="display: flex; gap: 10px"><button type="button" class="btn grow" :disabled="!!desk.busy || (!!desk.id && !dirty)" @click="save()">{{ desk.busy === 'draft' ? 'Saving…' : desk.live ? 'Save changes' : desk.id && !dirty ? 'Saved' : 'Save draft' }}</button><button type="button" class="btn main grow" :disabled="!!desk.busy" @click="box = true">{{ desk.live ? 'Details' : 'Publish' }}</button></div><a v-else href="/admin/templates" class="btn all">Back to templates</a></template>
		<Transition name="rise"><Box v-if="box" :title="desk.live ? 'Details' : 'Ready to publish?'" @close="box = false"><KitDetails><div style="display: grid; gap: 10px"><button type="button" class="btn main all" :disabled="!!desk.busy" @click="finish(true)"><Icon :name="desk.live ? 'check' : 'send'" :size="18" />{{ desk.busy === 'live' ? 'Saving…' : desk.live ? 'Save changes' : `Publish for ${desk.aud ? forWhom(desk.aud) : 'everyone'}` }}</button><button type="button" class="btn all" :disabled="!!desk.busy" @click="finish(false)">{{ desk.live ? 'Withdraw from users' : 'Keep as a draft' }}</button></div></KitDetails></Box></Transition>
	</Phone>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { forWhom } from '../library'
import { canRedo, canUndo, desk, dirty, guard, openDesk, redo, save, titled, undo } from '../maker'
import Box from '../parts/Box.vue'
import Icon from '../parts/Icon.vue'
import KitDetails from '../parts/KitDetails.vue'
import KitStage from '../parts/KitStage.vue'
import KitTools from '../parts/KitTools.vue'
import LookRow from '../parts/LookRow.vue'
import Phone from '../parts/Phone.vue'
const box = ref(false)
openDesk(useRoute().query.id)
guard()
const finish = async (live) => { if (await save(live)) box.value = false }
</script>

<style scoped>.wide { margin: 0 -20px; padding: 0 20px; } .none p { margin: 8px 0 16px; }</style>
