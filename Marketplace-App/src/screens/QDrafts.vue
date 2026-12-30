<template><Phone title="Drafts" back="/calendar"><template #top><a href="/new" class="btn main icon" aria-label="New post"><Icon name="plus" :size="22" /></a></template><DraftList /></Phone></template>

<script setup>
import DraftList from '../parts/DraftList.vue'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
</script>
