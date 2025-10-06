// Contact page functionality
document.addEventListener('DOMContentLoaded', function() {
    
    // Form elements
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');
    
    // FAQ functionality
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            
            // Close all FAQ items
            faqItems.forEach(faq => faq.classList.remove('open'));
            
            // Open clicked item if it wasn't open
            if (!isOpen) {
                item.classList.add('open');
            }
        });
    });

    // Live chat button
    const liveChatBtn = document.getElementById('live-chat-btn');
    if (liveChatBtn) {
        liveChatBtn.addEventListener('click', function() {
            // Simulate live chat opening
            alert('Canlı destek özelliği yakında aktif olacak!');
        });
    }

    // Form validation
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function validatePhone(phone) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
        return phoneRegex.test(phone);
    }

    function showError(element, message) {
        element.classList.add('error');
        
        // Remove error class after animation
        setTimeout(() => {
            element.classList.remove('error');
        }, 500);
    }

    function hideMessages() {
        successMessage.style.display = 'none';
        errorMessage.style.display = 'none';
    }

    function showMessage(type, message) {
        hideMessages();
        
        if (type === 'success') {
            successMessage.querySelector('span').textContent = message;
            successMessage.style.display = 'flex';
        } else {
            errorMessage.querySelector('span').textContent = message;
            errorMessage.style.display = 'flex';
        }
    }

    // Form submission
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        
        // Validation
        let isValid = true;
        
        // Required field validation
        const requiredFields = ['firstName', 'lastName', 'email', 'subject', 'message'];
        requiredFields.forEach(field => {
            const element = document.getElementById(field);
            if (!data[field] || data[field].trim() === '') {
                showError(element, 'Bu alan zorunludur');
                isValid = false;
            }
        });

        // Email validation
        if (data.email && !validateEmail(data.email)) {
            showError(document.getElementById('email'), 'Geçerli bir e-posta adresi girin');
            isValid = false;
        }

        // Phone validation (if provided)
        if (data.phone && data.phone.trim() !== '' && !validatePhone(data.phone)) {
            showError(document.getElementById('phone'), 'Geçerli bir telefon numarası girin');
            isValid = false;
        }

        // Privacy policy checkbox
        if (!data.privacy) {
            alert('Gizlilik politikasını kabul etmeniz gerekiyor.');
            isValid = false;
        }

        if (!isValid) {
            return;
        }

        // Show loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        submitBtn.querySelector('.btn-text').style.display = 'none';
        submitBtn.querySelector('.btn-icon').style.display = 'none';
        submitBtn.querySelector('.btn-loader').style.display = 'inline';

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Simulate random success/failure for demo
            const success = Math.random() > 0.2; // 80% success rate
            
            if (success) {
                showMessage('success', 'Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.');
                contactForm.reset();
                
                // Analytics tracking (if implemented)
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'contact_form_submit', {
                        'event_category': 'Contact',
                        'event_label': data.subject
                    });
                }
            } else {
                throw new Error('Sunucu hatası');
            }
            
        } catch (error) {
            console.error('Form submission error:', error);
            showMessage('error', 'Mesaj gönderilirken bir hata oluştu. Lütfen tekrar deneyin.');
        } finally {
            // Reset button state
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            submitBtn.querySelector('.btn-text').style.display = 'inline';
            submitBtn.querySelector('.btn-icon').style.display = 'inline';
            submitBtn.querySelector('.btn-loader').style.display = 'none';
        }
    });

    // Real-time form validation
    const inputs = contactForm.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            const value = this.value.trim();
            
            // Remove previous error states
            this.classList.remove('error');
            
            // Validate based on field type
            if (this.hasAttribute('required') && value === '') {
                showError(this, 'Bu alan zorunludur');
            } else if (this.type === 'email' && value !== '' && !validateEmail(value)) {
                showError(this, 'Geçerli bir e-posta adresi girin');
            } else if (this.type === 'tel' && value !== '' && !validatePhone(value)) {
                showError(this, 'Geçerli bir telefon numarası girin');
            }
        });
    });

    // Auto-resize textarea
    const textarea = document.getElementById('message');
    if (textarea) {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    }

    // Smooth scroll for internal links
    const internalLinks = document.querySelectorAll('a[href^="#"]');
    internalLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animatedElements = document.querySelectorAll('.info-card, .method-card, .faq-item');
    animatedElements.forEach(el => observer.observe(el));

    // Form input focus effects
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (this.value === '') {
                this.parentElement.classList.remove('focused');
            }
        });
        
        // Check if input has value on load
        if (input.value !== '') {
            input.parentElement.classList.add('focused');
        }
    });

    // Character counter for textarea
    const messageTextarea = document.getElementById('message');
    if (messageTextarea) {
        const maxLength = 1000;
        const counter = document.createElement('div');
        counter.className = 'char-counter';
        counter.style.cssText = `
            text-align: right;
            font-size: 12px;
            color: #A0AEC0;
            margin-top: 4px;
        `;
        messageTextarea.parentElement.appendChild(counter);
        
        function updateCounter() {
            const current = messageTextarea.value.length;
            counter.textContent = `${current}/${maxLength}`;
            
            if (current > maxLength * 0.9) {
                counter.style.color = '#E53E3E';
            } else if (current > maxLength * 0.7) {
                counter.style.color = '#FFA726';
            } else {
                counter.style.color = '#A0AEC0';
            }
        }
        
        messageTextarea.addEventListener('input', updateCounter);
        updateCounter();
    }

    // Copy to clipboard functionality for contact info
    const copyableElements = document.querySelectorAll('[href^="mailto:"], [href^="tel:"]');
    copyableElements.forEach(element => {
        element.addEventListener('click', function(e) {
            // Only copy if Ctrl/Cmd key is pressed
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                const text = this.textContent.trim();
                navigator.clipboard.writeText(text).then(() => {
                    // Show temporary tooltip
                    const tooltip = document.createElement('div');
                    tooltip.textContent = 'Kopyalandı!';
                    tooltip.style.cssText = `
                        position: absolute;
                        background: #1ABC9C;
                        color: white;
                        padding: 4px 8px;
                        border-radius: 4px;
                        font-size: 12px;
                        z-index: 1000;
                        pointer-events: none;
                    `;
                    
                    document.body.appendChild(tooltip);
                    
                    const rect = this.getBoundingClientRect();
                    tooltip.style.left = rect.left + 'px';
                    tooltip.style.top = (rect.top - 30) + 'px';
                    
                    setTimeout(() => {
                        document.body.removeChild(tooltip);
                    }, 2000);
                });
            }
        });
    });
});