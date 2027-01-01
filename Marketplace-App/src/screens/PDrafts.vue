<template><Web title="Drafts"><template #top><span class="soft">{{ drafts.length }} saved</span></template><main class="wide"><DraftList /></main></Web></template>

<script setup>
import { drafts } from '../drafts'
import DraftList from '../parts/DraftList.vue'
import Web from '../parts/Web.vue'
</script>
