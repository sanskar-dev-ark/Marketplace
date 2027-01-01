<template>
	<Web :title="title" back="/new">
		<template v-if="draft" #top>
			<span role="status" class="soft end">{{ state }}</span>
			<button type="button" class="btn" :disabled="!!ui.busy || !!ui.done" @click="send('draft')">{{ keep }}</button>
			<button type="button" class="btn main" :aria-disabled="!!wrong || !!ui.done" :disabled="!!ui.busy || !!ui.done" @click="send()"><Icon name="send" :size="15" />{{ ui.busy && ui.busy !== 'draft' ? 'Sending…' : action === 'now' ? 'Publish now' : 'Schedule' }}</button>
		</template>
		<template v-if="draft">
			<div v-if="ui.done" role="status" class="done"><Icon name="check" bold />{{ ui.done.text }}<button v-if="ui.done.how === 'schedule'" type="button" class="btn end" @click="unsend">Undo</button><a href="/calendar" class="btn" :class="{ end: ui.done.how === 'now' }">See calendar</a></div>
			<div class="desk">
				<main class="canvas">
					<div v-if="draft.video && view === 'edit'" class="bar"><Seg v-model="view" label="View" :options="[['edit', 'Edit'], ['see', 'Preview']]" /><a v-if="canCut" href="/video" class="btn"><Icon name="pen" :size="15" />Edit video</a></div>
					<div v-else class="bar"><Seg v-model="view" label="View" :options="[['edit', 'Edit'], ['see', 'Preview']]" /><span v-if="view === 'edit' && !draft.video"><button type="button" class="btn quiet icon" aria-label="Undo" title="Undo" :disabled="!canUndo" @click="undo"><Icon name="undo" /></button><button type="button" class="btn quiet icon" aria-label="Redo" title="Redo" :disabled="!canRedo" @click="redo"><Icon name="redo" /></button></span></div>
					<Preview v-if="view === 'see'" class="see" />
					<Player v-else-if="draft.video" :key="draft.video.id" :d="d" :video="draft.video" style="max-height: 66vh; border-radius: 14px" />
					<template v-else><Design v-if="d.src !== undefined" :d="d" style="width: min(100%, 420px); margin: 0 auto; border-radius: 14px" /><Stage v-else :key="draft.key" ref="stage" :d="d" tall="56vh" :edit="change" :undo="undo" :redo="redo" :may="may" /><div class="tools"><DesignTools :on="stage" /></div></template>
				</main>
				<aside aria-label="About the post"><CaptionBox /><PostTo /><WhenBox /><PostsLeft v-if="few" /></aside>
			</div>
		</template>
	</Web>
</template>

<script setup>
import { ref } from 'vue'
import { few } from '../plans'
import { action, canCut, canRedo, canUndo, change, d, draft, keep, may, openEditor, redo, send, state, title, ui, undo, unsend, wrong } from '../editor'
import CaptionBox from '../parts/CaptionBox.vue'
import Design from '../parts/Design.vue'
import DesignTools from '../parts/DesignTools.vue'
import Icon from '../parts/Icon.vue'
import Player from '../parts/Player.vue'
import PostTo from '../parts/PostTo.vue'
import PostsLeft from '../parts/PostsLeft.vue'
import Preview from '../parts/Preview.vue'
import Seg from '../parts/Seg.vue'
import Stage from '../parts/Stage.vue'
import Web from '../parts/Web.vue'
import WhenBox from '../parts/WhenBox.vue'
const stage = ref(), view = ref('edit')
openEditor()
</script>

<style scoped>
.desk { flex: 1; display: flex; flex-wrap: wrap; } .canvas { flex: 1 1 460px; min-width: 0; box-sizing: border-box; padding: 16px clamp(16px, 3vw, 40px) 32px; background: #ECEEF3; } .canvas > * { max-width: 560px; margin-left: auto; margin-right: auto; }
.bar { display: flex; align-items: center; justify-content: space-between; min-height: 36px; margin-bottom: 16px; } .tools { box-sizing: border-box; margin-top: 18px; padding: 10px 14px; border-radius: 16px; background: #fff; box-shadow: 0 10px 28px -18px rgba(16,17,20,.45); } .see { max-width: 420px; }
aside { flex: 0 1 380px; min-width: 300px; box-sizing: border-box; display: flex; flex-direction: column; gap: 26px; padding: 20px; background: #fff; border-left: 1px solid #E3E4E9; } @media (max-width: 1040px) { aside { flex: 1 1 380px; } }
.done { background: #E3F5EC; color: #0B6B43; padding: 12px clamp(16px, 2.5vw, 28px); display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-weight: 500; }
</style>
