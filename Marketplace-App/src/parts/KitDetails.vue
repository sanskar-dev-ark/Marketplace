<template>
	<div class="details">
		<div><label class="label" for="dn">Name</label><input id="dn" v-model="desk.name" class="field" maxlength="80" :placeholder="titled"></div>
		<div><div class="label">Who is it for?</div><div class="chips"><button v-for="a in [{ id: 0, name: 'Everyone' }, ...lib.audiences]" :key="a.id" type="button" class="chip" :aria-pressed="desk.aud === a.id" @click="desk.aud = a.id">{{ a.name }}</button></div></div>
		<div><label class="label" for="dt">Kind</label><div class="chips"><button v-for="k in kinds.slice(0, 9)" :key="k" type="button" class="chip" :aria-pressed="desk.type === k" @click="desk.type = desk.type === k ? '' : k">{{ k }}</button></div><input id="dt" v-model="desk.type" class="field" style="margin-top: 10px" maxlength="60" placeholder="Or a kind of your own"></div>
		<div><label class="label" for="do">Note for the team</label><textarea id="do" v-model="desk.note" class="field" rows="2" maxlength="300" placeholder="When should this be used?" /></div>
		<slot />
	</div>
</template>

<script setup>
// What a template is called, who it is for and what kind it is.
import { kinds, lib } from '../library'
import { desk, titled } from '../maker'
</script>

<style scoped>.details { display: grid; gap: 20px; } textarea { resize: none; } .chip { background: #EAF0FF !important; border: 0; color: #1B2C6B; box-shadow: none !important; transition: background-color .2s, color .2s, transform .22s; } .chip[aria-pressed="true"] { background: #2152F3 !important; color: #fff; }</style>
