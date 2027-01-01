import { createApp } from 'vue'
import './fonts.css'
import './design.css'
import './ui.css'
import './phone.css'
import App from './App.vue'
import { settle } from './admin'
import { guard } from './entry'
import { vPull } from './gesture'
import { vFill, vSeen } from './motion'
import { router } from './router'
import { start } from './store'
import { startSync } from './sync'
import Num from './parts/Num.vue'
import SampleNote from './parts/SampleNote.vue'
import Tip from './parts/Tip.vue'

// The app was updated while this page was open, so its old files are gone: load the new ones, once.
addEventListener('vite:preloadError', (event) => {
	if (Date.now() - Number(sessionStorage.getItem('reloaded')) < 10_000) return
	event.preventDefault()
	sessionStorage.setItem('reloaded', Date.now())
	location.reload()
})
// What was kept on this device is read first, so no page shows old data for a moment.
start().then(() => {
	settle()
	guard()
	createApp(App).use(router).component('Num', Num).component('SampleNote', SampleNote).component('Tip', Tip).directive('fill', vFill).directive('seen', vSeen).directive('pull', vPull).mount('#app')
	startSync()
})
