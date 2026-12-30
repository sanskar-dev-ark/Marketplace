<template>
	<Box :title="q.title" plain @close="q.answer(null)">
		<div class="ask" :class="q.tone">
			<div class="head"><span class="disc"><Icon :name="q.icon ?? 'check'" :size="26" bold /></span><button type="button" class="x" aria-label="Close" @click="q.answer(null)"><Icon name="close" :size="20" /></button><h2>{{ q.title }}</h2></div>
			<div class="body">
				<div v-if="q.post" class="post"><Design :d="q.post.design" square style="width: 68px; flex: none; border-radius: 10px" /><div class="grow"><b>{{ q.post.title }}</b><div v-if="q.post.nets?.length" style="display: flex; gap: 6px; margin-top: 7px"><Net v-for="n in q.post.nets" :key="n" :n="n" :size="22" /></div></div></div>
				<p>{{ q.text }}</p>
				<div class="acts"><button v-for="b in q.buttons" :key="b.id" type="button" class="btn" :class="b.bad ? 'del' : 'yes'" @click="q.answer(b.id)"><Icon v-if="b.icon" :name="b.icon" :size="17" bold />{{ b.label }}</button><button type="button" class="btn no" @click="q.answer(null)">Cancel</button></div>
			</div>
		</div>
	</Box>
</template>

<script setup>
// Each kind of question has a colour of its own: red to log out, green to post, violet to schedule, amber for unsaved work.
import Box from './Box.vue'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
defineProps({ q: { type: Object, required: true } })
</script>

<style scoped>
.ask { --a: #2152F3; --b: #5B8CFF; --t: #EAF0FF; --yes: #2152F3; } .out { --a: #D81F43; --b: #FF6B57; --t: #FFECEC; --yes: #D81F43; } .go { --a: #067A52; --b: #22B573; --t: #E2F8EC; --yes: #067A52; } .plan { --a: #5A2BE0; --b: #A45CFF; --t: #F0E9FF; --yes: #5A2BE0; } .save { --a: #C2410C; --b: #F59E0B; --t: #FFF3DC; --yes: #067A52; }
.head { position: relative; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 26px 48px 20px; background: linear-gradient(135deg, var(--a), var(--b)); color: #fff; text-align: center; margin: 0; min-height: 0; } h2 { font-size: 21px !important; letter-spacing: -.02em; line-height: 1.25; }
.disc { width: 58px; height: 58px; border-radius: 50%; background: #fff; color: var(--a); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 7px rgba(255,255,255,.25); animation: pop .4s cubic-bezier(.3, 1.5, .5, 1) both; } @keyframes pop { from { transform: scale(.5); opacity: 0; } }
.x { position: absolute; right: 10px; top: 10px; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; background: rgba(0,0,0,.18); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.body { display: flex; flex-direction: column; gap: 16px; padding: 18px 22px 22px; } .post { display: flex; gap: 14px; align-items: center; padding: 10px; border-radius: 14px; background: var(--t); } b { font-weight: 600; overflow-wrap: anywhere; } p { margin: 0; font-size: 15px; line-height: 1.5; color: #434752; }
.acts { display: flex; flex-direction: row-reverse; gap: 8px; } .acts .btn { flex: 1; min-height: 46px; font-weight: 600; } .yes { background: var(--yes) !important; border-color: var(--yes) !important; color: #fff !important; } .del { background: #FFE4E6 !important; border-color: #FFC2C8 !important; color: #B4122E !important; } .no { background: #EEF0F5 !important; border-color: #EEF0F5 !important; }
@media (max-width: 860px) { .acts { flex-direction: column; } .acts .btn { flex: none; width: 100%; min-height: 50px; } .body { padding-bottom: 30px; } } @media (prefers-reduced-motion: reduce) { .disc { animation: none; } }
</style>
