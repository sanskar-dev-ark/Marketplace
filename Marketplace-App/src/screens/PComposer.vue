<template>
	<Web :title="title" back="/new">
		<template v-if="draft" #top>
			<span role="status" class="soft end">{{ [state, ui.done ? '' : sum].filter(Boolean).join(' · ') }}</span>
			<button type="button" class="btn" :disabled="!!ui.busy || !!ui.done" @click="send('draft')">{{ keep }}</button>
			<button type="button" class="btn main" :aria-disabled="!!wrong || !!ui.done" :disabled="!!ui.busy || !!ui.done" @click="send()"><Icon name="send" :size="15" />{{ ui.busy && ui.busy !== 'draft' ? 'Sending…' : action === 'now' ? 'Publish now' : 'Schedule' }}</button>
		</template>
		<template v-if="draft">
			<div v-if="ui.done" role="status" class="done"><Icon name="check" bold />{{ ui.done.text }}<button v-if="ui.done.how === 'schedule'" type="button" class="btn end" @click="unsend">Undo</button><a href="/calendar" class="btn" :class="{ end: ui.done.how === 'now' }">See calendar</a></div>
			<div style="flex: 1; display: flex; flex-wrap: wrap">
				<main style="flex: 1 1 480px; min-width: 0; padding: 0 clamp(16px, 3vw, 40px) 40px; box-sizing: border-box"><div style="max-width: 820px; margin: 0 auto">
					<section class="card box">
						<div class="head" style="margin-bottom: 12px"><h2>Design</h2><span style="display: flex; gap: 2px"><button type="button" class="btn quiet icon" aria-label="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" /></button><button type="button" class="btn quiet icon" aria-label="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" /></button><a href="/new" class="btn quiet blue">Replace</a></span></div>
						<div class="duo"><div class="pair"><Design v-if="d.src !== undefined" :d="d" style="width: 300px; flex: none; align-self: flex-start; border-radius: 12px" /><Stage v-else :key="draft.key" ref="stage" :d="d" plain tall="var(--tall)" class="beside" :edit="change" :may="may" @photo="photo" @add="ui.adding = true" /><DesignTools :on="stage" style="flex: 1 1 290px; min-width: 0" /></div></div>
					</section>
					<section class="card box"><CaptionBox /></section><section class="card box"><PostTo /></section><section class="card box"><WhenBox /><PostsLeft style="margin-top: 16px" /></section>
				</div></main>
				<aside aria-label="Preview" style="flex: 0 1 460px; min-width: 300px; box-sizing: border-box; background: #ECEEF3; border-left: 1px solid #E3E4E9; padding: 16px clamp(16px, 3vw, 36px) 40px"><div style="position: sticky; top: 80px"><Preview /></div></aside>
			</div>
		</template>
	</Web>
</template>

<script setup>
import { ref } from 'vue'
import { action, canRedo, canUndo, change, d, draft, keep, may, openEditor, photo, redo, send, state, sum, title, ui, undo, unsend, wrong } from '../editor'
import CaptionBox from '../parts/CaptionBox.vue'
import Design from '../parts/Design.vue'
import DesignTools from '../parts/DesignTools.vue'
import Icon from '../parts/Icon.vue'
import PostTo from '../parts/PostTo.vue'
import PostsLeft from '../parts/PostsLeft.vue'
import Preview from '../parts/Preview.vue'
import Stage from '../parts/Stage.vue'
import Web from '../parts/Web.vue'
import WhenBox from '../parts/WhenBox.vue'
const stage = ref()
openEditor()
</script>

<style scoped>
/* The post stays in sight while its options scroll: beside it, or under it where there is less room. */
.duo { container-type: inline-size; } .pair { --tall: 62vh; display: flex; flex-wrap: wrap; gap: 24px; } .beside { flex: 1 1 280px; min-width: 0; align-self: flex-start; position: sticky; top: 64px; z-index: 3; padding: 12px 0; background: #fff; } @container (max-width: 593px) { .pair { --tall: 36vh; gap: 8px; } }
 .box { margin-top: 16px; padding: 16px 20px 20px; } .done { background: #E3F5EC; color: #0B6B43; padding: 12px clamp(16px, 2.5vw, 28px); display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-weight: 500; }
</style>
