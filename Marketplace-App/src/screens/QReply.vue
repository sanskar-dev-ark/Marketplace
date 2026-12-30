<template>
	<Phone :title="c?.who ?? 'Reply'" back="/comments">
		<template v-if="c">
			<component :is="postById(c.post) ? 'a' : 'div'" :href="`/results/post?id=${c.post}`" class="card" style="display: flex; align-items: center; gap: 14px; padding: 11px 16px 11px 11px"><CommentPic :c="c" :size="56" plain /><span class="grow" style="font-weight: 500; line-height: 1.35">{{ about(c) }}</span><Net :n="c.net" :size="24" /></component>
			<div class="card says" style="margin: 22px 40px 0 0; padding: 14px 18px; border-radius: 6px 24px 24px; font-size: 17px"><Stars v-if="c.stars" :n="c.stars" />{{ c.text }}</div>
			<Transition name="said" appear><div v-if="c.state === 'ans'" role="status" class="mine">{{ c.reply }}</div></Transition>
		</template><p v-else class="none">This comment is not here any more.</p>
		<template v-if="c && can('reply')" #foot>
			<template v-if="c.state === 'new'"><div style="display: flex; align-items: center; justify-content: space-between"><label for="rr" style="font-size: 15px; font-weight: 500">Suggested reply</label><button type="button" class="btn quiet blue" style="min-height: 44px; padding: 0" @click="another(c)"><Icon name="wand" :size="17" />Another</button></div><textarea id="rr" v-model="c.reply" rows="3" maxlength="500" class="field" style="display: block; resize: none" /><div style="display: flex; gap: 10px; margin-top: 12px"><button v-if="c.net !== 'g'" type="button" class="btn" @click="hide(c)">Hide</button><button type="button" class="btn main grow" @click="answer(c)"><Icon name="send" />Save reply</button></div></template>
			<div v-else style="display: flex; gap: 10px"><button type="button" class="btn grow" @click="show(c)">{{ c.state === 'hid' ? 'Show again' : 'Change reply' }}</button><a href="/comments" class="btn main grow">Back to comments</a></div>
		</template>
	</Phone>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { about, another, answer, hide, show } from '../comments'
import { can, db, fresh, postById } from '../store'
import CommentPic from '../parts/CommentPic.vue'
import Icon from '../parts/Icon.vue'
import Net from '../parts/Net.vue'
import Phone from '../parts/Phone.vue'
import Stars from '../parts/Stars.vue'
const id = useRoute().query.id ?? fresh.value[0]?.id
const c = computed(() => db.comments.find((x) => x.id === id))
</script>

<style scoped>
.says { transform-origin: 0 0; } .mine { margin: 14px 0 0 40px; padding: 14px 18px; border-radius: 24px 6px 24px 24px; background: linear-gradient(160deg, #3A69FF, #2152F3 60%); color: #fff; font-size: 17px; transform-origin: 100% 0; box-shadow: 0 12px 24px -14px rgba(33,82,243,.8); }
.said-enter-active { transition: opacity .25s, transform .45s cubic-bezier(.3, 1.5, .5, 1); } .said-enter-from { opacity: 0; transform: scale(.6) translateY(30px); } @media (prefers-reduced-motion: reduce) { .said-enter-active { transition: none; } }
</style>
