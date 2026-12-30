<template>
	<div class="u gate"><div class="glow" aria-hidden="true"><i /><i /></div>
		<main :aria-busy="busy || null"><slot name="art" /><h1 role="status">{{ title }}</h1><p v-if="text">{{ text }}</p><div class="acts"><slot /></div><p v-if="$slots.note" class="note"><slot name="note" /></p></main>
	</div>
</template>

<script setup>
// A whole page with one message, in the blue of the phone's header: used on the way in, and when the app cannot be used.
defineProps({ title: String, text: String, busy: Boolean })
</script>

<style scoped>
.gate { --display: 'Bricolage Grotesque', 'Geist', system-ui, sans-serif; position: relative; min-height: 100dvh; box-sizing: border-box; padding: 40px 24px; display: flex; align-items: center; justify-content: center; overflow: hidden; background: linear-gradient(168deg, #2152F3 30%, #1237C4); color: #fff; font-size: 17px; text-align: center; }
main { position: relative; width: 100%; max-width: 420px; display: flex; flex-direction: column; align-items: center; } h1 { margin: 30px 0 0; font: 700 clamp(28px, 8vw, 36px)/1.12 var(--display); letter-spacing: -.035em; overflow-wrap: anywhere; } p { margin: 12px 0 0; color: #DCE6FF; line-height: 1.5; } .note { margin-top: 20px; font-size: 15px; }
.acts { width: 100%; display: grid; gap: 10px; margin-top: 26px; } .acts:empty { display: none; } .acts :deep(.btn) { min-height: 52px; border: 0; border-radius: 16px; background: rgba(9,30,120,.42); color: #fff; box-shadow: none; font-size: 16px; font-weight: 600; transition: transform .22s cubic-bezier(.3, 1.45, .5, 1); } .acts :deep(.btn.main) { background: #fff; color: #1237C4; } .acts :deep(.btn:active) { transform: scale(.97); } .acts :deep(.btn:focus-visible) { outline: 3px solid #fff; outline-offset: 3px; }
.glow i { position: absolute; border-radius: 50%; } .glow i:first-child { width: 460px; height: 460px; right: -170px; top: -170px; background: radial-gradient(circle, rgba(122,170,255,.7), rgba(122,170,255,0) 68%); } .glow i:last-child { width: 420px; height: 420px; left: -190px; bottom: -170px; background: radial-gradient(circle, rgba(64,214,255,.42), rgba(64,214,255,0) 68%); }
@media (prefers-reduced-motion: no-preference) { .glow i { animation: drift 14s ease-in-out infinite alternate; } main > * { animation: up .5s cubic-bezier(.2, .85, .25, 1) backwards; } main > :nth-child(2) { animation-delay: .06s; } main > :nth-child(n+3) { animation-delay: .12s; } @keyframes drift { to { transform: translate(-40px, 34px) scale(1.15); } } @keyframes up { from { opacity: 0; transform: translateY(20px); } } }
</style>
