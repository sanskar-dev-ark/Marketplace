<template>
	<Phone title="Profile">
		<template #top><button v-if="!seeing.id" type="button" class="btn icon" :aria-label="open ? 'Save your details' : 'Edit your details'" @click="open ? save() : (open = true)"><Icon :name="open ? 'check' : 'pen'" :size="20" /></button></template>
		<template #hero><div class="face"><span class="halo" aria-hidden="true"><span>{{ initials(self.name) }}</span></span>
			<template v-if="!open"><b>{{ self.name }}</b><span class="soft">{{ self.email }}</span></template>
			<form v-else @submit.prevent="save"><input v-model="name" class="field" aria-label="Your name" maxlength="40" required><input v-model="email" class="field" aria-label="Your email or phone" maxlength="80" required><button class="btn light">Save details</button></form>
			<div class="sums"><a v-for="x in SUMS" :key="x.label" :href="x.to"><b><Num :v="x.n()" /></b>{{ x.label }}</a></div></div></template>
		<a href="/brands" class="card brand"><BrandMark :brand="brandOf()" :size="52" /><span class="grow"><span class="soft">Working as</span><b>{{ brandOf().name }}</b></span><span class="go"><Icon name="updown" :size="20" bold /></span></a>
		<PostsLeft class="card" style="margin-top: 14px; padding: 15px 16px 17px; border-radius: 22px; font-size: 16px; background: #fff" />
		<div class="card" style="margin-top: 14px; padding: 4px 14px">
			<a v-for="x in LINKS" :key="x.to" :href="x.to" class="row"><span class="ic" :class="x.tone"><Icon :name="x.icon" :size="21" /></span><span class="grow">{{ x.label }}</span><span v-if="x.note" class="soft note">{{ x.note() }}</span><Icon name="next" :size="20" class="soft" /></a>
		</div>
		<button v-if="from" type="button" class="btn all" style="margin-top: 14px" @click="goBack(from)"><BrandMark :brand="markOfApp(from)" :size="26" />Back to {{ from.n }}</button>
		<button type="button" class="btn all" style="margin-top: 20px" @click="logOut"><Icon name="out" :size="20" />Log out</button>
	</Phone>
</template>

<script setup>
import { drafts } from '../drafts'
import { computed, ref } from 'vue'
import { logOut, say } from '../actions'
import { loadOnce, mine } from '../accounts'
import { from, markOfApp } from '../apps'
import { goBack } from '../entry'
import { myPlan } from '../plans'
import { isContact } from '../signup'
import { brandOf, can, db, initials, myBrands, nextUp, posted, seeing, self } from '../store'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import PostsLeft from '../parts/PostsLeft.vue'

loadOnce()
const open = ref(false)
const name = ref(db.me.name)
const email = ref(db.me.email)
function save() { if (!name.value.trim() || !isContact(email.value)) return say('Please enter your name and an email or phone number.', null, true); const me = db.team.find((t) => t.me); db.me = { name: name.value.trim(), email: email.value }; if (me) Object.assign(me, { n: db.me.name, e: db.me.email }); open.value = false; say('Details saved') }
const SUMS = [{ label: 'Posted', to: '/results', n: () => posted.value.length }, { label: 'Scheduled', to: '/calendar', n: () => nextUp.value.length }, { label: 'Drafts', to: can('create') ? '/drafts' : '/calendar', n: () => drafts.value.length }]
const LINKS = computed(() => [can('create') && { to: '/drafts', icon: 'pen', label: 'Drafts', tone: 'b', note: () => drafts.value.length || '' }, { to: '/brands', icon: 'brands', label: 'Brands', tone: 'a', note: () => myBrands.value.length }, can('team') && { to: '/team', icon: 'team', label: 'Team', tone: 'c', note: () => db.team.length }, can('accounts') && { to: '/accounts', icon: 'accounts', label: 'Social accounts', tone: 'd', note: () => mine.value.length || '' }, can('plan') && { to: '/plan', icon: 'star', label: 'Plan', tone: 'b', note: () => myPlan.value.n }].filter(Boolean))
</script>

<style scoped>
.face { display: flex; flex-direction: column; align-items: center; text-align: center; } .face > b { margin-top: 12px; font: 700 27px/1.2 var(--display); letter-spacing: -.03em; } .face > .soft { max-width: 100%; overflow: hidden; text-overflow: ellipsis; font-size: 15px; }
.halo { position: relative; width: 92px; height: 92px; display: flex; align-items: center; justify-content: center; } .halo::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(#fff, #7FC4FF, #FFD23F, #fff 82%); } .halo span { position: relative; width: 82px; height: 82px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: 4px solid #2152F3; border-radius: 50%; background: #fff; color: #1237C4; font: 700 29px var(--display); }
form { width: 100%; display: grid; gap: 10px; margin-top: 16px; } form .field { color: #0D1533; } .light { background: #fff !important; color: #1237C4 !important; border: 0 !important; }
.sums { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 18px; padding: 12px 0; border-radius: 22px; background: rgba(9,30,120,.34); } .sums a { font-size: 14px; color: #DCE6FF; } .sums a + a { border-left: 1px solid rgba(255,255,255,.18); } .sums b { display: block; font: 700 25px/1.2 var(--display); color: #fff; }
.brand { display: flex; align-items: center; gap: 14px; padding: 13px 14px; line-height: 1.3; } .brand .soft { display: block; font-size: 14px; } .brand b { font: 700 19px/1.25 var(--display); letter-spacing: -.02em; } .go { width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 14px; background: #E3EBFF; color: #1237C4; }
.row { min-height: 66px; display: flex; align-items: center; gap: 14px; font-weight: 600; } .row + .row { border-top: 1px solid #E3EBFF; } .row:active .ic { transform: scale(.86) rotate(-6deg); } .ic { width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 15px; transition: transform .3s cubic-bezier(.3, 1.8, .5, 1); } .a { background: #DCE6FF; color: #1237C4; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; } .note { font-weight: 400; font-size: 15px; }
@media (prefers-reduced-motion: no-preference) { .halo::before { animation: round 7s linear infinite; } @keyframes round { to { transform: rotate(1turn); } } }
</style>
