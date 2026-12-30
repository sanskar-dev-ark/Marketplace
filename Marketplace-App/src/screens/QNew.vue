<template>
	<Phone title="Create"><Seg v-model="s.type" label="Kind of post" :options="[['pic', 'Picture'], ['video', 'Video'], ['reel', 'Reel'], ['story', 'Story']]" style="margin-bottom: 14px" /><CreateBox phone /></Phone>
</template>

<script setup>
import { s } from '../create'
import CreateBox from '../parts/CreateBox.vue'
import Phone from '../parts/Phone.vue'
import Seg from '../parts/Seg.vue'
</script>
