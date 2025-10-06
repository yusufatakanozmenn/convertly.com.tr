// Blog page functionality
document.addEventListener('DOMContentLoaded', function() {
    
    // Global variables
    let allPosts = [];
    let filteredPosts = [];
    let currentView = 'grid';
    let currentPage = 1;
    const postsPerPage = 6;
    let isLoading = false;
    
    // Initialize blog
    initializeBlog();
    
    function initializeBlog() {
        loadAllPosts();
        setupEventListeners();
        setupMobileMenu();
        setupScrollToTop();
        animateOnScroll();
    }
    
    // Load all posts data
    function loadAllPosts() {
        const postsGrid = document.getElementById('postsGrid');
        if (!postsGrid) return;
        
        const posts = postsGrid.querySelectorAll('.post-card');
        
        posts.forEach((post, index) => {
            const postData = {
                element: post,
                category: post.getAttribute('data-category') || 'genel',
                tags: (post.getAttribute('data-tags') || '').split(',').filter(tag => tag.trim()),
                date: new Date(post.getAttribute('data-date') || Date.now()),
                title: post.querySelector('.post-title a')?.textContent || '',
                excerpt: post.querySelector('.post-excerpt')?.textContent || '',
                author: post.querySelector('.author-name')?.textContent || '',
                likes: parseInt(post.querySelector('.like-btn span')?.textContent || '0'),
                featured: post.classList.contains('featured-post'),
                index: index
            };
            allPosts.push(postData);
        });
        
        filteredPosts = [...allPosts];
        updateResultsCount();
    }
    
    // Setup event listeners
    function setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        
        if (searchInput) {
            searchInput.addEventListener('input', debounce(handleSearch, 300));
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    handleSearch();
                }
            });
        }
        
        if (searchBtn) {
            searchBtn.addEventListener('click', handleSearch);
        }
        
        // Category filtering
        const categoryLinks = document.querySelectorAll('[data-category]');
        categoryLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const category = this.getAttribute('data-category');
                filterByCategory(category);
                
                // Update active state
                categoryLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            });
        });
        
        // Tag filtering
        const tagLinks = document.querySelectorAll('[data-tag]');
        tagLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const tag = this.getAttribute('data-tag');
                filterByTag(tag);
                
                // Update active state
                tagLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            });
        });
        
        // Sort functionality
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                sortPosts(this.value);
            });
        }
        
        // View toggle
        const viewBtns = document.querySelectorAll('.view-btn');
        viewBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const view = this.getAttribute('data-view');
                toggleView(view);
                
                // Update active state
                viewBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
            });
        });
        
        // Load more
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', loadMorePosts);
        }
        
        // Clear filters
        const clearFiltersBtn = document.getElementById('clearFiltersBtn');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', clearAllFilters);
        }
        
        // Newsletter form
        const newsletterForm = document.getElementById('newsletterForm');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', handleNewsletterSubmit);
        }
        
        // Post interactions
        setupPostInteractions();
        
        // Share modal
        setupShareModal();
        
        // Mobile menu
        const mobileToggle = document.querySelector('.mobile-toggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', toggleMobileMenu);
        }
    }
    
    // Setup post interactions (like, share)
    function setupPostInteractions() {
        const likeBtns = document.querySelectorAll('.like-btn');
        const shareBtns = document.querySelectorAll('.share-btn');
        
        likeBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                handleLike(this);
            });
        });
        
        shareBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const postCard = this.closest('.post-card');
                const postTitle = postCard.querySelector('.post-title a')?.textContent || '';
                const postUrl = postCard.querySelector('.post-title a')?.href || '';
                openShareModal(postTitle, postUrl);
            });
        });
    }
    
    // Handle search
    function handleSearch() {
        const searchInput = document.getElementById('searchInput');
        const query = searchInput?.value.toLowerCase().trim() || '';
        
        if (query === '') {
            filteredPosts = [...allPosts];
        } else {
            filteredPosts = allPosts.filter(post => {
                return post.title.toLowerCase().includes(query) ||
                       post.excerpt.toLowerCase().includes(query) ||
                       post.author.toLowerCase().includes(query) ||
                       post.tags.some(tag => tag.toLowerCase().includes(query));
            });
        }
        
        currentPage = 1;
        renderPosts();
        updateResultsCount();
        highlightSearchTerms(query);
    }
    
    // Filter by category
    function filterByCategory(category) {
        if (category === 'all') {
            filteredPosts = [...allPosts];
        } else {
            filteredPosts = allPosts.filter(post => post.category === category);
        }
        
        currentPage = 1;
        renderPosts();
        updateResultsCount();
        clearSearch();
    }
    
    // Filter by tag
    function filterByTag(tag) {
        filteredPosts = allPosts.filter(post => post.tags.includes(tag));
        
        currentPage = 1;
        renderPosts();
        updateResultsCount();
        clearSearch();
    }
    
    // Sort posts
    function sortPosts(sortBy) {
        switch (sortBy) {
            case 'newest':
                filteredPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
                break;
            case 'oldest':
                filteredPosts.sort((a, b) => new Date(a.date) - new Date(b.date));
                break;
            case 'popular':
                filteredPosts.sort((a, b) => b.likes - a.likes);
                break;
            case 'alphabetical':
                filteredPosts.sort((a, b) => a.title.localeCompare(b.title));
                break;
        }
        
        renderPosts();
    }
    
    // Toggle view (grid/list)
    function toggleView(view) {
        currentView = view;
        const postsGrid = document.getElementById('postsGrid');
        if (!postsGrid) return;
        
        if (view === 'list') {
            postsGrid.classList.add('list-view');
        } else {
            postsGrid.classList.remove('list-view');
        }
        
        // Animate transition
        postsGrid.style.opacity = '0.7';
        setTimeout(() => {
            postsGrid.style.opacity = '1';
        }, 150);
    }
    
    // Render posts
    function renderPosts() {
        const postsGrid = document.getElementById('postsGrid');
        const noResults = document.getElementById('noResults');
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        
        if (!postsGrid) return;
        
        // Clear current posts
        postsGrid.innerHTML = '';
        
        if (filteredPosts.length === 0) {
            if (noResults) noResults.style.display = 'block';
            if (loadMoreBtn) loadMoreBtn.style.display = 'none';
            return;
        }
        
        if (noResults) noResults.style.display = 'none';
        
        // Calculate posts to show
        const postsToShow = filteredPosts.slice(0, currentPage * postsPerPage);
        
        // Render posts
        postsToShow.forEach((post, index) => {
            const postElement = post.element.cloneNode(true);
            
            // Add entrance animation
            postElement.style.opacity = '0';
            postElement.style.transform = 'translateY(30px)';
            
            postsGrid.appendChild(postElement);
            
            // Trigger animation
            setTimeout(() => {
                postElement.style.transition = 'all 0.6s ease-out';
                postElement.style.opacity = '1';
                postElement.style.transform = 'translateY(0)';
            }, index * 100);
        });
        
        // Update load more button
        if (loadMoreBtn) {
            if (postsToShow.length >= filteredPosts.length) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'block';
            }
        }
        
        // Re-setup interactions for new elements
        setTimeout(() => {
            setupPostInteractions();
        }, 100);
    }
    
    // Load more posts
    function loadMorePosts() {
        if (isLoading) return;
        
        isLoading = true;
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        const originalText = loadMoreBtn?.textContent || 'Daha Fazla Yükle';
        
        if (loadMoreBtn) {
            loadMoreBtn.textContent = 'Yükleniyor...';
            loadMoreBtn.disabled = true;
        }
        
        // Simulate loading delay
        setTimeout(() => {
            currentPage++;
            renderPosts();
            
            if (loadMoreBtn) {
                loadMoreBtn.textContent = originalText;
                loadMoreBtn.disabled = false;
            }
            
            isLoading = false;
        }, 1000);
    }
    
    // Clear all filters
    function clearAllFilters() {
        filteredPosts = [...allPosts];
        currentPage = 1;
        
        // Reset form inputs
        const searchInput = document.getElementById('searchInput');
        const sortSelect = document.getElementById('sortSelect');
        
        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'newest';
        
        // Reset active states
        document.querySelectorAll('[data-category]').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelectorAll('[data-tag]').forEach(link => {
            link.classList.remove('active');
        });
        
        // Set "All" category as active
        const allCategoryLink = document.querySelector('[data-category="all"]');
        if (allCategoryLink) allCategoryLink.classList.add('active');
        
        renderPosts();
        updateResultsCount();
    }
    
    // Handle newsletter submission
    function handleNewsletterSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const emailInput = form.querySelector('input[type="email"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        const email = emailInput?.value;
        
        if (!email) return;
        
        // Show loading state
        const originalText = submitBtn?.textContent || 'Abone Ol';
        if (submitBtn) {
            submitBtn.textContent = 'Gönderiliyor...';
            submitBtn.disabled = true;
        }
        
        // Simulate newsletter subscription
        setTimeout(() => {
            // Show success message
            showMessage('E-bülten aboneliğiniz başarıyla tamamlandı!', 'success');
            
            // Reset form
            form.reset();
            
            // Reset button
            if (submitBtn) {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        }, 1500);
    }
    
    // Handle like functionality
    function handleLike(btn) {
        const likeCount = btn.querySelector('span');
        const currentLikes = parseInt(likeCount?.textContent || '0');
        const isLiked = btn.classList.contains('liked');
        
        if (isLiked) {
            btn.classList.remove('liked');
            if (likeCount) likeCount.textContent = currentLikes - 1;
        } else {
            btn.classList.add('liked');
            if (likeCount) likeCount.textContent = currentLikes + 1;
            
            // Add heart animation
            btn.classList.add('animate-heart');
            setTimeout(() => {
                btn.classList.remove('animate-heart');
            }, 600);
        }
    }
    
    // Setup share modal
    function setupShareModal() {
        const shareModal = document.getElementById('shareModal');
        if (!shareModal) return;
        
        // Close modal events
        const closeBtn = shareModal.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                shareModal.style.display = 'none';
            });
        }
        
        // Close on overlay click
        shareModal.addEventListener('click', (e) => {
            if (e.target === shareModal) {
                shareModal.style.display = 'none';
            }
        });
        
        // Social share buttons
        const shareButtons = shareModal.querySelectorAll('.share-social-btn');
        shareButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const platform = this.getAttribute('data-platform');
                const url = this.getAttribute('data-url');
                const title = this.getAttribute('data-title');
                
                openSocialShare(platform, url, title);
            });
        });
        
        // Copy link functionality
        const copyLinkBtn = shareModal.querySelector('.copy-link-btn');
        if (copyLinkBtn) {
            copyLinkBtn.addEventListener('click', function() {
                const url = this.getAttribute('data-url');
                copyToClipboard(url);
            });
        }
    }
    
    // Open share modal
    function openShareModal(title, url) {
        const shareModal = document.getElementById('shareModal');
        if (!shareModal) return;
        
        // Update modal content
        const modalTitle = shareModal.querySelector('.share-modal-title');
        if (modalTitle) modalTitle.textContent = title;
        
        // Update share buttons
        const shareButtons = shareModal.querySelectorAll('.share-social-btn');
        shareButtons.forEach(btn => {
            btn.setAttribute('data-url', url);
            btn.setAttribute('data-title', title);
        });
        
        // Update copy link button
        const copyLinkBtn = shareModal.querySelector('.copy-link-btn');
        if (copyLinkBtn) {
            copyLinkBtn.setAttribute('data-url', url);
        }
        
        // Show modal
        shareModal.style.display = 'flex';
    }
    
    // Open social share
    function openSocialShare(platform, url, title) {
        let shareUrl = '';
        const encodedUrl = encodeURIComponent(url);
        const encodedTitle = encodeURIComponent(title);
        
        switch (platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                break;
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
                break;
            case 'whatsapp':
                shareUrl = `https://wa.me/?text=${encodedTitle} ${encodedUrl}`;
                break;
            case 'telegram':
                shareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;
                break;
        }
        
        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
        }
    }
    
    // Copy to clipboard
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            showMessage('Link kopyalandı!', 'success');
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showMessage('Link kopyalandı!', 'success');
        }
    }
    
    // Setup mobile menu
    function setupMobileMenu() {
        const mobileMenu = document.querySelector('.mobile-menu');
        const overlay = document.querySelector('.mobile-menu-overlay');
        
        if (overlay) {
            overlay.addEventListener('click', closeMobileMenu);
        }
        
        // Close menu on link click
        if (mobileMenu) {
            const menuLinks = mobileMenu.querySelectorAll('a');
            menuLinks.forEach(link => {
                link.addEventListener('click', closeMobileMenu);
            });
        }
    }
    
    // Toggle mobile menu
    function toggleMobileMenu() {
        const mobileMenu = document.querySelector('.mobile-menu');
        const overlay = document.querySelector('.mobile-menu-overlay');
        const body = document.body;
        
        if (mobileMenu && overlay) {
            const isOpen = mobileMenu.classList.contains('active');
            
            if (isOpen) {
                closeMobileMenu();
            } else {
                mobileMenu.classList.add('active');
                overlay.classList.add('active');
                body.style.overflow = 'hidden';
            }
        }
    }
    
    // Close mobile menu
    function closeMobileMenu() {
        const mobileMenu = document.querySelector('.mobile-menu');
        const overlay = document.querySelector('.mobile-menu-overlay');
        const body = document.body;
        
        if (mobileMenu && overlay) {
            mobileMenu.classList.remove('active');
            overlay.classList.remove('active');
            body.style.overflow = '';
        }
    }
    
    // Setup scroll to top
    function setupScrollToTop() {
        const scrollTopBtn = document.getElementById('scrollTopBtn');
        if (!scrollTopBtn) return;
        
        // Show/hide button based on scroll position
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });
        
        // Scroll to top on click
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // Animate on scroll
    function animateOnScroll() {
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
        
        // Observe elements
        const animateElements = document.querySelectorAll('.animate-on-scroll');
        animateElements.forEach(el => observer.observe(el));
    }
    
    // Update results count
    function updateResultsCount() {
        const resultsCount = document.getElementById('resultsCount');
        if (resultsCount) {
            const total = filteredPosts.length;
            const showing = Math.min(currentPage * postsPerPage, total);
            resultsCount.textContent = `${total} makaleden ${showing} tanesi gösteriliyor`;
        }
    }
    
    // Highlight search terms
    function highlightSearchTerms(query) {
        if (!query) return;
        
        const posts = document.querySelectorAll('.post-card');
        posts.forEach(post => {
            const title = post.querySelector('.post-title a');
            const excerpt = post.querySelector('.post-excerpt');
            
            if (title) {
                title.innerHTML = highlightText(title.textContent, query);
            }
            if (excerpt) {
                excerpt.innerHTML = highlightText(excerpt.textContent, query);
            }
        });
    }
    
    // Highlight text helper
    function highlightText(text, query) {
        if (!query) return text;
        
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }
    
    // Clear search
    function clearSearch() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = '';
        }
        
        // Remove highlights
        const posts = document.querySelectorAll('.post-card');
        posts.forEach(post => {
            const title = post.querySelector('.post-title a');
            const excerpt = post.querySelector('.post-excerpt');
            
            if (title) {
                title.innerHTML = title.textContent;
            }
            if (excerpt) {
                excerpt.innerHTML = excerpt.textContent;
            }
        });
    }
    
    // Show message helper
    function showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.blog-message');
        existingMessages.forEach(msg => msg.remove());
        
        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `blog-message blog-message-${type}`;
        messageDiv.innerHTML = `
            <div class="blog-message-content">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${type === 'success' ? 
                        '<polyline points="20,6 9,17 4,12"/>' : 
                        '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'
                    }
                </svg>
                <span>${message}</span>
                <button class="blog-message-close">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                </button>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(messageDiv);
        
        // Close button functionality
        const closeBtn = messageDiv.querySelector('.blog-message-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                messageDiv.remove();
            });
        }
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
        
        // Animate in
        setTimeout(() => {
            messageDiv.classList.add('show');
        }, 100);
    }
    
    // Debounce helper
    function debounce(func, wait) {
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
    
    // Reading time calculator
    function calculateReadingTime(text) {
        const wordsPerMinute = 200;
        const words = text.trim().split(/\s+/).length;
        const minutes = Math.ceil(words / wordsPerMinute);
        return `${minutes} dk okuma`;
    }
    
    // Format date helper
    function formatDate(date) {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(date).toLocaleDateString('tr-TR', options);
    }
    
    // Format relative time
    function formatRelativeTime(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
        
        if (diffInSeconds < 60) return 'Az önce';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} dakika önce`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} saat önce`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} gün önce`;
        
        return formatDate(date);
    }
    
    // Initialize reading progress (for blog post pages)
    function initializeReadingProgress() {
        const progressBar = document.querySelector('.reading-progress');
        if (!progressBar) return;
        
        window.addEventListener('scroll', () => {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            
            progressBar.style.width = scrolled + '%';
        });
    }
    
    // Initialize table of contents (for blog post pages)
    function initializeTableOfContents() {
        const tocContainer = document.querySelector('.table-of-contents');
        const content = document.querySelector('.blog-post-content');
        
        if (!tocContainer || !content) return;
        
        const headings = content.querySelectorAll('h2, h3, h4');
        if (headings.length === 0) return;
        
        const tocList = document.createElement('ul');
        tocList.className = 'toc-list';
        
        headings.forEach((heading, index) => {
            // Add id to heading if not exists
            if (!heading.id) {
                heading.id = `heading-${index}`;
            }
            
            const listItem = document.createElement('li');
            listItem.className = `toc-item toc-${heading.tagName.toLowerCase()}`;
            
            const link = document.createElement('a');
            link.href = `#${heading.id}`;
            link.textContent = heading.textContent;
            link.className = 'toc-link';
            
            // Smooth scroll to heading
            link.addEventListener('click', (e) => {
                e.preventDefault();
                heading.scrollIntoView({ behavior: 'smooth' });
            });
            
            listItem.appendChild(link);
            tocList.appendChild(listItem);
        });
        
        tocContainer.appendChild(tocList);
        
        // Highlight current section
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const id = entry.target.id;
                const tocLink = document.querySelector(`.toc-link[href="#${id}"]`);
                
                if (entry.isIntersecting) {
                    document.querySelectorAll('.toc-link').forEach(link => {
                        link.classList.remove('active');
                    });
                    if (tocLink) {
                        tocLink.classList.add('active');
                    }
                }
            });
        }, { rootMargin: '-20% 0px -80% 0px' });
        
        headings.forEach(heading => {
            observer.observe(heading);
        });
    }
    
    // Export API for external use
    window.blogAPI = {
        loadPosts: loadAllPosts,
        filterPosts: filterByCategory,
        searchPosts: handleSearch,
        sortPosts: sortPosts,
        toggleView: toggleView,
        showMessage: showMessage
    };
    
    // Initialize additional features for blog post pages
    if (document.querySelector('.blog-post-content')) {
        initializeReadingProgress();
        initializeTableOfContents();
    }
});