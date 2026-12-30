<template>
	<Phone title="Edit video" back="/new"><template #top><button type="button" class="btn main" style="min-height: 44px" @click="toPost">Next</button></template>
		<Seg v-model="db.video.type" label="Kind of video" :options="[['reel', 'Reel'], ['story', 'Story'], ['video', 'Video']]" />
		<div style="display: flex; justify-content: center; margin: 14px 0"><div :style="{ width: video.type === 'video' ? '100%' : '208px' }"><VideoStage /></div></div>
		<VideoStrip @pick="tools.clip()" />
		<div style="display: flex; align-items: center; gap: 8px; margin: 10px 0 14px"><span class="soft grow" style="font-size: 15px">{{ total }} seconds</span><label class="btn" style="min-height: 44px; padding: 0 14px"><Icon name="plus" />Add clip<input type="file" multiple accept="video/*,image/*" aria-label="Add clip" @change="pick"></label><button type="button" class="btn" style="min-height: 44px; padding: 0 14px" :disabled="!!run.saving" @click="download">{{ run.saving ? `${Math.max(0, Math.ceil(total - run.at))} s left` : 'Download' }}</button></div>
		<VideoTools ref="tools" :brand="`/brands/kit?id=${db.cur}`" />
	</Phone>
</template>

<script setup>
import { ref } from 'vue'
import { db } from '../store'
import { addClips, download, run, toPost, total, video } from '../video'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
import VideoStage from '../parts/VideoStage.vue'
import VideoStrip from '../parts/VideoStrip.vue'
import VideoTools from '../parts/VideoTools.vue'
void video.type
const tools = ref()
const pick = (e) => { const files = [...e.target.files]; e.target.value = ''; addClips(files) }
</script>
