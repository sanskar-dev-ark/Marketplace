<template>
	<Phone title="Edit video" back="/new"><template #top><button type="button" class="btn quiet icon" aria-label="Undo" :disabled="!canUndo || !!run.saving" @click="undo"><Icon name="undo" :size="20" /></button><button type="button" class="btn quiet icon" aria-label="Redo" :disabled="!canRedo || !!run.saving" @click="redo"><Icon name="redo" :size="20" /></button></template>
		<div :inert="!!run.saving">
			<VideoStage ref="stage" phone tall="40dvh" />
			<VideoStrip style="margin: 12px 0" />
			<div ref="tools" class="card" style="padding: 14px 14px 18px; scroll-margin: 90px 0 120px"><VideoTools :on="stage?.stage" phone /></div>
		</div>
		<div :inert="!!run.saving" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px"><button type="button" class="btn" @click="addScene"><Icon name="plus" :size="17" />New clip</button><label class="btn"><Icon name="upload" :size="17" />Upload clip<input type="file" multiple accept="video/*,image/*" aria-label="Add clip" @change="pick"></label></div>
		<template #foot><div style="display: flex; gap: 10px"><button type="button" class="btn grow" :disabled="!!run.saving" @click="download">Download</button><button type="button" class="btn main grow" :disabled="!!run.saving" @click="toPost">{{ run.saving ? waiting : 'Next' }}</button></div></template>
	</Phone>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import { calm } from '../gesture'
import { addClips, addScene, canRedo, canUndo, download, redo, run, toPost, ui, undo, video, waiting } from '../video'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import VideoStage from '../parts/VideoStage.vue'
import VideoStrip from '../parts/VideoStrip.vue'
import VideoTools from '../parts/VideoTools.vue'
void video.ra // makes the video if there is none yet
const stage = ref(), tools = ref()
// The tools are below the screen's edge: the page goes along when they are asked for from above.
watch(() => ui.go, () => nextTick(() => tools.value?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })))
const pick = (e) => { const files = [...e.target.files]; e.target.value = ''; addClips(files) }
</script>
