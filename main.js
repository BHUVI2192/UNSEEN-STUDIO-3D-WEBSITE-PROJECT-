/* ========================================
   MAIN JAVASCRIPT
   Unseen Studio Portfolio
   ======================================== */

// Wait for DOM and scripts to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing...');

    // Register GSAP plugins first
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        console.log('GSAP and ScrollTrigger registered');
    } else {
        console.error('GSAP or ScrollTrigger not loaded!');
    }

    // Initialize components
    try {
        initLenis();
    } catch (e) {
        console.warn('Lenis failed to initialize:', e);
    }

    initEntranceGate();
    initNavigation();
    initMenu();
    initHeroAnimations();
    initScrollAnimations();
    initFilterPills();
    initContactToggles();
});

/* ========================================
   LENIS SMOOTH SCROLL
   ======================================== */
let lenis = null;

function initLenis() {
    // Check if Lenis is available
    if (typeof Lenis === 'undefined') {
        console.warn('Lenis not loaded, using native scroll');
        return;
    }

    lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Sync with GSAP ScrollTrigger if available
    if (typeof ScrollTrigger !== 'undefined') {
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
    }
}

/* ========================================
   ENTRANCE GATE
   ======================================== */
function initEntranceGate() {
    const gate = document.getElementById('entranceGate');
    const mainSite = document.getElementById('mainSite');
    const enterBtn = document.getElementById('enterBtn');
    const enterSilent = document.getElementById('enterSilent');

    if (!gate || !mainSite) {
        console.error('Entrance gate elements not found');
        return;
    }

    console.log('Initializing entrance gate...');

    // Faster, optimized animation timeline
    const entranceTimeline = gsap.timeline({ delay: 0.3 });

    entranceTimeline
        // Hide bars quickly
        .to('.eye-bar', {
            scaleX: 0,
            duration: 0.5,
            ease: 'power2.out'
        })
        // Show eyes
        .to('.eye-outline', {
            opacity: 1,
            duration: 0.2
        }, '-=0.3')
        .to('.pupil', {
            opacity: 1,
            duration: 0.2
        }, '-=0.1')
        // Quick pupil look
        .to('.left-pupil', {
            attr: { cx: 22 },
            duration: 0.25,
            ease: 'power1.inOut'
        }, '+=0.1')
        .to('.right-pupil', {
            attr: { cx: 92 },
            duration: 0.25,
            ease: 'power1.inOut'
        }, '-=0.2')
        .to(['.left-pupil', '.right-pupil'], {
            attr: { cx: (i) => i === 0 ? 25 : 95 },
            duration: 0.2,
            ease: 'power1.out'
        }, '+=0.15')
        // Animate content - faster stagger
        .to('.entrance-title', {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out'
        }, '-=0.1')
        .to('.tagline-line', {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.08,
            ease: 'power2.out'
        }, '-=0.2')
        .to('.enter-btn', {
            opacity: 1,
            y: 0,
            duration: 0.3,
            ease: 'power2.out'
        }, '-=0.1')
        .to('.enter-silent', {
            opacity: 1,
            duration: 0.3
        }, '-=0.2');

    // Enter button click
    function enterSite() {
        console.log('Entering site...');

        gsap.to(gate, {
            opacity: 0,
            scale: 1.05,
            duration: 0.6,
            ease: 'power2.inOut',
            onComplete: () => {
                gate.style.display = 'none';
            }
        });

        gsap.to(mainSite, {
            opacity: 1,
            scale: 1,
            duration: 0.6,
            ease: 'power2.out',
            delay: 0.2,
            onStart: () => {
                mainSite.classList.add('visible');
            },
            onComplete: () => {
                triggerHeroAnimations();
            }
        });
    }

    if (enterBtn) {
        enterBtn.addEventListener('click', enterSite);
    }

    if (enterSilent) {
        enterSilent.addEventListener('click', (e) => {
            e.preventDefault();
            enterSite();
        });
    }
}

/* ========================================
   NAVIGATION
   ======================================== */
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navItems = document.querySelectorAll('.nav-item');
    const navBlob = document.querySelector('.nav-blob');

    if (!navbar) return;

    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Letter-by-letter animation for nav items
    navItems.forEach(item => {
        const text = item.textContent;
        const letters = text.split('');
        item.innerHTML = letters.map(letter =>
            `<span style="display: inline-block;">${letter === ' ' ? '&nbsp;' : letter}</span>`
        ).join('');

        const spans = item.querySelectorAll('span');

        item.addEventListener('mouseenter', () => {
            // Flicker effect
            spans.forEach((span, i) => {
                gsap.to(span, {
                    opacity: 0.5,
                    duration: 0.1,
                    delay: i * 0.03,
                    yoyo: true,
                    repeat: 1,
                    ease: 'power2.inOut'
                });
            });

            // Blob effect
            if (navBlob && navbar) {
                const rect = item.getBoundingClientRect();
                const navRect = navbar.getBoundingClientRect();

                gsap.to(navBlob, {
                    x: rect.left - navRect.left + rect.width / 2 - 30,
                    y: rect.top - navRect.top + rect.height / 2 - 15,
                    opacity: 0.5,
                    duration: 0.4,
                    ease: 'power2.out'
                });
            }
        });

        item.addEventListener('mouseleave', () => {
            spans.forEach(span => {
                gsap.to(span, {
                    opacity: 1,
                    duration: 0.2,
                    ease: 'power2.out'
                });
            });

            if (navBlob) {
                gsap.to(navBlob, {
                    opacity: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            }
        });
    });
}

/* ========================================
   FULLSCREEN MENU
   ======================================== */
function initMenu() {
    const menuTrigger = document.getElementById('menuTrigger');
    const menuOverlay = document.getElementById('menuOverlay');
    const menuClose = document.getElementById('menuClose');
    const menuItems = document.querySelectorAll('.menu-item');

    if (!menuTrigger || !menuOverlay) return;

    function openMenu() {
        menuOverlay.classList.add('open');

        // Disable scroll
        if (lenis) lenis.stop();
        document.body.style.overflow = 'hidden';

        // Animate menu items
        gsap.fromTo(menuItems,
            { opacity: 0, x: -30 },
            {
                opacity: 1,
                x: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: 'power3.out',
                delay: 0.3
            }
        );
    }

    function closeMenu() {
        // Animate menu items out
        gsap.to(menuItems, {
            opacity: 0,
            x: -30,
            duration: 0.3,
            stagger: 0.05,
            ease: 'power2.in',
            onComplete: () => {
                menuOverlay.classList.remove('open');

                // Re-enable scroll
                if (lenis) lenis.start();
                document.body.style.overflow = '';
            }
        });
    }

    menuTrigger.addEventListener('click', openMenu);
    if (menuClose) {
        menuClose.addEventListener('click', closeMenu);
    }

    // Close menu when clicking a menu item
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            closeMenu();
        });
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuOverlay.classList.contains('open')) {
            closeMenu();
        }
    });
}

