<template>
	<nav v-if="menu.place" class="mob" aria-label="Main"><a v-for="item in menu.items" :key="item.to" :href="item.to" :aria-label="item.label" :aria-current="here(item.to) ? 'page' : null"><Icon :name="item.icon" :bold="here(item.to)" /></a><a href="/login" @click.prevent="logOut" aria-label="Log out"><Icon name="out" /></a></nav>
	<aside class="side">
		<div class="stay">
			<div class="logo"><img src="/icon.svg" alt="" width="24" height="24">Marketplace</div>
			<div v-if="menu.place" class="place">
				<img v-if="menu.logo" :src="menu.logo" alt="" width="28" height="28" style="object-fit: contain; border-radius: 7px"><span v-else class="mark" :style="{ background: menu.color }" aria-hidden="true">{{ menu.initials }}</span>
				<span class="grow">{{ menu.place }}<small>{{ menu.note }}</small></span>
			</div>
			<template v-else>
				<details class="m">
					<summary class="place" aria-label="Switch brand">
						<BrandMark :brand="brand" :size="28" /><span class="grow">{{ brand.name || 'New brand' }}</span><Icon name="updown" :size="15" class="soft" />
					</summary>
					<div class="menu down">
						<a v-for="b in myBrands" :key="b.id" href="/home" :aria-current="b === brand || null" @click.prevent="change(b.id)"><BrandMark :brand="b" :size="26" /><span class="grow">{{ b.name || 'New brand' }}</span><Icon v-if="b === brand" name="check" :size="16" class="tick" bold /></a>
						<hr>
						<a href="/brands/new"><Icon name="plus" />Add a brand</a>
						<a href="/brands"><Icon name="settings" />Manage brands</a>
					</div>
				</details>
				<a href="/new" class="new"><Icon name="plus" :size="16" />New post</a>
			</template>
			<a v-if="menu.make" href="/admin/new" class="new"><Icon name="wand" :size="16" />Design a template</a>
			<nav aria-label="Main">
				<a v-for="item in menu.items" :key="item.to" :href="item.to" :aria-current="here(item.to) ? 'page' : null">
					<Icon :name="item.icon" :bold="here(item.to)" />{{ item.label }}<span v-if="item.count" class="count" :class="{ bad: item.bad, quiet: item.quiet }">{{ item.count }}</span>
				</a>
			</nav>
			<div v-if="!path.startsWith('/admin')" class="foot"><button v-if="from" type="button" class="home" @click="goBack(from)"><BrandMark :brand="markOfApp(from)" :size="24" />Back to {{ from.n }}</button><PostsLeft /></div>
			<details class="m account">
				<summary aria-label="Your account"><span class="face" aria-hidden="true">{{ menu.person.initials }}</span><span class="grow">{{ menu.person.name }}</span><Icon name="updown" :size="15" class="soft" /></summary>
				<div class="menu up">
					<div class="who"><b>{{ menu.person.name }}</b><span>{{ menu.person.email }}</span></div>
					<hr>
					<a v-for="link in menu.links" :key="link.to" :href="link.to"><Icon :name="link.icon" />{{ link.label }}</a>
					<hr v-if="menu.links.length">
					<a href="/login" @click.prevent="logOut"><Icon name="out" />Log out</a>
				</div>
			</details>
		</div>
	</aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BrandMark from './BrandMark.vue'
import Icon from './Icon.vue'
import { from, markOfApp } from '../apps'
import { goBack } from '../entry'
import { brandOf, can, fresh, initials, myBrands, self, useBrand } from '../store'
import PostsLeft from './PostsLeft.vue'
import { loadOnce, needSignIn } from '../accounts'
import { adm } from '../admin'
import { unfinished } from '../library'
import { logOut } from '../actions'
import { drafts } from '../drafts'
import { go } from '../router'

const path = useRoute().path
if (!path.startsWith('/admin')) loadOnce()
// The brand changes only when the page is really left.
const change = async (id) => { if (await go('/home')) useBrand(id) }
const brand = computed(() => brandOf())
const here = (to) => (to === '/admin' ? path === to : path === to || path.startsWith(to + '/')) || (to === '/home' && path === '/menu') || (to === '/admin/templates' && path === '/admin/template')

