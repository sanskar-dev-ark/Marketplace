<template><Web title="Design a template" back="/admin/templates"><main class="wide" style="max-width: 940px"><section class="hero"><h2>Describe it, and the AI designs it</h2><p>You pick the best one, finish it, and publish it for your users.</p></section><MakeBox /></main></Web></template>

<script setup>
import MakeBox from '../parts/MakeBox.vue'
import Web from '../parts/Web.vue'
</script>

<style scoped>.hero { padding: 26px 30px 54px; margin-bottom: -50px; border-radius: 26px 26px 0 0; background: linear-gradient(160deg, #2152F3 30%, #1237C4); color: #fff; } h2 { font: 700 30px/1.15 var(--display); letter-spacing: -.03em; } p { margin: 6px 0 0; color: #DCE6FF; font-size: 15px; } .make { position: relative; }</style>
