<template>
	<Phone title="Publish" back="/post">
		<div v-if="draft" class="stack">
			<div class="card" style="display: flex; gap: 14px; padding: 12px 16px 12px 12px"><Design :d="d" square style="width: 84px; flex: none; border-radius: 16px; align-self: flex-start" /><div class="grow"><b style="font-weight: 600">{{ d.h || draft.caption.split('\n')[0] }}</b><div class="soft cap">{{ draft.caption }}</div></div></div>
			<PostTo /><WhenBox /><PostsLeft />
		</div>
		<template v-if="draft" #foot>
			<div v-if="ui.done" role="status" style="display: flex; align-items: center; gap: 10px"><span class="yes"><i v-for="n in 10" :key="n" aria-hidden="true" :style="{ '--a': n * 36 + 'deg', background: ['#2152F3', '#FFD23F', '#5CC8FF', '#FF6B81'][n % 4] }" /><Icon name="check" :size="22" bold /></span><span class="grow" style="font-weight: 500">{{ ui.done.text }}</span><button v-if="ui.done.how === 'schedule'" type="button" class="btn quiet" style="padding: 0 6px" @click="unsend">Undo</button><a href="/calendar" class="btn main">Calendar</a></div>
			<div v-else style="display: grid; gap: 10px"><button type="button" class="btn main all" :aria-disabled="!!wrong" :disabled="!!ui.busy" @click="send()">{{ ui.busy ? 'Sending…' : wrong || `${action === 'now' ? 'Publish now' : 'Schedule'}, ${draft.to.length} account${draft.to.length > 1 ? 's' : ''}` }}</button><button type="button" class="btn quiet all" style="min-height: 40px" :disabled="!!ui.busy" @click="send('draft')">{{ keep }}</button></div>
		</template>
	</Phone>
</template>

<script setup>
import { action, d, draft, keep, openEditor, send, ui, unsend, wrong } from '../editor'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import PostTo from '../parts/PostTo.vue'
import PostsLeft from '../parts/PostsLeft.vue'
import WhenBox from '../parts/WhenBox.vue'
openEditor()
</script>

<style scoped>
.cap { font-size: 15px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.yes { position: relative; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #067A52; color: #fff; } .yes i { position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; margin: -4px; border-radius: 3px; opacity: 0; }
@media (prefers-reduced-motion: no-preference) { .yes { animation: pop-in .5s cubic-bezier(.3, 1.7, .5, 1); } .yes i { animation: burst .8s .12s cubic-bezier(.1, .8, .3, 1); } @keyframes burst { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-14px); } 100% { opacity: 0; transform: rotate(var(--a)) translateY(-68px) scale(.4) rotate(160deg); } } }
</style>
