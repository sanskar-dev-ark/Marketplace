<template>
	<div class="u page">
		<div class="wall" aria-hidden="true"><div v-for="(row, k) in WALL" :key="k" class="row" :class="{ back: k % 2 }" :style="{ '--t': [120, 140][k] + 's' }"><svg v-for="(name, i) in [...row, ...row]" :key="i" viewBox="0 0 400 400"><Art :name="name" /></svg></div></div>
		<div class="shade" aria-hidden="true" />
		<main class="say">
			<a href="/" class="logo"><img src="/icon.svg" alt="" width="28" height="28">Marketplace</a>
			<h1><span v-for="(w, i) in 'Social posts in your own brand'.split(' ')" :key="i" :class="{ hot: i > 2 }" :style="{ animationDelay: 180 + i * 60 + 'ms' }">{{ w }}&nbsp;</span></h1>
			<p class="sub">Log in to make and publish everywhere.</p>
			<LoginForm bare />
			<div class="soft new">New here? <a href="/signup" class="blue">Create an account</a></div>
		</main>
	</div>
</template>

<script setup>
// The phone's first page, for wide screens: the login in the middle, and rows of posts sliding sideways behind it under a dark shade.
import Art from '../parts/Art.vue'
import LoginForm from '../parts/LoginForm.vue'
// Two rows of different posts. Each row is drawn twice, so that it can slide on without an end.
const WALL = [
	['6-am-club-weekdays-pulse-gym-3a43', 'film-night-in-the-park-north-c4ee', 'art-club-for-kids-harbour-ar-bc03', 'apply-today-we-are-hiring-a-24fc', 'run-5-km-friday-7-am-northsi-20eb', 'open-mic-night-northside-clu-2aa1', 'doors-open-at-7-every-weekda-122f', 'new-in-linen-fern-field-e1f8', 'pottery-class-thursday-6-pm-9177', 'salsa-for-beginners-harbour-d227'],
	['what-should-we-read-next-har-39c7', 'plant-swap-saturday-from-10-3d59', 'time-for-a-check-up-brightsi-e2ed', 'slow-yoga-monday-evenings-ha-35ee', 'bring-a-friend-fern-field-fr-4d2e', 'winter-choir-sunday-at-4-all-79df', 'chess-in-the-library-harbour-9fe6', 'photo-walk-sunday-8-am-fern-6618', 'open-house-sunday-2-to-4-key-9a79', 'which-class-should-we-add-sa-99e4']
]
</script>

<style scoped>
.page { position: relative; min-height: 100vh; box-sizing: border-box; padding: 32px 24px; display: flex; background: #2152F3; }
.wall { --h: max(300px, 50vh, 10.5vw); position: absolute; inset: 0; overflow: hidden; display: flex; flex-direction: column; justify-content: center; gap: 18px; } .row { flex: none; display: flex; width: max-content; } .row svg { flex: none; display: block; width: var(--h); height: var(--h); margin-right: 18px; border-radius: 28px; box-shadow: 0 18px 30px -18px rgba(4,14,66,.8); } .row.back { transform: translateX(-50%); }
.shade { position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(0,0,0,.78), rgba(0,0,0,.5) 75%); }
.say { position: relative; width: 100%; max-width: 460px; box-sizing: border-box; margin: auto; padding: 32px 34px 26px; border-radius: 30px; background: #fff; box-shadow: 0 40px 90px -20px rgba(0,0,0,.75); }
.logo { display: inline-flex; align-items: center; gap: 9px; font-size: 17px; font-weight: 700; letter-spacing: -.02em; color: #101114; text-decoration: none; }
h1 { margin: 18px 0 10px; font-size: 42px; line-height: 1.04; font-weight: 800; letter-spacing: -.045em; } h1 span { display: inline-block; } .hot { color: #2152F3; } .sub { margin: 0 0 24px; font-size: 17px; line-height: 1.45; color: #55607E; } .new { margin-top: 18px; padding-top: 16px; border-top: 1px solid #E3E4E9; font-size: 15px; }
@media (prefers-reduced-motion: no-preference) {
	.row { animation: slide var(--t) linear infinite; will-change: transform; } .row.back { animation-direction: reverse; } @keyframes slide { from { transform: none; } to { transform: translateX(-50%); } }
	.say { animation: come .7s cubic-bezier(.2, .9, .25, 1) backwards; } @keyframes come { from { transform: translateY(40px); opacity: 0; } } h1 span { animation: word .55s cubic-bezier(.3, 1.4, .5, 1) backwards; } @keyframes word { from { opacity: 0; transform: translateY(24px) rotate(5deg); } }
}
</style>
