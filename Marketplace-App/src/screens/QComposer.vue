<template>
	<Phone :title="title" back="/new">
		<template v-if="draft" #top><button type="button" class="btn quiet icon" aria-label="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" :size="20" /></button><button type="button" class="btn quiet icon" aria-label="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" :size="20" /></button></template>
		<template v-if="draft">
			<Design v-if="d.src !== undefined" :d="d" fit style="border-radius: 14px; margin: 0 auto 16px; max-width: 288px" /><Stage v-else :key="draft.key" :d="d" phone :edit="change" :may="may" style="margin-bottom: 16px" @photo="photo" />
			<div class="card" style="padding: 4px 14px 18px"><DesignTools phone /></div>
			<div class="card" style="padding: 14px; margin-top: 14px"><CaptionBox /></div>
		</template>
		<template #foot><div style="display: flex; gap: 10px"><button type="button" class="btn grow" :disabled="!!ui.busy || !!ui.done" @click="send('draft')">{{ keep }}</button><a href="/post/publish" class="btn main grow">Next</a></div></template>
	</Phone>
</template>

<script setup>
import { canRedo, canUndo, change, d, draft, keep, may, openEditor, photo, redo, send, title, ui, undo } from '../editor'
import CaptionBox from '../parts/CaptionBox.vue'
import Design from '../parts/Design.vue'
import DesignTools from '../parts/DesignTools.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import Stage from '../parts/Stage.vue'
openEditor()
</script>
