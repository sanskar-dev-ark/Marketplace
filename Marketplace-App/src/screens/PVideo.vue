<template>
	<Web title="Edit video" back="/new"><template #top><Seg :model-value="video.type" label="Kind of video" :options="[['reel', 'Reel'], ['story', 'Story'], ['video', 'Video']]" @update:model-value="set({ type: $event })" /><div class="end" style="display: flex; gap: 10px"><button type="button" class="btn quiet icon" aria-label="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" /></button><button type="button" class="btn quiet icon" aria-label="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" /></button><button type="button" class="btn" :disabled="!!run.saving" @click="download"><Icon name="upload" :size="16" style="transform: scaleY(-1)" />{{ run.saving ? `Recording, ${Math.max(0, Math.ceil(total - run.at))} s left` : 'Download video' }}</button><button type="button" class="btn main" @click="toPost">Next</button></div></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><main style="flex: 1 1 520px; min-width: 0; display: flex; flex-direction: column"><div class="stage"><div :style="{ width: '100%', maxWidth: '620px' }"><VideoStage ref="stage" tall="56vh" /></div></div>
			<div style="background: #fff; border-top: 1px solid #E3E4E9; padding: 16px clamp(16px, 2.5vw, 28px) 24px"><div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px"><b style="font-weight: 600">{{ total }} seconds</b><span class="soft">{{ { story: 'Shown for 24 hours', reel: 'Upright, for reels and shorts', video: 'Wide, for feeds and pages' }[video.type] }}</span><label class="btn end"><Icon name="plus" :size="16" />Add clip<input type="file" multiple accept="video/*,image/*" aria-label="Add clip" @change="pick"></label></div><VideoStrip /></div></main>
			<aside aria-label="Edit" style="flex: 0 1 380px; min-width: 300px; box-sizing: border-box; background: #fff; border-left: 1px solid #E3E4E9; padding: 20px"><VideoTools :on="stage?.stage" brand="/brands" /></aside></div>
	</Web>
</template>

<script setup>
import { ref } from 'vue'
import { addClips, canRedo, canUndo, download, redo, run, set, toPost, total, undo, video } from '../video'
import Icon from '../parts/Icon.vue'
import Seg from '../parts/Seg.vue'
import VideoStage from '../parts/VideoStage.vue'
import VideoStrip from '../parts/VideoStrip.vue'
import VideoTools from '../parts/VideoTools.vue'
import Web from '../parts/Web.vue'
void video.type // makes the video if there is none yet
const stage = ref()
const pick = (e) => { const files = [...e.target.files]; e.target.value = ''; addClips(files) }
</script>

<style scoped>.stage { flex: 1; min-height: 560px; background: #ECEEF3; display: flex; align-items: center; justify-content: center; padding: 24px 16px; box-sizing: border-box; }</style>
