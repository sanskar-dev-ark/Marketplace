<template>
	<div>
		<div class="ask" :class="{ phone }">
			<div v-if="s.type !== 'pic'" class="clips"><Icon name="film" :size="26" /><div style="flex: 1 1 180px"><b>Add your clips and pictures</b><div class="soft">{{ { video: 'Upright, square or wide', reel: 'Upright, 9:16', story: 'Upright, shown for 24 hours' }[s.type] }}</div></div><label class="btn main">Choose files<input type="file" multiple accept="video/*,image/*" aria-label="Choose clips and pictures" @change="clips"></label></div>
			<template v-else>
				<div v-if="s.photos.length" class="added"><span v-for="(p, i) in s.photos" :key="i"><img :src="p" alt="Added photo"><button type="button" aria-label="Remove photo" @click="s.photos = s.photos.filter((_, q) => q !== i)"><Icon name="close" :size="12" bold /></button></span></div>
				<label for="ask" class="soft" style="font-weight: 500; font-size: 14px">Describe your post</label>
				<textarea id="ask" v-model="s.text" rows="3" maxlength="400" :placeholder="s.listening ? 'Listening. Say what the post is about' : 'For example: our Saturday plant swap, bright and simple'" @input="s.error = ''" @keydown.meta.enter="make()" @keydown.ctrl.enter="make()" />
				<div v-if="s.error" role="alert" class="bad" style="margin-top: 8px; font-weight: 500">{{ s.error }}</div>
				<button v-if="s.open" type="button" class="veil" aria-label="Close menu" @click="s.open = ''" />
				<div class="opts">
					<div v-for="[key, title] in OPTIONS" :key="key" class="pw" :class="{ last: key === 'photos' }">
						<button type="button" class="opt" :aria-label="title" :aria-expanded="s.open === key" @click="s.open = s.open === key ? '' : key">
							<span v-if="key === 'color'" class="dots"><i v-for="(c, i) in (s.color === -1 ? [0, 1, 2].map((n) => palette(n)[0]) : palette(s.color))" :key="i" :style="{ background: c }" /></span>
							<Icon v-else :name="{ size: 'crop', style: 'type', many: 'templates', photos: 'image' }[key]" :size="17" />{{ labels[key] }}
						</button>
						<div v-if="s.open === key" class="pp" :class="key" role="dialog" :aria-label="title">
							<div class="head" style="margin: 0 0 10px"><b>{{ title }}</b><button v-if="phone" type="button" class="btn quiet blue" style="padding: 0" @click="s.open = ''">Done</button></div>
							<template v-if="key === 'size'">
								<div class="sizes"><button v-for="z in SIZES" :key="z[0]" type="button" :aria-pressed="s.size === z[0]" @click="s.size = z[0]"><i :style="shape(z)" /><span>{{ z[1] }} <span v-if="z[0] !== 'auto'" class="soft">{{ z[0] }}</span><small>{{ z[0] === 'auto' ? 'Fits each network' : `${z[2]} × ${z[3]}` }}</small></span><span class="nets"><Net v-for="n in z[4]" :key="n" :n="n" :size="14" /></span></button></div>
								<div class="ownsize" :class="{ on: s.size === 'own' }"><span class="grow">Your own size</span><input v-model="s.cw" class="field" aria-label="Width in pixels" inputmode="numeric" maxlength="4" @input="s.size = 'own'"><span class="soft">×</span><input v-model="s.ch" class="field" aria-label="Height in pixels" inputmode="numeric" maxlength="4" @input="s.size = 'own'"><span class="soft">px</span></div>
							</template>
							<div v-else-if="key === 'style'" class="styles"><button v-for="(name, k) in STYLES" :key="k" type="button" class="tile" :aria-pressed="s.style === k" @click="s.style = k"><span :style="LOOK[k]">{{ k === 'auto' ? 'Any' : 'Aa' }}</span><span>{{ k === 'auto' ? 'Auto' : name }}</span></button></div>
							<template v-else-if="key === 'color'">
								<button type="button" class="mix" :aria-pressed="s.color === -1" @click="s.color = -1">A mix of colours<span class="dots big"><i v-for="n in 4" :key="n" :style="{ background: palette(n - 1)[0] }" /></span></button>
								<div class="palettes"><button v-for="(p, i) in PALETTES" :key="p[0]" type="button" class="tile" :aria-label="`${p[0]} colours`" :aria-pressed="s.color === i" @click="s.color = i; s.own = palette(i)"><span :style="{ background: palette(i)[0], color: palette(i)[1], font: `400 24px 'Instrument Serif', Georgia, serif`, height: '46px', gap: '7px' }">Aa<i class="spot" :style="{ background: palette(i)[2] }" /></span><span>{{ p[0] }}</span></button></div>
								<div class="label" style="margin-top: 14px">Create a palette</div><Colors :value="s.color === 99 ? s.own : palette(s.color === -1 ? 5 : s.color)" @change="(c) => { s.own = c; s.color = 99 }" />
							</template>
							<Seg v-else-if="key === 'many'" v-model="s.many" label="How many designs" :options="[[1, '1'], [2, '2'], [3, '3'], [4, '4']]" style="display: flex" class="wide-seg" />
							<template v-else>
								<label class="add" style="aspect-ratio: auto; min-height: 92px"><Icon name="image" :size="22" />Upload photos<input type="file" accept="image/*" multiple aria-label="Upload photos" @change="addPhotos"></label>
								<template v-if="brand.photos?.length"><div class="label" style="margin-top: 14px">{{ brand.name }} photos</div><div class="four"><button v-for="(p, i) in brand.photos" :key="i" type="button" class="photo" style="padding: 0; border: 0; cursor: pointer" :aria-label="`Add brand photo ${i + 1}`" @click="addPhoto(p)"><img :src="p" alt=""></button></div></template>
								<div v-else class="soft" style="margin-top: 10px; font-size: 13px">Photos you add to <a :href="phone ? `/brands/kit?id=${brand.id}` : '/brands'" class="blue">your brand</a> show here too.</div>
								<button type="button" class="switch" role="switch" :aria-checked="s.name" style="margin-top: 8px" @click="s.name = !s.name">Put my business name on it</button>
							</template>
						</div>
					</div>
					<button type="button" class="opt" aria-label="Speak" :aria-pressed="s.listening" :class="{ live: s.listening }" @click="listen"><Icon name="mic" :size="19" /></button>
					<button type="button" class="btn main go" :disabled="s.busy" @click="make()"><Icon name="wand" :size="16" />Create designs</button>
				</div>
			</template>
		</div>
		<div v-if="s.type === 'pic'" role="group" aria-label="Ideas" class="chips ideas"><button v-for="[name, text] in IDEAS" :key="name" type="button" class="chip" @click="s.text = text; s.error = ''">{{ name }}</button></div>

		<div v-if="s.busy" role="status" style="margin-top: 30px"><b style="font-size: 17px">Making your designs</b><div class="made" :style="grid"><span v-for="n in s.many" :key="n" class="skl" :style="{ aspectRatio: dims.join('/') }" /></div></div>
		<section v-else-if="s.made" aria-label="Your designs" style="margin-top: 30px">
			<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px"><h2 style="font-size: 17px">{{ s.made.length > 1 ? `${s.made.length} designs` : '1 design' }}</h2><span class="soft" style="font-size: 14px">{{ dims.join(' × ') }}</span><span class="end" style="display: flex; gap: 6px"><button type="button" class="btn" @click="make(true)"><Icon name="wand" :size="15" />More</button><button type="button" class="btn quiet" @click="s.made = null">Templates</button></span></div>
			<div class="made" :style="grid"><a v-for="(d, i) in s.made" :key="i" href="/post" @click.prevent="open(d)"><Design :d="d" style="width: 100%; border-radius: 12px; box-shadow: 0 0 0 1px rgba(16,17,20,.08)" /><span style="display: flex; justify-content: space-between; min-height: 40px; align-items: center; font-weight: 500">Design {{ i + 1 }}<span class="blue">Edit</span></span></a></div>
		</section>
		<template v-if="!s.busy && !s.made && s.type === 'pic'">
			<DraftStrip style="margin-top: 26px" />
			<div style="margin: 30px 0 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px"><h2 style="font-size: 17px">Or start from a template</h2><Seg v-model="s.group" label="Kind of template" :options="GROUPS" style="display: inline-flex" class="groups" /></div>
			<div class="templates"><button v-for="t in shown" :key="t.id" type="button" :aria-pressed="s.picked.includes(t.id)" @click="pick(t.id)"><Design :d="designOf(t)" :label="t.name" /><span v-if="s.picked.includes(t.id)" class="tick">{{ s.picked.length > 1 ? s.picked.indexOf(t.id) + 1 : '✓' }}</span><span class="name">{{ t.name }}</span></button></div>
			<div v-if="s.picked.length" class="use" :class="{ phone }"><span v-if="!phone" style="font-weight: 500">{{ s.picked.length === 1 ? '1 template selected. Select up to 3 to combine them.' : `${s.picked.length} templates selected` }}</span><button type="button" class="btn quiet end" @click="s.picked = []">Clear</button><button type="button" class="btn main" @click="usePicked">{{ s.picked.length > 1 ? `Combine ${s.picked.length} templates` : 'Use template' }}</button></div>
		</template>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { designOf } from '../admin'
