/**
 * منصة التدبير المالي لجمعيات دعم مدرسة النجاح
 * Financial Management Platform for School Support Associations
 *
 * @version 2.0.0
 * @author Claude (Anthropic AI) - Based on work by M. Lamris & A. Amhane
 * @license Open Source - Educational Use
 */

'use strict';

// ==================== CONSTANTS ====================

const APP_CONFIG = {
    version: '2.0.0',
    name: 'منصة التدبير المالي',
    storagePrefix: 'financial_platform_',
    toastDuration: 3000,
    autosaveInterval: 30000, // 30 seconds
};

const STORAGE_KEYS = {
    LAST_APP: 'lastViewedApp',
    BON_COMMANDE_DATA: 'bonCommandeData',
    BON_CAISSE_DATA: 'bonCaisseData',
    PARTNERSHIP_DATA: 'partnershipData',
    USER_PREFERENCES: 'userPreferences',
};

// ==================== UTILITY FUNCTIONS ====================

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type of toast (success, error, info, warning)
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    if (!toast || !toastMessage) {
        console.warn('Toast elements not found');
        return;
    }

    toast.className = `toast ${type} show`;
    toastMessage.textContent = message;

    setTimeout(() => {
        toast.classList.remove('show');
    }, APP_CONFIG.toastDuration);
}

/**
 * Save data to localStorage with error handling
 * @param {string} key - Storage key
 * @param {*} data - Data to save
 * @returns {boolean} Success status
 */
