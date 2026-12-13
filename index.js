window.addEventListener('DOMContentLoaded', () => {
    const EMAIL_ADDRESS = 'jobsonokosun@gmail.com';
    const EMAILJS_PUBLIC_KEY = '4hMw_SMqumBtuFaAG';
    const EMAILJS_SERVICE_ID = 'service_7jp8jke';
    const EMAILJS_TEMPLATE_ID = 'template_vh4vf5v';

    const showToast = (text, variant = 'success') => {
        if (typeof Toastify === 'undefined') return;
        const background =
            variant === 'error'
                ? '#dc2626'
                : variant === 'warning'
                    ? '#d97706'
                    : '#7940d5';

        Toastify({
            text,
            duration: 3200,
            gravity: 'top',
            position: 'right',
            style: {
                background,
                borderRadius: '12px',
                fontFamily: 'Poppins, sans-serif',
                fontSize: '13px',
                fontWeight: '500',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
            },
        }).showToast();
    };

    // 1. Dual Theme Switcher (Dark / Light)
    const themeBtns = document.querySelectorAll('[data-theme-btn]');
    const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
    const mobileSun = document.getElementById('mobile-theme-icon-sun');
    const mobileMoon = document.getElementById('mobile-theme-icon-moon');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const applyTheme = (theme, persist = true) => {
        const next = theme === 'light' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;

        if (persist) {
            try {
                localStorage.setItem('theme', next);
            } catch (_) {
                // Ignore storage restrictions
            }
        }

        if (themeMeta) {
            themeMeta.setAttribute('content', next === 'dark' ? '#000000' : '#ffffff');
        }

        themeBtns.forEach((btn) => {
            const isActive = btn.dataset.themeBtn === next;
            btn.setAttribute('aria-pressed', String(isActive));
            btn.classList.toggle('theme-segment-active', isActive);
            btn.classList.toggle('theme-segment-inactive', !isActive);
        });

        if (mobileThemeToggle && mobileSun && mobileMoon) {
            const isDark = next === 'dark';
            mobileSun.classList.toggle('hidden', !isDark);
            mobileMoon.classList.toggle('hidden', isDark);
            mobileThemeToggle.setAttribute(
                'aria-label',
                isDark ? 'Switch to light theme' : 'Switch to dark theme'
            );
            mobileThemeToggle.setAttribute(
                'title',
                isDark ? 'Switch to light theme' : 'Switch to dark theme'
            );
        }
    };

    applyTheme(document.documentElement.dataset.theme || 'dark', false);

    themeBtns.forEach((btn) => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.themeBtn));
    });

    mobileThemeToggle?.addEventListener('click', () => {
        const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // 2. Resume Upward Popover
    const resumeTrigger = document.getElementById('resume-trigger');
    const resumeMenu = document.getElementById('resume-menu');
    const resumeChevron = document.getElementById('resume-chevron');

    const setResumeMenuOpen = (open) => {
        if (!resumeTrigger || !resumeMenu) return;
        resumeMenu.classList.toggle('hidden', !open);
        resumeTrigger.setAttribute('aria-expanded', String(open));
        if (resumeChevron) {
            resumeChevron.classList.toggle('rotate-180', open);
        }
    };

    resumeTrigger?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isClosed = resumeMenu?.classList.contains('hidden');
        setResumeMenuOpen(Boolean(isClosed));
    });

    resumeMenu?.querySelectorAll('a').forEach((item) => {
        item.addEventListener('click', () => setResumeMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
        if (
            resumeMenu &&
            !resumeMenu.classList.contains('hidden') &&
            !resumeMenu.contains(e.target) &&
            !resumeTrigger?.contains(e.target)
        ) {
            setResumeMenuOpen(false);
        }
    });

    // 3. Copy Email Action
    const srStatus = document.getElementById('sr-status');
    const copyText = async (text) => {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
    };

    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            try {
                await copyText(EMAIL_ADDRESS);
                if (srStatus) srStatus.textContent = 'Email address copied to clipboard.';
                showToast('Email copied to clipboard');
            } catch (_) {
                showToast(`Email: ${EMAIL_ADDRESS}`, 'warning');
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            setResumeMenuOpen(false);
        }
    });

    // 4. Contact Form (EmailJS + reCAPTCHA)
    if (typeof emailjs !== 'undefined') {
        emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }

    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('contact-submit');

    form?.addEventListener('submit', (e) => {
        e.preventDefault();

        if (typeof grecaptcha !== 'undefined' && !grecaptcha.getResponse()) {
            showToast('Please complete the reCAPTCHA verification.', 'warning');
            return;
        }

        if (typeof emailjs === 'undefined') {
            showToast('Mail service unavailable right now. Please email directly.', 'error');
            return;
        }

        const originalText = submitBtn ? submitBtn.textContent : 'Send message';
        if (submitBtn) {
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
        }

        emailjs
            .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
            .then(() => {
                showToast('Message sent successfully!');
                form.reset();
                if (typeof grecaptcha !== 'undefined') grecaptcha.reset();
            })
            .catch((error) => {
                console.error('EmailJS error:', error);
                showToast('Failed to send message. Please try again later.', 'error');
            })
            .finally(() => {
                if (submitBtn) {
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }
            });
    });

    // 6. Current Year
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