import { GROUPS, IDEAS, PALETTES, SIZES, STYLES, addPhoto, addPhotos, dims, labels, listen, make, open, palette, pick, s, shown, usePicked } from '../create'
import { go } from '../router'
import { brandOf } from '../store'
import { addClips, video } from '../video'
import Colors from './Colors.vue'
import Design from './Design.vue'
import DraftStrip from './DraftStrip.vue'
import Icon from './Icon.vue'
import Net from './Net.vue'
import Seg from './Seg.vue'

const props = defineProps({ phone: Boolean })
s.open = ''
const brand = computed(() => brandOf())
const OPTIONS = [['size', 'Size'], ['style', 'Style'], ['color', 'Colours'], ['many', 'How many'], ['photos', 'Add photos']]
const LOOK = { auto: { fontSize: '17px' }, elegant: { fontFamily: "'Instrument Serif', Georgia, serif", fontSize: '30px' }, bold: { fontFamily: "'Archivo Black', Geist, sans-serif", fontSize: '24px' }, playful: { fontFamily: 'Caveat, cursive', fontWeight: 700, fontSize: '30px' }, minimal: { fontSize: '24px', fontWeight: 600 } }
const shape = ([, , w, h]) => ({ width: 26 * Math.min(1, w / h) + 'px', height: 26 * Math.min(1, h / w) + 'px' })
const grid = computed(() => { const r = dims.value[0] / dims.value[1]; return s.many === 1 ? { maxWidth: r > 1.15 ? '620px' : '360px' } : { gridTemplateColumns: props.phone ? (r > 1.15 ? '1fr' : '1fr 1fr') : `repeat(auto-fill, minmax(${r > 1.15 ? 340 : 200}px, 1fr))` } })
async function clips(event) { const files = [...event.target.files]; event.target.value = ''; video.type = s.type; if (await addClips(files)) go('/video') }
</script>

