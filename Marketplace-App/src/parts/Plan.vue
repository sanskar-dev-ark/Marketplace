<template>
	<Box :title="p ? 'Schedule draft' : longDay(plan.day)" @close="shut">
		<template v-if="p">
			<div style="display: flex; gap: 14px; align-items: center"><Design :d="p.design" square style="width: 72px; flex: none; border-radius: 10px" /><div class="grow"><b>{{ p.title }}</b><div class="soft cap">{{ p.caption || 'No caption yet' }}</div></div></div>
			<div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 10px"><div><label class="label" for="pd">Day</label><input id="pd" v-model="plan.day" class="field" type="date" :min="today" :max="addDays(today, 364)" required></div><div><label class="label" for="pt">Time</label><input id="pt" v-model="plan.time" class="field" type="time" required></div></div>
			<div><div class="label">Post to</div><div role="group" aria-label="Post to" class="chips"><button v-for="x in rows" :key="x.id" type="button" class="to" :aria-pressed="plan.to.includes(x.id)" @click="plan.to = plan.to.includes(x.id) ? plan.to.filter((id) => id !== x.id) : [...plan.to, x.id]"><Net :n="x.n" :size="22" /><span>{{ x.name }}</span><Icon v-if="plan.to.includes(x.id)" name="check" :size="15" bold /></button><a v-if="!rows.length" href="/accounts" class="btn" @click="shut">Connect an account</a></div></div>
			<div v-if="wrong" role="status" class="soft">{{ wrong }}<template v-if="isAccount(wrong)">. <a href="/accounts" class="blue" @click="shut">Open accounts</a></template></div>
			<button type="button" class="btn main" style="min-height: 46px" :disabled="!!wrong || !!plan.busy" @click="sendDraft('schedule')"><Icon name="clock" :size="17" />{{ plan.busy === 'schedule' ? 'Scheduling…' : 'Schedule' }}</button>
			<div style="display: flex; gap: 8px"><button type="button" class="btn grow" @click="editFirst">Edit first</button><button type="button" class="btn grow" :disabled="!!planWrong('now') || !!plan.busy" @click="sendDraft('now')">{{ plan.busy === 'now' ? 'Sending…' : 'Post now' }}</button></div>
			<button v-if="plan.from" type="button" class="btn quiet" @click="plan.id = ''">Choose another draft</button>
		</template>
		<template v-else>
			<button type="button" class="btn main" style="min-height: 46px" @click="newOn"><Icon name="plus" />New post</button>
			<div><div class="label">Or schedule a draft</div><button v-for="x in drafts" :key="x.id" type="button" class="one" @click="planDraft(x, plan.from)"><Design :d="x.design" square style="width: 52px; flex: none; border-radius: 8px" /><span class="grow"><b>{{ x.title }}</b><span class="soft" style="display: block">{{ noteOf(x) }}</span></span><Icon name="next" class="soft" /></button></div>
		</template>
	</Box>
</template>

<script setup>
import { computed } from 'vue'
import { accountOf, mine } from '../accounts'
import { isAccount } from '../actions'
import { drafts, editFirst, newOn, noteOf, plan, planDraft, planWrong, planned as p, sendDraft, shut } from '../drafts'
import { addDays, longDay, today } from '../store'
import Box from './Box.vue'
import Design from './Design.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
const rows = computed(() => [...mine.value.filter((a) => a.on), ...plan.to.filter((id) => !mine.value.some((a) => a.id === id && a.on)).map(accountOf)])
const wrong = computed(() => (!plan.day || !plan.time ? 'Choose a day and a time' : planWrong()))
</script>

<style scoped>b { font-weight: 600; overflow-wrap: anywhere; } .cap { font-size: 14px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; } .to span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .to { max-width: 100%; min-height: 44px; display: inline-flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid #D3D6DE; border-radius: 10px; background: #fff; color: #101114; font-size: 14px; font-weight: 500; cursor: pointer; } .to[aria-pressed="true"] { border-color: #2152F3; background: #EDF1FF; } .one { width: 100%; display: flex; align-items: center; gap: 13px; padding: 10px 0; border: 0; border-top: 1px solid #E3E4E9; background: none; color: #101114; font-size: 14px; line-height: 1.4; text-align: left; cursor: pointer; }</style>
