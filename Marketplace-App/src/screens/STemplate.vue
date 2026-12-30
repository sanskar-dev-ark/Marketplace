<template>
	<Web :title="old ? 'Edit template' : 'New template'" back="/admin/templates"><template #top><span class="tag" :class="{ done: st === 'pub' }"><Icon :name="st === 'pub' ? 'check' : 'pen'" :size="13" bold />{{ st === 'pub' ? 'Published' : 'Draft' }}</span><div class="end" style="display: flex; gap: 10px"><button v-if="old?.d" type="button" class="btn bad" @click="drop">Delete</button><button v-if="st === 'pub'" type="button" class="btn" @click="keep('draft')">Withdraw</button><button v-else type="button" class="btn" @click="keep('draft', true)">Save draft</button><button type="button" class="btn main" @click="keep('pub')">{{ st === 'pub' ? 'Save and publish' : 'Publish template' }}</button></div></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><section class="stack side1"><div><label class="label" for="tn">Name</label><input id="tn" v-model="name" class="field" maxlength="50" :placeholder="titleOf(d)"></div><div><label class="label" for="ta">Audience</label><select id="ta" v-model="aud" class="field"><option value="all">Everyone</option><option v-for="a in adm.auds" :key="a.id" :value="a.id">{{ a.n }}</option></select></div>
			<div><label class="label" for="td">Describe the template</label><textarea id="td" v-model="text" rows="4" maxlength="400" class="field" style="display: block; resize: vertical" /></div><button type="button" class="btn" @click="more"><Icon name="wand" :size="16" />Draft 4 {{ made.length ? 'more' : 'designs' }}</button>
			<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px"><button v-for="(x, i) in made" :key="i" type="button" class="pick" :aria-label="`Design ${i + 1}`" :aria-pressed="at === i" @click="at = i; d = { ...x }; note = ''"><Design :d="x" style="width: 100%; border-radius: 8px" /></button></div></section>
			<main class="mid"><Stage :key="at + (old?.id ?? '')" :d="d" :edit="edit" style="max-width: 480px" @photo="photo" />
				<div style="width: 100%; max-width: 480px" class="stack"><form style="display: flex; gap: 8px" @submit.prevent="ask"><input v-model="wish" class="field" style="flex: 1; min-width: 0" aria-label="Ask for a change" placeholder="Ask for a change, such as: blue background"><button class="btn"><Icon name="wand" :size="16" />Change</button></form><div v-if="note" role="status" class="soft">{{ note }}</div></div></main>
			<aside class="side2"><h2>Users can change</h2><button v-for="[k, n] in [['txt', 'Text'], ['pic', 'Picture'], ['col', 'Colours'], ['lay', 'Layout']]" :key="k" type="button" role="switch" class="switch" :aria-checked="can[k]" style="border-bottom: 1px solid #E3E4E9" @click="can[k] = !can[k]">{{ n }}</button>
				<h2 style="margin: 26px 0 10px">Publish to</h2><div role="radiogroup" aria-label="Publish to" style="display: grid; gap: 8px"><button v-for="[k, n] in [['all', 'Every user'], ['aud', audience(aud)], ['some', 'Chosen users']].filter(([x]) => x !== 'aud' || aud !== 'all')" :key="k" type="button" role="radio" class="radio" :aria-checked="to === k" @click="to = k"><i />{{ n }}</button></div>
				<div v-if="to === 'some'" style="margin-top: 10px"><label v-for="u in users" :key="u.id" style="display: flex; align-items: center; gap: 10px; min-height: 38px"><input v-model="some" type="checkbox" :value="u.id">{{ u.n }}</label></div></aside></div>
	</Web>
</template>

