<template>
	<div v-if="m && !ui.list" class="stack in">
		<div class="now"><button type="button" class="ear" :aria-label="heard.id === m.id ? 'Stop' : `Listen to ${m.name}`" :aria-busy="heard.busy === m.id" @click="listen(m)"><Icon :name="heard.id === m.id ? 'pause' : 'play'" :size="16" /></button><b class="grow">{{ m.name }}</b><button type="button" class="btn" @click="ui.list = true">Change</button><button type="button" class="btn quiet icon" style="color: #B42318" aria-label="Remove music" title="Remove music" @click="dropMusic"><Icon name="trash" :size="17" /></button></div>
		<Slide label="Volume" :value="m.vol" @set="(vol) => tuneMusic({ vol })" />
		<button type="button" class="switch" role="switch" :aria-checked="!!(m.sync && m.bpm)" :disabled="m.bpm === 0" @click="follow"><span>Cut on the beat<small class="soft">{{ m.bpm === 0 ? 'This song has no clear beat' : 'Clips change with the music' }}</small></span></button>
		<Slide label="Start at" :value="m.from" :max="last" :step="0.5" unit=" s" @set="from" />
		<button type="button" class="switch" role="switch" :aria-checked="m.fade" @click="tuneMusic({ fade: !m.fade })">Fade out at the end</button>
	</div>
	<div v-else class="in">
		<div v-if="m" class="head" style="margin: 0 0 4px"><b>Change music</b><button type="button" class="btn quiet blue" style="padding: 0" @click="back">Cancel</button></div>
		<div v-for="[title, list] in lists" :key="title" role="group" :aria-label="title">
			<h3>{{ title }}</h3>
			<div v-for="t in list" :key="t.id" class="song" :class="{ on: m?.id === t.id }">
				<button type="button" class="ear" :aria-label="heard.id === t.id ? 'Stop' : `Listen to ${t.name}`" :aria-busy="heard.busy === t.id" @click="listen(t)"><Icon :name="heard.id === t.id ? 'pause' : 'play'" :size="16" /></button>
				<span class="grow"><b>{{ t.name }}</b><span class="soft">{{ t.mood ?? clock(t.long) }}</span></span>
				<button v-if="!t.mood" type="button" class="btn quiet icon" :aria-label="`Delete ${t.name}`" title="Delete" @click="remove(t)"><Icon name="trash" :size="16" /></button>
				<button type="button" class="btn" :aria-label="`Use ${t.name}`" :disabled="busy" @click="setMusic(t)">{{ m?.id === t.id ? 'Using' : 'Use' }}</button>
			</div>
		</div>
		<label class="btn all" style="margin-top: 14px"><Icon name="upload" :size="16" />{{ busy ? 'Adding' : 'Upload music' }}<input type="file" accept="audio/*,.mp3,.m4a,.wav" aria-label="Upload music" :disabled="busy" @change="pick"></label>
		<p class="soft">Only upload music you are allowed to use.</p>
	</div>
</template>

<script setup>
// The music of a video: choosing it, and how it is played.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { oops } from '../actions'
import { ask } from '../confirm'
import { TRACKS, hear, heard, hush, soundOf, taste } from '../music'
import { addSong, dropMusic, dropSong, run, setMusic, songs, stop, tuneMusic, ui, video } from '../video'
import Icon from './Icon.vue'
import Slide from './Slide.vue'
const m = computed(() => video.music)
const lists = computed(() => [...(songs.value.length ? [['Your music', songs.value]] : []), ['Ready to use', TRACKS]])
const busy = ref(false), long = ref(0)
const clock = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`
const last = computed(() => Math.max(1, Math.floor(long.value - 1)))
watch(() => m.value?.id, async (id) => { long.value = 0; if (id) { const sound = await soundOf(m.value).catch(() => null); if (m.value?.id === id && sound) long.value = sound.duration } }, { immediate: true })
const listen = (t) => { if (run.playing) stop(); hear(t).catch(oops) }
const follow = () => (m.value.bpm === undefined ? setMusic({ ...m.value }) : tuneMusic({ sync: !m.value.sync })) // music of an older video has to be listened to first
const from = (x) => { tuneMusic({ from: x }); taste(m.value) }
async function remove(t) { hush(); if ((await ask({ tone: 'out', icon: 'trash', title: `Delete “${t.name}”?`, text: `The song is removed from this device${m.value?.id === t.id ? ' and from this video' : ''}. This cannot be undone.`, buttons: [{ id: 'yes', label: 'Delete', icon: 'trash' }] })) === 'yes') dropSong(t.id) }
const back = () => { hush(); ui.list = false }
async function pick(event) { const [file] = event.target.files; event.target.value = ''; if (!file) return; busy.value = true; await addSong(file); busy.value = false }
onBeforeUnmount(hush)
</script>

<style scoped>
small { display: block; margin-top: 1px; font-size: 13px; font-weight: 400; } .switch:disabled { opacity: .6; cursor: default; } h3 { margin: 12px 0 2px; font-size: 13px; font-weight: 500; color: #5A5E69; } p { margin: 8px 0 0; font-size: 13px; } .now, .song { display: flex; align-items: center; gap: 10px; } .now b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; } .song { min-height: 54px; border-bottom: 1px solid #ECEEF3; } .song .grow { min-width: 0; line-height: 1.3; } .song b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; } .song .soft { font-size: 13px; } .song.on b { color: #1B43C9; }
.ear { flex: none; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; cursor: pointer; } .ear:hover { background: #DCE5FF; } .ear[aria-busy="true"] { animation: wait .6s ease-in-out infinite alternate; } @keyframes wait { to { opacity: .35; } } :global(.u.q .ear) { width: 44px !important; height: 44px !important; }
</style>
