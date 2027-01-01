<template>
	<div>
		<div class="ask" :class="{ phone }">
			<div v-if="s.photos.length" class="added"><span v-for="(p, i) in s.photos" :key="i"><img :src="p" alt="Added photo"><button type="button" aria-label="Remove photo" @click="s.photos = s.photos.filter((_, q) => q !== i)"><Icon name="close" :size="12" bold /></button></span></div>
			<div class="line"><label for="ask">{{ film ? `Describe your ${KIND[s.type][0]}` : 'Describe your post' }}</label><div class="pw"><button type="button" class="idea" :aria-expanded="s.open === 'ideas'" @click="s.open = s.open === 'ideas' ? '' : 'ideas'"><Icon name="wand" :size="15" />Ideas</button>
				<Transition name="rise"><div v-if="s.open === 'ideas'" v-pull="() => { s.open = '' }" class="pp right" role="dialog" aria-label="Ideas"><div class="head" style="margin: 0 0 4px"><b>Ideas</b><button v-if="phone" type="button" class="btn quiet blue" style="padding: 0" @click="s.open = ''">Close</button></div><button v-for="[name, text] in film ? FILM_IDEAS : IDEAS" :key="name" type="button" class="hint" @click="Object.assign(s, { text, error: '', open: '' })"><b>{{ name }}</b><span class="soft">{{ text }}</span></button></div></Transition></div></div>
			<textarea id="ask" v-model="s.text" :rows="phone ? 2 : 3" maxlength="400" :placeholder="s.listening ? 'Listening. Say what it is about' : film ? 'For example: our plant swap this Saturday from 10. Bring a cutting' : 'For example: our Saturday plant swap, bright and simple'" @input="s.error = ''" @keydown.meta.enter="make()" @keydown.ctrl.enter="make()" />
			<div v-if="s.error" role="alert" class="bad" style="margin-top: 8px; font-weight: 500">{{ s.error }}</div>
			<button v-if="s.open" type="button" class="veil" aria-label="Close menu" @click="s.open = ''" />
			<div class="opts">
				<div v-for="[key, title] in options" :key="key" class="pw">
					<button type="button" class="opt" :aria-label="title" :aria-expanded="s.open === key" @click="s.open = s.open === key ? '' : key">
						<Icon v-if="!phone || !film || !labels[key]" :name="{ size: 'crop', len: 'clock', photos: 'image', ra: 'crop' }[key]" :size="17" /><span v-if="labels[key]">{{ labels[key] }}</span>
					</button>
					<Transition name="rise"><div v-if="s.open === key" v-pull="() => { s.open = '' }" class="pp" :class="key" role="dialog" :aria-label="title">
						<div class="head" style="margin: 0 0 10px"><b>{{ title }}</b><button v-if="phone" type="button" class="btn quiet blue" style="padding: 0" @click="s.open = ''">Done</button></div>
						<template v-if="key === 'size'">
							<div class="sizes"><button v-for="z in SIZES" :key="z[0]" type="button" :aria-pressed="s.size === z[0]" @click="s.size = z[0]"><i :style="shape(z)" /><span>{{ z[1] }} <span v-if="z[0] !== 'auto'" class="soft">{{ z[0] }}</span><small>{{ z[0] === 'auto' ? 'Fits each network' : `${z[2]} × ${z[3]}` }}</small></span><span class="nets"><Net v-for="n in z[4]" :key="n" :n="n" :size="14" /></span></button></div>
							<div class="ownsize" :class="{ on: s.size === 'own' }"><span class="grow">Your own size</span><input v-model="s.cw" class="field" aria-label="Width in pixels" inputmode="numeric" maxlength="4" @input="s.size = 'own'"><span class="soft">×</span><input v-model="s.ch" class="field" aria-label="Height in pixels" inputmode="numeric" maxlength="4" @input="s.size = 'own'"><span class="soft">px</span></div>
						</template>
						<template v-else-if="key === 'len'"><Duration :value="s.len" @set="s.len = $event" /></template>
						<template v-else-if="key === 'ra'"><Frames :value="s.ra" @pick="s.ra = $event" /></template>
						<template v-else>
							<label class="add" style="aspect-ratio: auto; min-height: 92px"><Icon name="image" :size="22" />Upload photos<input type="file" accept="image/*" multiple aria-label="Upload photos" @change="addPhotos"></label>
							<template v-if="brand.photos?.length"><div class="label" style="margin-top: 14px">{{ brand.name }} photos</div><div class="four"><button v-for="(p, i) in brand.photos" :key="i" type="button" class="photo" style="padding: 0; border: 0; cursor: pointer" :aria-label="`Add brand photo ${i + 1}`" @click="addPhoto(p)"><img :src="p" alt=""></button></div></template>
							<div v-else class="soft" style="margin-top: 10px; font-size: 13px">Photos you add to <a :href="phone ? `/brands/kit?id=${brand.id}` : '/brands'" class="blue">your brand</a> show here too.</div>
							<button type="button" class="switch" role="switch" :aria-checked="s.name" style="margin-top: 8px" @click="s.name = !s.name">Put my business name on it</button>
						</template>
					</div></Transition>
				</div>
				<button type="button" class="opt" aria-label="Speak" :aria-pressed="s.listening" :class="{ live: s.listening }" @click="listen"><Icon name="mic" :size="19" /></button>
				<button type="button" class="btn main go" :disabled="s.busy" @click="make()"><Icon v-if="!phone || !film" name="wand" :size="16" />{{ phone ? 'Create' : `Create ${KIND[s.type][1]}` }}</button>
			</div>
		</div>

		<div v-if="s.busy" ref="making" role="status" style="margin-top: 30px; scroll-margin-top: 84px"><b style="font-size: 17px">Making your {{ KIND[s.type][1] }}</b><div class="made" :style="grid"><span v-for="n in MANY" :key="n" class="skl" :style="{ aspectRatio: dims.join('/') }" /></div></div>
		<section v-else-if="s.made" :aria-label="`Your ${KIND[s.type][1]}`" style="margin-top: 30px">
			<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px"><h2 style="font-size: 17px">{{ s.made.length }} {{ KIND[s.type][+(s.made.length > 1)] }}</h2><span class="end" style="display: flex; gap: 6px"><button type="button" class="btn" @click="make(true)"><Icon name="wand" :size="15" />More</button><button type="button" class="btn quiet" @click="s.made = null">{{ film ? 'Clear' : 'Templates' }}</button></span></div>
			<div v-if="film" class="made" :style="grid"><a v-for="(d, i) in s.made" :key="d.clips[0].id" class="pop" :style="{ '--k': i }" href="/video" @click.prevent="openFilm(d)"><VideoCard :film="d" /><span style="display: flex; justify-content: space-between; min-height: 40px; align-items: center; font-weight: 500"><span class="cap">{{ KIND[s.type][0] }} {{ i + 1 }}</span><span class="blue">Edit</span></span></a></div>
			<div v-else class="made" :style="grid"><a v-for="(d, i) in s.made" :key="i" class="pop" :style="{ '--k': i }" href="/post" @click.prevent="open(d)"><Design :d="d" style="width: 100%; border-radius: 12px; box-shadow: 0 0 0 1px rgba(16,17,20,.08)" /><span style="display: flex; justify-content: space-between; min-height: 40px; align-items: center; font-weight: 500">Design {{ i + 1 }}<span class="blue">Edit</span></span></a></div>
		</section>
		<div v-if="film && !s.busy" class="own"><Icon name="film" :size="24" /><span class="grow"><b>Use your own clips</b><span class="soft">Films and pictures</span></span><label class="btn">Choose files<input type="file" multiple accept="video/*,image/*" aria-label="Choose clips and pictures" @change="clips"></label></div>
		<a v-if="film && !s.busy && mine" href="/video" class="own"><ClipPic :clip="mine.clips[0]" class="pic" /><span class="grow"><b>Continue your last {{ KIND.video[0] }}</b><span class="soft">{{ sec(lengthOf(mine)) }} seconds</span></span><Icon name="next" :size="20" /></a>
		<template v-if="!s.busy && !s.made && !film">
			<DraftStrip style="margin-top: 26px" />
			<div class="from"><h2>Or start from a template</h2><select v-if="s.all" v-model="s.group" class="field kind" aria-label="Kind of template"><option v-for="[k, n] in groups" :key="k" :value="k">{{ k === 'all' ? 'All kinds' : n }}</option></select><button v-if="s.all || shown.length > few" type="button" class="btn quiet blue" :aria-expanded="s.all" @click="Object.assign(s, { all: !s.all, group: 'all' })">{{ s.all ? 'Show less' : `See all ${shown.length}` }}</button></div>
			<div class="templates"><button v-for="t in s.all ? shown : shown.slice(0, few)" :key="t.id" type="button" :aria-label="`Use ${t.name}`" :title="t.name" :disabled="!!s.taking" :aria-busy="s.taking === t.id" @click="useOne(t)"><Design :d="designOf(t)" /></button></div>
		</template>
	</div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { designOf } from '../admin'
