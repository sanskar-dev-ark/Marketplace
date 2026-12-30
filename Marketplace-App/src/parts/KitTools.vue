<template>
	<div class="kit" :class="{ phone }">
		<div class="now"><button v-if="desk.sel" type="button" class="back" aria-label="Back to the whole template" @click="pick('')"><Icon name="back" :size="18" bold /></button><b aria-live="polite">{{ el ? nameOf(el) : desk.sel === 'bg' ? 'Background' : 'Whole template' }}</b>
			<span v-if="el" class="end"><button v-if="el.type === 'shape'" type="button" class="btn quiet icon" aria-label="Duplicate" title="Duplicate" @click="twinPart"><Icon name="copy" :size="19" /></button><button type="button" class="btn quiet icon bin" aria-label="Remove" title="Remove" @click="cut()"><Icon name="trash" :size="19" /></button></span></div>
		<div class="tabs" role="group" aria-label="Edit" :style="{ '--n': tabs.length }"><button v-for="[k, n, icon] in tabs" :key="k" type="button" :aria-pressed="tab === k" @click="desk.tab = k"><Icon :name="icon" :size="20" />{{ n }}</button></div>

		<div :key="desk.sel + tab" class="stack in">
			<!-- the whole of it -->
			<template v-if="tab === 'ask'">
				<form class="askbar" @submit.prevent="refine()"><textarea v-model="desk.ask" class="field" rows="2" maxlength="1000" aria-label="What should change?" placeholder="For example: a calmer background and a larger headline" @keydown.enter.exact.prevent="refine()" /><button class="btn main" :disabled="!desk.ask.trim() || !!desk.busy"><Icon name="wand" :size="18" />{{ desk.busy === 'ai' ? 'Changing…' : 'Change it' }}</button></form>
				<div class="chips"><button v-for="q in ASKS" :key="q" type="button" class="chip" :disabled="!!desk.busy" @click="refine(q)">{{ q }}</button></div>
				<div v-if="desk.said" role="status" class="said"><Icon name="check" :size="18" bold /><span class="grow">{{ desk.said }}</span><button type="button" class="btn quiet" @click="undo">Undo</button></div>
				<div v-if="desk.prompt" class="idea"><span class="grow"><b>A picture would fit here</b><span class="soft">{{ desk.prompt }}</span></span><button type="button" class="btn" :disabled="!!desk.busy" @click="paint(desk.prompt)"><Icon name="image" :size="18" />Draw it</button></div>
			</template>
			<template v-else-if="tab === 'add'">
				<div><div class="label">Words and brand</div><div class="adds"><button v-for="x in WORDS" :key="x.k" type="button" :disabled="has(x.k)" @click="add(x.k)"><span class="ic a"><Icon :name="has(x.k) ? 'check' : x.icon" :size="20" /></span>{{ x.n }}</button><button type="button" :disabled="has('picture')" @click="add('picture')"><span class="ic d"><Icon :name="has('picture') ? 'check' : 'image'" :size="20" /></span>Picture</button></div></div>
				<div><div class="label">Shapes</div><div class="shapes"><button v-for="(n, k) in SHAPES" :key="k" type="button" :aria-label="n" @click="add(k)"><svg viewBox="0 0 40 40" aria-hidden="true" v-html="LOOKS[k]" />{{ n }}</button></div></div>
			</template>
			<template v-else-if="tab === 'parts'">
				<p class="soft" style="margin: 0">The top one lies in front of the others.</p>
				<TransitionGroup tag="div" name="go" class="parts"><div v-for="(e, i) in order" :key="e.id" class="part"><button type="button" class="open" @click="pick(e.id)"><span class="ic" :class="{ text: 'a', shape: 'b', picture: 'd', brand: 'c' }[e.type]"><Icon :name="{ text: 'type', shape: 'parts', picture: 'image', brand: 'brands' }[e.type]" :size="18" /></span><span class="grow"><b>{{ nameOf(e) }}</b><span v-if="e.text" class="soft">{{ e.text }}</span></span></button><button type="button" class="btn quiet icon" :aria-label="`Bring ${nameOf(e)} forward`" :disabled="!i" @click="lift(1, e.id)"><Icon name="next" :size="18" bold class="up" /></button><button type="button" class="btn quiet icon" :aria-label="`Send ${nameOf(e)} back`" :disabled="i === order.length - 1" @click="lift(-1, e.id)"><Icon name="next" :size="18" bold class="dn" /></button></div></TransitionGroup>
			</template>
			<template v-else-if="tab === 'back'">
				<Seg class="full" label="Kind of background" :model-value="bg.type" :options="[['solid', 'Colour'], ['gradient', 'Gradient'], ['picture', 'Picture']]" @update:model-value="kindOf" />
				<template v-if="bg.type !== 'picture'"><Tints :label="bg.type === 'solid' ? 'Colour' : 'From'" :value="bg.color" @pick="(c) => ground({ color: c }, 'color')" /><template v-if="bg.type === 'gradient'"><Tints label="To" :value="bg.color2" @pick="(c) => ground({ color2: c }, 'color2')" /><Slide label="Direction" :value="bg.angle ?? 45" :max="360" :step="5" unit="°" @set="(n) => ground({ angle: n }, 'angle')" /></template></template>
				<template v-else><Pictures where="bg" /><Slide label="Shade, so words can be read" :value="Math.round((bg.scrim ?? 0) * 100)" :max="95" :step="5" @set="(n) => ground({ scrim: n / 100 }, 'scrim')" /></template>
			</template>

			<!-- one part -->
			<template v-else-if="tab === 'words'">
				<div><label class="line" for="kw">{{ nameOf(el) }}<span class="soft">{{ el.text.length }} of {{ ROLES[el.role].most }}</span></label><textarea id="kw" class="field" rows="2" :maxlength="ROLES[el.role].most" :value="el.text" @input="dye({ text: $event.target.value.replace(/\s*\n\s*/g, ' ') }, 'text')" /><p v-if="el.role === 'detail'" class="soft note">An example only. Users add their own date or place.</p></div>
				<Slide label="Largest size" :value="el.size" :min="24" :max="160" :step="2" unit="" @set="(n) => dye({ size: n }, 'size')" />
				<Seg class="full" label="Weight" :model-value="el.weight" :options="[[400, 'Light'], [500, 'Medium'], [700, 'Bold'], [800, 'Heavy']]" @update:model-value="dye({ weight: $event })" />
				<button type="button" class="switch" role="switch" :aria-checked="!!el.uppercase" @click="dye({ uppercase: !el.uppercase })">Capital letters</button>
			</template>
			<template v-else-if="tab === 'color'">
				<Tints :label="el.type === 'text' ? 'Words' : 'Colour'" :value="el.color" @pick="(c) => dye({ color: c }, 'color')" />
				<template v-if="el.type === 'text'"><Tints label="Behind the words" none="Nothing" :value="el.fill" @pick="(c) => dye({ fill: c }, 'fill')" /><Slide v-if="el.fill" label="Round corners" :value="el.radius ?? 20" :max="200" unit="" @set="(n) => dye({ radius: n }, 'radius')" /></template>
				<Slide v-else label="Strength" :value="Math.round((el.opacity ?? 1) * 100)" :min="4" @set="(n) => dye({ opacity: n / 100 }, 'opacity')" />
			</template>
			<template v-else-if="tab === 'shape'">
				<div class="shapes"><button v-for="(n, k) in SHAPES" :key="k" type="button" :aria-label="n" :aria-pressed="el.shape === k" @click="dye({ shape: k })"><svg viewBox="0 0 40 40" aria-hidden="true" v-html="LOOKS[k]" />{{ n }}</button></div>
				<Slide v-if="['rect', 'ring'].includes(el.shape)" label="Round corners" :value="el.radius ?? 0" :max="200" unit="" @set="(n) => dye({ radius: n }, 'radius')" />
				<button type="button" class="switch" role="switch" :aria-checked="!!el.shadow" @click="dye({ shadow: !el.shadow })">Shadow</button>
			</template>
			<template v-else-if="tab === 'pic'"><Pictures where="pic" /><Slide label="Round corners" :value="el.radius ?? 0" :max="200" unit="" @set="(n) => dye({ radius: n }, 'radius')" /></template>
			<template v-else-if="tab === 'brand'">
				<p class="soft" style="margin: 0">The user's own logo and name appear here.</p>
				<div><button type="button" class="switch" role="switch" :aria-checked="el.showLogo !== false" @click="(el.showLogo === false || el.showName !== false) && dye({ showLogo: el.showLogo === false })">Logo</button><button type="button" class="switch line-top" role="switch" :aria-checked="el.showName !== false" @click="(el.showName === false || el.showLogo !== false) && dye({ showName: el.showName === false })">Name</button></div>
			</template>
			<template v-else-if="tab === 'place'">
				<div v-if="el.align"><div class="label">Line up</div><Seg class="full" label="Line up" :model-value="el.align" :options="[['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]" @update:model-value="dye({ align: $event })" /></div>
				<div v-if="el.type === 'text'"><div class="label">In its box</div><Seg class="full" label="In its box" :model-value="el.valign ?? 'top'" :options="[['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']]" @update:model-value="dye({ valign: $event })" /></div>
				<div class="two"><button type="button" class="btn" @click="dye({ x: (SIDE - el.w) / 2 })">Centre across</button><button type="button" class="btn" @click="dye({ y: (SIDE - el.h) / 2 })">Centre down</button><button type="button" class="btn" :disabled="place === desk.kit.elements.length - 1" @click="lift(1)">Forward</button><button type="button" class="btn" :disabled="!place" @click="lift(-1)">Back</button></div>
				<div class="nums"><label v-for="[k, n] in [['x', 'Left'], ['y', 'Top'], ['w', 'Width'], ['h', 'Height']]" :key="k"><span class="soft">{{ n }}</span><input type="number" class="field" :value="el[k]" @change="dye({ [k]: +$event.target.value || 0 }); $event.target.value = el[k]"></label></div>
			</template>
		</div>
	</div>
