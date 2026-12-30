<template>
	<Web title="Audiences"><template #top><button type="button" class="btn main end" @click="box = {}"><Icon name="plus" :size="16" />New audience</button></template>
		<main class="wide"><p class="soft" style="margin: 0; font-size: 15px; max-width: 640px">The AI reads these notes when it designs a template or writes for a business of that kind. Users never see them.</p><LibState><div class="grid"><AudCard v-for="(a, i) in lib.audiences" :key="a.id" :a="a" :tone="i" @edit="box = a" /><button type="button" class="new" @click="box = {}"><Icon name="plus" :size="20" bold />New audience</button></div></LibState></main>
		<Transition name="rise"><AudBox v-if="box" :of="box" @close="box = null" /></Transition>
	</Web>
</template>

<script setup>
import { useAudience } from '../audience'
import { lib } from '../library'
import AudBox from '../parts/AudBox.vue'
import AudCard from '../parts/AudCard.vue'
import Icon from '../parts/Icon.vue'
import LibState from '../parts/LibState.vue'
import Web from '../parts/Web.vue'
const box = useAudience()
</script>

<style scoped>.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr)); gap: 16px; align-items: start; } .new { min-height: 120px; border: 2px dashed #8FA6E8; border-radius: 22px; background: none; color: #1B43C9; display: flex; align-items: center; justify-content: center; gap: 9px; font-size: 15px; font-weight: 600; cursor: pointer; } .new:hover { background: #EDF1FF; }</style>