const menu = computed(() => {
	if (path.startsWith('/admin')) return {
		place: adm.company.name, note: 'Admin', initials: initials(adm.company.name), logo: adm.company.logo, color: '#1237C4', person: { ...adm.me, initials: initials(adm.me.name) },
		make: true, links: [{ to: '/home', icon: 'eye', label: 'Open as a user' }],
		items: [{ to: '/admin', icon: 'home', label: 'Overview' }, { to: '/admin/templates', icon: 'templates', label: 'Templates', count: unfinished.value.length, quiet: true }, { to: '/admin/audiences', icon: 'team', label: 'Audiences' }, { to: '/admin/users', icon: 'profile', label: 'Users' }, { to: '/admin/apps', icon: 'accounts', label: 'Partner apps' }, { to: '/admin/plans', icon: 'star', label: 'Plans' }, { to: '/admin/brands', icon: 'brands', label: 'Brands' }, { to: '/admin/settings', icon: 'settings', label: 'Settings' }]
	}
	return {
		person: { ...self.value, initials: initials(self.value.name) },
		links: [can('brands') && { to: '/brands', icon: 'brands', label: 'Brands' }, can('team') && { to: '/team', icon: 'team', label: 'Team' }, can('plan') && { to: '/plan', icon: 'star', label: 'Plan' }].filter(Boolean),
		items: [{ to: '/home', icon: 'home', label: 'Home' }, { to: '/results', icon: 'results', label: 'Insights' }, { to: '/calendar', icon: 'calendar', label: 'Calendar' }, can('create') && { to: '/drafts', icon: 'pen', label: 'Drafts', count: drafts.value.length, quiet: true }, { to: '/comments', icon: 'comments', label: 'Comments', count: fresh.value.length, quiet: true },
			can('accounts') && { to: '/accounts', icon: 'accounts', label: 'Accounts', count: needSignIn.value, bad: true }, can('team') && { to: '/team', icon: 'team', label: 'Team' }].filter(Boolean)
	}
})
</script>

<style scoped>
.side { flex: none; width: 232px; box-sizing: border-box; background: #fff; border-right: 1px solid #E3E4E9; padding: 14px 12px; position: relative; z-index: 4; }
.stay { position: sticky; top: calc(14px + var(--bar, 0px)); height: calc(100vh - 28px - var(--bar, 0px)); display: flex; flex-direction: column; gap: 16px; }
.logo { padding: 4px 8px; display: flex; align-items: center; gap: 9px; font-size: 17px; font-weight: 600; letter-spacing: -0.02em; }
details { position: relative; }
.grow { flex: 1; } .soft { color: #5A5E69; } .tick { color: #2152F3; }
.place { display: flex; align-items: center; gap: 10px; padding: 7px 8px; border: 1px solid #E3E4E9; border-radius: 10px; background: #fff; font-weight: 500; line-height: 1.3; }
summary { cursor: pointer; }
.place small { display: block; font-size: 13px; font-weight: 400; color: #5A5E69; }
.mark { flex: none; width: 28px; height: 28px; border-radius: 7px; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; }
.new { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 38px; border-radius: 8px; font-weight: 500; line-height: 1.2; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); }
nav { display: flex; flex-direction: column; gap: 2px; }
nav a { display: flex; align-items: center; gap: 10px; min-height: 36px; padding: 0 10px; border-radius: 8px; font-weight: 500; color: #434752; background: #fff; }
nav a[aria-current] { background: #EDF1FF; color: #1B43C9; }
.count { margin-left: auto; min-width: 20px; box-sizing: border-box; padding: 1px 6px; border-radius: 99px; font-size: 12px; line-height: 18px; font-weight: 600; text-align: center; background: #2152F3; color: #fff; }
.count.quiet { background: #E9EBF0; color: #434752; } .count.bad { background: #FEECEA; color: #B42318; }
.foot { margin-top: auto; display: grid; gap: 8px; } .home { min-height: 42px; padding: 0 10px; border: 1px solid #D3D6DE; border-radius: 10px; background: #fff; color: #101114; display: flex; align-items: center; gap: 10px; font-weight: 500; text-align: left; cursor: pointer; } .foot + .account { margin-top: 0; } .account { margin-top: auto; }
.account summary { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 8px; border-radius: 10px; font-weight: 500; }
.face { flex: none; width: 30px; height: 30px; border-radius: 99px; background: #DADCE3; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; }
.menu { position: absolute; left: 0; right: 0; z-index: 9; min-width: 230px; box-sizing: border-box; padding: 6px; border: 1px solid #E3E4E9; border-radius: 12px; background: #fff; box-shadow: 0 16px 40px -12px rgba(16,17,20,.32); }
.down { top: calc(100% + 6px); } .up { bottom: calc(100% + 6px); }
.menu a { display: flex; align-items: center; gap: 10px; min-height: 42px; padding: 0 10px; border-radius: 8px; font-weight: 500; background: #fff; }
.menu hr { height: 1px; margin: 6px 0; border: 0; background: #E3E4E9; }
.who { padding: 8px 10px; } .who b { display: block; font-weight: 600; } .who span { font-size: 13px; color: #5A5E69; }

.mob { display: none; } @media (max-width: 860px) { .side { display: none; } .mob { display: flex; flex-direction: row; justify-content: space-around; gap: 4px; padding: 8px 12px; border-bottom: 1px solid #E3E4E9; background: #fff; } .mob a { width: 46px; min-height: 44px; padding: 0; justify-content: center; } }
</style>
