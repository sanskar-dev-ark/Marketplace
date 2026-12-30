<template>
	<Phone title="Edit video" back="/new"><template #top><button type="button" class="btn quiet icon" aria-label="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" :size="20" /></button><button type="button" class="btn quiet icon" aria-label="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" :size="20" /></button></template>
		<Seg :model-value="video.type" label="Kind of video" :options="[['reel', 'Reel'], ['story', 'Story'], ['video', 'Video']]" @update:model-value="set({ type: $event })" />
		<div>
			<VideoStage ref="stage" phone tall="37dvh" class="pin" />
			<VideoStrip style="margin: 12px 0" />
			<div class="card" style="padding: 14px 14px 18px"><VideoTools :on="stage?.stage" phone :brand="`/brands/kit?id=${db.cur}`" /></div>
		</div>
		<label class="btn all" style="margin-top: 14px"><Icon name="film" />Add your own clip<input type="file" multiple accept="video/*,image/*" aria-label="Add clip" @change="pick"></label>
		<template #foot><div style="display: flex; gap: 10px"><button type="button" class="btn grow" :disabled="!!run.saving" @click="download">{{ run.saving ? `${Math.max(0, Math.ceil(total - run.at))} s left` : 'Download' }}</button><button type="button" class="btn main grow" @click="toPost">Next</button></div></template>
	</Phone>
</template>

<script setup>
import { ref } from 'vue'
import { db } from '../store'
import { addClips, canRedo, canUndo, download, redo, run, set, toPost, total, undo, video } from '../video'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
import VideoStage from '../parts/VideoStage.vue'
import VideoStrip from '../parts/VideoStrip.vue'
import VideoTools from '../parts/VideoTools.vue'
void video.type // makes the video if there is none yet
const stage = ref()
const pick = (e) => { const files = [...e.target.files]; e.target.value = ''; addClips(files) }
</script>
