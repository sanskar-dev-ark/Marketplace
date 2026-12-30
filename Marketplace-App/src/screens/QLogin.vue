<template>
	<div class="u q"><header class="top"><Logo /></header><main><div style="min-height: 540px; display: flex; flex-direction: column; justify-content: center; gap: 20px"><LoginForm /><div class="soft" style="text-align: center">New here? <a href="/signup" class="blue" style="display: inline-block; padding: 10px 4px">Get started</a></div></div></main></div>
</template>

<script setup>
import LoginForm from '../parts/LoginForm.vue'
import Logo from '../parts/Logo.vue'
</script>
