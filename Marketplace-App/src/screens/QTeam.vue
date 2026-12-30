<template>
	<Phone title="Team" back="/menu"><TeamList ref="list" phone :invite="useRoute().path === '/team/invite'" /><button type="button" class="btn main all" @click="list.add()"><Icon name="plus" :size="20" />Invite a person</button></Phone>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import Icon from '../parts/Icon.vue'
import Phone from '../parts/Phone.vue'
import TeamList from '../parts/TeamList.vue'
const list = ref()
</script>
