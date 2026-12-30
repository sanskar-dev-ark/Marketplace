<template>
	<Web title="Team"><template #top><span class="soft">{{ db.team.length }} {{ db.team.length === 1 ? 'person' : 'people' }}</span><button type="button" class="btn main end" @click="list.add()"><Icon name="plus" :size="16" />Invite a person</button></template><main style="padding: 28px clamp(16px, 2.5vw, 28px); width: 100%; max-width: 860px; margin: 0 auto; box-sizing: border-box"><TeamList ref="list" :invite="useRoute().path === '/team/invite'" /></main></Web>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { db } from '../store'
import Icon from '../parts/Icon.vue'
import TeamList from '../parts/TeamList.vue'
import Web from '../parts/Web.vue'
const list = ref()
</script>
