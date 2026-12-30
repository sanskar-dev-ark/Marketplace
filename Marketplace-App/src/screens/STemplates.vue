<template>
	<Web title="Templates"><template #top><a :href="`/admin/templates/new${a === 'all' ? '' : '?aud=' + a}`" class="btn main end"><Icon name="plus" :size="16" />New template</a></template>
		<div style="flex: 1; display: flex; flex-wrap: wrap"><section aria-label="Audiences" class="auds"><h2 style="padding: 6px 10px 8px">Audiences</h2><button v-for="x in [{ id: 'all', n: 'All templates' }, ...adm.auds]" :key="x.id" type="button" :aria-pressed="a === x.id" @click="a = x.id">{{ x.n }}<span class="soft end">{{ inside(x.id).length }}</span></button><button type="button" class="blue" @click="edit()"><Icon name="plus" :size="16" />New audience</button></section>
			<main style="flex: 1 1 520px; min-width: 0; padding: 20px clamp(16px, 2.5vw, 28px) 40px; box-sizing: border-box"><div v-if="who" class="card" style="display: flex; align-items: center; gap: 14px; padding: 14px 16px; margin-bottom: 20px"><div class="grow"><b>{{ who.n }}</b><div class="soft">{{ who.note }}</div></div><button type="button" class="btn" @click="edit(who)">Edit audience</button></div>
				<div class="grid"><a v-for="t in inside(a)" :key="t.id" :href="`/admin/templates/new?id=${t.id}`"><Design :d="designOf(t)" :label="t.name" square style="width: 100%; border-radius: 12px" /><span style="display: block; margin: 9px 0 5px; font-weight: 500">{{ t.name }}</span><span style="display: flex; align-items: center; gap: 8px"><span class="tag" :class="{ done: t.st === 'pub' }"><Icon :name="t.st === 'pub' ? 'check' : 'pen'" :size="13" bold />{{ t.st === 'pub' ? 'Published' : 'Draft' }}</span><span v-if="t.posts" class="soft">{{ t.posts }} posts</span></span></a></div><p v-if="!inside(a).length" class="none">No templates for this audience yet.</p></main></div>
		<Box v-if="box" :title="box.id ? 'Edit audience' : 'New audience'" @close="box = null"><form class="stack" style="gap: 14px" @submit.prevent="save"><div><label class="label" for="an">Name</label><input id="an" v-model="box.n" class="field" maxlength="30" placeholder="For example, Cafés"></div><div><label class="label" for="ao">Who they are and how to speak to them</label><textarea id="ao" v-model="box.note" class="field" rows="3" maxlength="200" /></div><button class="btn main" :disabled="!box.n.trim()">Save audience</button></form></Box>
	</Web>
</template>

<script setup>
import { computed, ref } from 'vue'
import { adm, change, designOf } from '../admin'
import { newId } from '../store'
import Box from '../parts/Box.vue'
import Design from '../parts/Design.vue'
import Icon from '../parts/Icon.vue'
import Web from '../parts/Web.vue'
const a = ref('all'), box = ref(null)
const inside = (id) => adm.tpl.filter((t) => id === 'all' || t.aud === id)
const who = computed(() => adm.auds.find((x) => x.id === a.value))
const edit = (x) => { box.value = x ? { ...x } : { id: '', n: '', note: '' } }
function save() {
	const x = { ...box.value, n: box.value.n.trim(), note: box.value.note.trim() }
	change('auds', `${x.n} is saved`, `${x.id ? 'changed' : 'added'} the audience ${x.n}`, () => { if (x.id) Object.assign(adm.auds.find((y) => y.id === x.id), x); else { x.id = newId(); adm.auds.push(x) } })
	a.value = x.id
	box.value = null
}
</script>

<style scoped>b { font-weight: 600; } .auds { flex: 0 1 240px; min-width: 210px; box-sizing: border-box; background: #fff; border-right: 1px solid #E3E4E9; padding: 12px 10px; display: flex; flex-direction: column; gap: 2px; } .auds button { min-height: 42px; display: flex; align-items: center; gap: 8px; padding: 0 10px; border: 0; border-radius: 9px; background: none; color: #101114; font-size: 14px; font-weight: 500; text-align: left; cursor: pointer; } .auds [aria-pressed="true"] { background: #EDF1FF; } .auds .blue { color: #1B43C9; } .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 24px 18px; }</style>
