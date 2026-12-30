<template>
	<Box :title="a.id ? 'Edit audience' : 'New audience'" @close="$emit('close')"><form @submit.prevent="save">
		<div><label class="label" for="an">Name</label><input id="an" v-model="a.name" class="field" maxlength="80" placeholder="For example, Cafés" :aria-invalid="!!er" @input="er = ''"><p v-if="er" role="alert" class="bad">{{ er }}</p></div>
		<div><label class="label" for="ad">Who they are</label><textarea id="ad" v-model="a.description" class="field" rows="2" maxlength="500" placeholder="Small cafés with regulars from the neighbourhood" /></div>
		<div><label class="label" for="ag">How the AI should write and design for them</label><textarea id="ag" v-model="a.guidance" class="field" rows="4" maxlength="4000" placeholder="Friendly and short. Show food and people." />
			<div class="chips"><button v-for="x in HINTS" :key="x" type="button" class="chip" @click="a.guidance = `${a.guidance.trim()}${a.guidance.trim() ? '\n' : ''}${x} `"><Icon name="plus" :size="14" bold />{{ x.replace(':', '') }}</button></div><p class="soft">Only admins see this. Users never do.</p></div>
		<div class="acts"><button class="btn main grow" :disabled="!a.name.trim() || busy">{{ busy ? 'Saving…' : 'Save audience' }}</button><button v-if="a.id" type="button" class="btn icon" aria-label="Delete audience" title="Delete" @click="gone"><Icon name="trash" :size="19" /></button></div>
	</form></Box>
</template>

<script setup>
// Adding or changing an audience.
import { reactive, ref } from 'vue'
import { oops, say } from '../actions'
import { dropAudience, saveAudience } from '../library'
import Box from './Box.vue'
import Icon from './Icon.vue'
const props = defineProps({ of: Object })
const emit = defineEmits(['close', 'saved'])
const HINTS = ['Tone:', 'Always show:', 'Avoid:', 'Never say:']
const a = reactive({ id: 0, name: '', description: '', guidance: '', ...props.of })
a.description ??= ''; a.guidance ??= ''
const busy = ref(false), er = ref('')
async function save() {
	busy.value = true
	try { const { name } = await saveAudience(a); say(`${name} is saved`); emit('saved'); emit('close') } catch (error) { if (error.code === 'conflict') er.value = error.message; else oops(error) } finally { busy.value = false }
}
const gone = async () => { if (await dropAudience(a)) emit('close') }
</script>

<style scoped>form { display: grid; gap: 18px; } p { margin: 8px 0 0; font-size: 14px; } textarea { resize: vertical; } .chips { margin-top: 10px; } .chip { display: inline-flex; align-items: center; gap: 5px; background: #EAF0FF !important; border: 0; color: #1B2C6B; box-shadow: none !important; } .acts { display: flex; gap: 10px; } .acts .icon { flex: none; width: 50px; color: #B4122E; min-height: 44px; }</style>
