<template>
	<Phone title="More">
		<template #hero><div class="face"><span class="mark"><BrandMark :brand="{ name: adm.company.name, logo: adm.company.logo, c: ['#FFFFFF'], f: 'modern' }" :size="76" /></span><b>{{ adm.company.name }}</b><span class="soft">{{ adm.me.name }}, admin</span></div></template>
		<div class="card" style="padding: 4px 14px"><a v-for="x in LINKS" :key="x.to" :href="x.to" class="row"><span class="ic" :class="x.tone"><Icon :name="x.icon" :size="21" /></span><span class="grow">{{ x.label }}</span><span class="soft note">{{ x.note?.() }}</span><Icon name="next" :size="20" class="soft" /></a></div>
		<a href="/home" class="card user"><span class="ic d"><Icon name="eye" :size="21" /></span><span class="grow"><b>Open as a user</b><span class="soft">See your templates the way they do</span></span><Icon name="next" :size="20" class="soft" /></a>
		<button type="button" class="btn all" style="margin-top: 20px" @click="logOut"><Icon name="out" :size="20" />Log out</button>
	</Phone>
</template>

<script setup>
import { logOut } from '../actions'
import { adm, brands, users } from '../admin'
import BrandMark from '../parts/BrandMark.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
const LINKS = [{ to: '/admin/users', icon: 'team', label: 'Users', tone: 'c', note: () => users.value.length }, { to: '/admin/apps', icon: 'accounts', label: 'Partner apps', tone: 'd', note: () => adm.apps.length }, { to: '/admin/plans', icon: 'star', label: 'Plans and limits', tone: 'b', note: () => adm.plans.length }, { to: '/admin/brands', icon: 'brands', label: 'Brands', tone: 'a', note: () => brands.value.length }, { to: '/admin/settings', icon: 'settings', label: 'Company settings', tone: 'a' }]
</script>

<style scoped>
.face { display: flex; flex-direction: column; align-items: center; text-align: center; } .mark { display: flex; border-radius: 19px; box-shadow: 0 0 0 4px rgba(255,255,255,.28); } .face > b { margin-top: 14px; font: 700 27px/1.2 var(--display); letter-spacing: -.03em; }
.row, .user { min-height: 66px; display: flex; align-items: center; gap: 14px; font-weight: 600; } .row + .row { border-top: 1px solid #E3EBFF; } .row:active .ic, .user:active .ic { transform: scale(.86) rotate(-6deg); } .user { margin-top: 14px; padding: 12px 14px; line-height: 1.35; } .user b { display: block; font-weight: 600; } .user .soft { font-weight: 400; font-size: 14px; } .note { font-weight: 400; font-size: 15px; }
.ic { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 15px; transition: transform .3s cubic-bezier(.3, 1.8, .5, 1); } .a { background: #DCE6FF; color: #1237C4; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; }
</style>
