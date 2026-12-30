<template>
	<Web :title="desk.kit ? titled : 'Template'" back="/admin/templates">
		<template v-if="desk.kit" #top><span class="tag" :class="{ done: desk.live }"><Icon :name="desk.live ? 'eye' : 'pen'" :size="13" bold />{{ desk.live ? 'Live' : 'Draft' }}</span><span role="status" class="soft">{{ desk.busy === 'draft' || desk.busy === 'live' ? 'Saving…' : dirty ? 'Not saved yet' : 'Saved' }}</span>
			<div class="end tops"><button type="button" class="btn quiet icon" aria-label="Undo" title="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" /></button><button type="button" class="btn quiet icon" aria-label="Redo" title="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" /></button><button type="button" class="btn" :disabled="!!desk.busy || (!desk.live && !!desk.id && !dirty)" @click="save(false)">{{ desk.live ? 'Withdraw' : 'Save draft' }}</button><button type="button" class="btn main" :disabled="!!desk.busy || (desk.live && !dirty)" @click="save(true)"><Icon :name="desk.live ? 'check' : 'send'" :size="15" />{{ desk.live ? 'Save changes' : 'Publish' }}</button></div></template>
		<div v-if="desk.kit" class="desk"><section aria-label="Design" class="mid"><div class="stay"><KitStage style="--tall: min(66vh, 640px)" /><div class="as"><span class="soft">See it as</span><LookRow class="plainlooks" /></div></div></section>
			<aside aria-label="Options"><div class="card pad"><KitTools /></div><div class="card pad"><h2 style="margin: 12px 0 14px">Details</h2><KitDetails /></div></aside></div>
		<div v-else class="none"><p>{{ desk.missing || 'Opening…' }}</p><a v-if="desk.missing" href="/admin/templates" class="btn main">See all templates</a></div>
	</Web>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { canRedo, canUndo, desk, dirty, guard, openDesk, redo, save, titled, undo } from '../maker'
import Icon from '../parts/Icon.vue'
import KitDetails from '../parts/KitDetails.vue'
import KitStage from '../parts/KitStage.vue'
import KitTools from '../parts/KitTools.vue'
import LookRow from '../parts/LookRow.vue'
import Web from '../parts/Web.vue'
openDesk(useRoute().query.id)
guard()
</script>

<style scoped>
.tops { display: flex; align-items: center; gap: 8px; } .desk { flex: 1; display: flex; flex-wrap: wrap; } .mid { flex: 1.5 1 440px; min-width: 0; padding: 28px clamp(16px, 3vw, 44px); box-sizing: border-box; background: radial-gradient(circle at 1px 1px, #CBD6F5 1px, transparent 1.5px) 0 0 / 22px 22px #EEF3FF; } .stay { position: sticky; top: 92px; } .as { display: flex; align-items: center; gap: 12px; max-width: min(66vh, 640px); margin: 20px auto 0; } .as > .soft { flex: none; }
aside { flex: 1 1 360px; min-width: 0; box-sizing: border-box; padding: 18px 18px 40px; display: grid; align-content: start; gap: 16px; background: #F4F5F8; border-left: 1px solid #E3E4E9; } .pad { padding: 6px 18px 20px; border-radius: 20px; } p { margin: 0 0 14px; }
</style>
