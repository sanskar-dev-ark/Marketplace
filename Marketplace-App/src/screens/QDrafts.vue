<template><Phone title="Drafts" back="/calendar"><template #top><a href="/new" class="btn main icon" aria-label="New post"><Icon name="plus" :size="22" bold /></a></template><DraftList phone /><Tip v-if="drafts.length" id="drafts">Swipe right to schedule, left to delete.</Tip></Phone></template>

<script setup>
import { drafts } from '../drafts'
import DraftList from '../parts/DraftList.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
</script>
