<template><Box title="Add an app" @close="$emit('close')"><form class="stack" style="gap: 16px" @submit.prevent="add"><div><label class="label" for="pn">App name</label><input id="pn" v-model="n" class="field" maxlength="30" placeholder="For example, Doctor Diary" @input="error = ''"></div><div><label class="label" for="ps">Website</label><input id="ps" v-model="site" class="field" inputmode="url" autocapitalize="off" maxlength="200" placeholder="https://" @input="error = ''"></div><p v-if="error" role="alert" class="bad" style="margin: 0">{{ error }}</p><p class="soft" style="margin: 0">Next, make a key for it. With the key, its users come in without a second login.</p><button class="btn main">Add app</button></form></Box></template>

<script setup>
import { ref } from 'vue'
import { adm } from '../admin'
import { addApp, cleanUrl } from '../apps'
import Box from './Box.vue'
const emit = defineEmits(['close'])
const n = ref(''), site = ref(''), error = ref('')
function add() {
	const name = n.value.trim(), url = cleanUrl(site.value)
	error.value = !name ? 'Add the name of the app' : adm.apps.some((x) => x.n.toLowerCase() === name.toLowerCase()) ? 'There is already an app with this name' : !url ? 'Enter the website as a full address, starting with https://' : ''
	if (!error.value) emit('close', addApp(name, url))
}
</script>