/* ========================================
   HERO ANIMATIONS
   ======================================== */
let heroAnimationsTriggered = false;

function initHeroAnimations() {
    // These animations will be triggered after entrance gate
}

function triggerHeroAnimations() {
    if (heroAnimationsTriggered) return;
    heroAnimationsTriggered = true;

    console.log('Triggering hero animations...');

    const heroTimeline = gsap.timeline({ delay: 0.5 });

    heroTimeline
        // Label
        .to('.hero-label', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out'
        })
        // Headline lines
        .to('.headline-line', {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power3.out'
        }, '-=0.4')
        // CTA button
        .to('.hero-cta', {
            opacity: 1,
            scale: 1,
            duration: 0.6,
            ease: 'elastic.out(1, 0.5)'
        }, '-=0.3');
}

/* ========================================
   SCROLL ANIMATIONS
   ======================================== */
function initScrollAnimations() {
    if (typeof ScrollTrigger === 'undefined') {
        console.warn('ScrollTrigger not available');
        // Make cards visible without animation
        document.querySelectorAll('.project-card').forEach(card => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        });
        return;
    }

    // Section title animations
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.from(title, {
            scrollTrigger: {
                trigger: title,
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            y: 60,
            duration: 0.8,
            ease: 'power3.out'
        });
    });

    // Project cards stagger animation
    gsap.utils.toArray('.project-card').forEach((card, i) => {
        gsap.to(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: (i % 2) * 0.15,
            ease: 'power3.out'
        });
    });

    // Background spheres parallax
    gsap.utils.toArray('.bg-sphere').forEach((sphere, i) => {
        gsap.to(sphere, {
            scrollTrigger: {
                trigger: '.projects',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1
            },
            y: i % 2 === 0 ? -100 : 100,
            ease: 'none'
        });
    });

    // Contact section animations
    const contactSection = document.querySelector('.contact');
    if (contactSection) {
        gsap.from('.contact-headline', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 70%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            y: 60,
            duration: 0.8,
            ease: 'power3.out'
        });

        gsap.from('.contact-toggles', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 60%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            y: 40,
            duration: 0.6,
            delay: 0.2,
            ease: 'power3.out'
        });

        gsap.from('.contact-email', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 50%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            y: 40,
            duration: 0.6,
            delay: 0.3,
            ease: 'power3.out'
        });
    }
}

/* ========================================
   FILTER PILLS
   ======================================== */
function initFilterPills() {
    const pills = document.querySelectorAll('.filter-pill');
    const cards = document.querySelectorAll('.project-card');

    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            const filter = pill.dataset.filter;

            // Update active state
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            // Filter cards
            cards.forEach(card => {
                const categories = card.dataset.category?.split(' ') || [];
                const shouldShow = filter === 'all' || categories.includes(filter);

                if (shouldShow) {
                    gsap.to(card, {
                        opacity: 1,
                        scale: 1,
                        duration: 0.4,
                        ease: 'power2.out'
                    });
                    card.style.display = 'block';
                } else {
                    gsap.to(card, {
                        opacity: 0,
                        scale: 0.95,
                        duration: 0.3,
                        ease: 'power2.in',
                        onComplete: () => {
                            card.style.display = 'none';
                        }
                    });
                }
            });
        });
    });
}

/* ========================================
   CONTACT TOGGLES
   ======================================== */
function initContactToggles() {
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    const emailLink = document.querySelector('.contact-email');

    toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            toggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update email based on selection
            const type = btn.dataset.type;
            if (emailLink) {
                if (type === 'business') {
                    emailLink.textContent = 'projects@unseen.co';
                    emailLink.href = 'mailto:projects@unseen.co';
                } else {
                    emailLink.textContent = 'hello@unseen.co';
                    emailLink.href = 'mailto:hello@unseen.co';
                }

                // Animate email change
                gsap.fromTo(emailLink,
                    { opacity: 0, y: 10 },
                    { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
                );
            }
        });
    });
}
