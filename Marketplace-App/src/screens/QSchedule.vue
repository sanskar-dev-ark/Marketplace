<template>
	<Phone title="Publish" back="/post">
		<template v-if="draft" #top><button type="button" class="btn end" @click="look">Preview</button></template>
		<template v-if="draft" #hero>
			<div class="post">
				<button type="button" class="art" aria-label="See how it looks" @click="look"><Design :d="d" square style="width: 100%" /></button>
				<div class="grow">
					<div class="soft">{{ ui.done ? (ui.done.how === 'now' ? 'On its way' : 'Scheduled') : 'Goes out' }}</div>
					<div :key="when[0]" class="day">{{ when[0] }}</div>
					<div :key="when[1]" class="time">{{ when[1] }}</div>
					<div class="to"><span v-if="nets.length" class="nets"><Net v-for="n in nets" :key="n" :n="n" :size="24" /></span>{{ draft.to?.length || 'No' }} account{{ draft.to?.length === 1 ? '' : 's' }}</div>
				</div>
			</div>
		</template>
		<div v-if="draft" class="stack" style="gap: 26px"><PostTo /><WhenBox /><PostsLeft v-if="few" /></div>
		<Transition name="rise"><Box v-if="seen" title="How it looks" @close="seen = false"><Preview /></Box></Transition>
		<template v-if="draft" #foot>
			<div v-if="ui.done" role="status" style="display: flex; align-items: center; gap: 10px"><span class="yes"><i v-for="n in 10" :key="n" aria-hidden="true" :style="{ '--a': n * 36 + 'deg', background: ['#2152F3', '#FFD23F', '#5CC8FF', '#FF6B81'][n % 4] }" /><Icon name="check" :size="22" bold /></span><span class="grow" style="font-weight: 500">{{ ui.done.text }}</span><button v-if="ui.done.how === 'schedule'" type="button" class="btn quiet" style="padding: 0 6px" @click="unsend">Undo</button><a href="/calendar" class="btn main">Calendar</a></div>
			<div v-else><p v-if="wrong" role="status" class="wrong">{{ wrong }}</p><div class="two"><button type="button" class="btn" :disabled="!!ui.busy" @click="send('draft')">{{ keep }}</button><button type="button" class="btn main" :aria-disabled="!!wrong" :disabled="!!ui.busy" @click="send()"><Icon :name="action === 'now' ? 'send' : 'clock'" :size="17" />{{ ui.busy && ui.busy !== 'draft' ? 'Sending…' : action === 'now' ? 'Publish now' : 'Schedule' }}</button></div></div>
		</template>
	</Phone>
</template>

<script setup>
// The last step on the phone: the post with the moment it goes out, then where and when.
import { computed, ref } from 'vue'
import { netsOf } from '../accounts'
import { action, d, draft, keep, openEditor, send, ui, unsend, wrong } from '../editor'
import Box from '../parts/Box.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import PostTo from '../parts/PostTo.vue'
import PostsLeft from '../parts/PostsLeft.vue'
import Preview from '../parts/Preview.vue'
import WhenBox from '../parts/WhenBox.vue'
import { few } from '../plans'
import { whenOf } from '../store'
openEditor()
const seen = ref(false)
const nets = computed(() => netsOf(draft.value.to ?? []))
const when = computed(() => (action.value === 'now' ? ['Now', 'Right after you confirm'] : whenOf(draft.value).split(', ')))
/** Opens on a network that was chosen. */
const look = () => { if (nets.value.length && !nets.value.includes(ui.see)) ui.see = nets.value[0]; seen.value = true }
</script>

<style scoped>
.post { display: flex; align-items: center; gap: 20px; } .art { flex: none; width: 132px; padding: 5px; border: 0; border-radius: 22px; background: #fff; box-shadow: 0 18px 34px -14px rgba(5,18,80,.7); transform: rotate(-3deg); cursor: pointer; transition: transform .25s var(--spring); } .art:active { transform: rotate(0) scale(.97); } .art :deep(svg) { display: block; border-radius: 17px; }
.day { font: 700 31px/1.1 var(--display); letter-spacing: -.03em; margin-top: 2px; } .time { font-size: 17px; font-weight: 500; margin-top: 3px; } .to { display: flex; align-items: center; gap: 9px; margin-top: 12px; font-size: 14px; } .nets { display: flex; } .nets > * { border-radius: 8px; box-shadow: 0 0 0 2px var(--blue); } .nets > * + * { margin-left: -5px; }
.two { display: grid; grid-template-columns: auto 1fr; gap: 10px; } .wrong { margin: 0 0 10px; text-align: center; font-size: 14px; color: #B42318; }
.day, .to { white-space: nowrap; } @media (max-width: 359px) { .post { gap: 16px; } .art { width: 104px; } .day { font-size: 26px; } .to { flex-wrap: wrap; gap: 6px 9px; } }
@media (prefers-reduced-motion: no-preference) { .day, .time { animation: come .32s var(--glide); } @keyframes come { from { opacity: 0; transform: translateY(9px); } } }
.yes { position: relative; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #067A52; color: #fff; } .yes i { position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; margin: -4px; border-radius: 3px; opacity: 0; }
@media (prefers-reduced-motion: no-preference) { .yes { animation: pop-in .5s cubic-bezier(.3, 1.7, .5, 1); } .yes i { animation: burst .8s .12s cubic-bezier(.1, .8, .3, 1); } @keyframes burst { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-14px); } 100% { opacity: 0; transform: rotate(var(--a)) translateY(-68px) scale(.4) rotate(160deg); } } }
</style>
