<template>
	<Phone title="Publish" back="/post">
		<div v-if="draft" class="stack">
			<div class="card" style="display: flex; gap: 14px; padding: 12px"><Design :d="d" square style="width: 84px; flex: none; border-radius: 10px; align-self: flex-start" /><div class="grow"><b style="font-weight: 600">{{ d.h || draft.caption.split('\n')[0] }}</b><div class="soft cap">{{ draft.caption }}</div></div></div>
			<PostTo /><WhenBox />
		</div>
		<template v-if="draft" #foot>
			<div v-if="ui.done" role="status" style="display: flex; align-items: center; gap: 10px"><span style="color: #0B6B43; display: flex"><Icon name="check" :size="22" bold /></span><span class="grow" style="font-weight: 500">{{ ui.done.text }}</span><button v-if="ui.done.how === 'schedule'" type="button" class="btn quiet" style="padding: 0 6px" @click="unsend">Undo</button><a href="/calendar" class="btn main">Calendar</a></div>
			<div v-else style="display: grid; gap: 10px"><button type="button" class="btn main all" :aria-disabled="!!wrong" :disabled="!!ui.busy" @click="send()">{{ ui.busy ? 'Sending…' : wrong || `${action === 'now' ? 'Publish now' : 'Schedule'}, ${draft.nets.length} account${draft.nets.length > 1 ? 's' : ''}` }}</button><button type="button" class="btn quiet all" style="min-height: 40px" :disabled="!!ui.busy" @click="send('draft')">{{ keep }}</button></div>
		</template>
	</Phone>
</template>

<script setup>
import { action, d, draft, keep, openEditor, send, ui, unsend, wrong } from '../editor'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import PostTo from '../parts/PostTo.vue'
import WhenBox from '../parts/WhenBox.vue'
openEditor()
</script>

<style scoped>
.cap { font-size: 15px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
</style>
