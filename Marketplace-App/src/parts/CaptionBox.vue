<template>
	<div>
		<div class="head" style="margin-top: 0; margin-bottom: 8px"><h2>Caption</h2><button type="button" class="btn quiet blue" style="padding: 0 4px" @click="rewrite"><Icon name="wand" :size="15" />Rewrite</button></div>
		<textarea class="field" aria-label="Caption" rows="5" maxlength="500" :value="draft.caption" style="resize: vertical; display: block" @input="put({ caption: $event.target.value })" />
		<div v-if="draft.caption.length > 400" class="soft" style="margin-top: 6px; text-align: right; font-size: 13px">{{ draft.caption.length }} of 500</div>
	</div>
</template>

<script setup>
import { draft, put, rewrite } from '../editor'
import Icon from './Icon.vue'
</script>
