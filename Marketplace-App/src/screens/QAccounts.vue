<template>
	<div style="font-family: 'Geist', 'Inter', system-ui, sans-serif; font-size: 14px; line-height: 1.5; color: #101114; background: #fff; -webkit-font-smoothing: antialiased; background: #F4F5F8; position: relative; width: 100%; height: 100dvh; box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; font-size: 16px">
		<header style="flex: none; padding: calc(env(safe-area-inset-top) + 12px) 20px 10px; display: flex; align-items: center; gap: 10px; min-height: 48px">
			<a href="/home" aria-label="Back" style="width: 44px; height: 44px; margin-left: -12px; display: flex; align-items: center; justify-content: center">
				<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
					<path d="m15 5-7 7 7 7" />
				</svg>
			</a>
			<h1 style="margin: 0; flex: 1; font-size: 18px; font-weight: 600; letter-spacing: -0.02em">Accounts</h1>
		</header>
		<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 6px 20px 24px">
			<div style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 16px; background: #fff; border: 1px solid #E3E4E9">
				<svg aria-hidden="true" width="40" height="40" viewBox="0 0 32 32" style="flex: none; border-radius: 10px">
					<rect width="32" height="32" fill="#2456F0" />
					<text x="16" y="22" text-anchor="middle" font-size="17" font-family="'Instrument Serif', Georgia, serif" fill="#fff">NC</text>
				</svg>
				<span style="flex: 1; font-weight: 600">Northside Club</span>
				<a href="/brands" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); padding: 0 14px">Switch</a>
			</div>
			<div style="margin-top: 16px">
				<template v-if="v.gone">
					<div role="status" style="display: flex; align-items: center; gap: 10px; margin-bottom: 14px; padding: 6px 6px 6px 14px; border-radius: 12px; background: #101114; color: #fff; font-weight: 500">
						<span style="flex: 1">{{ v.gmsg }}</span>
						<button type="button" @click="v.undo" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; color: #fff; text-decoration: underline">Close</button>
					</div>
				</template> <div style="display: flex; flex-direction: column; gap: 12px">
					<section aria-label="Facebook" style="background: #fff; border: 1px solid #E3E4E9; border-radius: 16px; box-shadow: 0 1px 2px rgba(16,17,20,.05)">
						<div style="display: flex; align-items: center; gap: 8px; min-height: 70px; padding: 0 12px"> <template v-if="v.has_fb">
								<button type="button" @click="v.tg_fb" :aria-expanded="v.op_fb" aria-label="Facebook accounts" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; flex: 1; min-width: 0; min-height: 62px; padding: 0; display: flex; align-items: center; gap: 12px; font: 400 16px/1.4 'Geist', 'Inter', system-ui, sans-serif">
									<svg role="img" aria-label="Facebook" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#1877F2" />
										<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
									</svg>
									<span style="flex: 1; min-width: 0">
										<span style="display: block; font-weight: 600; font-size: 16px">Facebook</span>
										<span :style="`font-size: 14px; color: ${v.sc_fb}`">{{ v.sm_fb }}</span>
									</span>
									<span :style="`display: flex; transform: rotate(${v.ro_fb}); transition: transform .15s; color: #5A5E69`">
										<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
											<path d="m9 5 7 7-7 7" />
										</svg>
									</span>
								</button>
								<template v-if="v.qb_fb">
									<button type="button" @click="v.qf_fb" aria-label="Reconnect Facebook" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 14px">Reconnect</button>
								</template>
							</template> <template v-if="v.no_fb">
								<span style="flex: 1; display: flex; align-items: center; gap: 12px">
									<svg role="img" aria-label="Facebook" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#1877F2" />
										<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
									</svg>
									<span style="font-weight: 600; font-size: 16px; line-height: 1.4">Facebook</span>
								</span>
								<span v-if="v.off_fb" style="color: #5A5E69">Coming soon</span>
								<button v-if="v.can_fb" type="button" @click="v.ad_fb" aria-label="Connect Facebook" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); padding: 0 14px">Connect</button>
							</template>
						</div> <template v-if="v.op_fb">
							<div style="padding: 0 12px 12px">
								<template v-for="(a, a_i) in v.L_fb" :key="a_i">
									<div style="padding: 4px 12px; margin-bottom: 10px; border: 1px solid #E3E4E9; border-radius: 12px; background: #FAFBFD">
										<div style="display: flex; align-items: center; gap: 10px; min-height: 52px">
											<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ a.ini }}</span>
											<span style="flex: 1; min-width: 0; font-weight: 500; line-height: 1.3">{{ a.who }}<template v-if="a.bad">
													<span style="display: block; font-weight: 400; font-size: 13px; color: #B42318">Signed out</span>
												</template>
											</span>
											<template v-if="a.bad">
												<button type="button" @click="a.fix" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 12px">Reconnect</button>
											</template>
											<button type="button" @click="a.cut" :aria-label="a.cl" title="Disconnect" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; width: 44px; padding: 0; margin-right: -10px; color: #5A5E69">
												<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
													<path d="M6 6l12 12M18 6 6 18" />
												</svg>
											</button>
										</div> <template v-for="(p, p_i) in a.pages" :key="p_i">
											<button type="button" role="radio" :aria-checked="p.on" :aria-label="p.lab" @click="p.go" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; width: 100%; min-height: 50px; padding: 0; border-top: 1px solid #E3E4E9; display: flex; align-items: center; gap: 10px; font: 400 15px/1.3 'Geist', 'Inter', system-ui, sans-serif">
												<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 8px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ p.ini }}</span>
												<span :style="`flex: 1; min-width: 0; overflow-wrap: anywhere; color: ${p.fg}`">{{ p.n }}</span>
												<span :style="`flex: none; width: 40px; height: 24px; box-sizing: border-box; padding: 3px; border-radius: 99px; background: ${p.tb}; display: flex; justify-content: ${p.tj}`">
													<span style="width: 18px; height: 18px; border-radius: 99px; background: #fff"></span>
												</span>
											</button>
										</template>
									</div>
								</template>
								<button type="button" @click="v.ad_fb" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); width: 100%">
									<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M12 5v14M5 12h14" />
									</svg>Use a different Facebook account</button>
							</div>
						</template>
					</section>
					<section aria-label="Instagram" style="background: #fff; border: 1px solid #E3E4E9; border-radius: 16px; box-shadow: 0 1px 2px rgba(16,17,20,.05)">
						<div style="display: flex; align-items: center; gap: 8px; min-height: 70px; padding: 0 12px"> <template v-if="v.has_ig">
								<button type="button" @click="v.tg_ig" :aria-expanded="v.op_ig" aria-label="Instagram accounts" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; flex: 1; min-width: 0; min-height: 62px; padding: 0; display: flex; align-items: center; gap: 12px; font: 400 16px/1.4 'Geist', 'Inter', system-ui, sans-serif">
									<svg role="img" aria-label="Instagram" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#D62976" />
										<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
										<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
										<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
									</svg>
									<span style="flex: 1; min-width: 0">
										<span style="display: block; font-weight: 600; font-size: 16px">Instagram</span>
										<span :style="`font-size: 14px; color: ${v.sc_ig}`">{{ v.sm_ig }}</span>
									</span>
									<span :style="`display: flex; transform: rotate(${v.ro_ig}); transition: transform .15s; color: #5A5E69`">
										<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
											<path d="m9 5 7 7-7 7" />
										</svg>
									</span>
								</button>
								<template v-if="v.qb_ig">
									<button type="button" @click="v.qf_ig" aria-label="Reconnect Instagram" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 14px">Reconnect</button>
								</template>
							</template> <template v-if="v.no_ig">
								<span style="flex: 1; display: flex; align-items: center; gap: 12px">
									<svg role="img" aria-label="Instagram" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#D62976" />
										<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
										<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
										<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
									</svg>
									<span style="font-weight: 600; font-size: 16px; line-height: 1.4">Instagram</span>
								</span>
								<span v-if="v.off_ig" style="color: #5A5E69">Coming soon</span>
								<button v-if="v.can_ig" type="button" @click="v.ad_ig" aria-label="Connect Instagram" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); padding: 0 14px">Connect</button>
							</template>
						</div> <template v-if="v.op_ig">
							<div style="padding: 0 12px 12px">
								<template v-for="(a, a_i) in v.L_ig" :key="a_i">
									<div style="padding: 4px 12px; margin-bottom: 10px; border: 1px solid #E3E4E9; border-radius: 12px; background: #FAFBFD">
										<div style="display: flex; align-items: center; gap: 10px; min-height: 52px">
											<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ a.ini }}</span>
											<span style="flex: 1; min-width: 0; font-weight: 500; line-height: 1.3">{{ a.who }}<template v-if="a.bad">
													<span style="display: block; font-weight: 400; font-size: 13px; color: #B42318">Signed out</span>
												</template>
											</span>
											<template v-if="a.bad">
												<button type="button" @click="a.fix" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 12px">Reconnect</button>
											</template>
											<button type="button" @click="a.cut" :aria-label="a.cl" title="Disconnect" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; width: 44px; padding: 0; margin-right: -10px; color: #5A5E69">
												<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
													<path d="M6 6l12 12M18 6 6 18" />
												</svg>
											</button>
										</div> <template v-for="(p, p_i) in a.pages" :key="p_i">
											<button type="button" role="radio" :aria-checked="p.on" :aria-label="p.lab" @click="p.go" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; width: 100%; min-height: 50px; padding: 0; border-top: 1px solid #E3E4E9; display: flex; align-items: center; gap: 10px; font: 400 15px/1.3 'Geist', 'Inter', system-ui, sans-serif">
												<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 8px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ p.ini }}</span>
												<span :style="`flex: 1; min-width: 0; overflow-wrap: anywhere; color: ${p.fg}`">{{ p.n }}</span>
												<span :style="`flex: none; width: 40px; height: 24px; box-sizing: border-box; padding: 3px; border-radius: 99px; background: ${p.tb}; display: flex; justify-content: ${p.tj}`">
													<span style="width: 18px; height: 18px; border-radius: 99px; background: #fff"></span>
												</span>
											</button>
										</template>
									</div>
								</template>
								<button type="button" @click="v.ad_ig" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); width: 100%">
									<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M12 5v14M5 12h14" />
									</svg>Use a different Instagram account</button>
							</div>
						</template>
					</section>
					<section aria-label="LinkedIn" style="background: #fff; border: 1px solid #E3E4E9; border-radius: 16px; box-shadow: 0 1px 2px rgba(16,17,20,.05)">
						<div style="display: flex; align-items: center; gap: 8px; min-height: 70px; padding: 0 12px"> <template v-if="v.has_li">
								<button type="button" @click="v.tg_li" :aria-expanded="v.op_li" aria-label="LinkedIn accounts" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; flex: 1; min-width: 0; min-height: 62px; padding: 0; display: flex; align-items: center; gap: 12px; font: 400 16px/1.4 'Geist', 'Inter', system-ui, sans-serif">
									<svg role="img" aria-label="LinkedIn" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#0A66C2" />
										<text x="12" y="16.800" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">in</text>
									</svg>
									<span style="flex: 1; min-width: 0">
										<span style="display: block; font-weight: 600; font-size: 16px">LinkedIn</span>
										<span :style="`font-size: 14px; color: ${v.sc_li}`">{{ v.sm_li }}</span>
									</span>
									<span :style="`display: flex; transform: rotate(${v.ro_li}); transition: transform .15s; color: #5A5E69`">
										<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
											<path d="m9 5 7 7-7 7" />
										</svg>
									</span>
								</button>
								<template v-if="v.qb_li">
									<button type="button" @click="v.qf_li" aria-label="Reconnect LinkedIn" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 14px">Reconnect</button>
								</template>
							</template> <template v-if="v.no_li">
								<span style="flex: 1; display: flex; align-items: center; gap: 12px">
									<svg role="img" aria-label="LinkedIn" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#0A66C2" />
										<text x="12" y="16.800" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">in</text>
									</svg>
									<span style="font-weight: 600; font-size: 16px; line-height: 1.4">LinkedIn</span>
								</span>
								<span v-if="v.off_li" style="color: #5A5E69">Coming soon</span>
								<button v-if="v.can_li" type="button" @click="v.ad_li" aria-label="Connect LinkedIn" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); padding: 0 14px">Connect</button>
							</template>
						</div> <template v-if="v.op_li">
							<div style="padding: 0 12px 12px">
								<template v-for="(a, a_i) in v.L_li" :key="a_i">
									<div style="padding: 4px 12px; margin-bottom: 10px; border: 1px solid #E3E4E9; border-radius: 12px; background: #FAFBFD">
										<div style="display: flex; align-items: center; gap: 10px; min-height: 52px">
											<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ a.ini }}</span>
											<span style="flex: 1; min-width: 0; font-weight: 500; line-height: 1.3">{{ a.who }}<template v-if="a.bad">
													<span style="display: block; font-weight: 400; font-size: 13px; color: #B42318">Signed out</span>
												</template>
											</span>
											<template v-if="a.bad">
												<button type="button" @click="a.fix" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 12px">Reconnect</button>
											</template>
											<button type="button" @click="a.cut" :aria-label="a.cl" title="Disconnect" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; width: 44px; padding: 0; margin-right: -10px; color: #5A5E69">
												<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
													<path d="M6 6l12 12M18 6 6 18" />
												</svg>
											</button>
										</div> <template v-for="(p, p_i) in a.pages" :key="p_i">
											<button type="button" role="radio" :aria-checked="p.on" :aria-label="p.lab" @click="p.go" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; width: 100%; min-height: 50px; padding: 0; border-top: 1px solid #E3E4E9; display: flex; align-items: center; gap: 10px; font: 400 15px/1.3 'Geist', 'Inter', system-ui, sans-serif">
												<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 8px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ p.ini }}</span>
												<span :style="`flex: 1; min-width: 0; overflow-wrap: anywhere; color: ${p.fg}`">{{ p.n }}</span>
												<span :style="`flex: none; width: 40px; height: 24px; box-sizing: border-box; padding: 3px; border-radius: 99px; background: ${p.tb}; display: flex; justify-content: ${p.tj}`">
													<span style="width: 18px; height: 18px; border-radius: 99px; background: #fff"></span>
												</span>
											</button>
										</template>
									</div>
								</template>
								<button type="button" @click="v.ad_li" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); width: 100%">
									<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M12 5v14M5 12h14" />
									</svg>Use a different LinkedIn account</button>
							</div>
						</template>
					</section>
					<section aria-label="Google" style="background: #fff; border: 1px solid #E3E4E9; border-radius: 16px; box-shadow: 0 1px 2px rgba(16,17,20,.05)">
						<div style="display: flex; align-items: center; gap: 8px; min-height: 70px; padding: 0 12px"> <template v-if="v.has_g">
								<button type="button" @click="v.tg_g" :aria-expanded="v.op_g" aria-label="Google accounts" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; flex: 1; min-width: 0; min-height: 62px; padding: 0; display: flex; align-items: center; gap: 12px; font: 400 16px/1.4 'Geist', 'Inter', system-ui, sans-serif">
									<svg role="img" aria-label="Google" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#1E8E3E" />
										<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
										<text x="12" y="17.200" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">G</text>
									</svg>
									<span style="flex: 1; min-width: 0">
										<span style="display: block; font-weight: 600; font-size: 16px">Google</span>
										<span :style="`font-size: 14px; color: ${v.sc_g}`">{{ v.sm_g }}</span>
									</span>
									<span :style="`display: flex; transform: rotate(${v.ro_g}); transition: transform .15s; color: #5A5E69`">
										<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
											<path d="m9 5 7 7-7 7" />
										</svg>
									</span>
								</button>
								<template v-if="v.qb_g">
									<button type="button" @click="v.qf_g" aria-label="Reconnect Google" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 14px">Reconnect</button>
								</template>
							</template> <template v-if="v.no_g">
								<span style="flex: 1; display: flex; align-items: center; gap: 12px">
									<svg role="img" aria-label="Google" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#1E8E3E" />
										<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
										<text x="12" y="17.200" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">G</text>
									</svg>
									<span style="font-weight: 600; font-size: 16px; line-height: 1.4">Google</span>
								</span>
								<span v-if="v.off_g" style="color: #5A5E69">Coming soon</span>
								<button v-if="v.can_g" type="button" @click="v.ad_g" aria-label="Connect Google" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); padding: 0 14px">Connect</button>
							</template>
						</div> <template v-if="v.op_g">
							<div style="padding: 0 12px 12px">
								<template v-for="(a, a_i) in v.L_g" :key="a_i">
									<div style="padding: 4px 12px; margin-bottom: 10px; border: 1px solid #E3E4E9; border-radius: 12px; background: #FAFBFD">
										<div style="display: flex; align-items: center; gap: 10px; min-height: 52px">
											<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ a.ini }}</span>
											<span style="flex: 1; min-width: 0; font-weight: 500; line-height: 1.3">{{ a.who }}<template v-if="a.bad">
													<span style="display: block; font-weight: 400; font-size: 13px; color: #B42318">Signed out</span>
												</template>
											</span>
											<template v-if="a.bad">
												<button type="button" @click="a.fix" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 12px">Reconnect</button>
											</template>
											<button type="button" @click="a.cut" :aria-label="a.cl" title="Disconnect" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; width: 44px; padding: 0; margin-right: -10px; color: #5A5E69">
												<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
													<path d="M6 6l12 12M18 6 6 18" />
												</svg>
											</button>
										</div> <template v-for="(p, p_i) in a.pages" :key="p_i">
											<button type="button" role="radio" :aria-checked="p.on" :aria-label="p.lab" @click="p.go" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; width: 100%; min-height: 50px; padding: 0; border-top: 1px solid #E3E4E9; display: flex; align-items: center; gap: 10px; font: 400 15px/1.3 'Geist', 'Inter', system-ui, sans-serif">
												<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 8px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ p.ini }}</span>
												<span :style="`flex: 1; min-width: 0; overflow-wrap: anywhere; color: ${p.fg}`">{{ p.n }}</span>
												<span :style="`flex: none; width: 40px; height: 24px; box-sizing: border-box; padding: 3px; border-radius: 99px; background: ${p.tb}; display: flex; justify-content: ${p.tj}`">
													<span style="width: 18px; height: 18px; border-radius: 99px; background: #fff"></span>
												</span>
											</button>
										</template>
									</div>
								</template>
								<button type="button" @click="v.ad_g" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); width: 100%">
									<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M12 5v14M5 12h14" />
									</svg>Use a different Google account</button>
							</div>
						</template>
					</section>
					<section aria-label="X" style="background: #fff; border: 1px solid #E3E4E9; border-radius: 16px; box-shadow: 0 1px 2px rgba(16,17,20,.05)">
						<div style="display: flex; align-items: center; gap: 8px; min-height: 70px; padding: 0 12px"> <template v-if="v.has_x">
								<button type="button" @click="v.tg_x" :aria-expanded="v.op_x" aria-label="X accounts" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; flex: 1; min-width: 0; min-height: 62px; padding: 0; display: flex; align-items: center; gap: 12px; font: 400 16px/1.4 'Geist', 'Inter', system-ui, sans-serif">
									<svg role="img" aria-label="X" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#000" />
										<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
										<path d="M7 7l10 10M17 7 7 17" stroke="#fff" stroke-width="2.200" />
									</svg>
									<span style="flex: 1; min-width: 0">
										<span style="display: block; font-weight: 600; font-size: 16px">X</span>
										<span :style="`font-size: 14px; color: ${v.sc_x}`">{{ v.sm_x }}</span>
									</span>
									<span :style="`display: flex; transform: rotate(${v.ro_x}); transition: transform .15s; color: #5A5E69`">
										<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
											<path d="m9 5 7 7-7 7" />
										</svg>
									</span>
								</button>
								<template v-if="v.qb_x">
									<button type="button" @click="v.qf_x" aria-label="Reconnect X" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 14px">Reconnect</button>
								</template>
							</template> <template v-if="v.no_x">
								<span style="flex: 1; display: flex; align-items: center; gap: 12px">
									<svg role="img" aria-label="X" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#000" />
										<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
										<path d="M7 7l10 10M17 7 7 17" stroke="#fff" stroke-width="2.200" />
									</svg>
									<span style="font-weight: 600; font-size: 16px; line-height: 1.4">X<span style="display: block; font-weight: 400; font-size: 14px; color: #5A5E69">You press Post</span>
									</span>
								</span>
								<span v-if="v.off_x" style="color: #5A5E69">Coming soon</span>
								<button v-if="v.can_x" type="button" @click="v.ad_x" aria-label="Connect X" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); padding: 0 14px">Connect</button>
							</template>
						</div> <template v-if="v.op_x">
							<div style="padding: 0 12px 12px">
								<template v-for="(a, a_i) in v.L_x" :key="a_i">
									<div style="padding: 4px 12px; margin-bottom: 10px; border: 1px solid #E3E4E9; border-radius: 12px; background: #FAFBFD">
										<div style="display: flex; align-items: center; gap: 10px; min-height: 52px">
											<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ a.ini }}</span>
											<span style="flex: 1; min-width: 0; font-weight: 500; line-height: 1.3">{{ a.who }}<template v-if="a.bad">
													<span style="display: block; font-weight: 400; font-size: 13px; color: #B42318">Signed out</span>
												</template>
											</span>
											<template v-if="a.bad">
												<button type="button" @click="a.fix" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 12px">Reconnect</button>
											</template>
											<button type="button" @click="a.cut" :aria-label="a.cl" title="Disconnect" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; width: 44px; padding: 0; margin-right: -10px; color: #5A5E69">
												<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
													<path d="M6 6l12 12M18 6 6 18" />
												</svg>
											</button>
										</div> <template v-for="(p, p_i) in a.pages" :key="p_i">
											<button type="button" role="radio" :aria-checked="p.on" :aria-label="p.lab" @click="p.go" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; width: 100%; min-height: 50px; padding: 0; border-top: 1px solid #E3E4E9; display: flex; align-items: center; gap: 10px; font: 400 15px/1.3 'Geist', 'Inter', system-ui, sans-serif">
												<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 8px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ p.ini }}</span>
												<span :style="`flex: 1; min-width: 0; overflow-wrap: anywhere; color: ${p.fg}`">{{ p.n }}</span>
												<span :style="`flex: none; width: 40px; height: 24px; box-sizing: border-box; padding: 3px; border-radius: 99px; background: ${p.tb}; display: flex; justify-content: ${p.tj}`">
													<span style="width: 18px; height: 18px; border-radius: 99px; background: #fff"></span>
												</span>
											</button>
										</template>
									</div>
								</template>
								<button type="button" @click="v.ad_x" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); width: 100%">
									<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M12 5v14M5 12h14" />
									</svg>Use a different X account</button>
							</div>
						</template>
					</section>
					<section aria-label="YouTube" style="background: #fff; border: 1px solid #E3E4E9; border-radius: 16px; box-shadow: 0 1px 2px rgba(16,17,20,.05)">
						<div style="display: flex; align-items: center; gap: 8px; min-height: 70px; padding: 0 12px"> <template v-if="v.has_yt">
								<button type="button" @click="v.tg_yt" :aria-expanded="v.op_yt" aria-label="YouTube accounts" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; flex: 1; min-width: 0; min-height: 62px; padding: 0; display: flex; align-items: center; gap: 12px; font: 400 16px/1.4 'Geist', 'Inter', system-ui, sans-serif">
									<svg role="img" aria-label="YouTube" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#C4161C" />
										<path d="M9.500 7.500v9l7-4.500z" fill="#fff" />
									</svg>
									<span style="flex: 1; min-width: 0">
										<span style="display: block; font-weight: 600; font-size: 16px">YouTube</span>
										<span :style="`font-size: 14px; color: ${v.sc_yt}`">{{ v.sm_yt }}</span>
									</span>
									<span :style="`display: flex; transform: rotate(${v.ro_yt}); transition: transform .15s; color: #5A5E69`">
										<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
											<path d="m9 5 7 7-7 7" />
										</svg>
									</span>
								</button>
								<template v-if="v.qb_yt">
									<button type="button" @click="v.qf_yt" aria-label="Reconnect YouTube" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 14px">Reconnect</button>
								</template>
							</template> <template v-if="v.no_yt">
								<span style="flex: 1; display: flex; align-items: center; gap: 12px">
									<svg role="img" aria-label="YouTube" width="34" height="34" viewBox="0 0 24 24" style="flex: none">
										<rect width="24" height="24" rx="7" fill="#C4161C" />
										<path d="M9.500 7.500v9l7-4.500z" fill="#fff" />
									</svg>
									<span style="font-weight: 600; font-size: 16px; line-height: 1.4">YouTube<span style="display: block; font-weight: 400; font-size: 14px; color: #5A5E69">You press Post</span>
									</span>
								</span>
								<span v-if="v.off_yt" style="color: #5A5E69">Coming soon</span>
								<button v-if="v.can_yt" type="button" @click="v.ad_yt" aria-label="Connect YouTube" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); padding: 0 14px">Connect</button>
							</template>
						</div> <template v-if="v.op_yt">
							<div style="padding: 0 12px 12px">
								<template v-for="(a, a_i) in v.L_yt" :key="a_i">
									<div style="padding: 4px 12px; margin-bottom: 10px; border: 1px solid #E3E4E9; border-radius: 12px; background: #FAFBFD">
										<div style="display: flex; align-items: center; gap: 10px; min-height: 52px">
											<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ a.ini }}</span>
											<span style="flex: 1; min-width: 0; font-weight: 500; line-height: 1.3">{{ a.who }}<template v-if="a.bad">
													<span style="display: block; font-weight: 400; font-size: 13px; color: #B42318">Signed out</span>
												</template>
											</span>
											<template v-if="a.bad">
												<button type="button" @click="a.fix" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); padding: 0 12px">Reconnect</button>
											</template>
											<button type="button" @click="a.cut" :aria-label="a.cl" title="Disconnect" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; width: 44px; padding: 0; margin-right: -10px; color: #5A5E69">
												<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
													<path d="M6 6l12 12M18 6 6 18" />
												</svg>
											</button>
										</div> <template v-for="(p, p_i) in a.pages" :key="p_i">
											<button type="button" role="radio" :aria-checked="p.on" :aria-label="p.lab" @click="p.go" style="border: 0; background: none; color: #101114; text-align: left; cursor: pointer; width: 100%; min-height: 50px; padding: 0; border-top: 1px solid #E3E4E9; display: flex; align-items: center; gap: 10px; font: 400 15px/1.3 'Geist', 'Inter', system-ui, sans-serif">
												<span aria-hidden="true" style="flex: none; width: 30px; height: 30px; border-radius: 8px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">{{ p.ini }}</span>
												<span :style="`flex: 1; min-width: 0; overflow-wrap: anywhere; color: ${p.fg}`">{{ p.n }}</span>
												<span :style="`flex: none; width: 40px; height: 24px; box-sizing: border-box; padding: 3px; border-radius: 99px; background: ${p.tb}; display: flex; justify-content: ${p.tj}`">
													<span style="width: 18px; height: 18px; border-radius: 99px; background: #fff"></span>
												</span>
											</button>
										</template>
									</div>
								</template>
								<button type="button" @click="v.ad_yt" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); width: 100%">
									<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M12 5v14M5 12h14" />
									</svg>Use a different YouTube account</button>
							</div>
						</template>
					</section>
				</div>
			</div>
		</main>
		<TabBar />
		<template v-if="v.adding">
			<div style="position: absolute; inset: 0; z-index: 9; display: flex; align-items: flex-end">
				<button type="button" aria-label="Close" @click="v.close" style="position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: rgba(16,17,20,.45); cursor: default"></button>
				<div role="dialog" aria-modal="true" aria-label="Add an account" style="position: relative; box-sizing: border-box; width: 100%; padding: 22px 20px 32px; border-radius: 26px 26px 0 0; background: #fff; box-shadow: 0 30px 60px -20px rgba(16,17,20,.5)"> <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px">
						<template v-if="v.is_fb">
							<svg role="img" aria-label="Facebook" width="40" height="40" viewBox="0 0 24 24" style="flex: none">
								<rect width="24" height="24" rx="7" fill="#1877F2" />
								<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
							</svg>
						</template>
						<template v-if="v.is_ig">
							<svg role="img" aria-label="Instagram" width="40" height="40" viewBox="0 0 24 24" style="flex: none">
								<rect width="24" height="24" rx="7" fill="#D62976" />
								<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
								<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
								<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
							</svg>
						</template>
						<template v-if="v.is_li">
							<svg role="img" aria-label="LinkedIn" width="40" height="40" viewBox="0 0 24 24" style="flex: none">
								<rect width="24" height="24" rx="7" fill="#0A66C2" />
								<text x="12" y="16.800" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">in</text>
							</svg>
						</template>
						<template v-if="v.is_g">
							<svg role="img" aria-label="Google" width="40" height="40" viewBox="0 0 24 24" style="flex: none">
								<rect width="24" height="24" rx="7" fill="#1E8E3E" />
								<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
								<text x="12" y="17.200" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">G</text>
							</svg>
						</template>
						<template v-if="v.is_x">
							<svg role="img" aria-label="X" width="40" height="40" viewBox="0 0 24 24" style="flex: none">
								<rect width="24" height="24" rx="7" fill="#000" />
								<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
								<path d="M7 7l10 10M17 7 7 17" stroke="#fff" stroke-width="2.200" />
							</svg>
						</template>
						<template v-if="v.is_yt">
							<svg role="img" aria-label="YouTube" width="40" height="40" viewBox="0 0 24 24" style="flex: none">
								<rect width="24" height="24" rx="7" fill="#C4161C" />
								<path d="M9.500 7.500v9l7-4.500z" fill="#fff" />
							</svg>
						</template>
						<div style="flex: 1; min-width: 0">
							<h2 style="margin: 0; font-size: 19px; line-height: 1.3; font-weight: 600; letter-spacing: -0.02em">{{ v.at }}</h2>
							<template v-if="v.st2">
								<div style="color: #5A5E69">Your posts go here</div>
							</template>
						</div>
						<button type="button" @click="v.close" aria-label="Cancel" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent; width: 44px; padding: 0; margin-right: -8px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="M6 6l12 12M18 6 6 18" />
							</svg>
						</button>
					</div> <template v-if="v.st1">
						<p style="margin: 0 0 20px; color: #5A5E69">You sign in on {{ v.an }}’s own page. We never see your password.</p>
						<button type="button" :disabled="v.busy" @click="v.cont" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 50px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); width: 100%">Continue to {{ v.an }}</button>
					</template> <template v-if="v.st3">