import { FILM_IDEAS, IDEAS, KIND, MANY, SIZES, addPhoto, addPhotos, dims, groups, labels, listen, make, open, s, shown, useOne, wordsOf } from '../create'
import { calm } from '../gesture'
import { loadShelf } from '../library'
import { go } from '../router'
import { brandOf } from '../store'
import { addClips, lengthOf, mine, sec, set, take, video } from '../video'
import ClipPic from './ClipPic.vue'
import Design from './Design.vue'
import Duration from './Duration.vue'
import DraftStrip from './DraftStrip.vue'
import Frames from './Frames.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
import VideoCard from './VideoCard.vue'

const props = defineProps({ phone: Boolean })
Object.assign(s, { open: '', all: false, group: 'all', taking: '' })
loadShelf()
/** How many templates show at first: two rows, or three on a phone. */
const few = props.phone ? 6 : 10
const brand = computed(() => brandOf())
const OPTIONS = [['photos', 'Add photos'], ['size', 'Size']], FILM = [['photos', 'Add photos'], ['len', 'Duration'], ['ra', 'Shape']]
const film = computed(() => s.type !== 'pic')
const options = computed(() => (film.value ? FILM : OPTIONS))
const openFilm = (x) => { take(x).tell(); go('/video') }
const shape = ([, , w, h]) => ({ width: 26 * Math.min(1, w / h) + 'px', height: 26 * Math.min(1, h / w) + 'px' })
const grid = computed(() => { const r = dims.value[0] / dims.value[1]; return { gridTemplateColumns: props.phone ? (r > 1.15 ? '1fr' : '1fr 1fr') : `repeat(auto-fill, minmax(${r > 1.15 ? 340 : 200}px, 1fr))` } })
/** The person's own films and pictures, with the description as the words on them. */
async function clips(event) {
	const files = [...event.target.files]
	event.target.value = ''
	if (!files.length) return
	const swap = !mine.value?.clips.every((c) => c.d.film) && take({ ra: s.ra, music: null, safe: true, intro: false, outro: false, clips: [], sel: '', cover: '', sample: false })
	if (!swap) set({ ra: s.ra })
	if (!(await addClips(files))) return swap && swap.back()
	if (s.text.trim()) { const { h, sub } = wordsOf(s.text); Object.assign(video.clips[0].d, { h, sub, ov: { k: 'down', c: '#18081E', o: 0.8 } }) }
	if (swap) swap.tell()
	go('/video')
}
// On a phone the designs are made below the screen's edge: the page goes along.
const making = ref()
watch(() => s.busy, (busy) => { if (busy && props.phone) nextTick(() => making.value?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })) })
</script>

