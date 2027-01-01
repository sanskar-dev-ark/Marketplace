<template>
	<svg aria-hidden="true" :width="size" :height="size" :viewBox="name === 'up' || name === 'down' ? '0 0 12 12' : '0 0 24 24'" fill="none" stroke="currentColor" :stroke-width="bold ? 2.2 : 1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none" v-html="ICONS[name]" />
</template>

<script setup>
defineProps({ name: String, size: { type: Number, default: 18 }, bold: Boolean })
const ICONS = {
	home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
	calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
	comments: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
	results: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
	accounts: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4"/>',
	profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.400 3.700-7 8-7s7.400 2.600 8 7"/>',
	team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>',
	brands: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>',
	templates: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
	settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	out: '<path d="M14 4H6v16h8M11 12h9M17 8.500l3.500 3.500-3.500 3.500"/>',
	updown: '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>',
	bell: '<path d="M10 20.500a2.200 2.200 0 0 0 4 0M12 3v1.500M5.500 17.500h13c-1.300-1.500-1.700-3-1.700-6.200C16.800 7.300 15 4.500 12 4.500s-4.800 2.800-4.800 6.800c0 3.200-.4 4.700-1.700 6.200z"/>',
	back: '<path d="m15 5-7 7 7 7"/>',
	next: '<path d="m9 5 7 7-7 7"/>',
	upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
	lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
	pen: '<path d="M4 20h4L20 8l-4-4L4 16z"/>',
	clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
	close: '<path d="M6 6l12 12M18 6 6 18"/>',
	warn: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.1"/>',
	star: '<path d="M12 4l2.5 5.2 5.5.8-4 4 1 5.700-5-2.700-5 2.700 1-5.700-4-4 5.500-.8z"/>',
	send: '<path d="M21 3 3 10.500l7 3.500 3.500 7zM21 3 10 14"/>',
	music: '<path d="M9 18V6l11-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
	wand: '<path d="M4 20 15 9M14 4v3M12.500 5.500h3M19 9v3M17.500 10.500h3M19 3v2M18 4h2"/>',
	image: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><circle cx="9" cy="10" r="1.800"/><path d="M4 18l5-4 3 2 4-4 5 4"/>',
	trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
	left: '<path d="M4 6h16M4 12h10M4 18h13"/>', middle: '<path d="M4 6h16M7 12h10M5.500 18h13"/>', right: '<path d="M4 6h16M10 12h10M7 18h13"/>',
	undo: '<path d="M4 9h11a5 5 0 0 1 0 10h-4M8 5 4 9l4 4"/>', redo: '<path d="M20 9H9a5 5 0 0 0 0 10h4M16 5l4 4-4 4"/>',
	up: '<path d="M3 9l6-6M4 3h5v5"/>', down: '<path d="M3 3l6 6M9 4v5H4"/>',
	heart: '<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/>',
	film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>',
	mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
	info: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.01"/>',
	turn: '<path d="M19 12a7 7 0 1 1-2.2-5.100M19 4v4h-4"/>',
	parts: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><circle cx="16.500" cy="16.500" r="3.500"/><path d="M14 7.500h6M7.500 14v6"/>',
	crop: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 10h16M12 10v10"/>',
	type: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
	drop: '<path d="M12 3.500c3.500 4 6 7 6 10.200a6 6 0 0 1-12 0C6 10.500 8.500 7.500 12 3.500z"/>',
	tag: '<path d="M4 4h8l8 8-8 8-8-8zM8.500 8.500v.1"/>',
	play: '<path d="M8 5l11 7-11 7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
	more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', eye: '<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
	layers: '<path d="m12 4 9 5-9 5-9-5zM3.500 14l8.500 4.700 8.500-4.700"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2.500"/><path d="M15 9V6.500A2.500 2.500 0 0 0 12.500 4h-6A2.500 2.500 0 0 0 4 6.500v6A2.500 2.500 0 0 0 6.500 15H9"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
	check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>'
}
</script>
