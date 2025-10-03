/**
 * ========================================================================
 * NEON DESIGNER PORTFOLIO - SCRIPT.JS
 * World-class interactivity, scroll-triggered animations, and UI/UX behaviors.
 * This script is written in clean, modular vanilla ES6+ JavaScript.
 * ========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. DOM Elements & Variables
    /* ================================================================= */
    const body = document.body;
    const navLinks = document.querySelectorAll('#sidebar .nav-link');
    const sections = document.querySelectorAll('main section');
    const themeToggle = document.getElementById('theme-toggle');
    const contactForm = document.getElementById('contact-form');
    const progressBars = document.querySelectorAll('.proficiency-bar');
    const heroSection = document.getElementById('hero');
    const heroCTA = document.querySelector('.hero-content .hire-button');

    // Global utility function for throttling (performance)
    const throttle = (fn, delay) => {
        let timeoutId;
        return (...args) => {
            if (!timeoutId) {
                fn(...args);
                timeoutId = setTimeout(() => {
                    timeoutId = null;
                }, delay);
            }
        };
    };

    // Global utility for general scroll reveal
    const createScrollObserver = (selector, className = 'revealed', threshold = 0.15) => {
        const elements = document.querySelectorAll(selector);
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add(className);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold });

        elements.forEach(el => observer.observe(el));
    };


    // 2. Navigation & Sidebar (Smooth Scroll & Active Link Tracking)
    /* ================================================================= */
    const initSidebarNav = () => {
        // Smooth scrolling for all internal links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);

                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                    // Close mobile menu after click
                    const mobileMenu = document.querySelector('.mobile-menu-open');
                    if (mobileMenu) {
                        body.classList.remove('mobile-menu-open');
                    }
                }
            });
        });

        // Intersection Observer for Active Link Highlighting
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -70% 0px', // Highlights section when it covers most of the screen
            threshold: 0.2
        };

        const setActiveLink = (entries) => {
            entries.forEach(entry => {
                const id = entry.target.getAttribute('id');
                const correspondingLink = document.querySelector(`.nav-link[href="#${id}"]`);

                if (entry.isIntersecting) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    if (correspondingLink) {
                        correspondingLink.classList.add('active');
                    }
                }
            });
        };

        const sectionObserver = new IntersectionObserver(setActiveLink, observerOptions);
        sections.forEach(section => sectionObserver.observe(section));
    };


    // 3. Theme Toggle (Dark/Light Mode)
    /* ================================================================= */
    const initThemeToggle = () => {
        const storedTheme = localStorage.getItem('theme');
        
        // DEFAULT IS DARK: If no preference is stored, default to 'dark'
        const initialTheme = storedTheme || 'dark';
        
        // Ensure body has the correct class on load
        body.classList.add(`theme-${initialTheme}`);

        const setIcon = (theme) => {
            const toggleIcon = themeToggle.querySelector('.theme-toggle-icon');
            // CSS handles the visual switch; here we just ensure the button is correct
            // The icon class (fas fa-sun) remains, but the CSS targets the body class (theme-dark/theme-light)
            // to change the icon's visual style (sun icon vs. glowing circle).
            // We just ensure the overall body class is set.
        }

        setIcon(initialTheme);

        themeToggle.addEventListener('click', () => {
            const isDark = body.classList.contains('theme-dark');
            const newTheme = isDark ? 'light' : 'dark';

            // Remove existing theme class and add new one
            body.classList.remove(`theme-${isDark ? 'dark' : 'light'}`);
            body.classList.add(`theme-${newTheme}`);
            localStorage.setItem('theme', newTheme);
            setIcon(newTheme);
        });
    };


    // 4. Hero Animations (On Load and Scroll)
    /* ================================================================= */
    const initHeroAnimations = () => {
        // On Load Fade-In
        setTimeout(() => {
            heroSection.classList.add('fade-in'); // Assumes CSS defines a fade-in for #hero
            heroCTA.classList.add('revealed');
        }, 100);
        
        // Simple Parallax Effect (Disabled on mobile for performance)
        if (window.innerWidth > 992) {
            const heroImage = document.querySelector('.hero-illustration-placeholder');
            window.addEventListener('scroll', throttle(() => {
                const scrollY = window.scrollY;
                // Move image slightly against the scroll
                if (heroImage) {
                    heroImage.style.transform = `translateY(${scrollY * 0.1}px)`;
                }
            }, 10));
        }
    };


    // 5. About Section Animations (Reveal)
    /* ================================================================= */
    const initAboutReveal = () => {
        // Use the global scroll observer for the about text block
        createScrollObserver('.about-text-block', 'slide-in-up', 0.2); // Assumes CSS defines slide-in-up
    };


    // 6. Skills Progress Bars (Animated Progress)
    /* ================================================================= */
    const initProgressBars = () => {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const bar = entry.target.querySelector('span');
                    const level = entry.target.getAttribute('data-level');

                    // Animate the width
                    bar.style.width = `${level}%`;

                    // Simple number counter animation
                    let start = 0;
                    const duration = 1500;
                    const startTime = performance.now();

                    const step = (timestamp) => {
                        const elapsed = timestamp - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const currentValue = Math.floor(progress * level);

                        bar.textContent = `${currentValue}%`;

                        if (progress < 1) {
                            requestAnimationFrame(step);
                        } else {
                            bar.textContent = `${level}%`; // Ensure it hits the final value
                        }
                    };

                    requestAnimationFrame(step);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.7 });

        progressBars.forEach(bar => observer.observe(bar));
    };


    // 7. Carousels (Comparison & Projects) - Unified Logic with Manual Control
    /* ================================================================= */
    const initCarousels = () => {
        document.querySelectorAll('.carousel').forEach(carousel => {
            const track = carousel.querySelector('.carousel-track');
            const slides = carousel.querySelectorAll('.carousel-slide');
            const prevButton = carousel.querySelector('.prev-btn');
            const nextButton = carousel.querySelector('.next-btn');
            const intervalTime = carousel.classList.contains('projects-carousel') ? 4000 : 3500; 

            let currentIndex = 0;
            let slideInterval;
            
            // Set initial slide state
            if (slides.length > 0) slides[0].classList.add('active');

            const updateCarousel = (newIndex) => {
                if (newIndex >= slides.length) {
                    newIndex = 0; // Loop back to start
                } else if (newIndex < 0) {
                    newIndex = slides.length - 1; // Loop back to end
                }

                const offset = -newIndex * 100;
                track.style.transform = `translateX(${offset}%)`;

                slides.forEach((slide, i) => {
                    slide.classList.toggle('active', i === newIndex);
                });

                currentIndex = newIndex;
            };

            const startAutoSlide = () => {
                // Only auto-slide if the track has more than one slide
                if (slides.length <= 1) return; 

                slideInterval = setInterval(() => {
                    updateCarousel(currentIndex + 1);
                }, intervalTime);
            };

            const pauseAutoSlide = () => {
                clearInterval(slideInterval);
            };

            // Initial Start
            startAutoSlide();

            // Pause on hover
            carousel.addEventListener('mouseenter', pauseAutoSlide);
            carousel.addEventListener('mouseleave', startAutoSlide);

            // Manual Controls (Only for carousels that have buttons, like projects)
            if (prevButton && nextButton) {
                prevButton.addEventListener('click', () => {
                    pauseAutoSlide();
                    updateCarousel(currentIndex - 1);
                    startAutoSlide(); // Resume auto-slide after manual interaction
                });

                nextButton.addEventListener('click', () => {
                    pauseAutoSlide();
                    updateCarousel(currentIndex + 1);
                    startAutoSlide(); // Resume auto-slide after manual interaction
                });
            }
        });
    };


    // 8. Contact Form Validation (Client-Side)
    /* ================================================================= */
    const initContactForm = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const validateField = (input) => {
            const value = input.value.trim();
            const formGroup = input.closest('.form-group');
            let isValid = true;
            let errorMessage = '';

            if (input.required && value === '') {
                isValid = false;
                errorMessage = `${input.name.charAt(0).toUpperCase() + input.name.slice(1)} is required.`;
            } else if (input.type === 'email' && !emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address.';
            }

            const existingError = formGroup.querySelector('.error-message');
            if (existingError) {
                existingError.remove();
            }

            if (!isValid) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'error-message text-magenta';
                errorDiv.style.color = 'var(--neon-magenta)';
                errorDiv.style.fontSize = '0.8rem';
                errorDiv.style.marginTop = '0.5rem';
                errorDiv.textContent = errorMessage;
                formGroup.appendChild(errorDiv);
                
                // Use CSS variable for consistent error border color
                const computedStyle = getComputedStyle(document.body);
                const errorColor = computedStyle.getPropertyValue('--neon-magenta').trim();
                input.style.borderColor = errorColor;

            } else {
                // Reset border color (using CSS variable reference for dark/light consistency)
                const computedStyle = getComputedStyle(document.body);
                const tertiaryColor = computedStyle.getPropertyValue('--bg-tertiary').trim();
                input.style.borderColor = tertiaryColor;
            }
            return isValid;
        };

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let formValid = true;
            const inputs = contactForm.querySelectorAll('input[required], textarea[required]');

            inputs.forEach(input => {
                if (!validateField(input)) {
                    formValid = false;
                }
            });

            if (formValid) {
                console.log('Form submission captured. Data:', {
                    name: contactForm.name.value,
                    email: contactForm.email.value,
                    message: contactForm.message.value,
                });

                // Success Feedback (Custom message box instead of alert)
                const successMessage = document.createElement('div');
                successMessage.className = 'form-success-message glow-card';
                successMessage.textContent = 'Thank you! Your message has been sent to Neon Designer.';
                
                // Apply theme-consistent styles
                const computedStyle = getComputedStyle(document.body);
                successMessage.style.padding = '1.5rem';
                successMessage.style.backgroundColor = computedStyle.getPropertyValue('--bg-secondary');
                successMessage.style.marginTop = '2rem';
                successMessage.style.textAlign = 'center';
                
                contactForm.replaceWith(successMessage);
                
                // Optional: Replace success message with form after a few seconds
                setTimeout(() => {
                    successMessage.replaceWith(contactForm);
                    contactForm.reset();
                }, 5000);
            }
        });
    };


    // 9. Global Animations & Utils (General Section Reveals)
    /* ================================================================= */
    const initGlobalAnimations = () => {
        // General section reveals (slide up for better visual flow)
        createScrollObserver('.content-section:not(#skills):not(#contact)', 'slide-up-reveal', 0.1);
        createScrollObserver('.service-card', 'slide-up-reveal', 0.3);
        createScrollObserver('.niche-card', 'slide-up-reveal', 0.3);
        
        // Milestones Timeline Lighting up dots
        createScrollObserver('.milestone-event', 'milestone-active', 0.5); // Assumes CSS styles milestone-active

        // Resume Button Animation on Reveal
        createScrollObserver('.download-button', 'pulse-reveal', 0.8);
        createScrollObserver('.view-all-button', 'pulse-reveal', 0.8); // New button animation

        // Back to Top Button Logic
        const backToTopBtn = document.createElement('button');
        backToTopBtn.textContent = '▲';
        backToTopBtn.id = 'back-to-top';
        backToTopBtn.className = 'neon-button back-to-top-btn';
        backToTopBtn.style.position = 'fixed';
        backToTopBtn.style.bottom = '20px';
        backToTopBtn.style.right = '20px';
        backToTopBtn.style.zIndex = '1000';
        backToTopBtn.style.display = 'none';
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        document.body.appendChild(backToTopBtn);

        window.addEventListener('scroll', throttle(() => {
            if (window.scrollY > 800) {
                backToTopBtn.style.display = 'block';
            } else {
                backToTopBtn.style.display = 'none';
            }
        }, 50));
    };

    // 10. Initialization
    /* ================================================================= */
    const initializeSite = () => {
        initThemeToggle();
        initSidebarNav();
        initHeroAnimations();
        initAboutReveal();
        initProgressBars();
        initCarousels();
        initContactForm();
        initGlobalAnimations();

        console.log('Neon Designer Portfolio initialized successfully.');
    };

    initializeSite();
});

// NOTE: All custom animation classes like 'revealed', 'slide-in-up', 'milestone-active', 'pulse-reveal'
// must be defined in style.css for visual effect.
/* ---------- Mobile Optimization for Before/After Carousel ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const comparisonSection = document.querySelector("#comparison");
  if (comparisonSection) {
    const slides = comparisonSection.querySelectorAll(".comparison-slide");

    // Adjust layout when screen is small
    const adjustCarouselLayout = () => {
      if (window.innerWidth <= 768) {
        slides.forEach(slide => {
          slide.style.width = "100%";
          slide.style.display = "flex";
          slide.style.flexDirection = "column";
          slide.style.alignItems = "center";
        });
      } else {
        slides.forEach(slide => {
          slide.style.width = "";
          slide.style.display = "";
          slide.style.flexDirection = "";
          slide.style.alignItems = "";
        });
      }
    };

    adjustCarouselLayout();
    window.addEventListener("resize", adjustCarouselLayout);

    // Tap to scroll to tapped thumbnail
    comparisonSection.querySelectorAll(".thumbnail-placeholder").forEach(img => {
      img.addEventListener("click", (e) => {
        img.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  }
});
