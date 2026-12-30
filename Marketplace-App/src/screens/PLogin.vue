<template>
	<div class="u" style="background: #F4F5F8; min-height: 100vh; box-sizing: border-box; padding: 24px clamp(16px, 4vw, 48px); display: flex; flex-direction: column"><a href="/" style="align-self: flex-start"><Logo /></a><main style="width: 100%; max-width: 440px; box-sizing: border-box; margin: auto; padding: 34px 32px 28px; background: #fff; border: 1px solid #E3E4E9; border-radius: 20px; box-shadow: 0 30px 60px -40px rgba(16,17,20,.35)"><LoginForm /><div class="soft" style="margin-top: 20px; padding-top: 18px; border-top: 1px solid #E3E4E9; font-size: 15px">New here? <a href="/signup" class="blue">Create an account</a></div></main></div>
</template>

<script setup>
import LoginForm from '../parts/LoginForm.vue'
import Logo from '../parts/Logo.vue'
</script>
