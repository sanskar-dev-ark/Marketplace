<template><span class="tag" :class="{ done: s === 'done', err: s === 'err' }"><Icon :name="{ sched: 'clock', now: 'send', draft: 'pen', err: 'close', done: 'check' }[s]" :size="13" bold />{{ s === 'err' && where ? `Failed on ${where}` : STATUS[s] }}</span></template>

<script setup>
import { computed } from 'vue'
import { NETWORK, STATUS, statusOf } from '../store'
import Icon from './Icon.vue'
const props = defineProps({ post: Object })
const s = computed(() => statusOf(props.post))
const where = computed(() => Object.entries(props.post.results ?? {}).filter(([, r]) => r.status === 'failed').map(([n]) => NETWORK[n]).join(', '))
</script>
