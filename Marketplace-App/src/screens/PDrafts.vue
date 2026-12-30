<template><Web title="Drafts"><template #top><span class="soft">{{ drafts.length }} saved</span><a href="/new" class="btn main end"><Icon name="plus" :size="16" />New post</a></template><main class="wide"><DraftList /></main></Web></template>

<script setup>
import { drafts } from '../drafts'
import DraftList from '../parts/DraftList.vue'
import Icon from '../parts/Icon.vue'
import Web from '../parts/Web.vue'
</script>
