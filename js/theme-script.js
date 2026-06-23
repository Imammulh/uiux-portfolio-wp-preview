/**
 * Custom JavaScript for UI & UX Portfolio WordPress Theme
 *
 * Implements the live Jakarta clock, clipboard email copier, smooth scroll anchors,
 * and standard custom hover event handling from the Claude design system.
 */

document.addEventListener('DOMContentLoaded', () => {
	// 1. Live Jakarta Clock (GMT+7)
	const clockEls = document.querySelectorAll('[data-clock]');
	if (clockEls.length > 0) {
		const fmt = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Jakarta',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false
		});
		
		const tick = () => {
			try {
				const timeStr = fmt.format(new Date()) + ' GMT+7';
				clockEls.forEach(el => {
					el.textContent = timeStr;
				});
			} catch (e) {
				console.error('Clock rendering error:', e);
			}
		};
		tick();
		setInterval(tick, 1000);
	}

	// 2. Clipboard Email Copier
	const EMAIL = 'maya.sutanto@gmail.com';
	const statusEl = document.querySelector('[data-copy-status]');
	const copyTriggers = document.querySelectorAll('[data-copy-trigger]');
	
	let defaultHTML = statusEl ? statusEl.innerHTML : '';
	let copyTimeout;

	const doCopy = () => {
		try {
			if (navigator.clipboard && navigator.clipboard.writeText) {
				navigator.clipboard.writeText(EMAIL);
			} else {
				// Fallback if clipboard API is not available (e.g. non-HTTPS environments)
				const textArea = document.createElement('textarea');
				textArea.value = EMAIL;
				textArea.style.position = 'fixed'; // Avoid scrolling to bottom
				document.body.appendChild(textArea);
				textArea.focus();
				textArea.select();
				document.execCommand('copy');
				document.body.removeChild(textArea);
			}
		} catch (e) {
			console.error('Clipboard copy failed:', e);
		}
		
		if (statusEl) {
			statusEl.textContent = '✓ Email copied to clipboard';
			statusEl.style.color = 'var(--accent, #FF7A45)';
			clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => {
				statusEl.innerHTML = defaultHTML;
				statusEl.style.color = '';
			}, 2200);
		}
	};

	// Copy trigger keyboard shortcut 'c' or 'C'
	document.addEventListener('keydown', (e) => {
		if ((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey && !e.altKey) {
			const t = e.target;
			if (t && /input|textarea|select/i.test(t.tagName)) return;
			doCopy();
		}
	});

	// Click events on mail links and triggers
	copyTriggers.forEach(el => {
		el.addEventListener('click', (ev) => {
			if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href').indexOf('mailto') === 0) {
				doCopy();
				return;
			}
			ev.preventDefault();
			doCopy();
		});
	});

	// 3. Smooth Scroll for In-Page Anchors with Header Offset
	document.querySelectorAll('a[href^="#"]').forEach(a => {
		a.addEventListener('click', (ev) => {
			const id = a.getAttribute('href');
			if (id && id.length > 1) {
				const tgt = document.querySelector(id);
				if (tgt) {
					ev.preventDefault();
					const headerOffset = 68; // Height of sticky header
					const elementPosition = tgt.getBoundingClientRect().top;
					const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
					
					window.scrollTo({
						top: offsetPosition,
						behavior: 'smooth'
					});
				}
			}
		});
	});

	// 4. Custom Hover Handler for `style-hover` attribute
	const hoverElements = document.querySelectorAll('[style-hover]');
	hoverElements.forEach(el => {
		const defaultStyle = el.getAttribute('style') || '';
		const hoverStyleStr = el.getAttribute('style-hover') || '';
		
		el.addEventListener('mouseenter', () => {
			hoverStyleStr.split(';').forEach(rule => {
				const separatorIndex = rule.indexOf(':');
				if (separatorIndex !== -1) {
					const prop = rule.slice(0, separatorIndex).trim();
					const val = rule.slice(separatorIndex + 1).trim();
					if (prop && val) {
						el.style[prop] = val;
					}
				}
			});
		});
		
		el.addEventListener('mouseleave', () => {
			// Restore default styles
			el.setAttribute('style', defaultStyle);
			
			// Retain dynamic accent variable if set on root
			const root = document.getElementById('theme-root');
			if (root && root.style.getPropertyValue('--accent')) {
				el.style.setProperty('--accent', root.style.getPropertyValue('--accent'));
			}
		});
	});

	// 5. Mobile Hamburger Menu Toggle
	const mobileToggle = document.querySelector('.mobile-nav-toggle');
	const mobileDrawer = document.querySelector('.mobile-nav-drawer');
	const hamburgerIcon = document.querySelector('.hamburger-icon');
	const closeIcon = document.querySelector('.close-icon');

	if (mobileToggle && mobileDrawer) {
		const toggleMenu = () => {
			const isOpen = mobileDrawer.classList.toggle('is-open');
			if (isOpen) {
				hamburgerIcon.style.display = 'none';
				closeIcon.style.display = 'block';
			} else {
				hamburgerIcon.style.display = 'block';
				closeIcon.style.display = 'none';
			}
		};

		mobileToggle.addEventListener('click', (ev) => {
			ev.stopPropagation();
			toggleMenu();
		});

		// Close drawer when clicking any link inside the mobile drawer
		mobileDrawer.querySelectorAll('a').forEach(link => {
			link.addEventListener('click', () => {
				mobileDrawer.classList.remove('is-open');
				hamburgerIcon.style.display = 'block';
				closeIcon.style.display = 'none';
			});
		});

		// Close drawer when clicking outside the header/drawer
		document.addEventListener('click', (ev) => {
			if (mobileDrawer.classList.contains('is-open') && !mobileDrawer.contains(ev.target) && !mobileToggle.contains(ev.target)) {
				mobileDrawer.classList.remove('is-open');
				hamburgerIcon.style.display = 'block';
				closeIcon.style.display = 'none';
			}
		});
	}

	// 6. Image Preview & Zoom Lightbox
	const articleImages = document.querySelectorAll('article img, article figure img, img.hero-image-zoomable, .wp-post-image');
	if (articleImages.length > 0) {
		// Create lightbox elements dynamically if not already in DOM
		let lightbox = document.querySelector('.maya-lightbox');
		if (!lightbox) {
			lightbox = document.createElement('div');
			lightbox.className = 'maya-lightbox';
			lightbox.innerHTML = `
				<button class="maya-lightbox-close" aria-label="Close preview">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<line x1="18" y1="6" x2="6" y2="18"></line>
						<line x1="6" y1="6" x2="18" y2="18"></line>
					</svg>
				</button>
				<div class="maya-lightbox-content">
					<img class="maya-lightbox-img" src="" alt="Preview image" draggable="false" />
				</div>
				<div class="maya-lightbox-toolbar">
					<button class="maya-lightbox-btn zoom-out-btn" aria-label="Zoom out">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<line x1="5" y1="12" x2="19" y2="12"></line>
						</svg>
					</button>
					<span class="maya-lightbox-indicator">100%</span>
					<button class="maya-lightbox-btn zoom-in-btn" aria-label="Zoom in">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<line x1="12" y1="5" x2="12" y2="19"></line>
							<line x1="5" y1="12" x2="19" y2="12"></line>
						</svg>
					</button>
					<button class="maya-lightbox-btn reset-btn" aria-label="Reset zoom">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path>
						</svg>
					</button>
				</div>
			`;
			document.body.appendChild(lightbox);
		}

		const lightboxImg = lightbox.querySelector('.maya-lightbox-img');
		const closeBtn = lightbox.querySelector('.maya-lightbox-close');
		const zoomInBtn = lightbox.querySelector('.zoom-in-btn');
		const zoomOutBtn = lightbox.querySelector('.zoom-out-btn');
		const resetBtn = lightbox.querySelector('.reset-btn');
		const indicator = lightbox.querySelector('.maya-lightbox-indicator');

		let scale = 1;
		let posX = 0;
		let posY = 0;
		let isDragging = false;
		let startX = 0;
		let startY = 0;

		const updateTransform = () => {
			lightboxImg.style.transform = `translate(${posX}px, ${posY}px) scale(${scale})`;
			indicator.textContent = `${Math.round(scale * 100)}%`;
		};

		const resetState = () => {
			scale = 1;
			posX = 0;
			posY = 0;
			updateTransform();
		};

		const zoom = (amount) => {
			scale = Math.max(0.5, Math.min(4, scale + amount));
			updateTransform();
		};

		// Attach click events on case study images
		articleImages.forEach(img => {
			img.addEventListener('click', (ev) => {
				ev.preventDefault();
				ev.stopPropagation();
				lightboxImg.src = img.src;
				lightboxImg.alt = img.alt || 'Portfolio image preview';
				resetState();
				lightbox.classList.add('is-open');
				document.body.style.overflow = 'hidden'; // Lock body scroll
			});
		});

		const closeLightbox = () => {
			lightbox.classList.remove('is-open');
			document.body.style.overflow = '';
			setTimeout(() => {
				lightboxImg.src = '';
			}, 300);
		};

		closeBtn.addEventListener('click', closeLightbox);
		
		// Close when clicking outside target image
		lightbox.addEventListener('click', (ev) => {
			if (ev.target === lightbox || ev.target === lightbox.querySelector('.maya-lightbox-content')) {
				closeLightbox();
			}
		});

		// Zoom Buttons
		zoomInBtn.addEventListener('click', (ev) => {
			ev.stopPropagation();
			zoom(0.25);
		});
		zoomOutBtn.addEventListener('click', (ev) => {
			ev.stopPropagation();
			zoom(-0.25);
		});
		resetBtn.addEventListener('click', (ev) => {
			ev.stopPropagation();
			resetState();
		});

		// Keyboard event listeners
		document.addEventListener('keydown', (ev) => {
			if (!lightbox.classList.contains('is-open')) return;

			if (ev.key === 'Escape') {
				closeLightbox();
			} else if (ev.key === '=' || ev.key === '+') {
				zoom(0.25);
			} else if (ev.key === '-') {
				zoom(-0.25);
			} else if (ev.key === '0') {
				resetState();
			}
		});

		// Mouse wheel zooming
		lightbox.addEventListener('wheel', (ev) => {
			if (!lightbox.classList.contains('is-open')) return;
			ev.preventDefault();
			const zoomAmount = ev.deltaY < 0 ? 0.15 : -0.15;
			zoom(zoomAmount);
		}, { passive: false });

		// Click to zoom toggle (double click)
		lightboxImg.addEventListener('dblclick', (ev) => {
			ev.stopPropagation();
			if (scale !== 1) {
				resetState();
			} else {
				scale = 2;
				updateTransform();
			}
		});

		// Mouse Dragging (Pan)
		lightboxImg.addEventListener('mousedown', (ev) => {
			if (!lightbox.classList.contains('is-open')) return;
			ev.preventDefault();
			isDragging = true;
			startX = ev.clientX - posX;
			startY = ev.clientY - posY;
			lightboxImg.style.transition = 'none';
		});

		document.addEventListener('mousemove', (ev) => {
			if (!isDragging) return;
			ev.preventDefault();
			posX = ev.clientX - startX;
			posY = ev.clientY - startY;
			updateTransform();
		});

		document.addEventListener('mouseup', () => {
			if (isDragging) {
				isDragging = false;
				lightboxImg.style.transition = 'transform 0.1s ease-out';
			}
		});

		// Touch gestures for mobile zoom/pan
		let touchStartDist = 0;
		let initialScale = 1;

		lightboxImg.addEventListener('touchstart', (ev) => {
			if (!lightbox.classList.contains('is-open')) return;
			if (ev.touches.length === 2) {
				touchStartDist = Math.hypot(
					ev.touches[0].clientX - ev.touches[1].clientX,
					ev.touches[0].clientY - ev.touches[1].clientY
				);
				initialScale = scale;
			} else if (ev.touches.length === 1) {
				isDragging = true;
				startX = ev.touches[0].clientX - posX;
				startY = ev.touches[0].clientY - posY;
				lightboxImg.style.transition = 'none';
			}
		});

		lightboxImg.addEventListener('touchmove', (ev) => {
			if (!lightbox.classList.contains('is-open')) return;
			if (ev.touches.length === 2 && touchStartDist > 0) {
				ev.preventDefault();
				const dist = Math.hypot(
					ev.touches[0].clientX - ev.touches[1].clientX,
					ev.touches[0].clientY - ev.touches[1].clientY
				);
				const factor = dist / touchStartDist;
				scale = Math.max(0.5, Math.min(4, initialScale * factor));
				updateTransform();
			} else if (ev.touches.length === 1 && isDragging) {
				ev.preventDefault();
				posX = ev.touches[0].clientX - startX;
				posY = ev.touches[0].clientY - startY;
				updateTransform();
			}
		});

		lightboxImg.addEventListener('touchend', (ev) => {
			if (isDragging) {
				isDragging = false;
				lightboxImg.style.transition = 'transform 0.1s ease-out';
			}
			if (ev.touches.length < 2) {
				touchStartDist = 0;
			}
		});
	}
});