</template>

<script setup>
// The options for what is selected on the KitStage: a text, a shape, a picture, the brand, the background, or the whole template.
import { computed, h, ref } from 'vue'
import { add, chosen as el, cut, desk, dye, ground, has, lift, paint, pick, place, refine, twinPart, undo, upload } from '../maker'
import { ROLES, SHAPES, SIDE, nameOf } from '../sheet'
import Icon from './Icon.vue'
import Seg from './Seg.vue'
import Slide from './Slide.vue'
import Tints from './Tints.vue'
defineProps({ phone: Boolean })
const ASKS = ['Bolder headline', 'Calmer colours', 'Dark background', 'More space', 'Add a button']
const WORDS = [{ k: 'headline', n: 'Headline', icon: 'type' }, { k: 'subline', n: 'Second line', icon: 'type' }, { k: 'badge', n: 'Label', icon: 'tag' }, { k: 'detail', n: 'Date or place', icon: 'calendar' }, { k: 'cta', n: 'Button', icon: 'play' }, { k: 'brand', n: 'Logo and name', icon: 'brands' }]
const LOOKS = { rect: '<rect x="5" y="9" width="30" height="22" rx="4" fill="currentColor"/>', circle: '<circle cx="20" cy="20" r="14" fill="currentColor"/>', triangle: '<path d="M6 34V6l28 28z" fill="currentColor"/>', ring: '<rect x="6.5" y="9.500" width="27" height="21" rx="5" fill="none" stroke="currentColor" stroke-width="3"/>', dots: '<g fill="currentColor"><circle cx="10" cy="12" r="4"/><circle cx="26" cy="9" r="2.500"/><circle cx="20" cy="23" r="5"/><circle cx="33" cy="20" r="3"/><circle cx="9" cy="31" r="2.500"/><circle cx="31" cy="32" r="4"/></g>', cross: '<path d="M16 6h8v10h10v8H24v10h-8V24H6v-8h10z" fill="currentColor"/>', quote: '<path d="M7 27c0-9 4-14 10-15v5c-3 1-4 3-4 5h4v8H7zm15 0c0-9 4-14 10-15v5c-3 1-4 3-4 5h4v8H22z" fill="currentColor"/>' }
const tabs = computed(() => {
	const [ask, plus, back, parts, color, spot] = [['ask', 'Ask AI', 'wand'], ['add', 'Add', 'plus'], ['back', 'Background', 'drop'], ['parts', 'Parts', 'layers'], ['color', 'Colours', 'drop'], ['place', 'Place', 'crop']]
	return desk.sel === 'bg' ? [back] : !el.value ? [ask, plus, back, parts] : { text: [['words', 'Words', 'type'], color, spot], shape: [['shape', 'Shape', 'parts'], color, spot], picture: [['pic', 'Picture', 'image'], spot], brand: [['brand', 'Brand', 'brands'], spot] }[el.value.type]
})
const tab = computed(() => (tabs.value.some(([k]) => k === desk.tab) ? desk.tab : tabs.value[0][0]))
const order = computed(() => [...desk.kit.elements].reverse())
const bg = computed(() => desk.kit.background)
const kindOf = (type) => ground({ type, ...(type === 'picture' && !bg.value.scrim && { scrim: 0.7 }), ...(type === 'gradient' && !bg.value.color2 && { color2: 'secondary' }) })
/* A picture from this device, or one the AI draws from a few words. */
const wish = ref('')
const Pictures = ({ where }) => h('div', { class: 'pics' }, [
	h('label', { class: 'btn' }, [h(Icon, { name: 'upload', size: 18 }), desk.busy === 'picture' ? 'Adding…' : 'Upload a picture', h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', 'aria-label': 'Upload a picture', disabled: !!desk.busy, onChange: (e) => upload(e, where) })]),
	h('form', { class: 'draw', onSubmit: (e) => { e.preventDefault(); paint(wish.value) } }, [h('input', { class: 'field', 'aria-label': 'What should the picture show?', placeholder: 'Or describe one to draw', maxlength: 300, value: wish.value, onInput: (e) => { wish.value = e.target.value } }), h('button', { class: 'btn', disabled: !wish.value.trim() || !!desk.busy }, [h(Icon, { name: 'wand', size: 18 }), desk.busy === 'paint' ? 'Drawing…' : 'Draw'])])
])
Pictures.props = ['where']
</script>

<style scoped>
.now { display: flex; align-items: center; gap: 10px; min-height: 48px; } .now b { font-weight: 600; font-size: 17px; } .phone .now b { font-family: var(--display); font-size: 18px; font-weight: 700; } .now .end { display: inline-flex; gap: 2px; } .back { position: relative; flex: none; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 99px; background: #E3EBFF; color: #1237C4; display: flex; align-items: center; justify-content: center; cursor: pointer; } .back::after { content: ''; position: absolute; inset: -4px; } .bin { color: #C81E2F; }
.tabs { display: grid; grid-template-columns: repeat(var(--n), 1fr); margin-bottom: 18px; border-bottom: 1px solid #DDE5FA; } .tabs button { min-height: 58px; padding: 0; border: 0; background: none; color: #55607E; font-weight: 500; font-size: 13px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; cursor: pointer; } .tabs [aria-pressed="true"] { color: #1B43C9; box-shadow: inset 0 -2.5px 0 #2152F3; }
.line { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; font-weight: 600; } .line .soft { font-weight: 400; } .line-top { border-top: 1px solid #E3EBFF; } .note { margin: 8px 0 0; font-size: 14px; } textarea { resize: none; display: block; } .stack .label { font-size: 14px; font-weight: 600; }
.askbar { display: grid; gap: 10px; } .stack :deep(.chip) { background: #EAF0FF; border: 0; color: #1B2C6B; box-shadow: none; } .said { display: flex; align-items: center; gap: 10px; padding: 4px 4px 4px 14px; border-radius: 16px; background: #DDF7E9; color: #0B5636; font-size: 14px; line-height: 1.4; } .said .btn { color: inherit; } .idea { display: flex; align-items: center; gap: 12px; padding: 12px 12px 12px 14px; border-radius: 16px; background: #EAF0FF; font-size: 14px; line-height: 1.4; } .idea b, .idea .soft { display: block; } b { font-weight: 600; }
.ic { flex: none; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; border-radius: 15px; } .a { background: #DCE6FF; color: #1237C4; } .b { background: #FFE99A; color: #5C4300; } .c { background: #FFD9DF; color: #9C1238; } .d { background: #C9F2EA; color: #0A5A4C; }
.adds { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; } .adds button, .shapes button { min-height: 92px; padding: 10px 4px; border: 0; border-radius: 18px; background: #F1F5FF; color: #0D1533; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-size: 13px; font-weight: 600; cursor: pointer; transition: transform .25s cubic-bezier(.3, 1.8, .5, 1), background-color .2s; } .adds button:active:not(:disabled), .shapes button:active { transform: scale(.94); } .adds button:disabled { color: #55607E; cursor: default; } .adds button:disabled .ic { background: #DDF7E9; color: #0B6B43; }
.shapes { display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 8px; } .shapes button { min-height: 78px; gap: 4px; } .shapes svg { width: 34px; height: 34px; color: #2152F3; } .shapes [aria-pressed="true"] { background: #DCE6FF; box-shadow: inset 0 0 0 2px #2152F3; }
.parts { display: grid; grid-template-columns: minmax(0, 1fr); } .part .icon { width: 44px !important; flex: none; } .up { transform: rotate(-90deg); } .dn { transform: rotate(90deg); } .part { display: flex; align-items: center; } .part + .part { border-top: 1px solid #E3EBFF; } .open { flex: 1; min-width: 0; min-height: 62px; padding: 0; border: 0; background: none; color: #0D1533; display: flex; align-items: center; gap: 12px; font-size: 15px; line-height: 1.3; text-align: left; cursor: pointer; } .open b, .open .soft { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .open .soft { font-size: 13px; } .go-move { transition: transform .3s cubic-bezier(.2, .9, .3, 1); }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .nums { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; } .nums .soft { font-size: 13px; } .nums .field { padding: 8px; text-align: center; -moz-appearance: textfield; appearance: textfield; } .seg.full { width: 100%; display: flex; } .seg.full :deep(button) { flex: 1; }
.pics { display: grid; gap: 10px; } .pics :deep(.draw) { display: flex; gap: 8px; } .pics :deep(.draw .field) { flex: 1; min-width: 0; } .pics :deep(.btn) { flex: none; }
@media (prefers-reduced-motion: no-preference) { .in { animation: in .28s cubic-bezier(.2, .85, .25, 1); } @keyframes in { from { opacity: 0; transform: translateY(10px); } } } @media (prefers-reduced-motion: reduce) { .go-move, .adds button, .shapes button { transition: none; } }
</style>
