<template><Phone title="Drafts" back="/calendar"><template #top><a href="/new" class="btn main icon" aria-label="New post"><Icon name="plus" :size="22" bold /></a></template><template #hero><p style="margin: 0; font: 700 26px/1.18 var(--display); letter-spacing: -.03em">{{ drafts.length ? `${drafts.length} idea${drafts.length === 1 ? '' : 's'} waiting to go out` : 'No drafts right now' }}</p></template><DraftList phone /><p v-if="drafts.length" class="soft" style="font-size: 14px">Swipe right to schedule, left to delete.</p></Phone></template>

<script setup>
import { drafts } from '../drafts'
import DraftList from '../parts/DraftList.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
</script>
