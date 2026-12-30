import vue from '@vitejs/plugin-vue'

export default {
	plugins: [vue()],
	// Everything stays in files of its own, so the page's security rules can refuse anything inline.
	build: { assetsInlineLimit: 0, modulePreload: { polyfill: false } }
}
