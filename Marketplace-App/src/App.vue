<template>
	<div :class="{ 'no-create': !can('create'), 'no-reply': !can('reply'), 'no-accounts': !can('accounts'), 'no-brands': !can('brands'), watching: seeing.id }" @click="follow"><SeeingBar v-if="seeing.id" /><component :is="screen" v-if="screen" :key="route.path + seeing.id" /><Transition name="rise"><div v-if="question.open" class="u"><Ask :key="question.open.title" :q="question.open" /></div></Transition><Toast /></div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { question } from './confirm'
import './editor' // asks about unsaved work, from whatever page the app is opened on
import Ask from './parts/Ask.vue'
import SeeingBar from './parts/SeeingBar.vue'
import Toast from './parts/Toast.vue'
import { go } from './router'
import { can, seeing } from './store'
import { press, screenOf, small } from './travel'

const route = useRoute()
// `small` is the same width at which the design changes from the web layout to the phone's.
const phone = ref(small.matches)
const screen = computed(() => screenOf((phone.value && route.meta.phone) || route.meta.web))

// Screens use ordinary links. One place turns a click on them into a change of screen without loading the page again.
function follow(event) {
	// From the path the click took: what was pressed may have been drawn anew since, as the bottom bar's icons are.
	const link = event.composedPath().find((el) => el.matches?.('a[href]'))
	if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
	const to = link.getAttribute('href')
	if (to === '#') return event.preventDefault() // links the design leaves empty
	if (!to.startsWith('/')) return
	event.preventDefault()
	press(link)
	go(to)
}

// Open menus close when anything outside them is pressed, or with Escape.
const closeMenus = (event) => { for (const menu of document.querySelectorAll('details.m[open]')) if (event.key === 'Escape' || (event.type === 'click' && !event.composedPath().includes(menu))) menu.open = false }
const resized = () => { phone.value = small.matches }
onMounted(() => { small.addEventListener('change', resized); document.addEventListener('click', closeMenus); document.addEventListener('keydown', closeMenus) })
onBeforeUnmount(() => { small.removeEventListener('change', resized); document.removeEventListener('click', closeMenus); document.removeEventListener('keydown', closeMenus) })
</script>
