/**
 * ClienteMax Landing Page - Main JavaScript
 * Handles all interactive functionality
 */

(function() {
    'use strict';

    // =====================================================
    // DOM Elements
    // =====================================================
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const heroCarousel = document.getElementById('heroCarousel');
    const carouselPrev = document.getElementById('carouselPrev');
    const carouselNext = document.getElementById('carouselNext');
    const carouselDots = document.getElementById('carouselDots');
    const pricingToggle = document.getElementById('pricingToggle');
    const backToTop = document.getElementById('backToTop');
    const playMainVideo = document.getElementById('playMainVideo');
    const mainVideoPlaceholder = document.getElementById('mainVideoPlaceholder');
    const mainVideoPlayer = document.getElementById('mainVideoPlayer');

    // =====================================================
    // Utility Functions
    // =====================================================

    /**
     * Debounce function for performance optimization
     */
    function debounce(func, wait = 10) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Throttle function for scroll events
     */
    function throttle(func, limit = 100) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // =====================================================
    // Navigation
    // =====================================================

    /**
     * Handle navbar scroll effect
     */
    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    /**
     * Toggle mobile navigation
     */
    function toggleMobileNav() {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    }

    /**
     * Close mobile nav when clicking a link
     */
    function closeMobileNav() {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }

    /**
     * Update active nav link based on scroll position
     */
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    /**
     * Smooth scroll to section
     */
    function smoothScrollToSection(e) {
        const href = e.currentTarget.getAttribute('href');
        if (href.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                closeMobileNav();
            }
        }
    }

    // =====================================================
    // Hero Carousel
    // =====================================================

    let currentSlide = 0;
    let carouselInterval;
    const slides = heroCarousel ? heroCarousel.querySelectorAll('.carousel-slide') : [];
    const dots = carouselDots ? carouselDots.querySelectorAll('.dot') : [];
    const totalSlides = slides.length;

    /**
     * Show specific slide
     */
    function showSlide(index) {
        if (index >= totalSlides) index = 0;
        if (index < 0) index = totalSlides - 1;

        currentSlide = index;

        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }

    /**
     * Next slide
     */
    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    /**
     * Previous slide
     */
    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    /**
     * Start carousel autoplay
     */
    function startCarouselAutoplay() {
        carouselInterval = setInterval(nextSlide, 5000);
    }

    /**
     * Stop carousel autoplay
     */
    function stopCarouselAutoplay() {
        clearInterval(carouselInterval);
    }

    /**
     * Initialize carousel
     */
    function initCarousel() {
        if (!heroCarousel) return;

        // Navigation buttons
        if (carouselPrev) {
            carouselPrev.addEventListener('click', () => {
                prevSlide();
                stopCarouselAutoplay();
                startCarouselAutoplay();
            });
        }

        if (carouselNext) {
            carouselNext.addEventListener('click', () => {
                nextSlide();
                stopCarouselAutoplay();
                startCarouselAutoplay();
            });
        }

        // Dot navigation
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
                stopCarouselAutoplay();
                startCarouselAutoplay();
            });
        });

        // Touch/Swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        heroCarousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        heroCarousel.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
                stopCarouselAutoplay();
                startCarouselAutoplay();
            }
        }

        // Start autoplay
        startCarouselAutoplay();

        // Pause on hover
        heroCarousel.addEventListener('mouseenter', stopCarouselAutoplay);
        heroCarousel.addEventListener('mouseleave', startCarouselAutoplay);
    }

    // =====================================================
    // Pricing Toggle
    // =====================================================

    let isAnnual = false;

    /**
     * Toggle pricing period
     */
    function togglePricing() {
        isAnnual = !isAnnual;
        pricingToggle.classList.toggle('active', isAnnual);

        // Update toggle labels
        const monthlyLabel = document.querySelector('.toggle-label[data-period="monthly"]');
        const annualLabel = document.querySelector('.toggle-label[data-period="annual"]');

        if (monthlyLabel && annualLabel) {
            monthlyLabel.classList.toggle('active', !isAnnual);
            annualLabel.classList.toggle('active', isAnnual);
        }

        // Update prices with animation
        const priceAmounts = document.querySelectorAll('.amount');
        priceAmounts.forEach(amount => {
            const monthly = amount.dataset.monthly;
            const annual = amount.dataset.annual;

            if (monthly && annual) {
                amount.style.opacity = '0';
                amount.style.transform = 'translateY(-10px)';

                setTimeout(() => {
                    amount.textContent = isAnnual ? annual : monthly;
                    amount.style.opacity = '1';
                    amount.style.transform = 'translateY(0)';
                }, 150);
            }
        });
    }

    /**
     * Initialize pricing toggle
     */
    function initPricingToggle() {
        if (!pricingToggle) return;

        pricingToggle.addEventListener('click', togglePricing);

        // Set initial state
        const monthlyLabel = document.querySelector('.toggle-label[data-period="monthly"]');
        if (monthlyLabel) {
            monthlyLabel.classList.add('active');
        }
    }

    // =====================================================
    // Back to Top Button
    // =====================================================

    /**
     * Handle back to top visibility
     */
    function handleBackToTop() {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }

    /**
     * Scroll to top
     */
    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    /**
     * Initialize back to top button
     */
    function initBackToTop() {
        if (!backToTop) return;
        backToTop.addEventListener('click', scrollToTop);
    }

    // =====================================================
    // Video Player
    // =====================================================

    /**
     * Initialize video player
     */
    function initVideoPlayer() {
        if (!playMainVideo || !mainVideoPlaceholder || !mainVideoPlayer) return;

        playMainVideo.addEventListener('click', () => {
            mainVideoPlaceholder.style.display = 'none';
            mainVideoPlayer.style.display = 'block';

            const video = mainVideoPlayer.querySelector('video');
            if (video) {
                video.play();
            }
        });
    }

    // =====================================================
    // Scroll Animations
    // =====================================================

    /**
     * Initialize scroll animations using Intersection Observer
     */
    function initScrollAnimations() {
        // Elements to animate
        const animateElements = [
            '.problem-card',
            '.flow-step',
            '.feature-card',
            '.case-card',
            '.testimonial-card',
            '.pricing-card',
            '.section-header',
            '.problem-chart',
            '.testimonial-video-main'
        ];

        // Add animation class to elements
        animateElements.forEach(selector => {
            document.querySelectorAll(selector).forEach((el, index) => {
                el.classList.add('animate-on-scroll');
                el.setAttribute('data-delay', (index % 4) + 1);
            });
        });

        // Create observer
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');

                    // Animate chart bars when visible
                    if (entry.target.classList.contains('problem-chart')) {
                        animateChartBars();
                    }
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observe elements
        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });
    }

    /**
     * Animate chart bars
     */
    function animateChartBars() {
        const bars = document.querySelectorAll('.chart-bar');
        bars.forEach((bar, index) => {
            setTimeout(() => {
                bar.classList.add('animated');
            }, index * 200);
        });
    }

    // =====================================================
    // Counter Animation
    // =====================================================

    /**
     * Animate number counting
     */
    function animateCounter(element, target, duration = 2000) {
        let start = 0;
        const increment = target / (duration / 16);

        function updateCounter() {
            start += increment;
            if (start < target) {
                element.textContent = Math.floor(start).toLocaleString();
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target.toLocaleString();
            }
        }

        updateCounter();
    }

    /**
     * Initialize stat counters
     */
    function initStatCounters() {
        const statNumbers = document.querySelectorAll('.stat-number');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.dataset.animated) {
                    entry.target.dataset.animated = 'true';

                    const text = entry.target.textContent;
                    const number = parseInt(text.replace(/[^0-9]/g, ''));
                    const prefix = text.match(/^[^0-9]*/)[0] || '';
                    const suffix = text.match(/[^0-9]*$/)[0] || '';

                    if (!isNaN(number)) {
                        let current = 0;
                        const increment = number / 50;
                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= number) {
                                entry.target.textContent = prefix + number.toLocaleString() + suffix;
                                clearInterval(timer);
                            } else {
                                entry.target.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
                            }
                        }, 30);
                    }
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach(stat => observer.observe(stat));
    }

    // =====================================================
    // Form Handling (For future backend integration)
    // =====================================================

    /**
     * Handle contact form submission
     * This is a placeholder for backend integration
     */
    function initFormHandling() {
        const forms = document.querySelectorAll('form');

        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();

                // Get form data
                const formData = new FormData(form);
                const data = Object.fromEntries(formData);

                // Log data (replace with actual API call)
                console.log('Form submitted:', data);

                // Show success message (placeholder)
                alert('Gracias por tu mensaje. Nos pondremos en contacto contigo pronto.');

                // Reset form
                form.reset();
            });
        });
    }

    // =====================================================
    // Button Click Handlers (For backend integration)
    // =====================================================

    /**
     * Initialize CTA button handlers
     * These are placeholders for backend integration
     */
    function initButtonHandlers() {
        // Plan buttons
        document.querySelectorAll('.pricing-card .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = btn.closest('.pricing-card');
                const planName = card.querySelector('.plan-name').textContent;
                const planPrice = card.querySelector('.amount')?.textContent || 'Personalizado';

                console.log('Plan selected:', { planName, planPrice, isAnnual });

                // Placeholder: This would redirect to checkout or show modal
                // For now, smooth scroll to contact
            });
        });

        // CTA buttons
        document.querySelectorAll('.hero-cta .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const href = btn.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    if (target) {
                        window.scrollTo({
                            top: target.offsetTop - 80,
                            behavior: 'smooth'
                        });
                    }
                }
            });
        });
    }

    // =====================================================
    // Keyboard Navigation
    // =====================================================

    /**
     * Initialize keyboard navigation
     */
    function initKeyboardNav() {
        document.addEventListener('keydown', (e) => {
            // Close mobile nav with Escape
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                closeMobileNav();
            }

            // Carousel keyboard navigation
            if (document.activeElement.closest('.hero-carousel')) {
                if (e.key === 'ArrowLeft') {
                    prevSlide();
                    stopCarouselAutoplay();
                    startCarouselAutoplay();
                } else if (e.key === 'ArrowRight') {
                    nextSlide();
                    stopCarouselAutoplay();
                    startCarouselAutoplay();
                }
            }
        });
    }

    // =====================================================
    // Performance Optimizations
    // =====================================================

    /**
     * Lazy load images
     */
    function initLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        imageObserver.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    // =====================================================
    // Initialize Everything
    // =====================================================

    function init() {
        // Navigation
        if (navToggle) {
            navToggle.addEventListener('click', toggleMobileNav);
        }

        navLinks.forEach(link => {
            link.addEventListener('click', smoothScrollToSection);
        });

        // Scroll handlers (throttled for performance)
        const throttledScrollHandler = throttle(() => {
            handleNavbarScroll();
            handleBackToTop();
            updateActiveNavLink();
        }, 100);

        window.addEventListener('scroll', throttledScrollHandler, { passive: true });

        // Initialize components
        initCarousel();
        initPricingToggle();
        initBackToTop();
        initVideoPlayer();
        initScrollAnimations();
        initStatCounters();
        initFormHandling();
        initButtonHandlers();
        initKeyboardNav();
        initLazyLoading();

        // Initial calls
        handleNavbarScroll();
        updateActiveNavLink();

        // Close mobile nav when clicking outside
        document.addEventListener('click', (e) => {
            if (navMenu.classList.contains('active') &&
                !navMenu.contains(e.target) &&
                !navToggle.contains(e.target)) {
                closeMobileNav();
            }
        });

        // Handle window resize
        window.addEventListener('resize', debounce(() => {
            if (window.innerWidth > 768) {
                closeMobileNav();
            }
        }, 250));

        console.log('ClienteMax Landing Page initialized successfully');
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
