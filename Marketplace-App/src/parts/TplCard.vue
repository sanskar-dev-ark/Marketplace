<template>
	<article class="tpl" :class="{ off: !t.live }">
		<a :href="`/admin/template?id=${t.id}`" :aria-label="`Edit ${t.name}, ${t.live ? 'live' : 'draft'}`"><Design :data-art="'t' + t.id" :d="d" :brand="look" :label="t.name" square class="art" /></a>
		<div class="line"><div class="grow"><b>{{ t.name }}</b><span class="soft">{{ forWhom(t.aud) }}</span><span class="state" :class="{ live: t.live }"><i />{{ t.live ? 'Live' : 'Draft' }}</span></div><button type="button" class="more" :aria-label="`More for ${t.name}`" @click="$emit('more')"><Icon name="more" :size="20" /></button></div>
	</article>
</template>

<script setup>
// A template in a list: how it looks, whether users see it, and who it is for.
import { computed } from 'vue'
import { showKit } from '../design'
import { forWhom, look } from '../library'
import Design from './Design.vue'
import Icon from './Icon.vue'
const props = defineProps({ t: { type: Object, required: true } })
defineEmits(['more'])
const d = computed(() => showKit(props.t.kit))
</script>

<style scoped>
.tpl { min-width: 0; padding: 8px 8px 10px; border-radius: 22px; background: #fff; box-shadow: 0 1px 2px rgba(18,55,196,.06), 0 10px 26px -14px rgba(18,55,196,.28); transition: transform .25s cubic-bezier(.3, 1.45, .5, 1), box-shadow .25s; }
a { position: relative; display: block; } .art { width: 100%; border-radius: 16px; } a:active { transform: scale(.98); } .off .art { opacity: .82; }
.state { display: inline-flex; align-items: center; gap: 6px; margin-top: 5px; padding: 3px 10px 3px 8px; border-radius: 99px; background: #FFF3C9; color: #5C4300; font-size: 13px; line-height: 1.3; font-weight: 600; } .state i { width: 8px; height: 8px; border-radius: 9px; background: #E0A100; } .state.live { background: #DDF7E9; color: #0B5636; } .state.live i { background: #12B76A; }
.line { display: flex; align-items: flex-start; gap: 4px; padding: 9px 0 0 6px; line-height: 1.3; } b { display: block; font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .grow .soft { display: block; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.more { flex: none; width: 44px; height: 44px; margin: -4px -4px -6px 0; padding: 0; border: 0; border-radius: 99px; background: none; color: #434F78; display: flex; align-items: center; justify-content: center; cursor: pointer; } .more:active { background: #E3EBFF; }
@media (hover: hover) { .tpl:hover { transform: translateY(-3px); box-shadow: 0 22px 40px -22px rgba(18,55,196,.5); } .more:hover { background: #EDF1FF; } }
@media (prefers-reduced-motion: no-preference) { .live i { animation: beat 2.6s ease-out infinite; } @keyframes beat { from { box-shadow: 0 0 0 0 rgba(18,183,106,.55); } 60%, to { box-shadow: 0 0 0 7px rgba(18,183,106,0); } } } @media (prefers-reduced-motion: reduce) { .tpl { transition: none; } }
</style>