<style scoped>
.ask { border: 1px solid #D3D6DE; border-radius: 20px; background: #fff; padding: 18px; box-shadow: 0 1px 2px rgba(16,17,20,.05), 0 14px 32px -18px rgba(16,17,20,.28); transition: border-color .16s, box-shadow .16s; }
.ask:has(textarea:focus) { border-color: #2152F3; box-shadow: 0 0 0 4px rgba(33,82,243,.13), 0 18px 40px -22px rgba(16,17,20,.32); }
textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 0; border: 0; resize: none; background: none; color: #101114; font-size: 17px; line-height: 1.5; outline: none !important; }
textarea::placeholder { color: #6B707C; opacity: 1; }
.clips { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding: 14px; border: 1.5px dashed #8E929D; border-radius: 10px; }
.added { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 14px; } .added span { position: relative; width: 76px; height: 76px; } .added img { width: 100%; height: 100%; object-fit: cover; border-radius: 13px; display: block; }
.added button { position: absolute; right: -8px; top: -8px; width: 26px; height: 26px; padding: 0; border: 2px solid #fff; border-radius: 99px; background: #101114; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.opts { position: relative; z-index: 8; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; padding-top: 14px; border-top: 1px solid #ECEEF3; }
.veil { position: fixed; inset: 0; z-index: 7; border: 0; background: none; }
.pw { position: relative; } .pw.last { margin-left: auto; }
.opt { min-height: 40px; padding: 0 11px; border: 1px solid #D9DCE4; border-radius: 11px; background: transparent; color: #101114; font-weight: 500; font-size: 14px; display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; cursor: pointer; } .opt:hover, .opt[aria-expanded="true"] { border-color: #8E929D; } .opt[aria-expanded="true"] { background: #EEF0F5; }
.opt.live { background: #FEECEA; color: #B42318; animation: skl 1s ease-in-out infinite alternate; }
.go { min-height: 40px; border-radius: 11px; padding: 0 16px; }
.pp { position: absolute; left: 0; top: calc(100% + 8px); z-index: 9; width: 460px; box-sizing: border-box; padding: 14px 16px 16px; border: 1px solid #E3E4E9; border-radius: 14px; background: #fff; box-shadow: 0 24px 60px -18px rgba(16,17,20,.4); } .pp.size { width: 520px; } .pp.many { width: 240px; } .pp.photos { width: 320px; left: auto; right: 0; }
.dots { display: inline-flex; } .dots i { width: 15px; height: 15px; box-sizing: border-box; margin-left: -5px; border-radius: 99px; border: 1.5px solid #fff; box-shadow: 0 0 0 1px rgba(16,17,20,.16); } .dots i:first-child { margin-left: 0; } .dots.big i { width: 22px; height: 22px; }
.sizes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; } .sizes button { min-height: 112px; padding: 8px 4px; border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; color: #101114; font-weight: 500; font-size: 14px; line-height: 1.3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; cursor: pointer; } .sizes button[aria-pressed="true"], .ownsize.on, .mix[aria-pressed="true"] { box-shadow: 0 0 0 2px #2152F3; }
.sizes i { border: 2px solid #6B707C; border-radius: 4px; box-sizing: border-box; } .sizes small { display: block; font-weight: 400; font-size: 12px; color: #5A5E69; } .sizes .soft { font-weight: 400; } .sizes .nets { min-height: 14px; }
.ownsize { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding: 8px 10px 8px 12px; border: 1px solid #E3E4E9; border-radius: 11px; font-weight: 500; } .ownsize .field { width: 72px; min-height: 36px; padding: 4px; text-align: center; }
.styles { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; } .palettes, .four { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; } .spot { width: 14px; height: 14px; border-radius: 99px; }
.mix { width: 100%; min-height: 46px; padding: 0 12px; margin-bottom: 14px; border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; color: #101114; font-weight: 500; font-size: 14px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
.wide-seg :deep(button) { flex: 1; } .ideas { margin-top: 14px; }
.made { display: grid; gap: 18px; margin-top: 14px; align-items: start; } .skl { display: block; border-radius: 12px; background: #DADDE5; animation: skl 1s ease-in-out infinite alternate; } @keyframes skl { to { opacity: .45; } }
.templates { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(178px, 40vw), 1fr)); gap: 22px 18px; align-items: start; } .templates button { position: relative; padding: 0; border: 0; background: none; color: #101114; text-align: left; font-weight: 500; font-size: 14px; line-height: 1.4; cursor: pointer; } .templates svg { width: 100%; border-radius: 12px; } .templates [aria-pressed="true"] > svg { box-shadow: 0 0 0 3px #F4F5F8, 0 0 0 6px #2152F3; } .name { display: block; margin-top: 9px; }
.tick { position: absolute; right: 8px; top: 8px; width: 28px; height: 28px; border-radius: 8px; background: #2152F3; color: #fff; display: flex; align-items: center; justify-content: center; border: 2px solid #fff; box-sizing: border-box; font-size: 14px; font-weight: 600; }
.use { position: sticky; z-index: 5; bottom: 16px; margin-top: 22px; background: #fff; border: 1px solid #E3E4E9; border-radius: 16px; box-shadow: 0 14px 36px -12px rgba(16,17,20,.35); padding: 10px 14px 10px 18px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
/* On a phone the menus are sheets at the bottom, and the choices scroll sideways. */
.phone.ask { padding: 14px; } .phone .opts { gap: 8px; } .phone .pw { position: static; } .phone .pw.last { margin-left: 0; } .phone .go { flex: 1; min-height: 46px; } .phone .opt { min-height: 42px; }
.phone .veil { z-index: 20; background: rgba(16,17,20,.45); } .phone .opts:has(.pp) { z-index: 21; position: static; }
.phone .pp { position: fixed; z-index: 21; left: 0; right: 0; top: auto; bottom: 0; width: auto; max-height: 82dvh; overflow-y: auto; border-radius: 22px 22px 0 0; border: 0; padding: 14px 20px max(28px, env(safe-area-inset-bottom)); }
.phone .sizes { grid-template-columns: 1fr 1fr; } .phone .styles { grid-template-columns: repeat(3, 1fr); } .use.phone { bottom: 0; padding: 10px; } .use.phone .main { flex: 1; }
.groups { font-size: 14px; } :global(.u.q .groups) { width: 100%; } :global(.u.q .groups button) { flex: none; min-height: 38px; padding: 0 12px; }
@media (prefers-reduced-motion: reduce) { .skl, .opt.live { animation: none; } }
</style>