<script setup>
import { onBeforeUnmount, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { oops, say } from '../actions'
import { adm, audience, change, designOf, users } from '../admin'
import { ask as question, leaving } from '../confirm'
import { designsFor } from '../create'
import { brandColors, fitted, titleOf } from '../design'
import { changeFor } from '../editor'
import { readPicture } from '../images'
import { go } from '../router'
import { brandOf, copy, newId } from '../store'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Stage from '../parts/Stage.vue'
import Web from '../parts/Web.vue'
const query = useRoute().query
const old = ref(adm.tpl.find((t) => t.id === query.id))
const text = ref(old.value ? '' : 'An open mic night, with a big headline'), name = ref(old.value?.name ?? ''), aud = ref(old.value?.aud ?? query.aud ?? 'food'), to = ref(old.value?.to ?? 'aud'), some = ref([...(old.value?.some ?? [])]), st = ref(old.value?.st ?? 'draft')
const made = ref(old.value ? [] : designsFor(text.value, 4)), at = ref(old.value ? -1 : 0), wish = ref(''), note = ref('')
const d = ref(old.value ? copy(designOf(old.value)) : { ...made.value[0] })
const can = reactive({ txt: true, pic: true, col: !!old.value?.key, lay: !!old.value?.key, ...old.value?.d?.can })
let seed = 0
const edit = (o) => { Object.assign(d.value, fitted(d.value, o)); return true }
async function photo(event) { const file = event.target.files[0]; event.target.value = ''; if (file) try { edit({ ph: await readPicture(file) }) } catch (error) { oops(error) } }
// Leaving with changes asks first, as the post editor does.
const now = () => JSON.stringify([name.value, aud.value, to.value, some.value, d.value, can])
let saved = now()
const before = leaving.ask
leaving.ask = async (page, from) => {
	if (from.path !== '/admin/templates/new' || saved === now()) return true
	const live = st.value === 'pub'
	const answer = await question({ tone: 'save', icon: 'templates', title: live ? 'Save your changes?' : 'Save this template as a draft?', post: { design: copy(d.value), title: name.value.trim() || titleOf(d.value) || 'New template' }, text: (live ? 'The template stays published with your changes. If you delete them, it stays as it is now.' : old.value ? 'If you delete your changes, the template stays as you last saved it.' : 'It is not saved yet. If you delete it, it is gone.') + (page.path === '/login' ? ' You will then be logged out.' : ''), buttons: [{ id: 'keep', label: live ? 'Save changes' : 'Save as draft', icon: 'check' }, { id: 'delete', label: old.value ? 'Delete changes' : 'Delete', icon: 'trash', bad: true }] })
	return answer === 'keep' ? keep(st.value, true) === true : answer === 'delete'
}
leaving.ask.busy = () => saved !== now()
onBeforeUnmount(() => { leaving.ask = before })
function more() { if (!text.value.trim()) return say('Describe the template first.', null, true); made.value = designsFor(text.value, 4, made.value.length ? ++seed : seed); at.value = 0; d.value = { ...made.value[0] } }
function ask() { if (!wish.value.trim()) return; const { bg, tx, ac } = brandColors(brandOf()); const o = changeFor(wish.value, d.value, [bg, tx, ac], d.value.base); if (o) { edit(o); wish.value = ''; note.value = 'Changed.' } else note.value = 'Try a colour, a font, “bigger text”, “centre it” or “headline to …”.' }
function keep(state, stay) {
	if (state === 'pub' && to.value === 'some' && !some.value.length) return say('Choose at least one user.', null, true)
	const title = name.value.trim() || titleOf(d.value) || 'New template'
	const x = { name: title, aud: aud.value, to: to.value, some: [...some.value], st: state, d: { ...copy(d.value), can: { ...can } } }
	const word = state === 'pub' ? 'published' : st.value === 'pub' ? 'withdrawn' : 'saved as a draft'
	const known = old.value && adm.tpl.find((t) => t.id === old.value.id)
	change('tpl', `“${title}” is ${word}`, `${word === 'withdrawn' ? 'withdrew' : state === 'pub' ? 'published' : 'saved'} “${title}”`, () => { if (known) Object.assign(known, x); else { adm.tpl.unshift({ id: newId(), group: 'new', posts: 0, ...x }); old.value = adm.tpl[0] } })
	st.value = state
	saved = now()
	if (!stay) go('/admin/templates')
	return true
}
const drop = () => { saved = now(); const { id, name: n } = old.value; change('tpl', `“${n}” is deleted`, `deleted “${n}”`, () => { adm.tpl = adm.tpl.filter((t) => t.id !== id) }); go('/admin/templates') }
</script>

<style scoped>.side1 { flex: 0 1 320px; min-width: 280px; box-sizing: border-box; background: #fff; border-right: 1px solid #E3E4E9; padding: 20px; gap: 16px; } .mid { flex: 1 1 400px; min-width: 0; background: #ECEEF3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 28px 20px; box-sizing: border-box; } .side2 { flex: 0 1 300px; min-width: 270px; box-sizing: border-box; background: #fff; border-left: 1px solid #E3E4E9; padding: 20px; } .pick { padding: 3px; border: 3px solid transparent; border-radius: 13px; background: none; cursor: pointer; } .pick[aria-pressed="true"] { border-color: #2152F3; }
.radio { min-height: 46px; display: flex; align-items: center; gap: 10px; padding: 0 12px; border: 1px solid #B4B8C2; border-radius: 10px; background: #fff; color: #101114; font-size: 14px; font-weight: 500; cursor: pointer; } .radio i { width: 18px; height: 18px; box-sizing: border-box; border: 1.5px solid #8E929D; border-radius: 99px; } .radio[aria-checked="true"] { border-color: #2152F3; box-shadow: 0 0 0 1px #2152F3; } .radio[aria-checked="true"] i { border: 6px solid #2152F3; }</style>