function saveToLocalStorage(key, data) {
    try {
        const fullKey = APP_CONFIG.storagePrefix + key;
        localStorage.setItem(fullKey, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        showToast('حدث خطأ أثناء الحفظ', 'error');
        return false;
    }
}

/**
 * Load data from localStorage with error handling
 * @param {string} key - Storage key
 * @returns {*} Parsed data or null
 */
function loadFromLocalStorage(key) {
    try {
        const fullKey = APP_CONFIG.storagePrefix + key;
        const data = localStorage.getItem(fullKey);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return null;
    }
}

/**
 * Clear all app data from localStorage
 * @returns {boolean} Success status
 */
function clearAllData() {
    try {
        Object.values(STORAGE_KEYS).forEach(key => {
            const fullKey = APP_CONFIG.storagePrefix + key;
            localStorage.removeItem(fullKey);
        });
        showToast('تم مسح جميع البيانات بنجاح', 'success');
        return true;
    } catch (error) {
        console.error('Error clearing data:', error);
        showToast('حدث خطأ أثناء مسح البيانات', 'error');
        return false;
    }
}

/**
 * Format number as currency
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: 'DH')
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount, currency = 'DH') {
    const formatted = parseFloat(amount || 0).toFixed(2);
    return `${formatted} ${currency}`;
}

/**
 * Format date to Arabic format
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleDateString('ar-MA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} Validation result
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Validate phone number (Moroccan format)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} Validation result
 */
function validatePhone(phone) {
    const re = /^(0|\+212)[5-7][0-9]{8}$/;
    return re.test(phone.replace(/\s/g, ''));
}

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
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

// ==================== NAVIGATION FUNCTIONS ====================

/**
 * Show specific app section
 * @param {string} appName - Name of the app to show
 */
function showApp(appName) {
    // Hide dashboard
    const dashboard = document.getElementById('mainDashboard');
    if (dashboard) {
        dashboard.style.display = 'none';
    }

    // Hide all app sections
    const apps = document.querySelectorAll('.content-section');
    apps.forEach(app => app.classList.remove('active'));

    // Show target app
    const targetApp = document.getElementById(appName + 'App');
    if (targetApp) {
        targetApp.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Save last viewed app
        saveToLocalStorage(STORAGE_KEYS.LAST_APP, appName);

        // Track app view
        trackAppView(appName);

        // Show notification
        showToast(`تم فتح ${getAppTitle(appName)}`, 'info');

        // Load app-specific data
        loadAppData(appName);
    } else {
        showToast('التطبيق غير موجود', 'error');
    }
}

/**
 * Show main dashboard
 */
function showDashboard() {
    // Hide all app sections
    const apps = document.querySelectorAll('.content-section');
    apps.forEach(app => app.classList.remove('active'));

    // Show dashboard
    const dashboard = document.getElementById('mainDashboard');
    if (dashboard) {
        dashboard.style.display = 'grid';
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Clear last viewed app
    saveToLocalStorage(STORAGE_KEYS.LAST_APP, null);
}

/**
 * Get app title in Arabic
 * @param {string} appName - App identifier
 * @returns {string} App title
 */
function getAppTitle(appName) {
    const titles = {
        'guide': 'الدليل الشامل',
        'bonCommande': 'آلية سند الطلب',
        'bonCaisse': 'آلية سند الصندوق',
        'partnership': 'آلية اتفاقية الشراكة',
        'planBudget': 'ميزانية خطة العمل',
        'incomeExpense': 'سجل المداخيل والنفقات'
    };
    return titles[appName] || 'التطبيق';
}

/**
 * Load app-specific data
 * @param {string} appName - App identifier
 */
function loadAppData(appName) {
    const storageKey = getStorageKeyForApp(appName);
    if (storageKey) {
        const data = loadFromLocalStorage(storageKey);
        if (data) {
            console.log(`Loaded data for ${appName}:`, data);
            // Dispatch custom event with loaded data
            const event = new CustomEvent('appDataLoaded', {
                detail: { appName, data }
            });
            document.dispatchEvent(event);
        }
    }
}

/**
 * Get storage key for specific app
 * @param {string} appName - App identifier
 * @returns {string|null} Storage key
 */
function getStorageKeyForApp(appName) {
    const keyMap = {
        'bonCommande': STORAGE_KEYS.BON_COMMANDE_DATA,
        'bonCaisse': STORAGE_KEYS.BON_CAISSE_DATA,
        'partnership': STORAGE_KEYS.PARTNERSHIP_DATA,
    };
    return keyMap[appName] || null;
}

/**
 * Track app view for analytics
 * @param {string} appName - App identifier
 */
function trackAppView(appName) {
    console.log(`📊 App viewed: ${appName} at ${new Date().toISOString()}`);

    // Update view count
    const viewCounts = loadFromLocalStorage('viewCounts') || {};
    viewCounts[appName] = (viewCounts[appName] || 0) + 1;
    saveToLocalStorage('viewCounts', viewCounts);

    // You can integrate with Google Analytics here
    // gtag('event', 'page_view', { page_title: getAppTitle(appName) });
}

// ==================== KEYBOARD NAVIGATION ====================

document.addEventListener('keydown', function(e) {
    // Escape key to return to dashboard
    if (e.key === 'Escape') {
        const activeSection = document.querySelector('.content-section.active');
        if (activeSection) {
            showDashboard();
        }
    }

    // Ctrl/Cmd + S to save data
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        const activeSection = document.querySelector('.content-section.active');
        if (activeSection) {
            const appName = activeSection.id.replace('App', '');
            saveAppData(appName);
            showToast('تم حفظ البيانات', 'success');
        }
    }
});

/**
 * Save app data
 * @param {string} appName - App identifier
 */
function saveAppData(appName) {
    const event = new CustomEvent('saveAppData', {
        detail: { appName }
    });
    document.dispatchEvent(event);
}

// ==================== ACCESSIBILITY ====================

/**
 * Initialize accessibility features
 */
function initializeAccessibility() {
    // Add keyboard navigation for app cards
    document.querySelectorAll('.app-card').forEach(card => {
        card.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });

    // Add skip to content link
    const skipLink = document.createElement('a');
    skipLink.href = '#mainDashboard';
    skipLink.className = 'sr-only';
    skipLink.textContent = 'تخطي إلى المحتوى الرئيسي';
    skipLink.addEventListener('focus', function() {
        this.classList.remove('sr-only');
    });
    skipLink.addEventListener('blur', function() {
        this.classList.add('sr-only');
    });
    document.body.insertBefore(skipLink, document.body.firstChild);

    console.log('✅ Accessibility features initialized');
}

// ==================== AUTO-SAVE FUNCTIONALITY ====================

let autosaveTimer;

/**
 * Start auto-save timer
 */
function startAutosave() {
    stopAutosave(); // Clear any existing timer

    autosaveTimer = setInterval(() => {
        const activeSection = document.querySelector('.content-section.active');
        if (activeSection) {
            const appName = activeSection.id.replace('App', '');
            saveAppData(appName);
            console.log('🔄 Auto-saved data for', appName);
        }
    }, APP_CONFIG.autosaveInterval);

    console.log('✅ Auto-save started');
}

/**
 * Stop auto-save timer
 */
function stopAutosave() {
    if (autosaveTimer) {
        clearInterval(autosaveTimer);
        autosaveTimer = null;
        console.log('⏸️ Auto-save stopped');
    }
}

// ==================== PRINT FUNCTIONALITY ====================

/**
 * Print current page
 */
function printPage() {
    window.print();
}

/**
 * Export data to PDF (placeholder)
 * @param {string} appName - App identifier
 */
function exportToPDF(appName) {
    showToast('ميزة التصدير إلى PDF قيد التطوير', 'info');
    // TODO: Implement PDF export using jsPDF or similar library
}

// ==================== STATISTICS & ANALYTICS ====================

/**
 * Get usage statistics
 * @returns {Object} Statistics object
 */
function getUsageStatistics() {
    const viewCounts = loadFromLocalStorage('viewCounts') || {};
    const totalViews = Object.values(viewCounts).reduce((sum, count) => sum + count, 0);

    return {
        totalViews,
        viewsByApp: viewCounts,
        mostUsedApp: Object.keys(viewCounts).reduce((a, b) =>
            viewCounts[a] > viewCounts[b] ? a : b, Object.keys(viewCounts)[0]
        ),
        lastSession: loadFromLocalStorage(STORAGE_KEYS.LAST_APP)
    };
}

/**
 * Display usage statistics
 */
function displayStatistics() {
    const stats = getUsageStatistics();
    console.table(stats.viewsByApp);
    console.log('📊 Usage Statistics:', stats);

    // You could create a modal or section to display this visually
    showToast(`إجمالي الزيارات: ${stats.totalViews}`, 'info');
}

// ==================== INITIALIZATION ====================

/**
 * Initialize the application
 */
function initializeApp() {
    console.log(`🚀 ${APP_CONFIG.name} v${APP_CONFIG.version}`);
    console.log('📅 Initialization started at:', new Date().toLocaleString('ar-MA'));

    // Initialize accessibility features
    initializeAccessibility();

    // Check for saved state and restore last viewed app
    const lastApp = loadFromLocalStorage(STORAGE_KEYS.LAST_APP);
    if (lastApp) {
        console.log(`📖 Restoring last viewed app: ${lastApp}`);
        // Optionally auto-restore: showApp(lastApp);
    }

    // Start auto-save
    startAutosave();

    // Add smooth reveal animation to dashboard cards
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.app-card').forEach(card => {
        observer.observe(card);
    });

    // Add event listeners for custom events
    document.addEventListener('appDataLoaded', handleAppDataLoaded);
    document.addEventListener('saveAppData', handleSaveAppData);

    // Check browser compatibility
    checkBrowserCompatibility();

    console.log('✅ Application initialized successfully');
    showToast('مرحباً بك في منصة التدبير المالي', 'success');
}

