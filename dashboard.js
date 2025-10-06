// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    
    // Sample user data (would come from API in real app)
    const userData = {
        name: "Ahmet Yılmaz",
        email: "ahmet@email.com",
        plan: "Pro",
        conversionsThisMonth: 142,
        totalConversions: 1847,
        storageUsed: 2.4, // GB
        storageTotal: 10, // GB
        joinDate: "2023-03-15"
    };

    // Sample conversion history
    const conversionHistory = [
        {
            id: 1,
            fileName: "Presentation.pptx",
            fromFormat: "PPTX",
            toFormat: "PDF",
            fileSize: "2.4 MB",
            status: "completed",
            timestamp: "2024-10-01T10:30:00Z",
            downloadUrl: "#"
        },
        {
            id: 2,
            fileName: "Annual_Report.docx",
            fromFormat: "DOCX",
            toFormat: "PDF",
            fileSize: "1.8 MB",
            status: "completed",
            timestamp: "2024-10-01T09:15:00Z",
            downloadUrl: "#"
        },
        {
            id: 3,
            fileName: "Budget_2024.xlsx",
            fromFormat: "XLSX",
            toFormat: "CSV",
            fileSize: "856 KB",
            status: "processing",
            timestamp: "2024-10-01T08:45:00Z",
            downloadUrl: null
        },
        {
            id: 4,
            fileName: "Team_Photo.png",
            fromFormat: "PNG",
            toFormat: "JPG",
            fileSize: "3.2 MB",
            status: "error",
            timestamp: "2024-09-30T16:20:00Z",
            downloadUrl: null
        },
        {
            id: 5,
            fileName: "Invoice_Template.pdf",
            fromFormat: "PDF",
            toFormat: "DOCX",
            fileSize: "1.1 MB",
            status: "completed",
            timestamp: "2024-09-30T14:10:00Z",
            downloadUrl: "#"
        }
    ];

    // Initialize dashboard
    initializeDashboard();
    
    function initializeDashboard() {
        updateUserInfo();
        updateStats();
        updateConversionHistory();
        updateStorageUsage();
        updateRecentActivity();
        setupEventListeners();
        setupCharts();
        startRealTimeUpdates();
    }

    // Update user information
    function updateUserInfo() {
        const userNameElement = document.querySelector('.user-name');
        const userEmailElement = document.querySelector('.user-email');
        const userPlanElement = document.querySelector('.user-plan');
        
        if (userNameElement) userNameElement.textContent = userData.name;
        if (userEmailElement) userEmailElement.textContent = userData.email;
        if (userPlanElement) userPlanElement.textContent = userData.plan;
    }

    // Update dashboard statistics
    function updateStats() {
        const stats = {
            conversionsToday: 12,
            conversionsThisMonth: userData.conversionsThisMonth,
            totalConversions: userData.totalConversions,
            avgProcessingTime: "2.3s"
        };

        // Animate counters
        animateCounter('.stat-conversions-today', stats.conversionsToday);
        animateCounter('.stat-conversions-month', stats.conversionsThisMonth);
        animateCounter('.stat-total-conversions', stats.totalConversions);
        
        const avgTimeElement = document.querySelector('.stat-avg-time');
        if (avgTimeElement) avgTimeElement.textContent = stats.avgProcessingTime;
    }

    // Animate counter numbers
    function animateCounter(selector, targetValue) {
        const element = document.querySelector(selector);
        if (!element) return;

        let currentValue = 0;
        const increment = targetValue / 50;
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= targetValue) {
                currentValue = targetValue;
                clearInterval(timer);
            }
            element.textContent = Math.floor(currentValue);
        }, 30);
    }

    // Update conversion history table
    function updateConversionHistory() {
        const historyContainer = document.querySelector('.conversion-history-list');
        if (!historyContainer) return;

        historyContainer.innerHTML = '';

        if (conversionHistory.length === 0) {
            showEmptyState(historyContainer);
            return;
        }

        conversionHistory.forEach((conversion, index) => {
            const historyItem = createHistoryItem(conversion, index);
            historyContainer.appendChild(historyItem);
        });
    }

    // Create history item element
    function createHistoryItem(conversion, index) {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.style.animationDelay = `${index * 0.1}s`;

        const statusClass = conversion.status;
        const statusText = getStatusText(conversion.status);
        const timeAgo = getTimeAgo(conversion.timestamp);

        item.innerHTML = `
            <div class="file-info">
                <div class="file-icon ${conversion.fromFormat.toLowerCase()}">
                    ${getFileIcon(conversion.fromFormat)}
                </div>
                <div class="file-details">
                    <span class="file-name">${conversion.fileName}</span>
                    <span class="file-conversion">${conversion.fromFormat} → ${conversion.toFormat}</span>
                </div>
            </div>
            <div class="file-size">${conversion.fileSize}</div>
            <div class="conversion-status ${statusClass}">
                ${statusClass === 'processing' ? '<div class="processing-spinner"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg></div>' : ''}
                <span>${statusText}</span>
            </div>
            <div class="conversion-time">${timeAgo}</div>
            <div class="conversion-actions">
                ${conversion.status === 'completed' ? `
                    <button class="action-btn download" data-id="${conversion.id}" title="İndir">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="7,10 12,15 17,10"/>
                            <line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                    </button>
                ` : ''}
                ${conversion.status === 'error' ? `
                    <button class="action-btn retry" data-id="${conversion.id}" title="Tekrar Dene">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="23,4 23,10 17,10"/>
                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                        </svg>
                    </button>
                ` : ''}
                <button class="action-btn delete" data-id="${conversion.id}" title="Sil">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3,6 5,6 21,6"/>
                        <path d="M19,6v14a2 2 0 0 1-2,2H7a2 2 0 0 1-2-2V6m3,0V4a2 2 0 0 1,2-2h4a2 2 0 0 1,2,2v2"/>
                    </svg>
                </button>
            </div>
        `;

        return item;
    }

    // Get file icon based on format
    function getFileIcon(format) {
        const icons = {
            'PDF': '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>',
            'DOCX': '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>',
            'XLSX': '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>',
            'PNG': '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8.5,13.5L11,16.5L14.5,12L19,18H5M21,19V5C21,3.89 20.1,3 19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19Z"/></svg>',
            'JPG': '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8.5,13.5L11,16.5L14.5,12L19,18H5M21,19V5C21,3.89 20.1,3 19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19Z"/></svg>',
            'PPTX': '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>',
            'CSV': '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/></svg>'
        };
        return icons[format] || icons['PDF'];
    }

    // Get status text
    function getStatusText(status) {
        const statusMap = {
            'completed': 'Tamamlandı',
            'processing': 'İşleniyor',
            'error': 'Hata',
            'pending': 'Bekliyor'
        };
        return statusMap[status] || status;
    }

    // Get time ago text
    function getTimeAgo(timestamp) {
        const now = new Date();
        const past = new Date(timestamp);
        const diffInSeconds = Math.floor((now - past) / 1000);

        if (diffInSeconds < 60) return 'Az önce';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} dakika önce`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} saat önce`;
        return `${Math.floor(diffInSeconds / 86400)} gün önce`;
    }

    // Show empty state
    function showEmptyState(container) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14,2 14,8 20,8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10,9 9,9 8,9"/>
                    </svg>
                </div>
                <h3 class="empty-title">Henüz dönüştürme işleminiz yok</h3>
                <p class="empty-description">
                    İlk dosyanızı dönüştürmek için hemen başlayın!
                </p>
                <a href="converter.html" class="empty-action">
                    Dönüştürmeye Başla
                </a>
            </div>
        `;
    }

    // Update storage usage
    function updateStorageUsage() {
        const usageBar = document.querySelector('.usage-fill');
        const usedElement = document.querySelector('.used');
        const totalElement = document.querySelector('.total');
        
        if (usageBar && usedElement && totalElement) {
            const percentage = (userData.storageUsed / userData.storageTotal) * 100;
            usageBar.style.width = `${percentage}%`;
            usedElement.textContent = `${userData.storageUsed} GB`;
            totalElement.textContent = `${userData.storageTotal} GB`;
            
            // Change color based on usage
            if (percentage > 90) {
                usageBar.style.background = '#E53E3E';
            } else if (percentage > 70) {
                usageBar.style.background = '#FFA726';
            } else {
                usageBar.style.background = 'linear-gradient(90deg, #1ABC9C, #0B3D91)';
            }
        }
    }

    // Update recent activity
    function updateRecentActivity() {
        const activityContainer = document.querySelector('.activity-list');
        if (!activityContainer) return;

        const activities = [
            {
                type: 'success',
                text: 'Presentation.pptx başarıyla PDF\'e dönüştürüldü',
                time: '5 dakika önce'
            },
            {
                type: 'info',
                text: 'Hesap ayarlarınız güncellendi',
                time: '1 saat önce'
            },
            {
                type: 'success',
                text: 'Annual_Report.docx başarıyla PDF\'e dönüştürüldü',
                time: '2 saat önce'
            },
            {
                type: 'warning',
                text: 'Depolama alanınız %75 doldu',
                time: '1 gün önce'
            }
        ];

        activityContainer.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    ${getActivityIcon(activity.type)}
                </div>
                <div class="activity-content">
                    <div class="activity-text">${activity.text}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
    }

    // Get activity icon
    function getActivityIcon(type) {
        const icons = {
            'success': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20,6 9,17 4,12"/></svg>',
            'info': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
            'warning': '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
        };
        return icons[type] || icons['info'];
    }

    // Setup event listeners
    function setupEventListeners() {
        // Action buttons
        document.addEventListener('click', function(e) {
            if (e.target.closest('.action-btn')) {
                handleActionClick(e);
            }
        });

        // Filter and search
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('input', debounce(handleSearch, 300));
        }

        const filterButton = document.querySelector('.filter-btn');
        if (filterButton) {
            filterButton.addEventListener('click', toggleFilterModal);
        }

        // Quick actions
        const quickActionCards = document.querySelectorAll('.action-card');
        quickActionCards.forEach(card => {
            card.addEventListener('click', function() {
                const format = this.getAttribute('data-format');
                window.location.href = `converter.html?format=${format}`;
            });
        });

        // Logout button
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }

        // Settings button
        const settingsBtn = document.querySelector('.settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                window.location.href = 'settings.html';
            });
        }
    }

    // Handle action button clicks
    function handleActionClick(e) {
        e.preventDefault();
        const button = e.target.closest('.action-btn');
        const conversionId = button.getAttribute('data-id');
        const action = button.classList.contains('download') ? 'download' :
                      button.classList.contains('retry') ? 'retry' : 'delete';

        switch (action) {
            case 'download':
                handleDownload(conversionId);
                break;
            case 'retry':
                handleRetry(conversionId);
                break;
            case 'delete':
                handleDelete(conversionId);
                break;
        }
    }

    // Handle download
    function handleDownload(conversionId) {
        const conversion = conversionHistory.find(c => c.id == conversionId);
        if (conversion && conversion.downloadUrl) {
            // In a real app, this would trigger a file download
            showNotification('Dosya indiriliyor...', 'success');
            
            // Simulate download
            setTimeout(() => {
                showNotification('Dosya başarıyla indirildi!', 'success');
            }, 1000);
        }
    }

    // Handle retry
    function handleRetry(conversionId) {
        const conversion = conversionHistory.find(c => c.id == conversionId);
        if (conversion) {
            conversion.status = 'processing';
            updateConversionHistory();
            showNotification('Dönüştürme işlemi yeniden başlatıldı', 'info');
            
            // Simulate processing
            setTimeout(() => {
                conversion.status = 'completed';
                conversion.downloadUrl = '#';
                updateConversionHistory();
                showNotification('Dönüştürme tamamlandı!', 'success');
            }, 3000);
        }
    }

    // Handle delete
    function handleDelete(conversionId) {
        if (confirm('Bu dönüştürme kaydını silmek istediğinizden emin misiniz?')) {
            const index = conversionHistory.findIndex(c => c.id == conversionId);
            if (index > -1) {
                conversionHistory.splice(index, 1);
                updateConversionHistory();
                showNotification('Kayıt silindi', 'success');
            }
        }
    }

    // Handle search
    function handleSearch(e) {
        const query = e.target.value.toLowerCase();
        const historyItems = document.querySelectorAll('.history-item');
        
        historyItems.forEach(item => {
            const fileName = item.querySelector('.file-name').textContent.toLowerCase();
            const isVisible = fileName.includes(query);
            item.style.display = isVisible ? 'flex' : 'none';
        });
    }

    // Handle logout
    function handleLogout() {
        if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
            // Clear user session
            localStorage.removeItem('userToken');
            sessionStorage.clear();
            
            // Redirect to login
            window.location.href = 'login.html';
        }
    }

    // Toggle filter modal
    function toggleFilterModal() {
        const modal = document.getElementById('filter-modal');
        if (modal) {
            modal.style.display = modal.style.display === 'none' ? 'flex' : 'none';
        }
    }

    // Setup charts (if chart library is available)
    function setupCharts() {
        // This would integrate with Chart.js or similar library
        const chartContainer = document.querySelector('.usage-chart');
        if (chartContainer) {
            // Create simple usage chart
            createUsageChart();
        }
    }

    // Create usage chart
    function createUsageChart() {
        // Simple CSS-based chart
        const chartData = [
            { label: 'PDF', value: 45, color: '#FF6B6B' },
            { label: 'Images', value: 30, color: '#FFA726' },
            { label: 'Documents', value: 20, color: '#4FC3F7' },
            { label: 'Other', value: 5, color: '#AB47BC' }
        ];

        const chartContainer = document.querySelector('.usage-chart');
        if (chartContainer) {
            chartContainer.innerHTML = chartData.map(item => `
                <div class="chart-item" style="width: ${item.value}%; background: ${item.color};">
                    <span class="chart-label">${item.label}</span>
                    <span class="chart-value">${item.value}%</span>
                </div>
            `).join('');
        }
    }

    // Start real-time updates
    function startRealTimeUpdates() {
        // Update processing items every 5 seconds
        setInterval(() => {
            updateProcessingItems();
        }, 5000);

        // Update stats every minute
        setInterval(() => {
            updateStats();
        }, 60000);
    }

    // Update processing items
    function updateProcessingItems() {
        const processingItems = conversionHistory.filter(c => c.status === 'processing');
        processingItems.forEach(item => {
            // Simulate processing completion
            if (Math.random() > 0.7) {
                item.status = 'completed';
                item.downloadUrl = '#';
                updateConversionHistory();
                showNotification(`${item.fileName} dönüştürme tamamlandı!`, 'success');
            }
        });
    }

    // Show notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">×</button>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);

        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    // Utility function: debounce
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

    // Export functions for external use
    window.dashboardAPI = {
        refreshData: initializeDashboard,
        addConversion: function(conversion) {
            conversionHistory.unshift(conversion);
            updateConversionHistory();
        },
        updateUserData: function(newData) {
            Object.assign(userData, newData);
            updateUserInfo();
            updateStats();
        }
    };
});