<template>
	<Web title="New post"><template #top><Seg v-model="s.type" label="Kind of post" :options="[['pic', 'Picture'], ['video', 'Video'], ['reel', 'Reel'], ['story', 'Story']]" /></template><main style="padding: clamp(20px, 3vw, 36px) clamp(16px, 2.5vw, 28px) 40px; box-sizing: border-box; width: 100%; max-width: 1160px; margin: 0 auto"><CreateBox /></main></Web>
</template>

<script setup>
import { s } from '../create'
import CreateBox from '../parts/CreateBox.vue'
import Seg from '../parts/Seg.vue'
import Web from '../parts/Web.vue'
</script>
