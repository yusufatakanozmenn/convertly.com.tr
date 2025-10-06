// Billing Toggle Functionality
document.addEventListener('DOMContentLoaded', function() {
    const billingToggle = document.getElementById('billing-period');
    const monthlyPrices = document.querySelectorAll('.monthly');
    const yearlyPrices = document.querySelectorAll('.yearly');
    const originalPrices = document.querySelectorAll('.original-price');

    billingToggle.addEventListener('change', function() {
        if (this.checked) {
            // Show yearly prices
            monthlyPrices.forEach(el => el.style.display = 'none');
            yearlyPrices.forEach(el => el.style.display = 'inline');
            originalPrices.forEach(el => el.style.display = 'block');
        } else {
            // Show monthly prices
            monthlyPrices.forEach(el => el.style.display = 'inline');
            yearlyPrices.forEach(el => el.style.display = 'none');
            originalPrices.forEach(el => el.style.display = 'none');
        }
    });

    // FAQ Toggle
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
});