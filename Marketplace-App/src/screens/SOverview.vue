<template>
	<Web title="Overview"><template #top><a href="/admin/new" class="btn main end"><Icon name="wand" :size="16" />Design a template</a></template>
		<main class="wide">
			<section class="hero"><i class="glow" aria-hidden="true" /><div class="grow"><p>{{ hello }}, {{ adm.me.name.split(' ')[0] }}</p><h2>{{ !lib.ready ? 'Opening the library' : live.length ? `${live.length} template${live.length === 1 ? '' : 's'} live for users` : 'Nothing is live yet' }}</h2><div class="sums"><a v-for="x in sums" :key="x.label" :href="x.to"><b><Num :v="x.n" /></b>{{ x.label }}</a></div></div><Fan v-if="fresh.length" :of="fresh" class="fan" /></section>
			<LibState><div class="cols"><div class="col">
				<section v-if="waiting.length" aria-label="Drafts"><div class="head"><h2>Drafts to finish</h2><a href="/admin/templates?show=draft" class="blue">See all</a></div><div class="rows"><DraftRow v-for="t in waiting.slice(0, 4)" :key="t.id" :t="t" /></div></section>
				<section aria-label="What users see"><div class="head"><h2>What users see</h2><a href="/admin/templates?show=live" class="blue">See all</a></div><div v-if="fresh.length" class="grid"><TplCard v-for="t in fresh.slice(0, 8)" :key="t.id" :t="t" @more="more = t" /></div><p v-else class="card none">Publish a template, and it shows up here.</p></section></div>
				<div class="col side"><section aria-label="To do"><div class="head"><h2>Worth doing next</h2></div><Advice /></section><section aria-label="Templates by audience"><div class="head"><h2>Templates by audience</h2></div><Spread /></section></div></div></LibState>
		</main><TplMenu :t="more" @close="more = null" />
	</Web>
</template>

<script setup>
import { ref } from 'vue'
import { adm } from '../admin'
import { lib, live, loadLibrary } from '../library'
import { fresh, hello, sums, waiting } from '../overview'
import Advice from '../parts/Advice.vue'
import DraftRow from '../parts/DraftRow.vue'
import Fan from '../parts/Fan.vue'
import Icon from '../parts/Icon.vue'
import LibState from '../parts/LibState.vue'
import Num from '../parts/Num.vue'
import Spread from '../parts/Spread.vue'
import TplCard from '../parts/TplCard.vue'
import TplMenu from '../parts/TplMenu.vue'
import Web from '../parts/Web.vue'
const more = ref(null)
loadLibrary()
</script>

<style scoped>
.hero { position: relative; overflow: hidden; display: flex; align-items: center; gap: 24px; padding: 26px 40px 26px 30px; border-radius: 26px; background: linear-gradient(160deg, #2152F3 30%, #1237C4); color: #fff; } .glow { position: absolute; right: -80px; top: -140px; width: 420px; height: 420px; border-radius: 50%; background: radial-gradient(circle, rgba(122,170,255,.7), transparent 68%); } .hero p { margin: 0; color: #DCE6FF; font-size: 15px; } .hero h2 { margin: 2px 0 18px; font: 700 31px/1.15 var(--display); letter-spacing: -.03em; } .grow { position: relative; }
.sums { display: inline-grid; grid-template-columns: repeat(3, minmax(104px, 1fr)); padding: 11px 0; border-radius: 20px; background: rgba(9,30,120,.34); text-align: center; } .sums a { color: #DCE6FF; } .sums a + a { border-left: 1px solid rgba(255,255,255,.18); } .sums b { display: block; font: 700 25px/1.2 var(--display); color: #fff; } .fan { margin: 6px 26px 0 0; transform: scale(1.14); }
.cols { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 24px; } .col { flex: 2.1 1 460px; min-width: 0; display: grid; gap: 22px; } .side { flex: 1 1 300px; } .head { margin-bottom: 8px; } .rows { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr)); gap: 12px; } .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(178px, 1fr)); gap: 16px; }
</style>
