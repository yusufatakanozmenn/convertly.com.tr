// Profile page functionality
document.addEventListener('DOMContentLoaded', function() {
    
    // Sample user data (would come from API in real app)
    let userData = {
        id: 'user_123',
        firstName: 'Ahmet',
        lastName: 'Yılmaz',
        email: 'ahmet@email.com',
        phone: '+90 532 123 45 67',
        company: 'Tech Solutions Ltd.',
        jobTitle: 'Yazılım Geliştirici',
        bio: 'Teknoloji tutkunu bir yazılım geliştirici. 5+ yıllık deneyim.',
        profilePicture: null,
        emailVerified: true,
        twoFactorEnabled: false,
        newsletter: true,
        notifications: {
            email: true,
            sms: false,
            push: true,
            marketing: false
        },
        privacy: {
            profileVisibility: 'private',
            dataSharing: false,
            analytics: true
        },
        plan: {
            name: 'Pro',
            price: '₺99/ay',
            status: 'active',
            nextBilling: '2024-11-01',
            conversionsLeft: 858,
            storageUsed: 3.2,
            storageTotal: 10
        },
        apiKeys: [
            {
                id: 'api_1',
                name: 'Production API',
                key: 'fc_prod_1234567890abcdef1234567890abcdef',
                status: 'active',
                created: '2024-09-15',
                lastUsed: '2024-10-01'
            }
        ],
        activityLog: [
            {
                type: 'login',
                title: 'Hesaba giriş yapıldı',
                description: 'Web tarayıcısından başarılı giriş',
                timestamp: '2024-10-01T10:30:00Z',
                ip: '192.168.1.100',
                device: 'Chrome 118.0 (Windows)'
            },
            {
                type: 'conversion',
                title: 'Dosya dönüştürme',
                description: 'Presentation.pptx → PDF dönüştürüldü',
                timestamp: '2024-10-01T10:15:00Z',
                ip: '192.168.1.100',
                device: 'Chrome 118.0 (Windows)'
            },
            {
                type: 'settings',
                title: 'Profil güncellendi',
                description: 'İletişim bilgileri değiştirildi',
                timestamp: '2024-09-30T16:45:00Z',
                ip: '192.168.1.100',
                device: 'Chrome 118.0 (Windows)'
            }
        ]
    };

    // Initialize profile page
    initializeProfile();

    function initializeProfile() {
        setupNavigation();
        populateProfileData();
        setupEventListeners();
        setupFormValidation();
        setupImageUpload();
        setupPasswordToggle();
        startActivityTimer();
    }

    // Setup tab navigation
    function setupNavigation() {
        const navTabs = document.querySelectorAll('.nav-tab');
        const tabSections = document.querySelectorAll('.tab-section');

        navTabs.forEach(tab => {
            tab.addEventListener('click', function(e) {
                e.preventDefault();
                
                const targetTab = this.getAttribute('data-tab');
                
                // Remove active class from all tabs and sections
                navTabs.forEach(t => t.classList.remove('active'));
                tabSections.forEach(s => s.classList.remove('active'));
                
                // Add active class to clicked tab and corresponding section
                this.classList.add('active');
                const targetSection = document.getElementById(targetTab);
                if (targetSection) {
                    targetSection.classList.add('active');
                    targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                
                // Update URL hash
                window.history.pushState(null, null, `#${targetTab}`);
            });
        });

        // Handle initial hash
        const initialHash = window.location.hash.substring(1);
        if (initialHash) {
            const initialTab = document.querySelector(`[data-tab="${initialHash}"]`);
            if (initialTab) {
                initialTab.click();
            }
        }
    }

    // Populate profile data
    function populateProfileData() {
        // Basic profile info
        setFieldValue('firstName', userData.firstName);
        setFieldValue('lastName', userData.lastName);
        setFieldValue('email', userData.email);
        setFieldValue('phone', userData.phone);
        setFieldValue('company', userData.company);
        setFieldValue('jobTitle', userData.jobTitle);
        setFieldValue('bio', userData.bio);

        // Email verification status
        const emailStatus = document.querySelector('.email-status');
        if (emailStatus) {
            emailStatus.className = `email-status ${userData.emailVerified ? 'verified' : 'unverified'}`;
            emailStatus.textContent = userData.emailVerified ? 'Doğrulanmış' : 'Doğrulanmamış';
        }

        // Notification preferences
        setCheckboxValue('newsletter', userData.newsletter);
        setCheckboxValue('emailNotifications', userData.notifications.email);
        setCheckboxValue('smsNotifications', userData.notifications.sms);
        setCheckboxValue('pushNotifications', userData.notifications.push);
        setCheckboxValue('marketingEmails', userData.notifications.marketing);

        // Privacy settings
        setFieldValue('profileVisibility', userData.privacy.profileVisibility);
        setCheckboxValue('dataSharing', userData.privacy.dataSharing);
        setCheckboxValue('analytics', userData.privacy.analytics);

        // Security settings
        setCheckboxValue('twoFactor', userData.twoFactorEnabled);

        // Subscription info
        populateSubscriptionData();

        // API keys
        populateApiKeys();

        // Activity log
        populateActivityLog();

        // Profile picture
        if (userData.profilePicture) {
            const profileImg = document.querySelector('.current-picture img');
            if (profileImg) {
                profileImg.src = userData.profilePicture;
            }
        }
    }

    // Populate subscription data
    function populateSubscriptionData() {
        const planName = document.querySelector('.plan-name');
        const planPrice = document.querySelector('.plan-price');
        const planStatus = document.querySelector('.plan-status');
        const nextBilling = document.querySelector('[data-field="nextBilling"]');
        const conversionsLeft = document.querySelector('[data-field="conversionsLeft"]');
        const storageUsed = document.querySelector('[data-field="storageUsed"]');

        if (planName) planName.textContent = userData.plan.name;
        if (planPrice) planPrice.textContent = userData.plan.price;
        if (planStatus) {
            planStatus.textContent = userData.plan.status === 'active' ? 'Aktif' : 'Pasif';
            planStatus.className = `plan-status ${userData.plan.status}`;
        }
        if (nextBilling) nextBilling.textContent = formatDate(userData.plan.nextBilling);
        if (conversionsLeft) conversionsLeft.textContent = userData.plan.conversionsLeft;
        if (storageUsed) storageUsed.textContent = `${userData.plan.storageUsed} GB / ${userData.plan.storageTotal} GB`;

        // Usage statistics
        updateUsageStats();
    }

    // Update usage statistics
    function updateUsageStats() {
        const conversionsUsed = 1000 - userData.plan.conversionsLeft;
        const storagePercentage = (userData.plan.storageUsed / userData.plan.storageTotal) * 100;

        // Update conversion usage
        const conversionStat = document.querySelector('.usage-stat[data-type="conversions"]');
        if (conversionStat) {
            const number = conversionStat.querySelector('.usage-number');
            const progress = conversionStat.querySelector('.usage-progress-fill');
            if (number) number.textContent = conversionsUsed;
            if (progress) progress.style.width = `${(conversionsUsed / 1000) * 100}%`;
        }

        // Update storage usage
        const storageStat = document.querySelector('.usage-stat[data-type="storage"]');
        if (storageStat) {
            const number = storageStat.querySelector('.usage-number');
            const progress = storageStat.querySelector('.usage-progress-fill');
            if (number) number.textContent = `${userData.plan.storageUsed} GB`;
            if (progress) progress.style.width = `${storagePercentage}%`;
        }
    }

    // Populate API keys
    function populateApiKeys() {
        const apiContainer = document.querySelector('.api-keys-list');
        if (!apiContainer) return;

        apiContainer.innerHTML = '';

        userData.apiKeys.forEach(apiKey => {
            const apiKeyElement = createApiKeyElement(apiKey);
            apiContainer.appendChild(apiKeyElement);
        });
    }

    // Create API key element
    function createApiKeyElement(apiKey) {
        const div = document.createElement('div');
        div.className = 'api-key-item';
        div.setAttribute('data-api-id', apiKey.id);

        div.innerHTML = `
            <div class="api-key-header">
                <span class="api-key-name">${apiKey.name}</span>
                <span class="api-key-status ${apiKey.status}">${apiKey.status === 'active' ? 'Aktif' : 'Pasif'}</span>
            </div>
            <div class="api-key-value">
                <span class="api-key-masked">${maskApiKey(apiKey.key)}</span>
                <button class="copy-btn" data-key="${apiKey.key}" title="Kopyala">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                </button>
            </div>
            <div class="api-key-meta">
                <small>Oluşturulma: ${formatDate(apiKey.created)}</small>
                <small>Son kullanım: ${formatDate(apiKey.lastUsed)}</small>
            </div>
            <div class="api-key-actions">
                <button class="api-action-btn regenerate" data-api-id="${apiKey.id}">Yenile</button>
                <button class="api-action-btn delete" data-api-id="${apiKey.id}">Sil</button>
            </div>
        `;

        return div;
    }

    // Populate activity log
    function populateActivityLog() {
        const activityContainer = document.querySelector('.activity-timeline');
        if (!activityContainer) return;

        activityContainer.innerHTML = '';

        userData.activityLog.forEach(activity => {
            const activityElement = createActivityElement(activity);
            activityContainer.appendChild(activityElement);
        });
    }

    // Create activity element
    function createActivityElement(activity) {
        const div = document.createElement('div');
        div.className = 'activity-timeline-item';

        const iconType = activity.type;
        const icon = getActivityIcon(iconType);

        div.innerHTML = `
            <div class="activity-timeline-icon ${iconType}">
                ${icon}
            </div>
            <div class="activity-timeline-content">
                <div class="activity-timeline-title">${activity.title}</div>
                <div class="activity-timeline-description">${activity.description}</div>
                <div class="activity-timeline-meta">
                    <span>${formatDateTime(activity.timestamp)}</span>
                    <span>IP: ${activity.ip}</span>
                    <span>${activity.device}</span>
                </div>
            </div>
        `;

        return div;
    }

    // Setup event listeners
    function setupEventListeners() {
        // Form submissions
        setupFormSubmissions();

        // API key actions
        setupApiKeyActions();

        // Two-factor authentication
        setupTwoFactorAuth();

        // Profile picture upload
        setupProfilePictureUpload();

        // Password change
        setupPasswordChange();

        // Account deletion
        setupAccountDeletion();

        // Plan management
        setupPlanManagement();

        // Email verification
        setupEmailVerification();
    }

    // Setup form submissions
    function setupFormSubmissions() {
        const forms = document.querySelectorAll('.profile-form, .security-form, .preferences-form');
        
        forms.forEach(form => {
            form.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const formData = new FormData(this);
                const formType = this.className.includes('profile-form') ? 'profile' :
                                this.className.includes('security-form') ? 'security' : 'preferences';
                
                await handleFormSubmission(formType, formData);
            });
        });
    }

    // Handle form submission
    async function handleFormSubmission(formType, formData) {
        const submitBtn = document.querySelector(`#${formType}-tab .save-btn`);
        const originalText = submitBtn.textContent;
        
        try {
            // Show loading state
            showLoadingState(submitBtn);
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Update local data
            updateUserData(formType, formData);
            
            // Show success message
            showMessage('Değişiklikler başarıyla kaydedildi!', 'success');
            
            // Log activity
            logActivity('settings', 'Profil güncellendi', `${formType} ayarları değiştirildi`);
            
        } catch (error) {
            console.error('Form submission error:', error);
            showMessage('Bir hata oluştu. Lütfen tekrar deneyin.', 'error');
        } finally {
            // Reset button state
            resetLoadingState(submitBtn, originalText);
        }
    }

    // Update user data
    function updateUserData(formType, formData) {
        const data = Object.fromEntries(formData);
        
        switch (formType) {
            case 'profile':
                userData.firstName = data.firstName;
                userData.lastName = data.lastName;
                userData.phone = data.phone;
                userData.company = data.company;
                userData.jobTitle = data.jobTitle;
                userData.bio = data.bio;
                break;
                
            case 'preferences':
                userData.newsletter = data.newsletter === 'on';
                userData.notifications.email = data.emailNotifications === 'on';
                userData.notifications.sms = data.smsNotifications === 'on';
                userData.notifications.push = data.pushNotifications === 'on';
                userData.notifications.marketing = data.marketingEmails === 'on';
                userData.privacy.profileVisibility = data.profileVisibility;
                userData.privacy.dataSharing = data.dataSharing === 'on';
                userData.privacy.analytics = data.analytics === 'on';
                break;
        }
    }

    // Setup API key actions
    function setupApiKeyActions() {
        document.addEventListener('click', function(e) {
            if (e.target.closest('.copy-btn')) {
                handleCopyApiKey(e);
            } else if (e.target.closest('.api-action-btn.regenerate')) {
                handleRegenerateApiKey(e);
            } else if (e.target.closest('.api-action-btn.delete')) {
                handleDeleteApiKey(e);
            } else if (e.target.closest('.generate-api-btn')) {
                handleGenerateApiKey(e);
            }
        });
    }

    // Handle copy API key
    async function handleCopyApiKey(e) {
        const button = e.target.closest('.copy-btn');
        const apiKey = button.getAttribute('data-key');
        
        try {
            await navigator.clipboard.writeText(apiKey);
            showTemporaryTooltip(button, 'Kopyalandı!');
        } catch (error) {
            console.error('Copy failed:', error);
            showTemporaryTooltip(button, 'Kopyalama başarısız');
        }
    }

    // Handle regenerate API key
    async function handleRegenerateApiKey(e) {
        const button = e.target.closest('.api-action-btn.regenerate');
        const apiId = button.getAttribute('data-api-id');
        
        if (confirm('API anahtarını yenilemek istediğinizden emin misiniz? Eski anahtar artık kullanılamayacak.')) {
            try {
                showLoadingState(button);
                
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // Update API key
                const apiKey = userData.apiKeys.find(key => key.id === apiId);
                if (apiKey) {
                    apiKey.key = generateApiKey();
                    apiKey.lastUsed = new Date().toISOString();
                }
                
                // Refresh API keys display
                populateApiKeys();
                showMessage('API anahtarı başarıyla yenilendi!', 'success');
                
                // Log activity
                logActivity('security', 'API anahtarı yenilendi', `${apiKey.name} anahtarı yenilendi`);
                
            } catch (error) {
                console.error('API key regeneration error:', error);
                showMessage('API anahtarı yenilenemedi. Lütfen tekrar deneyin.', 'error');
            } finally {
                resetLoadingState(button, 'Yenile');
            }
        }
    }

    // Handle delete API key
    async function handleDeleteApiKey(e) {
        const button = e.target.closest('.api-action-btn.delete');
        const apiId = button.getAttribute('data-api-id');
        
        if (confirm('API anahtarını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
            try {
                showLoadingState(button);
                
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // Remove API key
                userData.apiKeys = userData.apiKeys.filter(key => key.id !== apiId);
                
                // Refresh API keys display
                populateApiKeys();
                showMessage('API anahtarı başarıyla silindi!', 'success');
                
                // Log activity
                logActivity('security', 'API anahtarı silindi', 'Bir API anahtarı kaldırıldı');
                
            } catch (error) {
                console.error('API key deletion error:', error);
                showMessage('API anahtarı silinemedi. Lütfen tekrar deneyin.', 'error');
            } finally {
                resetLoadingState(button, 'Sil');
            }
        }
    }

    // Handle generate new API key
    async function handleGenerateApiKey(e) {
        const keyName = prompt('Yeni API anahtarı için bir isim girin:');
        if (!keyName) return;
        
        try {
            const button = e.target.closest('.generate-api-btn');
            showLoadingState(button);
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Create new API key
            const newApiKey = {
                id: `api_${Date.now()}`,
                name: keyName,
                key: generateApiKey(),
                status: 'active',
                created: new Date().toISOString(),
                lastUsed: null
            };
            
            userData.apiKeys.push(newApiKey);
            
            // Refresh API keys display
            populateApiKeys();
            showMessage('Yeni API anahtarı başarıyla oluşturuldu!', 'success');
            
            // Log activity
            logActivity('security', 'Yeni API anahtarı oluşturuldu', `${keyName} anahtarı oluşturuldu`);
            
        } catch (error) {
            console.error('API key generation error:', error);
            showMessage('API anahtarı oluşturulamadı. Lütfen tekrar deneyin.', 'error');
        } finally {
            resetLoadingState(e.target.closest('.generate-api-btn'), 'Yeni Anahtar Oluştur');
        }
    }

    // Setup two-factor authentication
    function setupTwoFactorAuth() {
        const twoFactorSwitch = document.getElementById('twoFactor');
        if (twoFactorSwitch) {
            twoFactorSwitch.addEventListener('change', async function() {
                const enabled = this.checked;
                
                if (enabled && !userData.twoFactorEnabled) {
                    // Enable 2FA
                    if (confirm('İki faktörlü kimlik doğrulamayı etkinleştirmek istediğinizden emin misiniz?')) {
                        try {
                            // Simulate enabling 2FA
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            userData.twoFactorEnabled = true;
                            showMessage('İki faktörlü kimlik doğrulama başarıyla etkinleştirildi!', 'success');
                            logActivity('security', '2FA etkinleştirildi', 'İki faktörlü kimlik doğrulama açıldı');
                        } catch (error) {
                            this.checked = false;
                            showMessage('2FA etkinleştirilemedi. Lütfen tekrar deneyin.', 'error');
                        }
                    } else {
                        this.checked = false;
                    }
                } else if (!enabled && userData.twoFactorEnabled) {
                    // Disable 2FA
                    if (confirm('İki faktörlü kimlik doğrulamayı devre dışı bırakmak istediğinizden emin misiniz?')) {
                        try {
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            userData.twoFactorEnabled = false;
                            showMessage('İki faktörlü kimlik doğrulama devre dışı bırakıldı.', 'success');
                            logActivity('security', '2FA devre dışı bırakıldı', 'İki faktörlü kimlik doğrulama kapatıldı');
                        } catch (error) {
                            this.checked = true;
                            showMessage('2FA devre dışı bırakılamadı. Lütfen tekrar deneyin.', 'error');
                        }
                    } else {
                        this.checked = true;
                    }
                }
            });
        }
    }

    // Setup profile picture upload
    function setupProfilePictureUpload() {
        const uploadBtn = document.querySelector('.upload-btn');
        const removeBtn = document.querySelector('.remove-btn');
        const fileInput = document.getElementById('profilePicture');
        
        if (uploadBtn && fileInput) {
            uploadBtn.addEventListener('click', () => fileInput.click());
        }
        
        if (removeBtn) {
            removeBtn.addEventListener('click', handleRemoveProfilePicture);
        }
    }

    // Setup image upload handling
    function setupImageUpload() {
        const fileInput = document.getElementById('profilePicture');
        if (fileInput) {
            fileInput.addEventListener('change', handleProfilePictureUpload);
        }
    }

    // Handle profile picture upload
    async function handleProfilePictureUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        // Validate file
        if (!file.type.startsWith('image/')) {
            showMessage('Lütfen geçerli bir resim dosyası seçin.', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) { // 5MB
            showMessage('Dosya boyutu 5MB\'dan küçük olmalıdır.', 'error');
            return;
        }
        
        try {
            // Show loading state
            const uploadBtn = document.querySelector('.upload-btn');
            showLoadingState(uploadBtn);
            
            // Create preview
            const reader = new FileReader();
            reader.onload = function(e) {
                const profileImg = document.querySelector('.current-picture img');
                if (profileImg) {
                    profileImg.src = e.target.result;
                }
            };
            reader.readAsDataURL(file);
            
            // Simulate upload
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            userData.profilePicture = URL.createObjectURL(file);
            showMessage('Profil resmi başarıyla güncellendi!', 'success');
            
            // Log activity
            logActivity('settings', 'Profil resmi güncellendi', 'Yeni profil resmi yüklendi');
            
        } catch (error) {
            console.error('Profile picture upload error:', error);
            showMessage('Profil resmi yüklenemedi. Lütfen tekrar deneyin.', 'error');
        } finally {
            resetLoadingState(document.querySelector('.upload-btn'), 'Resim Yükle');
        }
    }

    // Handle remove profile picture
    async function handleRemoveProfilePicture() {
        if (confirm('Profil resmini kaldırmak istediğinizden emin misiniz?')) {
            try {
                const removeBtn = document.querySelector('.remove-btn');
                showLoadingState(removeBtn);
                
                // Simulate removal
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                userData.profilePicture = null;
                const profileImg = document.querySelector('.current-picture img');
                if (profileImg) {
                    profileImg.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjdGQUZDIi8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzciIHI9IjEyIiBmaWxsPSIjQ0JENUUwIi8+CjxwYXRoIGQ9Ik0yMCA2NUMyMCA1OC45MjQ0IDI0LjkyNDQgNTQgMzEgNTRIMzZINjRINjlDNzUuMDc1NiA1NCA4MCA1OC45MjQ0IDgwIDY1VjcwSDIwVjY1WiIgZmlsbD0iI0NCRDVFMCIvPgo8L3N2Zz4K';
                }
                
                showMessage('Profil resmi kaldırıldı.', 'success');
                logActivity('settings', 'Profil resmi kaldırıldı', 'Profil resmi silindi');
                
            } catch (error) {
                console.error('Profile picture removal error:', error);
                showMessage('Profil resmi kaldırılamadı. Lütfen tekrar deneyin.', 'error');
            } finally {
                resetLoadingState(document.querySelector('.remove-btn'), 'Resmi Kaldır');
            }
        }
    }

    // Setup password change
    function setupPasswordChange() {
        const changePasswordForm = document.getElementById('change-password-form');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', handlePasswordChange);
        }
    }

    // Handle password change
    async function handlePasswordChange(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const currentPassword = formData.get('currentPassword');
        const newPassword = formData.get('newPassword');
        const confirmPassword = formData.get('confirmPassword');
        
        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            showMessage('Tüm alanları doldurun.', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            showMessage('Yeni şifreler eşleşmiyor.', 'error');
            return;
        }
        
        if (newPassword.length < 8) {
            showMessage('Yeni şifre en az 8 karakter olmalıdır.', 'error');
            return;
        }
        
        try {
            const submitBtn = e.target.querySelector('.save-btn');
            showLoadingState(submitBtn);
            
            // Simulate password change
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Clear form
            e.target.reset();
            
            showMessage('Şifre başarıyla değiştirildi!', 'success');
            logActivity('security', 'Şifre değiştirildi', 'Hesap şifresi güncellendi');
            
        } catch (error) {
            console.error('Password change error:', error);
            showMessage('Şifre değiştirilemedi. Lütfen tekrar deneyin.', 'error');
        } finally {
            resetLoadingState(e.target.querySelector('.save-btn'), 'Şifreyi Değiştir');
        }
    }

    // Setup password toggle
    function setupPasswordToggle() {
        const passwordToggles = document.querySelectorAll('.password-toggle');
        
        passwordToggles.forEach(toggle => {
            toggle.addEventListener('click', function() {
                const input = this.previousElementSibling;
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);
                
                // Update icon
                const icon = this.querySelector('svg');
                if (type === 'text') {
                    icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
                } else {
                    icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
                }
            });
        });
    }

    // Setup account deletion
    function setupAccountDeletion() {
        const deleteBtn = document.querySelector('.delete-account-btn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', handleAccountDeletion);
        }
    }

    // Handle account deletion
    function handleAccountDeletion() {
        showConfirmationModal({
            type: 'danger',
            title: 'Hesabı Sil',
            message: 'Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz ve tüm verileriniz kalıcı olarak silinecektir.',
            confirmText: 'Hesabı Sil',
            cancelText: 'İptal',
            onConfirm: async () => {
                try {
                    // Simulate account deletion
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    
                    alert('Hesabınız başarıyla silindi. Ana sayfaya yönlendiriliyorsunuz.');
                    window.location.href = 'index.html';
                    
                } catch (error) {
                    console.error('Account deletion error:', error);
                    showMessage('Hesap silinemedi. Lütfen tekrar deneyin.', 'error');
                }
            }
        });
    }

    // Setup plan management
    function setupPlanManagement() {
        const upgradeBtn = document.querySelector('.plan-btn.primary');
        const cancelBtn = document.querySelector('.plan-btn.danger');
        
        if (upgradeBtn) {
            upgradeBtn.addEventListener('click', () => {
                window.location.href = 'pricing.html';
            });
        }
        
        if (cancelBtn) {
            cancelBtn.addEventListener('click', handlePlanCancellation);
        }
    }

    // Handle plan cancellation
    function handlePlanCancellation() {
        showConfirmationModal({
            type: 'warning',
            title: 'Planı İptal Et',
            message: 'Aboneliğinizi iptal etmek istediğinizden emin misiniz? Mevcut dönem sonunda planınız sona erecektir.',
            confirmText: 'Planı İptal Et',
            cancelText: 'Vazgeç',
            onConfirm: async () => {
                try {
                    // Simulate plan cancellation
                    await new Promise(resolve => setTimeout(resolve, 1500));
                    
                    userData.plan.status = 'cancelled';
                    populateSubscriptionData();
                    
                    showMessage('Aboneliğiniz başarıyla iptal edildi.', 'success');
                    logActivity('settings', 'Abonelik iptal edildi', 'Pro planı iptal edildi');
                    
                } catch (error) {
                    console.error('Plan cancellation error:', error);
                    showMessage('Abonelik iptal edilemedi. Lütfen tekrar deneyin.', 'error');
                }
            }
        });
    }

    // Setup email verification
    function setupEmailVerification() {
        const verifyBtn = document.querySelector('.verify-email-btn');
        if (verifyBtn) {
            verifyBtn.addEventListener('click', handleEmailVerification);
        }
    }

    // Handle email verification
    async function handleEmailVerification() {
        try {
            const verifyBtn = document.querySelector('.verify-email-btn');
            showLoadingState(verifyBtn);
            
            // Simulate sending verification email
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            showMessage('Doğrulama e-postası gönderildi. Lütfen e-posta adresinizi kontrol edin.', 'success');
            
        } catch (error) {
            console.error('Email verification error:', error);
            showMessage('Doğrulama e-postası gönderilemedi. Lütfen tekrar deneyin.', 'error');
        } finally {
            resetLoadingState(document.querySelector('.verify-email-btn'), 'E-postayı Doğrula');
        }
    }

    // Setup form validation
    function setupFormValidation() {
        const inputs = document.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });
    }

    // Validate field
    function validateField(e) {
        const field = e.target;
        const value = field.value.trim();
        
        // Remove previous error
        clearFieldError(e);
        
        // Validation rules
        if (field.hasAttribute('required') && !value) {
            showFieldError(field, 'Bu alan zorunludur');
            return false;
        }
        
        if (field.type === 'email' && value && !isValidEmail(value)) {
            showFieldError(field, 'Geçerli bir e-posta adresi girin');
            return false;
        }
        
        if (field.name === 'phone' && value && !isValidPhone(value)) {
            showFieldError(field, 'Geçerli bir telefon numarası girin');
            return false;
        }
        
        return true;
    }

    // Show field error
    function showFieldError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            field.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
    }

    // Clear field error
    function clearFieldError(e) {
        const field = e.target;
        field.classList.remove('error');
        
        const errorElement = field.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    // Start activity timer
    function startActivityTimer() {
        // Update activity timestamps every minute
        setInterval(() => {
            const activityItems = document.querySelectorAll('.activity-timeline-item');
            activityItems.forEach((item, index) => {
                const activity = userData.activityLog[index];
                if (activity) {
                    const timeElement = item.querySelector('.activity-timeline-meta span:first-child');
                    if (timeElement) {
                        timeElement.textContent = formatDateTime(activity.timestamp);
                    }
                }
            });
        }, 60000);
    }

    // Utility functions
    function setFieldValue(fieldName, value) {
        const field = document.querySelector(`[name="${fieldName}"]`);
        if (field && value) {
            field.value = value;
        }
    }

    function setCheckboxValue(fieldName, checked) {
        const field = document.querySelector(`[name="${fieldName}"]`);
        if (field) {
            field.checked = checked;
        }
    }

    function showLoadingState(button) {
        button.disabled = true;
        button.classList.add('loading');
        const originalText = button.textContent;
        button.setAttribute('data-original-text', originalText);
        button.innerHTML = '<div class="saving-spinner"></div> Kaydediliyor...';
    }

    function resetLoadingState(button, text) {
        button.disabled = false;
        button.classList.remove('loading');
        button.textContent = text || button.getAttribute('data-original-text') || 'Kaydet';
    }

    function showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.success-message, .error-message');
        existingMessages.forEach(msg => msg.remove());
        
        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = type === 'success' ? 'success-message' : 'error-message';
        messageDiv.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${type === 'success' ? '<polyline points="20,6 9,17 4,12"/>' : '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'}
            </svg>
            <span>${message}</span>
        `;
        
        // Insert at the top of active tab section
        const activeSection = document.querySelector('.tab-section.active');
        if (activeSection) {
            activeSection.insertBefore(messageDiv, activeSection.firstChild);
        }
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    function showConfirmationModal(options) {
        const modal = document.getElementById('confirmation-modal');
        if (!modal) return;
        
        const modalContent = modal.querySelector('.modal-content');
        modalContent.innerHTML = `
            <div class="modal-icon ${options.type}">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${options.type === 'danger' ? 
                        '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' :
                        '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
                    }
                </svg>
            </div>
            <h3 class="modal-title">${options.title}</h3>
            <p class="modal-message">${options.message}</p>
            <div class="modal-actions">
                <button class="confirm-btn" type="button">${options.confirmText}</button>
                <button class="cancel-modal-btn" type="button">${options.cancelText}</button>
            </div>
        `;
        
        // Show modal
        modal.style.display = 'flex';
        
        // Event listeners
        const confirmBtn = modal.querySelector('.confirm-btn');
        const cancelBtn = modal.querySelector('.cancel-modal-btn');
        
        confirmBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            options.onConfirm();
        });
        
        cancelBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    function showTemporaryTooltip(element, text) {
        const tooltip = document.createElement('div');
        tooltip.textContent = text;
        tooltip.style.cssText = `
            position: absolute;
            background: #1ABC9C;
            color: white;
            padding: 6px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 500;
            z-index: 1000;
            pointer-events: none;
            white-space: nowrap;
        `;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
        
        setTimeout(() => {
            if (tooltip.parentNode) {
                tooltip.remove();
            }
        }, 2000);
    }

    function maskApiKey(key) {
        return key.substring(0, 12) + '••••••••••••••••••••' + key.substring(key.length - 4);
    }

    function generateApiKey() {
        return 'fc_prod_' + Array.from({length: 32}, () => Math.random().toString(36)[2]).join('');
    }

    function logActivity(type, title, description) {
        const activity = {
            type: type,
            title: title,
            description: description,
            timestamp: new Date().toISOString(),
            ip: '192.168.1.100',
            device: 'Chrome 118.0 (Windows)'
        };
        
        userData.activityLog.unshift(activity);
        
        // Keep only last 50 activities
        if (userData.activityLog.length > 50) {
            userData.activityLog = userData.activityLog.slice(0, 50);
        }
        
        // Refresh activity log if visible
        const activityTimeline = document.querySelector('.activity-timeline');
        if (activityTimeline && document.getElementById('activity-tab').classList.contains('active')) {
            populateActivityLog();
        }
    }

    function getActivityIcon(type) {
        const icons = {
            'login': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4m-5-4l4-4-4-4m6 8H3"/></svg>',
            'conversion': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>',
            'settings': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
            'security': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
        };
        return icons[type] || icons['settings'];
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    function formatDateTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'Az önce';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} dakika önce`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} saat önce`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} gün önce`;
        
        return date.toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidPhone(phone) {
        return /^[\+]?[\d\s\-\(\)]{10,}$/.test(phone);
    }

    // Export API for external use
    window.profileAPI = {
        updateUserData: (data) => {
            Object.assign(userData, data);
            populateProfileData();
        },
        getUserData: () => userData,
        refreshData: populateProfileData,
        showMessage: showMessage
    };
});