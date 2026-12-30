<template>
	<div class="u q">
		<div class="wall" aria-hidden="true"><div class="glow" /><div v-for="(col, k) in WALL" :key="k" class="col" :class="{ up: k }"><svg v-for="name in col" :key="name" viewBox="0 0 400 400"><Art :name="name" /></svg></div></div>
		<main class="say">
			<span class="logo"><img src="/icon.svg" alt="" width="26" height="26">Marketplace</span>
			<h1><span v-for="(w, i) in 'Social posts in your own brand'.split(' ')" :key="i" :class="{ hot: i > 2 }" :style="{ animationDelay: 180 + i * 60 + 'ms' }">{{ w }}&nbsp;</span></h1>
			<p>Make and publish everywhere, then see what works.</p>
			<a href="/signup" class="btn main all start">Get started<Icon name="next" :size="20" bold /></a>
			<a href="/login" class="btn all" style="margin-top: 10px; min-height: 54px">I have an account</a>
		</main>
	</div>
</template>

<script setup>
import Art from '../parts/Art.vue'
import Icon from '../parts/Icon.vue'
const WALL = [['6-am-club-weekdays-pulse-gym-3a43', 'bring-a-friend-northside-clu-f165', 'apply-today-we-are-hiring-a-6f65', 'new-year-hours-thu-31-8-to-2-316d'], ['new-in-linen-fern-field-e1f8', 'doors-open-at-7-every-weekda-e37c', 'plant-swap-saturday-from-10-3d59', 'which-class-should-we-add-sa-99e4']]
</script>

<style scoped>
.wall { position: relative; flex: 1; min-height: 0; overflow: hidden; display: flex; gap: 14px; padding: 0 14px; background: #2152F3; } .wall .glow { mask-image: none; -webkit-mask-image: none; }
.col { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; transform: translateY(-20px); } .col.up { transform: translateY(-210px); } .col svg { flex: none; display: block; width: 100%; aspect-ratio: 1; border-radius: 24px; box-shadow: 0 18px 30px -18px rgba(4,14,66,.8); }
.say { position: relative; flex: none; margin-top: -30px; padding: 28px 24px max(30px, env(safe-area-inset-bottom)); border-radius: 34px 34px 0 0; background: #fff; } .logo { display: inline-flex; align-items: center; gap: 9px; font-size: 17px; font-weight: 700; letter-spacing: -.02em; }
h1 { margin: 16px 0 10px; font-size: 38px; line-height: 1.04; font-weight: 800; letter-spacing: -.045em; } h1 span { display: inline-block; } .hot { color: #2152F3; } p { margin: 0 0 24px; font-size: 17px; line-height: 1.45; color: #55607E; } .start { position: relative; min-height: 58px; font-size: 17px; overflow: hidden; }
@media (prefers-reduced-motion: no-preference) {
	.col { animation: down 26s ease-in-out infinite alternate; } .col.up { animation-name: up; } @keyframes down { to { transform: translateY(-230px); } } @keyframes up { to { transform: translateY(-16px); } }
	.say { animation: come .7s cubic-bezier(.2, .9, .25, 1) backwards; } @keyframes come { from { transform: translateY(60%); } } h1 span { animation: word .55s cubic-bezier(.3, 1.4, .5, 1) backwards; } @keyframes word { from { opacity: 0; transform: translateY(24px) rotate(5deg); } }
	.start::after { content: ''; position: absolute; top: 0; bottom: 0; left: -40%; width: 30%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent); animation: gleam 4.2s 1.4s ease-in-out infinite; } @keyframes gleam { 35%, 100% { left: 130%; } }
}
</style>
