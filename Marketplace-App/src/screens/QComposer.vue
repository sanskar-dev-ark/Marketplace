<template>
	<Phone :title="title" back="/new">
		<template v-if="draft && !draft.video" #top><button type="button" class="btn quiet icon" aria-label="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" :size="20" /></button><button type="button" class="btn quiet icon" aria-label="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" :size="20" /></button></template>
		<template v-if="draft">
			<div v-if="draft.video" style="text-align: center"><Player :key="draft.video.id" :d="d" :video="draft.video" style="max-height: 48dvh; border-radius: 16px" /><div style="margin-top: 12px"><a v-if="canCut" href="/video" class="btn"><Icon name="pen" :size="15" />Edit video</a></div></div>
			<div v-else><Design v-if="d.src !== undefined" :d="d" fit style="border-radius: 14px; margin: 0 auto 16px; max-width: 288px" /><Stage v-else :key="draft.key" ref="stage" :d="d" phone tall="42dvh" style="margin-bottom: 14px" :edit="change" :undo="undo" :redo="redo" :may="may" />
				<div class="card" style="padding: 12px"><DesignTools phone :on="stage" /></div></div>
			<div class="card" style="padding: 14px; margin-top: 14px"><CaptionBox /></div>
		</template>
		<template #foot><div style="display: flex; gap: 10px"><button type="button" class="btn grow" :disabled="!!ui.busy || !!ui.done" @click="send('draft')">{{ keep }}</button><a href="/post/publish" class="btn main grow">Next</a></div></template>
	</Phone>
</template>

<script setup>
import { ref } from 'vue'
import { canCut, canRedo, canUndo, change, d, draft, keep, may, openEditor, redo, send, title, ui, undo } from '../editor'
import CaptionBox from '../parts/CaptionBox.vue'
import Design from '../parts/Design.vue'
import DesignTools from '../parts/DesignTools.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import Player from '../parts/Player.vue'
import Stage from '../parts/Stage.vue'
const stage = ref()
openEditor()
</script>