<style scoped>
.ask { border: 1px solid #D3D6DE; border-radius: 20px; background: #fff; padding: 18px; box-shadow: 0 1px 2px rgba(16,17,20,.05), 0 14px 32px -18px rgba(16,17,20,.28); transition: border-color .16s, box-shadow .16s; }
.ask:has(textarea:focus) { border-color: #2152F3; box-shadow: 0 0 0 4px rgba(33,82,243,.13), 0 18px 40px -22px rgba(16,17,20,.32); }
textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 0; border: 0; resize: none; background: none; color: #101114; font-size: 17px; line-height: 1.5; outline: none !important; field-sizing: content; max-height: 9lh; }
textarea::placeholder { color: #6B707C; opacity: 1; }
.own { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 18px; padding: 14px 16px; border: 1.5px dashed #A9B6D8; border-radius: 16px; line-height: 1.35; } a.own { border: 1px solid #E3E4E9; background: #fff; } .own b { display: block; font-weight: 600; } .own .soft { font-size: 14px; } .own .grow { flex: 1 1 110px; } .own .pic { flex: none; width: 44px; height: 58px; object-fit: cover; border-radius: 9px; } .cap { display: inline-block; } .cap::first-letter { text-transform: uppercase; }
.added { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 14px; } .added span { position: relative; width: 76px; height: 76px; } .added img { width: 100%; height: 100%; object-fit: cover; border-radius: 13px; display: block; }
.added button { position: absolute; right: -8px; top: -8px; width: 26px; height: 26px; padding: 0; border: 2px solid #fff; border-radius: 99px; background: #101114; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.opts { position: relative; z-index: 8; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; padding-top: 14px; border-top: 1px solid #ECEEF3; }
.line { display: flex; align-items: center; justify-content: space-between; gap: 10px; } .line label { color: #5A5E69; font-weight: 500; font-size: 14px; }
.idea { display: inline-flex; align-items: center; gap: 5px; margin: -6px -8px -6px 0; padding: 6px 8px; border: 0; border-radius: 9px; background: none; color: #1B43C9; font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; } .idea:hover, .idea[aria-expanded="true"] { background: #EDF1FF; } .phone .idea { position: relative; font-weight: 600; } .phone .idea::after { content: ''; position: absolute; inset: -7px; }
.hint { display: block; width: 100%; padding: 10px 0; border: 0; border-top: 1px solid #E3E4E9; background: none; color: #101114; text-align: left; font: inherit; font-size: 14px; line-height: 1.4; cursor: pointer; } .head + .hint { border-top: 0; } .hint b { display: block; font-weight: 600; } .hint:hover b { color: #1B43C9; } .phone .hint { font-size: 15px; padding: 13px 0; }
.veil { position: fixed; inset: 0; z-index: 7; border: 0; background: none; }
.pw { position: relative; } 
.opt { min-height: 32px; padding: 0 10px; border: 1px solid #D9DCE4; border-radius: 11px; background: transparent; color: #101114; font-weight: 500; font-size: 14px; display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; cursor: pointer; } .opt:hover, .opt[aria-expanded="true"] { border-color: #8E929D; } .opt[aria-expanded="true"] { background: #EEF0F5; }
.opt.live { background: #FEECEA; color: #B42318; animation: skl 1s ease-in-out infinite alternate; }
.go { margin-left: auto; min-height: 34px; border-radius: 9px; padding: 0 13px; }
.pp { position: absolute; left: 0; top: calc(100% + 8px); z-index: 9; width: 460px; box-sizing: border-box; padding: 14px 16px 16px; border: 1px solid #E3E4E9; border-radius: 14px; background: #fff; box-shadow: 0 24px 60px -18px rgba(16,17,20,.4); } .pp.size { width: 520px; } .pp.photos, .pp.right, .pp.len, .pp.ra { width: 340px; } .pp.right { left: auto; right: 0; }
.sizes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; } .sizes button { min-height: 112px; padding: 8px 4px; border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; color: #101114; font-weight: 500; font-size: 14px; line-height: 1.3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; cursor: pointer; } .sizes button[aria-pressed="true"], .ownsize.on { box-shadow: 0 0 0 2px #2152F3; }
.sizes i { border: 2px solid #6B707C; border-radius: 4px; box-sizing: border-box; } .sizes small { display: block; font-weight: 400; font-size: 12px; color: #5A5E69; } .sizes .soft { font-weight: 400; } .sizes .nets { min-height: 14px; }
.ownsize { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding: 8px 10px 8px 12px; border: 1px solid #E3E4E9; border-radius: 11px; font-weight: 500; } .ownsize .field { width: 72px; min-height: 36px; padding: 4px; text-align: center; }
.four { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.made { display: grid; gap: 18px; margin-top: 14px; align-items: start; } .skl { display: block; border-radius: 12px; background: #DADDE5; animation: skl 1s ease-in-out infinite alternate; } @keyframes skl { to { opacity: .45; } }
.templates { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(178px, 40vw), 1fr)); gap: 22px 18px; align-items: start; } .templates button { position: relative; padding: 0; border: 0; background: none; color: #101114; text-align: left; font-weight: 500; font-size: 14px; line-height: 1.4; cursor: pointer; } .templates svg { width: 100%; border-radius: 12px; } .templates button:disabled { cursor: default; } .templates [aria-busy="true"] { opacity: .55; } @media (hover: hover) { .templates svg { transition: transform .2s, box-shadow .2s; } .templates button:not(:disabled):hover svg { transform: translateY(-3px); box-shadow: 0 16px 28px -18px rgba(16,17,20,.5); } }
.from { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin: 30px 0 14px; } .from h2 { flex: 1; margin: 0; font-size: 17px; white-space: nowrap; } .kind { width: auto; } .from .btn { padding: 0; color: #1B43C9; font-size: 14px; } .from .btn:hover { background: none; text-decoration: underline; } :global(.u.q .from .btn) { padding: 0 !important; color: #1B43C9 !important; font-weight: 500; font-size: 16px; }
/* On a phone the menus are sheets at the bottom, and the choices scroll sideways. */
.phone.ask { padding: 14px; } .phone .opts { gap: 8px; } .phone .pw { position: static; }
.phone .veil { z-index: 20; background: rgba(16,17,20,.45); } .phone .opts:has(.pp) { z-index: 21; position: static; }
.phone .pp { position: fixed; z-index: 21; left: 0; right: 0; top: auto; bottom: 0; width: auto; max-height: 82dvh; overflow-y: auto; border-radius: 28px 28px 0 0; border: 0; padding: 18px 20px max(28px, env(safe-area-inset-bottom)); }
.phone .sizes { grid-template-columns: 1fr 1fr; }
/* On the phone the box is alive: a light runs around it while a post is being written or made. */
.phone.ask { position: relative; padding: 16px; border-radius: 26px; box-shadow: var(--lift); } .phone textarea { color: #0D1533; font-size: 18px; } .phone .opts { border-color: #E3EBFF; }
.phone .opt { min-height: 40px; border: 0; border-radius: 13px; background: #EAF0FF; color: #1B2C6B; font-weight: 600; transition: transform .22s cubic-bezier(.3, 1.8, .5, 1); } .phone .opt:active { transform: scale(.93); } .phone .opt[aria-expanded="true"] { background: #C9D8FF; } .phone .opt.live { background: #FEECEA; }
:global(.u.q a.own) { border: 0; box-shadow: var(--lift); } :global(.u.q .own) { border-radius: 22px; }
.phone .go { margin-left: auto; min-height: 40px; padding: 0 20px; border-radius: 13px; }
@media (max-width: 374px) { .phone .opts { gap: 6px; } .phone .opt { padding: 0 8px; } .phone .go { padding: 0 14px; } .phone .go svg { display: none; } }
@property --turn { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
.phone.ask { z-index: 0; border: 2.5px solid transparent; background: #fff; } .phone.ask:has(.pp) { z-index: auto; }
/* The light is only in the border: the white part lies over it, so nothing can come between the words and the white. */
.phone.ask:focus-within { border-color: transparent; background: linear-gradient(#fff, #fff) padding-box, conic-gradient(from var(--turn), #2152F3, #5CC8FF, #FFD23F, #2152F3 70%) border-box; }
.phone .line label { color: #1B2C6B; font-weight: 600; } .phone textarea::placeholder { color: #4A5478; }
@media (prefers-reduced-motion: no-preference) { .phone.ask:focus-within { animation: around 3.2s linear infinite; } @keyframes around { to { --turn: 360deg; } } }
:global(.u.q .templates) { gap: 20px 14px; } :global(.u.q .templates button) { transition: transform .25s cubic-bezier(.3, 1.8, .5, 1); font-weight: 600; } :global(.u.q .templates button:active) { transform: scale(.95); } :global(.u.q .templates svg) { border-radius: 20px; box-shadow: 0 12px 22px -14px rgba(11,31,107,.6); } :global(.u.q .skl) { border-radius: 20px; background: linear-gradient(110deg, #DCE6FF 30%, #F6F9FF 50%, #DCE6FF 70%) 0 0 / 220% 100%; }
@media (prefers-reduced-motion: no-preference) { :global(.u.q .skl) { animation: shine 1.3s linear infinite !important; } @keyframes shine { from { background-position: 160% 0; } to { background-position: -60% 0; } } }
@media (prefers-reduced-motion: reduce) { .skl, .opt.live { animation: none; } }
</style>