/**
 * Handle app data loaded event
 * @param {CustomEvent} event - Event object
 */
function handleAppDataLoaded(event) {
    const { appName, data } = event.detail;
    console.log(`📥 Data loaded for ${appName}:`, data);
    // Apps can listen to this event and restore their state
}

/**
 * Handle save app data event
 * @param {CustomEvent} event - Event object
 */
function handleSaveAppData(event) {
    const { appName } = event.detail;
    console.log(`💾 Saving data for ${appName}`);
    // Apps can emit data to be saved
}

/**
 * Check browser compatibility
 */
function checkBrowserCompatibility() {
    const features = {
        localStorage: typeof(Storage) !== 'undefined',
        cssGrid: CSS.supports('display', 'grid'),
        cssVariables: CSS.supports('color', 'var(--test)'),
        intersectionObserver: 'IntersectionObserver' in window,
        customElements: 'customElements' in window,
    };

    const incompatibleFeatures = Object.entries(features)
        .filter(([, supported]) => !supported)
        .map(([feature]) => feature);

    if (incompatibleFeatures.length > 0) {
        console.warn('⚠️ Browser missing features:', incompatibleFeatures);
        showToast('متصفحك قد لا يدعم جميع الميزات', 'warning');
    } else {
        console.log('✅ Browser fully compatible');
    }

    return features;
}

// ==================== SERVICE WORKER (OPTIONAL) ====================

/**
 * Register service worker for offline capabilities
 */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('✅ Service Worker registered:', registration.scope);
                })
                .catch(error => {
                    console.log('❌ Service Worker registration failed:', error);
                });
        });
    }
}

// ==================== THEME MANAGEMENT (FUTURE ENHANCEMENT) ====================

/**
 * Toggle dark mode (placeholder for future implementation)
 */
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    saveToLocalStorage('darkMode', isDarkMode);
    showToast(isDarkMode ? 'تم تفعيل الوضع الليلي' : 'تم تفعيل الوضع النهاري', 'info');
}

/**
 * Load dark mode preference
 */
function loadDarkModePreference() {
    const isDarkMode = loadFromLocalStorage('darkMode');
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    }
}

// ==================== EXPORT API ====================

// Export functions for use in other scripts
window.FinancialPlatform = {
    // Utility functions
    showToast,
    saveToLocalStorage,
    loadFromLocalStorage,
    clearAllData,
    formatCurrency,
    formatDate,
    validateEmail,
    validatePhone,
    debounce,

    // Navigation
    showApp,
    showDashboard,
    getAppTitle,

    // Auto-save
    startAutosave,
    stopAutosave,

    // Print & Export
    printPage,
    exportToPDF,

    // Statistics
    getUsageStatistics,
    displayStatistics,

    // Theme
    toggleDarkMode,

    // Constants
    APP_CONFIG,
    STORAGE_KEYS,
};

// ==================== DOM READY ====================

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    stopAutosave();
    console.log('👋 Application shutting down');
});

console.log('📦 app.js loaded successfully');
