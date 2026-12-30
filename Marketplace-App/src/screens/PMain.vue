<template>
	<div style="font-family: 'Geist', 'Inter', system-ui, sans-serif; font-size: 14px; line-height: 1.5; color: #101114; background: #fff; -webkit-font-smoothing: antialiased"> <header style="position: sticky; top: 0; z-index: 5; background: #fff; border-bottom: 1px solid #E3E4E9">
			<div style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; min-height: 68px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 32px; padding-block: 12px">
				<span style="display: inline-flex; align-items: center; gap: 9px; font-size: 17px; font-weight: 600; letter-spacing: -0.02em; color: #101114">
					<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
						<rect width="24" height="24" rx="6" fill="#2152F3" />
						<path d="M6 17V7l6 6 6-6v10" fill="none" stroke="#fff" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round" />
					</svg>Marketplace</span>
				<nav class="hidem" aria-label="Main" style="display: flex; flex-wrap: wrap; gap: 4px 24px; font-size: 15px">
					<a href="#create" style="padding: 8px 0">Product</a>
					<a href="#types" style="padding: 8px 0">Templates</a>
					<a href="#faq" style="padding: 8px 0">Questions</a>
				</nav>
				<div style="margin-left: auto; display: flex; gap: 8px">
					<a href="/login" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 40px; padding: 0 13px; border-radius: 8px; font: 500 14px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: transparent; color: #101114; border: 1px solid transparent">Log in</a>
					<a href="/signup" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 40px; padding: 0 13px; border-radius: 8px; font: 500 14px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #101114; color: #fff; border: 1px solid #101114; box-shadow: inset 0 1px 0 rgba(255,255,255,.14), 0 1px 2px rgba(16,17,20,.3)">Create account</a>
				</div>
			</div>
		</header> <div style="background: linear-gradient(#fff, #E9EEFF 62%, #fff)">
			<section style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-top: clamp(48px, 6vw, 84px); text-align: center">
				<h1 style="margin: 0 auto; max-width: 860px; font-size: clamp(38px, 5vw, 68px); line-height: 1.04; letter-spacing: -0.045em; font-weight: 600; text-wrap: balance">Plan, design and publish your social posts in one place</h1>
				<p style="margin: 22px auto 0; max-width: 580px; font-size: 19px; line-height: 1.5; color: #5A5E69">Marketplace makes on-brand posts for your business, sends them to every network, and shows you how each one did.</p>
				<div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 30px">
					<a href="/signup" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 50px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35)">Create your account</a>
					<a href="/calendar" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 50px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05)">See the calendar</a>
				</div>
			</section> <section style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-top: 52px">
				<div style="background: #fff; border: 1px solid #E3E4E9; border-radius: 14px; box-shadow: 0 1px 2px rgba(16,17,20,.06), 0 20px 44px -24px rgba(16,17,20,.3); border-radius: 18px; box-shadow: 0 2px 4px rgba(16,17,20,.05), 0 50px 90px -50px rgba(20,40,110,.45); overflow: hidden; text-align: left">
					<div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #E3E4E9">
						<svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32" style="flex: none; border-radius: 7px">
							<rect width="32" height="32" fill="#2456F0" />
							<text x="16" y="22" text-anchor="middle" font-size="17" font-family="'Instrument Serif', Georgia, serif" fill="#fff">NC</text>
						</svg>
						<span style="font-weight: 600">Northside Club</span>
						<span style="color: #5A5E69">28 Dec to 3 Jan</span>
						<span style="margin-left: auto; display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 34px; padding: 0 13px; border-radius: 8px; font: 500 14px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35)">
							<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="M12 5v14M5 12h14" />
							</svg>New post</span>
					</div> <div style="display: flex">
						<div class="hidem" style="flex: none; width: 176px; box-sizing: border-box; padding: 14px 10px; border-right: 1px solid #E3E4E9; display: flex; flex-direction: column; gap: 3px; font-size: 13px; font-weight: 500">
							<span style="display: flex; align-items: center; gap: 9px; min-height: 34px; padding: 0 10px; border-radius: 8px; color: #434752">
								<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none; color: currentColor">
									<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
								</svg>Home</span>
							<span style="display: flex; align-items: center; gap: 9px; min-height: 34px; padding: 0 10px; border-radius: 8px; background: #EDF1FF; color: #1B43C9">
								<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
									<rect x="3" y="5" width="18" height="16" rx="2.5" />
									<path d="M3 10h18M8 3v4M16 3v4" />
								</svg>Calendar</span>
							<span style="display: flex; align-items: center; gap: 9px; min-height: 34px; padding: 0 10px; border-radius: 8px; color: #434752">
								<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
									<path d="M4 5h16v11H10l-5 4v-4H4z" />
								</svg>Comments<span style="margin-left: auto; padding: 0 7px; border-radius: 99px; background: #2152F3; color: #fff; font-size: 12px">4</span>
							</span>
							<span style="display: flex; align-items: center; gap: 9px; min-height: 34px; padding: 0 10px; border-radius: 8px; color: #434752">
								<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
									<path d="M4 20V10M10 20V4M16 20v-7M21 20H3" />
								</svg>Insights</span>
							<span style="display: flex; align-items: center; gap: 9px; min-height: 34px; padding: 0 10px; border-radius: 8px; color: #434752">
								<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
									<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6" />
									<path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4" />
								</svg>Accounts</span>
						</div>
						<div style="flex: 1; min-width: 0; overflow-x: auto">
							<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); min-width: 860px">
								<div style="min-height: 300px; padding: 10px 8px; ; background: #fff; display: flex; flex-direction: column; gap: 8px">
									<div style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #5A5E69">Mon<span style="font-weight: 600; color: #101114">28</span>
									</div>
									<div style="border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; overflow: hidden; box-shadow: 0 2px 6px -2px rgba(16,17,20,.14)">
										<svg role="img" aria-label="Post design: Doors open at 7, weekdays" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%">
											<Art name="doors-open-at-7-every-weekda-122f" />
										</svg>
										<div style="padding: 8px 9px 0; font-size: 13px; font-weight: 500; line-height: 1.3">Doors open at 7, weekdays</div>
										<div style="padding: 6px 9px 9px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #5A5E69">7:00 am<span style="display: inline-flex; gap: 4px">
												<svg role="img" aria-label="Facebook" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#1877F2" />
													<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
												</svg>
												<svg role="img" aria-label="Instagram" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#D62976" />
													<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
												</svg>
											</span>
										</div>
									</div>
								</div>
								<div style="min-height: 300px; padding: 10px 8px; border-left: 1px solid #E3E4E9; background: #F8FAFF; display: flex; flex-direction: column; gap: 8px">
									<div style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #5A5E69">Tue<span style="font-weight: 600; background: #2152F3; color: #fff; border-radius: 6px; padding: 1px 6px">29</span>
									</div>
									<div style="border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; overflow: hidden; box-shadow: 0 2px 6px -2px rgba(16,17,20,.14)">
										<svg role="img" aria-label="Post design: Pottery class this Thursday" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%">
											<Art name="pottery-class-thursday-6-pm-9177" />
										</svg>
										<div style="padding: 8px 9px 0; font-size: 13px; font-weight: 500; line-height: 1.3">Pottery class this Thursday</div>
										<div style="padding: 6px 9px 9px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #5A5E69">5:00 pm<span style="display: inline-flex; gap: 4px">
												<svg role="img" aria-label="Facebook" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#1877F2" />
													<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
												</svg>
												<svg role="img" aria-label="Instagram" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#D62976" />
													<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
												</svg>
											</span>
										</div>
									</div>
								</div>
								<div style="min-height: 300px; padding: 10px 8px; border-left: 1px solid #E3E4E9; background: #fff; display: flex; flex-direction: column; gap: 8px">
									<div style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #5A5E69">Wed<span style="font-weight: 600; color: #101114">30</span>
									</div>
									<div style="border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; overflow: hidden; box-shadow: 0 2px 6px -2px rgba(16,17,20,.14)">
										<svg role="img" aria-label="Post design: Film night in the park" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%">
											<Art name="film-night-in-the-park-north-c4ee" />
										</svg>
										<div style="padding: 8px 9px 0; font-size: 13px; font-weight: 500; line-height: 1.3">Film night in the park</div>
										<div style="padding: 6px 9px 9px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #5A5E69">8:00 am<span style="display: inline-flex; gap: 4px">
												<svg role="img" aria-label="Instagram" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#D62976" />
													<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
												</svg>
											</span>
										</div>
									</div>
								</div>
								<div style="min-height: 300px; padding: 10px 8px; border-left: 1px solid #E3E4E9; background: #fff; display: flex; flex-direction: column; gap: 8px">
									<div style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #5A5E69">Thu<span style="font-weight: 600; color: #101114">31</span>
									</div>
									<div style="border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; overflow: hidden; box-shadow: 0 2px 6px -2px rgba(16,17,20,.14)">
										<svg role="img" aria-label="Post design: New Year opening hours" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%">
											<Art name="new-year-hours-thu-31-8-to-2-316d" />
										</svg>
										<div style="padding: 8px 9px 0; font-size: 13px; font-weight: 500; line-height: 1.3">New Year opening hours</div>
										<div style="padding: 6px 9px 9px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #5A5E69">8:00 am<span style="display: inline-flex; gap: 4px">
												<svg role="img" aria-label="Facebook" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#1877F2" />
													<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
												</svg>
												<svg role="img" aria-label="Instagram" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#D62976" />
													<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
												</svg>
											</span>
										</div>
									</div>
								</div>
								<div style="min-height: 300px; padding: 10px 8px; border-left: 1px solid #E3E4E9; background: #fff; display: flex; flex-direction: column; gap: 8px">
									<div style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #5A5E69">Fri<span style="font-weight: 600; color: #101114">1</span>
									</div>
									<div style="border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; overflow: hidden; box-shadow: 0 2px 6px -2px rgba(16,17,20,.14)">
										<svg role="img" aria-label="Post design: Friday run club, 5 km" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%">
											<Art name="run-5-km-friday-7-am-northsi-20eb" />
										</svg>
										<div style="padding: 8px 9px 0; font-size: 13px; font-weight: 500; line-height: 1.3">Friday run club, 5 km</div>
										<div style="padding: 6px 9px 9px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #5A5E69">9:00 am<span style="display: inline-flex; gap: 4px">
												<svg role="img" aria-label="Facebook" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#1877F2" />
													<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
												</svg>
												<svg role="img" aria-label="Instagram" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#D62976" />
													<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
												</svg>
											</span>
										</div>
									</div>
								</div>
								<div style="min-height: 300px; padding: 10px 8px; border-left: 1px solid #E3E4E9; background: #fff; display: flex; flex-direction: column; gap: 8px">
									<div style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #5A5E69">Sat<span style="font-weight: 600; color: #101114">2</span>
									</div>
									<div style="border: 1px solid #E3E4E9; border-radius: 11px; background: #fff; overflow: hidden; box-shadow: 0 2px 6px -2px rgba(16,17,20,.14)">
										<svg role="img" aria-label="Post design: Plant swap, Saturday from 10" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%">
											<Art name="plant-swap-saturday-from-10-3d59" />
										</svg>
										<div style="padding: 8px 9px 0; font-size: 13px; font-weight: 500; line-height: 1.3">Plant swap, Saturday from 10</div>
										<div style="padding: 6px 9px 9px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; color: #5A5E69">7:30 am<span style="display: inline-flex; gap: 4px">
												<svg role="img" aria-label="Facebook" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#1877F2" />
													<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
												</svg>
												<svg role="img" aria-label="Instagram" width="15" height="15" viewBox="0 0 24 24" style="flex: none">
													<rect width="24" height="24" rx="7" fill="#D62976" />
													<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
													<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
												</svg>
											</span>
										</div>
									</div>
								</div>
								<div style="min-height: 300px; padding: 10px 8px; border-left: 1px solid #E3E4E9; background: #fff; display: flex; flex-direction: column; gap: 8px">
									<div style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: #5A5E69">Sun<span style="font-weight: 600; color: #101114">3</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		</div> <section style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-block: 40px 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px 36px; font-size: 16px; color: #5A5E69">
			<span>Publishes to</span>
			<span style="display: inline-flex; align-items: center; gap: 9px; color: #101114; font-weight: 500">
				<svg role="img" aria-label="Facebook" width="24" height="24" viewBox="0 0 24 24" style="flex: none">
					<rect width="24" height="24" rx="7" fill="#1877F2" />
					<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
				</svg>Facebook</span>
			<span style="display: inline-flex; align-items: center; gap: 9px; color: #101114; font-weight: 500">
				<svg role="img" aria-label="Instagram" width="24" height="24" viewBox="0 0 24 24" style="flex: none">
					<rect width="24" height="24" rx="7" fill="#D62976" />
					<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
					<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
					<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
				</svg>Instagram</span>
			<span style="display: inline-flex; align-items: center; gap: 9px; color: #101114; font-weight: 500">
				<svg role="img" aria-label="LinkedIn" width="24" height="24" viewBox="0 0 24 24" style="flex: none">
					<rect width="24" height="24" rx="7" fill="#0A66C2" />
					<text x="12" y="16.800" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">in</text>
				</svg>LinkedIn</span>
			<span style="display: inline-flex; align-items: center; gap: 9px; color: #101114; font-weight: 500">
				<svg role="img" aria-label="YouTube" width="24" height="24" viewBox="0 0 24 24" style="flex: none">
					<rect width="24" height="24" rx="7" fill="#C4161C" />
					<path d="M9.500 7.500v9l7-4.500z" fill="#fff" />
				</svg>YouTube</span>
			<span style="display: inline-flex; align-items: center; gap: 9px; color: #101114; font-weight: 500">
				<svg role="img" aria-label="Google" width="24" height="24" viewBox="0 0 24 24" style="flex: none">
					<rect width="24" height="24" rx="7" fill="#1E8E3E" />
					<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
					<text x="12" y="17.200" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">G</text>
				</svg>Google</span>
		</section> <div id="create" style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-block: clamp(64px, 7vw, 104px); display: flex; flex-direction: column; gap: clamp(64px, 7vw, 104px)"> <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 40px 72px">
				<div style="flex: 1 1 340px; min-width: 0">
					<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; ">Describe a post, or start from a template</h2>
					<p style="margin: 14px 0 0; font-size: 17px; line-height: 1.55; color: #5A5E69; max-width: 440px">Type what you want to say and choose from finished designs, or open a template that already has your logo and colours.</p>
					<ul style="list-style: none; margin: 22px 0 0; padding: 0; display: flex; flex-direction: column; gap: 11px; font-size: 16px">
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Combine parts of several templates</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Ask for changes in plain words</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Captions and hashtags are written for you</span>
						</li>
					</ul>
				</div>
				<div style="flex: 1.200 1 440px; min-width: 0">
					<div style="background: #FCEBF2; border-radius: 24px; padding: clamp(16px, 3vw, 36px)">
						<div style="background: #fff; border: 1px solid #E3E4E9; border-radius: 14px; box-shadow: 0 1px 2px rgba(16,17,20,.06), 0 20px 44px -24px rgba(16,17,20,.3); padding: 16px">
							<div style="font-size: 16px; line-height: 1.5">A post for our Saturday plant swap, bright and simple</div>
							<div style="display: flex; justify-content: space-between; align-items: center; margin-top: 18px">
								<span style="display: inline-flex; gap: 6px; align-items: center; color: #5A5E69">
									<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<rect x="3" y="4" width="18" height="16" rx="2.500" />
										<circle cx="9" cy="10" r="1.800" />
										<path d="m4 18 5-4 3 2 4-5 5 6" />
									</svg>Add a photo</span>
								<span style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 36px; padding: 0 13px; border-radius: 8px; font: 500 14px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35)">
									<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M4 20 15 9M14 4v3M12.500 5.500h3M19 9v3M17.500 10.500h3M19 3v2M18 4h2" />
									</svg>Create designs</span>
							</div>
						</div>
						<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 14px">
							<div style="padding: 5px; border-radius: 14px; background: #fff; border: 2px solid #2152F3">
								<svg role="img" aria-label="Post design: Plant swap, Saturday from 10" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 8px">
									<Art name="plant-swap-saturday-from-10-3d59" />
								</svg>
							</div>
							<div style="padding: 5px; border-radius: 14px; background: #fff; border: 2px solid transparent">
								<svg role="img" aria-label="Post design: Bring a friend for free" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 8px">
									<Art name="bring-a-friend-northside-clu-f165" />
								</svg>
							</div>
							<div style="padding: 5px; border-radius: 14px; background: #fff; border: 2px solid transparent">
								<svg role="img" aria-label="Post design: Friday run club, 5 km" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 8px">
									<Art name="run-5-km-friday-7-am-northsi-20eb" />
								</svg>
							</div>
						</div>
					</div>
				</div>
			</div> <div style="display: flex; flex-wrap: wrap-reverse; align-items: center; gap: 40px 72px">
				<div style="flex: 1.200 1 440px; min-width: 0">
					<div style="background: #EAF0EA; border-radius: 24px; padding: clamp(16px, 3vw, 36px)">
						<div style="display: flex; gap: 14px; justify-content: center">
							<div style="flex: 0 1 170px; margin-top: 26px">
								<svg role="img" aria-label="Video clip" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" style="display: block; aspect-ratio: 9 / 16; width: 100%; border-radius: 14px">
									<Art name="grown-at-home-1ed4" />
								</svg>
							</div>
							<div style="flex: 0 1 170px; ">
								<svg role="img" aria-label="Video clip" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" style="display: block; aspect-ratio: 9 / 16; width: 100%; border-radius: 14px">
									<Art name="swap-day-17aa" />
								</svg>
							</div>
							<div style="flex: 0 1 170px; margin-top: 26px">
								<svg role="img" aria-label="Video clip" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" style="display: block; aspect-ratio: 9 / 16; width: 100%; border-radius: 14px">
									<Art name="see-you-saturday-4d00" />
								</svg>
							</div>
						</div>
					</div>
				</div>
				<div style="flex: 1 1 340px; min-width: 0">
					<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; ">Turn your clips into reels and stories</h2>
					<p style="margin: 14px 0 0; font-size: 17px; line-height: 1.55; color: #5A5E69; max-width: 440px">Add clips from your phone, trim them, and your logo and colours go on by themselves.</p>
					<ul style="list-style: none; margin: 22px 0 0; padding: 0; display: flex; flex-direction: column; gap: 11px; font-size: 16px">
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Reels, Shorts, stories and longer videos</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>On-screen text and captions written for you</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Safe areas shown, so no text gets hidden</span>
						</li>
					</ul>
				</div>
			</div> <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 40px 72px">
				<div style="flex: 1 1 340px; min-width: 0">
					<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; ">Schedule once, for every network</h2>
					<p style="margin: 14px 0 0; font-size: 17px; line-height: 1.55; color: #5A5E69; max-width: 440px">Pick a time and the accounts it should go to. Marketplace sends the post and confirms each one.</p>
					<ul style="list-style: none; margin: 22px 0 0; padding: 0; display: flex; flex-direction: column; gap: 11px; font-size: 16px">
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>See the whole week at a glance</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Move or cancel a post until it goes out</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Keep drafts beside your schedule</span>
						</li>
					</ul>
				</div>
				<div style="flex: 1.200 1 440px; min-width: 0">
					<div style="background: #EDF1FF; border-radius: 24px; padding: clamp(16px, 3vw, 36px)">
						<div style="background: #fff; border: 1px solid #E3E4E9; border-radius: 14px; box-shadow: 0 1px 2px rgba(16,17,20,.06), 0 20px 44px -24px rgba(16,17,20,.3); padding: 20px; display: flex; flex-direction: column; gap: 16px">
							<div style="display: flex; gap: 14px; align-items: center">
								<svg role="img" aria-label="Post design: Pottery class this Thursday" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 72px; border-radius: 8px; flex: none">
									<Art name="pottery-class-thursday-6-pm-9177" />
								</svg>
								<div>
									<div style="font-size: 16px; font-weight: 600">Pottery class this Thursday</div>
									<div style="color: #5A5E69; margin-top: 2px">Tuesday 29 December, 5:00 pm</div>
								</div>
							</div>
							<div style="display: flex; align-items: center; gap: 12px; padding-top: 14px; border-top: 1px solid #E3E4E9">
								<svg role="img" aria-label="Facebook" width="28" height="28" viewBox="0 0 24 24" style="flex: none">
									<rect width="24" height="24" rx="7" fill="#1877F2" />
									<path d="M13.200 20v-7h2.500l.4-3h-2.900V8.200c0-.9.300-1.400 1.500-1.400h1.500V4.100c-.3 0-1.200-.1-2.200-.1-2.300 0-3.800 1.400-3.800 3.800V10H7.700v3h2.500v7z" fill="#fff" />
								</svg>
								<div style="flex: 1; min-width: 0">
									<div style="font-weight: 500">Facebook</div>
									<div style="font-size: 13px; color: #5A5E69">Northside Club</div>
								</div>
								<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px 2px 7px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; font-size: 13px; font-weight: 500; white-space: nowrap">
									<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<circle cx="12" cy="12" r="9" />
										<path d="M12 7v5l3.500 2" />
									</svg>Scheduled</span>
							</div>
							<div style="display: flex; align-items: center; gap: 12px; padding-top: 14px; border-top: 1px solid #E3E4E9">
								<svg role="img" aria-label="Instagram" width="28" height="28" viewBox="0 0 24 24" style="flex: none">
									<rect width="24" height="24" rx="7" fill="#D62976" />
									<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
									<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
									<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
								</svg>
								<div style="flex: 1; min-width: 0">
									<div style="font-weight: 500">Instagram</div>
									<div style="font-size: 13px; color: #5A5E69">@northsideclub</div>
								</div>
								<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px 2px 7px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; font-size: 13px; font-weight: 500; white-space: nowrap">
									<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<circle cx="12" cy="12" r="9" />
										<path d="M12 7v5l3.500 2" />
									</svg>Scheduled</span>
							</div>
							<div style="display: flex; align-items: center; gap: 12px; padding-top: 14px; border-top: 1px solid #E3E4E9">
								<svg role="img" aria-label="Google" width="28" height="28" viewBox="0 0 24 24" style="flex: none">
									<rect width="24" height="24" rx="7" fill="#1E8E3E" />
									<rect x=".75" y=".75" width="22.500" height="22.500" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" />
									<text x="12" y="17.200" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">G</text>
								</svg>
								<div style="flex: 1; min-width: 0">
									<div style="font-weight: 500">Google</div>
									<div style="font-size: 13px; color: #5A5E69">Northside Club, Station Road</div>
								</div>
								<span style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px 2px 7px; border-radius: 99px; background: #EDF1FF; color: #1B43C9; font-size: 13px; font-weight: 500; white-space: nowrap">
									<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<circle cx="12" cy="12" r="9" />
										<path d="M12 7v5l3.500 2" />
									</svg>Scheduled</span>
							</div>
						</div>
					</div>
				</div>
			</div> <div style="display: flex; flex-wrap: wrap-reverse; align-items: center; gap: 40px 72px">
				<div style="flex: 1.200 1 440px; min-width: 0">
					<div style="background: #F3EEFF; border-radius: 24px; padding: clamp(16px, 3vw, 36px)">
						<div style="background: #fff; border: 1px solid #E3E4E9; border-radius: 14px; box-shadow: 0 1px 2px rgba(16,17,20,.06), 0 20px 44px -24px rgba(16,17,20,.3); padding: 18px; display: flex; flex-direction: column; gap: 14px">
							<div style="display: flex; gap: 12px">
								<svg role="img" aria-label="Post design: Open mic night" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 52px; flex: none; border-radius: 8px">
									<Art name="open-mic-night-northside-clu-2aa1" />
								</svg>
								<div style="flex: 1">
									<div style="font-weight: 600">Priya</div>
									<div style="font-size: 16px">Can I bring my own guitar?</div>
								</div>
								<svg role="img" aria-label="Instagram" width="22" height="22" viewBox="0 0 24 24" style="flex: none">
									<rect width="24" height="24" rx="7" fill="#D62976" />
									<rect x="5.500" y="5.500" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.800" />
									<circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.800" />
									<circle cx="15.700" cy="8.300" r="1" fill="#fff" />
								</svg>
							</div>
							<div style="border: 1px solid #8E929D; border-radius: 10px; padding: 12px 14px; font-size: 16px">Yes, please do. We have a stand and a cable ready for you.</div>
							<div style="display: flex; align-items: center; justify-content: space-between">
								<span style="color: #5A5E69">Suggested reply</span>
								<span style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 36px; padding: 0 13px; border-radius: 8px; font: 500 14px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #2152F3; color: #fff; border: 1px solid #1B45D0; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 2px rgba(27,69,208,.35)">
									<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
										<path d="M21 3 3 10.500l7 3.500 3.500 7z" />
									</svg>Send</span>
							</div>
						</div>
					</div>
				</div>
				<div style="flex: 1 1 340px; min-width: 0">
					<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; ">Answer comments in one inbox</h2>
					<p style="margin: 14px 0 0; font-size: 17px; line-height: 1.55; color: #5A5E69; max-width: 440px">Comments and Google reviews arrive together. Marketplace suggests a reply, and nothing is sent until you press Send.</p>
					<ul style="list-style: none; margin: 22px 0 0; padding: 0; display: flex; flex-direction: column; gap: 11px; font-size: 16px">
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Facebook, Instagram, LinkedIn, YouTube and Google</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Filter by new, answered or hidden</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Edit every reply before it goes</span>
						</li>
					</ul>
				</div>
			</div> <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 40px 72px">
				<div style="flex: 1 1 340px; min-width: 0">
					<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; ">Know which posts work</h2>
					<p style="margin: 14px 0 0; font-size: 17px; line-height: 1.55; color: #5A5E69; max-width: 440px">Views, likes, comments and shares come back to one page, so you can do more of what people respond to.</p>
					<ul style="list-style: none; margin: 22px 0 0; padding: 0; display: flex; flex-direction: column; gap: 11px; font-size: 16px">
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Compare posts side by side</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>Compare networks</span>
						</li>
						<li style="display: flex; gap: 10px">
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2152F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
								<path d="m5 12.500 4.500 4.500L19 7.500" />
							</svg>
							<span>See which posts to make again</span>
						</li>
					</ul>
				</div>
				<div style="flex: 1.200 1 440px; min-width: 0">
					<div style="background: #EDF1FF; border-radius: 24px; padding: clamp(16px, 3vw, 36px)">
						<div style="background: #fff; border: 1px solid #E3E4E9; border-radius: 14px; box-shadow: 0 1px 2px rgba(16,17,20,.06), 0 20px 44px -24px rgba(16,17,20,.3); padding: 20px">
							<div style="display: flex; gap: 32px; flex-wrap: wrap">
								<div>
									<div style="color: #5A5E69">Likes</div>
									<div style="font-size: 28px; font-weight: 600; letter-spacing: -0.03em"><Num v="1,260" /></div>
								</div>
								<div>
									<div style="color: #5A5E69">Comments</div>
									<div style="font-size: 28px; font-weight: 600; letter-spacing: -0.03em"><Num v="187" /></div>
								</div>
								<div>
									<div style="color: #5A5E69">Views</div>
									<div style="font-size: 28px; font-weight: 600; letter-spacing: -0.03em"><Num v="18,660" /></div>
								</div>
							</div>
							<div style="display: flex; align-items: flex-end; gap: 14px; height: 170px; background: repeating-linear-gradient(to top, #ECEDF1 0 1px, transparent 1px 43px); margin-top: 20px; border-bottom: 1px solid #B9BCC6">
								<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 5px; font-size: 13px; font-weight: 500"><Num v="205" /><div v-fill="'height'" style="width: 100%; max-width: 34px; height: 79px; background: #2152F3; border-radius: 6px 6px 0 0"></div>
								</div>
								<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 5px; font-size: 13px; font-weight: 500"><Num v="125" /><div v-fill="'height'" style="width: 100%; max-width: 34px; height: 48px; background: #2152F3; border-radius: 6px 6px 0 0"></div>
								</div>
								<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 5px; font-size: 13px; font-weight: 500"><Num v="336" /><div v-fill="'height'" style="width: 100%; max-width: 34px; height: 130px; background: #2152F3; border-radius: 6px 6px 0 0"></div>
								</div>
								<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 5px; font-size: 13px; font-weight: 500"><Num v="200" /><div v-fill="'height'" style="width: 100%; max-width: 34px; height: 77px; background: #2152F3; border-radius: 6px 6px 0 0"></div>
								</div>
								<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 5px; font-size: 13px; font-weight: 500"><Num v="305" /><div v-fill="'height'" style="width: 100%; max-width: 34px; height: 118px; background: #2152F3; border-radius: 6px 6px 0 0"></div>
								</div>
								<div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 5px; font-size: 13px; font-weight: 500"><Num v="89" /><div v-fill="'height'" style="width: 100%; max-width: 34px; height: 34px; background: #2152F3; border-radius: 6px 6px 0 0"></div>
								</div>
							</div>
							<div style="display: flex; gap: 14px; margin-top: 10px">
								<div style="flex: 1; display: flex; justify-content: center">
									<svg role="img" aria-label="Post design: Winter choir, Sunday at 4" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; max-width: 40px; border-radius: 6px">
										<Art name="winter-choir-sunday-at-4-all-79df" />
									</svg>
								</div>
								<div style="flex: 1; display: flex; justify-content: center">
									<svg role="img" aria-label="Post design: What should we read next?" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; max-width: 40px; border-radius: 6px">
										<Art name="what-should-we-read-next-nor-5304" />
									</svg>
								</div>
								<div style="flex: 1; display: flex; justify-content: center">
									<svg role="img" aria-label="Post design: We are hiring a coach" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; max-width: 40px; border-radius: 6px">
										<Art name="apply-today-we-are-hiring-a-379a" />
									</svg>
								</div>
								<div style="flex: 1; display: flex; justify-content: center">
									<svg role="img" aria-label="Post design: Bring a friend for free" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; max-width: 40px; border-radius: 6px">
										<Art name="bring-a-friend-northside-clu-f165" />
									</svg>
								</div>
								<div style="flex: 1; display: flex; justify-content: center">
									<svg role="img" aria-label="Post design: Open mic night" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; max-width: 40px; border-radius: 6px">
										<Art name="open-mic-night-northside-clu-2aa1" />
									</svg>
								</div>
								<div style="flex: 1; display: flex; justify-content: center">
									<svg role="img" aria-label="Post design: Doors open at 7, weekdays" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; max-width: 40px; border-radius: 6px">
										<Art name="doors-open-at-7-every-weekda-122f" />
									</svg>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div> </div> <section id="types" style="background: #F6F6F8; border-block: 1px solid #E3E4E9">
			<div style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-block: clamp(64px, 7vw, 100px)">
				<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 24px">
					<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; max-width: 520px">Templates for your kind of business</h2>
					<div role="group" aria-label="Type of business" style="display: flex; flex-wrap: wrap; gap: 6px">
						<button type="button" @click="v.go_cafe" :aria-pressed="v.on_cafe" :style="`min-height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid ${v.bd_cafe}; background: ${v.bg_cafe}; color: ${v.fg_cafe}; font: 500 15px 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer`">Clubs</button>
						<button type="button" @click="v.go_salon" :aria-pressed="v.on_salon" :style="`min-height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid ${v.bd_salon}; background: ${v.bg_salon}; color: ${v.fg_salon}; font: 500 15px 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer`">Salons</button>
						<button type="button" @click="v.go_gym" :aria-pressed="v.on_gym" :style="`min-height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid ${v.bd_gym}; background: ${v.bg_gym}; color: ${v.fg_gym}; font: 500 15px 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer`">Gyms</button>
						<button type="button" @click="v.go_clinic" :aria-pressed="v.on_clinic" :style="`min-height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid ${v.bd_clinic}; background: ${v.bg_clinic}; color: ${v.fg_clinic}; font: 500 15px 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer`">Clinics</button>
						<button type="button" @click="v.go_home" :aria-pressed="v.on_home" :style="`min-height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid ${v.bd_home}; background: ${v.bg_home}; color: ${v.fg_home}; font: 500 15px 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer`">Property</button>
						<button type="button" @click="v.go_shop" :aria-pressed="v.on_shop" :style="`min-height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid ${v.bd_shop}; background: ${v.bg_shop}; color: ${v.fg_shop}; font: 500 15px 'Geist', 'Inter', system-ui, sans-serif; cursor: pointer`">Shops</button>
					</div>
				</div> <template v-if="v.on_cafe">
					<div style="margin-top: 36px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 42vw), 1fr)); gap: 20px">
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Open mic night" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="open-mic-night-northside-clu-2aa1" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Open mic night</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Plant swap, Saturday from 10" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="plant-swap-saturday-from-10-3d59" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Plant swap, Saturday from 10</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Pottery class this Thursday" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="pottery-class-thursday-6-pm-9177" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Pottery class this Thursday</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Friday run club, 5 km" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="run-5-km-friday-7-am-northsi-20eb" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Friday run club, 5 km</div>
						</a>
					</div>
				</template>
				<template v-if="v.on_salon">
					<div style="margin-top: 36px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 42vw), 1fr)); gap: 20px">
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Colour that grows out softly" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="colour-that-grows-out-softly-374b" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Colour that grows out softly</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Bring a friend for free" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="bring-a-friend-studio-nera-f-9ce5" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Bring a friend for free</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: We are hiring a coach" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="apply-today-we-are-hiring-a-b04a" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">We are hiring a coach</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: New Year opening hours" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="new-year-hours-thu-31-8-to-2-28fc" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">New Year opening hours</div>
						</a>
					</div>
				</template>
				<template v-if="v.on_gym">
					<div style="margin-top: 36px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 42vw), 1fr)); gap: 20px">
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: The 6 am club" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="6-am-club-weekdays-pulse-gym-3a43" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">The 6 am club</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Salsa for beginners" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="salsa-for-beginners-pulse-gy-d9a7" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Salsa for beginners</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Slow yoga, Monday evenings" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="slow-yoga-monday-evenings-pu-dd66" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Slow yoga, Monday evenings</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Doors open at 7, weekdays" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="doors-open-at-7-every-weekda-7bf8" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Doors open at 7, weekdays</div>
						</a>
					</div>
				</template>
				<template v-if="v.on_clinic">
					<div style="margin-top: 36px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 42vw), 1fr)); gap: 20px">
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Time for a check-up?" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="time-for-a-check-up-brightsi-e2ed" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Time for a check-up?</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: New Year opening hours" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="new-year-hours-thu-31-8-to-2-5fb8" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">New Year opening hours</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Which class should we add?" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="which-class-should-we-add-sa-c6b4" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Which class should we add?</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: We are hiring a coach" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="apply-today-we-are-hiring-a-42ba" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">We are hiring a coach</div>
						</a>
					</div>
				</template>
				<template v-if="v.on_home">
					<div style="margin-top: 36px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 42vw), 1fr)); gap: 20px">
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Open house, Sunday 2 to 4" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="open-house-sunday-2-to-4-key-9a79" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Open house, Sunday 2 to 4</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: We are hiring a coach" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="apply-today-we-are-hiring-a-5369" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">We are hiring a coach</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: New Year opening hours" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="new-year-hours-thu-31-8-to-2-eed7" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">New Year opening hours</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Doors open at 7, weekdays" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="doors-open-at-7-every-weekda-7b29" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Doors open at 7, weekdays</div>
						</a>
					</div>
				</template>
				<template v-if="v.on_shop">
					<div style="margin-top: 36px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 42vw), 1fr)); gap: 20px">
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: New in: linen" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="new-in-linen-fern-field-e1f8" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">New in: linen</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Sunday photo walk" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="photo-walk-sunday-8-am-fern-6618" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Sunday photo walk</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: Bring a friend for free" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="bring-a-friend-fern-field-fr-4d2e" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">Bring a friend for free</div>
						</a>
						<a href="/new" style="display: block">
							<svg role="img" aria-label="Post design: New Year opening hours" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 14px; box-shadow: 0 16px 32px -22px rgba(16,17,20,.55)">
								<Art name="new-year-hours-thu-31-8-to-2-326d" />
							</svg>
							<div style="margin-top: 12px; font-size: 15px; font-weight: 500">New Year opening hours</div>
						</a>
					</div>
				</template>
			</div>
		</section> <section id="faq" style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-block: clamp(64px, 7vw, 100px); display: flex; flex-wrap: wrap; gap: 32px 72px">
			<div style="flex: 1 1 280px">
				<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; ">Common questions</h2>
			</div>
			<div style="flex: 2 1 480px; min-width: 0">
				<details open style="border-top: 1px solid #E3E4E9">
					<summary style="min-height: 60px; display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 17px; font-weight: 500; cursor: pointer; list-style: none">Which networks can it publish to?<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A5E69" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
							<path d="M12 5v14M5 12h14" />
						</svg>
					</summary>
					<p style="margin: 0 0 22px; font-size: 16px; line-height: 1.6; color: #5A5E69; max-width: 600px">Facebook Pages, Instagram business and creator accounts, LinkedIn, Google Business Profile and YouTube videos publish automatically. For X and YouTube community posts, Marketplace prepares the post and you press Post.</p>
				</details>
				<details style="border-top: 1px solid #E3E4E9">
					<summary style="min-height: 60px; display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 17px; font-weight: 500; cursor: pointer; list-style: none">Do you see my social media passwords?<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A5E69" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
							<path d="M12 5v14M5 12h14" />
						</svg>
					</summary>
					<p style="margin: 0 0 22px; font-size: 16px; line-height: 1.6; color: #5A5E69; max-width: 600px">No. You sign in on each network’s own page, and you can disconnect an account at any time.</p>
				</details>
				<details style="border-top: 1px solid #E3E4E9">
					<summary style="min-height: 60px; display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 17px; font-weight: 500; cursor: pointer; list-style: none">Can the AI post without asking me?<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A5E69" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
							<path d="M12 5v14M5 12h14" />
						</svg>
					</summary>
					<p style="margin: 0 0 22px; font-size: 16px; line-height: 1.6; color: #5A5E69; max-width: 600px">No. Only you can publish or schedule a post.</p>
				</details>
				<details style="border-top: 1px solid #E3E4E9">
					<summary style="min-height: 60px; display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 17px; font-weight: 500; cursor: pointer; list-style: none">Can I have more than one brand?<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5A5E69" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none">
							<path d="M12 5v14M5 12h14" />
						</svg>
					</summary>
					<p style="margin: 0 0 22px; font-size: 16px; line-height: 1.6; color: #5A5E69; max-width: 600px">Yes. Each brand has its own logo, colours, accounts and calendar, and you switch between them in one click.</p>
				</details>
			</div>
		</section> <section style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-bottom: 80px">
			<div style="background: #1A3FBF; color: #fff; border-radius: 24px; overflow: hidden; display: flex; flex-wrap: wrap; align-items: center; gap: 28px">
				<div style="flex: 1 1 380px; box-sizing: border-box; padding: clamp(32px, 5vw, 64px)">
					<h2 style="margin: 0; font-size: clamp(28px, 3vw, 40px); line-height: 1.12; letter-spacing: -0.03em; font-weight: 600; max-width: 460px">Set up your brand and plan your first week</h2>
					<a href="/signup" style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 50px; padding: 0 18px; border-radius: 10px; font: 500 16px/1.2 'Geist', 'Inter', system-ui, sans-serif; white-space: nowrap; cursor: pointer; box-sizing: border-box; background: #fff; color: #101114; border: 1px solid #D3D6DE; box-shadow: 0 1px 2px rgba(16,17,20,.05); border-color: #fff; margin-top: 28px">Create your account</a>
				</div>
				<div class="hidem" aria-hidden="true" style="flex: 1 1 380px; align-self: stretch; height: 330px; position: relative">
					<div style="position: absolute; left: 0; top: -70px; width: 560px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; transform: rotate(-7deg)">
						<svg role="img" aria-label="Post design: Open mic night" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="open-mic-night-northside-clu-2aa1" />
						</svg>
						<svg role="img" aria-label="Post design: Bring a friend for free" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="bring-a-friend-northside-clu-f165" />
						</svg>
						<svg role="img" aria-label="Post design: Colour that grows out softly" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="colour-that-grows-out-softly-374b" />
						</svg>
						<svg role="img" aria-label="Post design: The 6 am club" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="6-am-club-weekdays-pulse-gym-3a43" />
						</svg>
						<svg role="img" aria-label="Post design: Plant swap, Saturday from 10" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="plant-swap-saturday-from-10-3d59" />
						</svg>
						<svg role="img" aria-label="Post design: Film night in the park" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="film-night-in-the-park-north-c4ee" />
						</svg>
						<svg role="img" aria-label="Post design: Open house, Sunday 2 to 4" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="open-house-sunday-2-to-4-key-9a79" />
						</svg>
						<svg role="img" aria-label="Post design: Friday run club, 5 km" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="run-5-km-friday-7-am-northsi-20eb" />
						</svg>
						<svg role="img" aria-label="Post design: Pottery class this Thursday" viewBox="0 0 400 400" style="display: block; aspect-ratio: 1; width: 100%; border-radius: 12px">
							<Art name="pottery-class-thursday-6-pm-9177" />
						</svg>
					</div>
				</div>
			</div>
		</section> <footer style="border-top: 1px solid #E3E4E9">
			<div style="width: 100%; max-width: 1200px; margin: 0 auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; padding-block: 28px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 32px; color: #5A5E69">
				<span style="display: inline-flex; align-items: center; gap: 9px; font-size: 17px; font-weight: 600; letter-spacing: -0.02em; color: #101114">
					<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
						<rect width="24" height="24" rx="6" fill="#2152F3" />
						<path d="M6 17V7l6 6 6-6v10" fill="none" stroke="#fff" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round" />
					</svg>Marketplace</span>
				<nav aria-label="Footer" style="display: flex; flex-wrap: wrap; gap: 20px">
					<a href="#create">Product</a>
					<a href="#types">Templates</a>
					<a href="#faq">Questions</a>
					<a href="/login">Log in</a>
				</nav>
				<span>Businesses and figures shown are examples.</span>
			</div>
		</footer> </div>