<p style="margin: 0 0 20px; color: #5A5E69">Scheduled posts will not go out on {{ v.an }}. Posts already published stay online.</p>
<button type="button" :disabled="v.busy" @click="v.cut" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 50px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); width: 100%">Disconnect</button>
</template> <template v-if="v.st2">
						<div style="margin-bottom: 18px; border: 1px solid #E3E4E9; border-radius: 14px">
							<template v-for="(p, p_i) in v.np" :key="p_i">
								<button type="button" role="radio" :aria-checked="p.on" @click="p.go" :style="`border: 0; background: none; color: #101114; text-align: left; cursor: pointer; width: 100%; min-height: 58px; padding: 0 14px; border-top: ${p.bt}; display: flex; align-items: center; gap: 12px; font: 500 16px/1.3 'Geist', 'Inter', system-ui, sans-serif`">
									<span aria-hidden="true" style="flex: none; width: 34px; height: 34px; border-radius: 9px; background: #EDF1FF; color: #1B43C9; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600">{{ p.ini }}</span>
									<span style="flex: 1">{{ p.n }}</span>
									<span :style="`flex: none; width: 24px; height: 24px; box-sizing: border-box; border: 1.500px solid ${p.bd}; border-radius: 7px; background: ${p.bg}; color: #fff; display: flex; align-items: center; justify-content: center`">
										<template v-if="p.on">
											<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
												<path d="m5 12.500 4.500 4.500L19 7.500" />
											</svg>
										</template>
									</span>
								</button>
							</template>
						</div>
						<button type="button" @click="v.fin" :aria-disabled="v.zero" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 50px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35); width: 100%">{{ v.ac }}</button>
					</template>
				</div>
			</div>
		</template>
	</div>
