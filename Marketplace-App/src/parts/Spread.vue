<template><div class="card bars"><a v-for="r in spread" :key="r.id" :href="`/admin/templates?aud=${r.id}`"><span class="lead"><b>{{ r.name }}</b><span class="soft">{{ r.live }} live{{ r.draft ? `, ${r.draft} draft${r.draft === 1 ? '' : 's'}` : '' }}</span></span><span class="track" aria-hidden="true"><i v-if="r.live" v-fill="'width'" :style="{ width: r.a + '%' }" /><i v-if="r.draft" v-fill="'width'" class="draft" :style="{ width: r.b + '%' }" /></span></a></div></template>

<script setup>
// How the templates are spread over the audiences: solid is live, striped is still a draft.
import { spread } from '../overview'
</script>

<style scoped>.bars { padding: 6px 16px 10px; } a { display: block; padding: 11px 0; } .lead { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; } b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .soft { flex: none; font-size: 14px; } .track { display: flex; gap: 2px; height: 10px; margin-top: 7px; border-radius: 9px; overflow: hidden; background: #E3EBFF; } i { display: block; height: 100%; background: linear-gradient(90deg, #7FA6FF, #2152F3); } .draft { background: repeating-linear-gradient(115deg, #8FA9F2 0 4px, #C6D4FB 4px 8px); }</style>