</template>

<script setup>
import { Logic, useLogic } from '../logic'
import Art from '../parts/Art.vue'

class Screen extends Logic {
	state = { t: 'cafe' };
	renderVals() { const v = {}; ["cafe","salon","gym","clinic","home","shop"].forEach((k) => { const a = this.state.t === k; v['on_' + k] = a; v['go_' + k] = () => this.setState({ t: k }); v['bg_' + k] = a ? '#101114' : '#fff'; v['fg_' + k] = a ? '#fff' : '#101114'; v['bd_' + k] = a ? '#101114' : '#CFD1D8'; }); return v; }
}
const v = useLogic(Screen)
</script>

<style scoped>
.ask{transition:border-color .16s,box-shadow .16s}.ask textarea{outline:none !important}.ask textarea::placeholder{color:#6B707C;opacity:1}.ask:has(textarea:focus){border-color:#2152F3 !important;box-shadow:0 0 0 4px rgba(33,82,243,.13),0 18px 40px -22px rgba(16,17,20,.32) !important}.ask .opt{transition:border-color .16s}.ask .opt:hover,.ask .opt[aria-expanded="true"]{border-color:#8E929D !important}.ask .tile:hover,.ask .tile[aria-expanded="true"]{border-color:#2152F3 !important}
.skl{animation:skl 1s ease-in-out infinite alternate}@keyframes skl{to{opacity:.45}}
@media (prefers-reduced-motion: reduce){*{transition:none !important;animation:none !important}}
@media (max-width: 860px){.z4>div{grid-template-columns:repeat(2,minmax(0,1fr)) !important}.pw{position:static !important}.pp{left:8px !important;right:8px !important;width:auto !important}.side{display:none !important}.mob{display:flex !important}.hidem{display:none !important}aside:not(.side){flex:1 1 100% !important;min-width:0 !important;border-left:0 !important}}
</style>