</template>

<script setup>
import TabBar from '../parts/TabBar.vue'
import { useAccounts } from '../accounts'

const v = useAccounts()
</script>

<style scoped>
*{scrollbar-width:none}*::-webkit-scrollbar{display:none}html,body{overscroll-behavior:none}
.ask{transition:border-color .16s,box-shadow .16s}.ask textarea{outline:none !important}.ask textarea::placeholder{color:#6B707C;opacity:1}.ask:has(textarea:focus){border-color:#2152F3 !important;box-shadow:0 0 0 4px rgba(33,82,243,.13),0 18px 40px -22px rgba(16,17,20,.32) !important}.ask .opt{transition:border-color .16s}.ask .opt:hover,.ask .opt[aria-expanded="true"]{border-color:#8E929D !important}.ask .tile:hover,.ask .tile[aria-expanded="true"]{border-color:#2152F3 !important}
.skl{animation:skl 1s ease-in-out infinite alternate}@keyframes skl{to{opacity:.45}}
@media (prefers-reduced-motion: reduce){*{transition:none !important;animation:none !important}}
@media (max-width: 860px){.z4>div{grid-template-columns:repeat(2,minmax(0,1fr)) !important}.pw{position:static !important}.pp{left:8px !important;right:8px !important;width:auto !important}.side{display:none !important}.mob{display:flex !important}.hidem{display:none !important}aside:not(.side){flex:1 1 100% !important;min-width:0 !important;border-left:0 !important}}
</style>
