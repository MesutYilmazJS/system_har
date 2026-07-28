/**
 * UIController
 * Manages Sidebar Menu navigation, HAR File dropzone, Preset Library, Guide Modal,
 * Icon-only Theme Switcher, Compare Mode (A/B testing), 9 Dashboard views, Request Details Inspector Modal, Report export actions.
 */
class UIController {
    /**
     * @param {HarParser} harParser 
     * @param {ReportExporter} reportExporter 
     * @param {Function} onHarLoaded Callback fired when HAR is parsed.
     */
    constructor(harParser, reportExporter, onHarLoaded) {
        this.harParser = harParser;
        this.reportExporter = reportExporter;
        this.onHarLoaded = onHarLoaded;

        this.currentAnalysis = null;
        this.currentHarData = null;
        this.compareAnalysis = null;
        this.compareHarData = null;

        this.isCompareMode = false;
        this.activeFilterCategory = 'all';

        this.#bindDomElements();
        this.#initEvents();
        this.#initTheme();
    }

    #bindDomElements() {
        this.dropzone = document.getElementById('dropzone');
        this.fileInput = document.getElementById('harFileInput');
        this.selectFileBtn = document.getElementById('selectFileBtn');
        this.statusContainer = document.getElementById('statusContainer');
        this.dashboardArea = document.getElementById('dashboardArea');

        // Preset Library Buttons
        this.presetDefaultBtn = document.getElementById('presetDefaultBtn');
        this.presetEcommerceBtn = document.getElementById('presetEcommerceBtn');
        this.presetNewsBtn = document.getElementById('presetNewsBtn');

        // HAR Guide Modal
        this.openGuideModalBtn = document.getElementById('openGuideModalBtn');
        this.guideModal = document.getElementById('guideModal');
        this.closeGuideModalBtn = document.getElementById('closeGuideModalBtn');

        // Compare Mode DOM elements
        this.compareToggleBtn = document.getElementById('compareToggleBtn');
        this.compareDropzone = document.getElementById('compareDropzone');
        this.compareFileInput = document.getElementById('compareFileInput');
        this.compareStatusContainer = document.getElementById('compareStatusContainer');
        this.compareBanner = document.getElementById('compareBanner');

        // Export Report Buttons
        this.exportJsonBtn = document.getElementById('exportJsonBtn');
        this.exportPdfBtn = document.getElementById('exportPdfBtn');

        // Sidebar Navigation Links
        this.navOverview = document.getElementById('navOverview');
        this.navWaterfall = document.getElementById('navWaterfall');
        this.navWarnings = document.getElementById('navWarnings');
        this.navSavings = document.getElementById('navSavings');
        this.navTimings = document.getElementById('navTimings');
        this.navSecurity = document.getElementById('navSecurity');
        this.navMobile = document.getElementById('navMobile');
        this.navDomains = document.getElementById('navDomains');
        this.navRequests = document.getElementById('navRequests');

        // Main Views
        this.viewOverview = document.getElementById('viewOverview');
        this.viewWaterfall = document.getElementById('viewWaterfall');
        this.viewWarnings = document.getElementById('viewWarnings');
        this.viewSavings = document.getElementById('viewSavings');
        this.viewTimings = document.getElementById('viewTimings');
        this.viewSecurity = document.getElementById('viewSecurity');
        this.viewMobile = document.getElementById('viewMobile');
        this.viewDomains = document.getElementById('viewDomains');
        this.viewRequests = document.getElementById('viewRequests');

        // Containers
        this.scoreContainer = document.getElementById('scoreContainer');
        this.summaryCardsContainer = document.getElementById('summaryCardsContainer');
        this.topSlowestContainer = document.getElementById('topSlowestContainer');
        this.warningsListContainer = document.getElementById('warningsListContainer');
        this.savingsContainer = document.getElementById('savingsContainer');
        this.timingsContainer = document.getElementById('timingsContainer');
        this.securityContainer = document.getElementById('securityContainer');
        this.domainStatsContainer = document.getElementById('domainStatsContainer');
        this.requestsTableBody = document.getElementById('requestsTableBody');
        this.requestSearchInput = document.getElementById('requestSearchInput');
        this.navWarningsBadge = document.getElementById('navWarningsBadge');
        this.categoryFilterPills = document.getElementById('categoryFilterPills');

        // Request Details Modal
        this.requestModal = document.getElementById('requestModal');
        this.closeRequestModalBtn = document.getElementById('closeRequestModalBtn');
        this.requestModalTitle = document.getElementById('requestModalTitle');
        this.requestModalUrl = document.getElementById('requestModalUrl');
        this.requestModalContent = document.getElementById('requestModalContent');
    }

    #initEvents() {
        if (this.dropzone && this.fileInput) {
            this.selectFileBtn?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.fileInput.click();
            });

            this.dropzone.addEventListener('click', () => {
                this.fileInput.click();
            });

            this.fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) this.handleFile(file, false);
            });

            ['dragenter', 'dragover'].forEach(eventName => {
                this.dropzone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dropzone.classList.add('border-indigo-500', 'bg-indigo-950/30');
                });
            });

            ['dragleave', 'drop'].forEach(eventName => {
                this.dropzone.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dropzone.classList.remove('border-indigo-500', 'bg-indigo-950/30');
                });
            });

            this.dropzone.addEventListener('drop', (e) => {
                const file = e.dataTransfer?.files?.[0];
                if (file) this.handleFile(file, false);
            });
        }

        // Theme Switcher Buttons (Icon Only)
        document.querySelectorAll('[data-theme-btn]').forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.themeBtn;
                this.setTheme(theme);
                this.updateThemeButtonsUI(theme);
            });
        });

        // Presets click listeners
        this.presetDefaultBtn?.addEventListener('click', () => this.loadPreset('sample.har', 'Standart Web Sitesi'));
        this.presetEcommerceBtn?.addEventListener('click', () => this.loadPreset('samples/ecommerce.har', 'E-Ticaret Sitesi'));
        this.presetNewsBtn?.addEventListener('click', () => this.loadPreset('samples/news.har', 'Haber & Medya'));

        // Guide Modal listeners
        this.openGuideModalBtn?.addEventListener('click', () => this.guideModal?.classList.remove('hidden'));
        this.closeGuideModalBtn?.addEventListener('click', () => this.guideModal?.classList.add('hidden'));

        if (this.compareFileInput) {
            this.compareFileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) this.handleFile(file, true);
            });

            this.compareDropzone?.addEventListener('click', () => {
                this.compareFileInput.click();
            });
        }

        this.compareToggleBtn?.addEventListener('click', () => {
            this.isCompareMode = !this.isCompareMode;
            if (this.isCompareMode) {
                this.compareDropzone?.classList.remove('hidden');
                this.compareToggleBtn.classList.add('bg-purple-600', 'text-white');
            } else {
                this.compareDropzone?.classList.add('hidden');
                this.compareBanner?.classList.add('hidden');
                this.compareToggleBtn.classList.remove('bg-purple-600', 'text-white');
            }
        });

        // Sidebar Navigation Link Clicks
        this.navOverview?.addEventListener('click', () => this.switchView('overview'));
        this.navWaterfall?.addEventListener('click', () => this.switchView('waterfall'));
        this.navWarnings?.addEventListener('click', () => this.switchView('warnings'));
        this.navSavings?.addEventListener('click', () => this.switchView('savings'));
        this.navTimings?.addEventListener('click', () => this.switchView('timings'));
        this.navSecurity?.addEventListener('click', () => this.switchView('security'));
        this.navMobile?.addEventListener('click', () => this.switchView('mobile'));
        this.navDomains?.addEventListener('click', () => this.switchView('domains'));
        this.navRequests?.addEventListener('click', () => this.switchView('requests'));

        // Request Details Modal Close
        this.closeRequestModalBtn?.addEventListener('click', () => {
            this.requestModal?.classList.add('hidden');
        });

        // Export Actions
        this.exportJsonBtn?.addEventListener('click', () => {
            if (this.currentAnalysis && this.currentHarData) {
                this.reportExporter.exportAsJson(this.currentAnalysis, this.currentHarData.fileName);
            }
        });

        this.exportPdfBtn?.addEventListener('click', () => {
            if (this.currentAnalysis && this.currentHarData) {
                this.reportExporter.exportAsPdf(this.currentAnalysis, this.currentHarData);
            }
        });

        // Search & Category Filters
        this.requestSearchInput?.addEventListener('input', (e) => {
            this.filterRequestsTable(e.target.value, this.activeFilterCategory);
        });

        if (this.categoryFilterPills) {
            this.categoryFilterPills.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.categoryFilterPills.querySelectorAll('button').forEach(b => b.className = 'px-3 py-1 text-xs font-semibold rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800');
                    btn.className = 'px-3 py-1 text-xs font-semibold rounded-lg bg-indigo-600 text-white shadow-md';
                    this.activeFilterCategory = btn.dataset.category || 'all';
                    this.filterRequestsTable(this.requestSearchInput?.value || '', this.activeFilterCategory);
                });
            });
        }
    }

    /**
     * Initializes theme from localStorage or default.
     */
    #initTheme() {
        const savedTheme = localStorage.getItem('har_theme') || 'default';
        this.setTheme(savedTheme);
        this.updateThemeButtonsUI(savedTheme);
    }

    /**
     * Set active palette theme.
     * @param {'default'|'light'|'purple'|'midnight'} themeName 
     */
    setTheme(themeName) {
        if (themeName === 'default') {
            delete document.documentElement.dataset.theme;
        } else {
            document.documentElement.dataset.theme = themeName;
        }
        localStorage.setItem('har_theme', themeName);
    }

    updateThemeButtonsUI(activeTheme) {
        document.querySelectorAll('[data-theme-btn]').forEach(btn => {
            if (btn.dataset.themeBtn === activeTheme) {
                btn.classList.add('bg-slate-800', 'ring-2', 'ring-indigo-500/50');
            } else {
                btn.classList.remove('bg-slate-800', 'ring-2', 'ring-indigo-500/50');
            }
        });
    }

    async loadPreset(presetUrl, name) {
        this.showLoading(`"${name}" örnek verisi yükleniyor...`);
        try {
            const response = await fetch(presetUrl);
            if (!response.ok) throw new Error('Örnek HAR dosyası sunucudan alınamadı.');
            const blob = await response.blob();
            const sampleFile = new File([blob], presetUrl.split('/').pop(), { type: 'application/json' });
            await this.handleFile(sampleFile, false);
        } catch (err) {
            this.showError(err.message);
        }
    }

    async handleFile(file, isCompare = false) {
        if (isCompare) {
            this.showCompareLoading(`"${file.name}" ayrıştırılıyor...`);
        } else {
            this.showLoading(`"${file.name}" ayrıştırılıyor...`);
        }

        try {
            const parsedHar = await this.harParser.parseFile(file);
            if (isCompare) {
                this.compareHarData = parsedHar;
                this.showCompareSuccess(parsedHar);
            } else {
                this.currentHarData = parsedHar;
                this.showSuccess(parsedHar);
            }

            if (typeof this.onHarLoaded === 'function') {
                this.onHarLoaded(parsedHar, isCompare);
            }
        } catch (error) {
            if (isCompare) {
                this.showCompareError(error.message);
            } else {
                this.showError(error.message);
            }
        }
    }

    renderAnalysis(analysis, isCompare = false) {
        if (isCompare) {
            this.compareAnalysis = analysis;
            this.#renderComparisonBanner();
            return;
        }

        this.currentAnalysis = analysis;

        this.#renderScore(analysis.score);
        this.#renderSummaryCards(analysis.summary);
        this.#renderTopSlowest(analysis.topSlowest);
        this.#renderWarnings(analysis.warnings);
        this.#renderSavings(analysis.savings);
        this.#renderPageTimings(analysis.pageTimings);
        this.#renderSecurityAudit(analysis.securityAudit);
        this.#renderDomainStats(analysis.domainBreakdown);
        this.#renderRequestsTable(this.currentHarData.entries);

        this.dashboardArea?.classList.remove('hidden');
    }

    switchView(viewName) {
        const views = [
            { name: 'overview', nav: this.navOverview, el: this.viewOverview },
            { name: 'waterfall', nav: this.navWaterfall, el: this.viewWaterfall },
            { name: 'warnings', nav: this.navWarnings, el: this.viewWarnings },
            { name: 'savings', nav: this.navSavings, el: this.viewSavings },
            { name: 'timings', nav: this.navTimings, el: this.viewTimings },
            { name: 'security', nav: this.navSecurity, el: this.viewSecurity },
            { name: 'mobile', nav: this.navMobile, el: this.viewMobile },
            { name: 'domains', nav: this.navDomains, el: this.viewDomains },
            { name: 'requests', nav: this.navRequests, el: this.viewRequests }
        ];

        views.forEach(v => {
            if (v.name === viewName) {
                v.nav?.classList.add('bg-gradient-to-r', 'from-indigo-600', 'to-violet-600', 'text-white', 'shadow-lg', 'border-l-4', 'border-indigo-400');
                v.nav?.classList.remove('text-slate-400', 'hover:bg-slate-900', 'border-transparent');
                v.el?.classList.remove('hidden');
            } else {
                v.nav?.classList.remove('bg-gradient-to-r', 'from-indigo-600', 'to-violet-600', 'text-white', 'shadow-lg', 'border-l-4', 'border-indigo-400');
                v.nav?.classList.add('text-slate-400', 'hover:bg-slate-900', 'border-transparent');
                v.el?.classList.add('hidden');
            }
        });
    }

    openRequestDetailsModal(entry) {
        if (!this.requestModal || !entry) return;

        const request = entry.request || {};
        const response = entry.response || {};
        const url = request.url || '';
        const filename = url.split('/').pop() || url;

        this.requestModalTitle.textContent = `${request.method || 'GET'} - ${filename}`;
        this.requestModalUrl.textContent = url;

        const reqHeaders = (request.headers || []).map(h => `<tr class="border-b border-slate-800"><td class="py-1 text-slate-400 font-semibold pr-2">${h.name}:</td><td class="py-1 text-slate-200 break-all">${h.value}</td></tr>`).join('');
        const resHeaders = (response.headers || []).map(h => `<tr class="border-b border-slate-800"><td class="py-1 text-slate-400 font-semibold pr-2">${h.name}:</td><td class="py-1 text-slate-200 break-all">${h.value}</td></tr>`).join('');

        this.requestModalContent.innerHTML = `
            <div class="space-y-4">
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div><span class="text-slate-400 block">Durum:</span><span class="font-bold text-emerald-400">${response.status} ${response.statusText || ''}</span></div>
                    <div><span class="text-slate-400 block">Boyut:</span><span class="font-semibold text-slate-200">${((response.content?.size || 0)/1024).toFixed(1)} KB</span></div>
                    <div><span class="text-slate-400 block">Toplam Süre:</span><span class="font-semibold text-amber-400">${Math.round(entry.time || 0)} ms</span></div>
                    <div><span class="text-slate-400 block">Protokol:</span><span class="font-semibold text-indigo-300">${response.httpVersion || 'HTTP/2'}</span></div>
                </div>

                <div>
                    <h4 class="text-xs font-bold text-white uppercase tracking-wider mb-2">Response Headers (${response.headers?.length || 0})</h4>
                    <div class="max-h-40 overflow-y-auto bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
                        <table class="w-full text-left">${resHeaders || '<tr><td>Başlık yok</td></tr>'}</table>
                    </div>
                </div>

                <div>
                    <h4 class="text-xs font-bold text-white uppercase tracking-wider mb-2">Request Headers (${request.headers?.length || 0})</h4>
                    <div class="max-h-40 overflow-y-auto bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
                        <table class="w-full text-left">${reqHeaders || '<tr><td>Başlık yok</td></tr>'}</table>
                    </div>
                </div>
            </div>
        `;

        this.requestModal.classList.remove('hidden');
    }

    #renderScore(score) {
        if (!this.scoreContainer) return;

        let colorClass = 'text-emerald-400 border-emerald-500/30 bg-emerald-950/30';
        let badgeText = 'Mükemmel';

        if (score < 50) {
            colorClass = 'text-rose-400 border-rose-500/30 bg-rose-950/30';
            badgeText = 'Kritik İyileştirme Gerekli';
        } else if (score < 80) {
            colorClass = 'text-amber-400 border-amber-500/30 bg-amber-950/30';
            badgeText = 'İyileştirilebilir';
        }

        this.scoreContainer.innerHTML = `
            <div class="flex items-center space-x-4 p-4 rounded-2xl border ${colorClass} backdrop-blur-xl">
                <div class="flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-950/80 border border-slate-800 font-extrabold text-2xl tracking-tight">
                    ${score}
                </div>
                <div>
                    <span class="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Performans Skoru</span>
                    <h3 class="font-bold text-base text-white mt-0.5">${badgeText}</h3>
                </div>
            </div>
        `;
    }

    #renderSummaryCards(summary) {
        if (!this.summaryCardsContainer) return;
        const mb = (summary.totalTransferredBytes / (1024 * 1024)).toFixed(2);

        this.summaryCardsContainer.innerHTML = `
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <span class="text-xs text-slate-400 font-medium">Toplam İstek</span>
                <p class="text-xl font-bold text-white mt-1">${summary.totalRequests}</p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <span class="text-xs text-slate-400 font-medium">Aktarılan Veri</span>
                <p class="text-xl font-bold text-indigo-400 mt-1">${mb} <span class="text-xs text-slate-400">MB</span></p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <span class="text-xs text-slate-400 font-medium">Ort. Gecikme</span>
                <p class="text-xl font-bold text-amber-400 mt-1">${summary.averageResponseTime} <span class="text-xs text-slate-400">ms</span></p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
                <span class="text-xs text-slate-400 font-medium">Toplam Süre</span>
                <p class="text-xl font-bold text-purple-400 mt-1">${(summary.totalDuration / 1000).toFixed(2)} <span class="text-xs text-slate-400">sn</span></p>
            </div>
        `;
    }

    #renderSavings(savings) {
        if (!this.savingsContainer) return;
        const totalMb = (savings.totalSavingsBytes / (1024 * 1024)).toFixed(2);
        const imgMb = (savings.imageSavingsBytes / (1024 * 1024)).toFixed(2);
        const textMb = (savings.compressionSavingsBytes / (1024 * 1024)).toFixed(2);

        this.savingsContainer.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="p-5 rounded-3xl bg-emerald-950/30 border border-emerald-500/30 space-y-2">
                    <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider">Görsel Optimizasyonu</span>
                    <p class="text-2xl font-extrabold text-white">${imgMb} MB <span class="text-xs font-normal text-slate-400">tasarruf</span></p>
                    <p class="text-xs text-slate-400">PNG/JPEG görseller WebP veya AVIF formatına dönüştürüldüğünde kazanılacak tahmini alan.</p>
                </div>
                <div class="p-5 rounded-3xl bg-indigo-950/30 border border-indigo-500/30 space-y-2">
                    <span class="text-xs font-bold text-indigo-400 uppercase tracking-wider">Brotli/Gzip Sıkıştırma</span>
                    <p class="text-2xl font-extrabold text-white">${textMb} MB <span class="text-xs font-normal text-slate-400">tasarruf</span></p>
                    <p class="text-xs text-slate-400">Sıkıştırılmamış JS/CSS/HTML dosyaları sunucu tarafında Brotli ile sıkıştırıldığında kazanılacak alan.</p>
                </div>
                <div class="p-5 rounded-3xl bg-purple-950/30 border border-purple-500/30 space-y-2">
                    <span class="text-xs font-bold text-purple-400 uppercase tracking-wider">Toplam Potansiyel İyileşme</span>
                    <p class="text-2xl font-extrabold text-purple-300">${totalMb} MB</p>
                    <p class="text-xs text-slate-400">Sayfa yükleme boyutunuz %${this.currentAnalysis ? Math.round((savings.totalSavingsBytes / this.currentAnalysis.summary.totalTransferredBytes)*100) : 0} oranında küçültülebilir.</p>
                </div>
            </div>
        `;
    }

    #renderPageTimings(timings) {
        if (!this.timingsContainer) return;
        this.timingsContainer.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div class="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-1">
                    <span class="text-xs text-slate-400">DOMContentLoaded</span>
                    <p class="text-2xl font-bold text-indigo-400">${timings.domContentLoaded} ms</p>
                    <p class="text-[11px] text-slate-500">DOM Ağacı Hazır Süresi</p>
                </div>
                <div class="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-1">
                    <span class="text-xs text-slate-400">Window onLoad</span>
                    <p class="text-2xl font-bold text-emerald-400">${timings.onLoad} ms</p>
                    <p class="text-[11px] text-slate-500">Tüm Kaynaklar Yüklendi</p>
                </div>
                <div class="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-1">
                    <span class="text-xs text-slate-400">Ortalama TTFB (Wait)</span>
                    <p class="text-2xl font-bold text-amber-400">${timings.avgTtfb} ms</p>
                    <p class="text-[11px] text-slate-500">Sunucu İlk Yanıt Gecikmesi</p>
                </div>
            </div>
        `;
    }

    #renderSecurityAudit(audit) {
        if (!this.securityContainer) return;

        this.securityContainer.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div class="p-5 rounded-3xl ${audit.isFullyHttps ? 'bg-emerald-950/30 border-emerald-500/30' : 'bg-rose-950/30 border-rose-500/30'} border space-y-1">
                    <span class="text-xs text-slate-400">HTTPS / Güvenli Bağlantı</span>
                    <p class="text-xl font-bold ${audit.isFullyHttps ? 'text-emerald-400' : 'text-rose-400'}">${audit.isFullyHttps ? 'Tamamen Güvenli (%100 HTTPS)' : audit.insecureHttpCount + ' Güvensiz HTTP İstek'}</p>
                </div>
                <div class="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-1">
                    <span class="text-xs text-slate-400">HSTS Başlığı Eksik</span>
                    <p class="text-xl font-bold text-amber-400">${audit.missingHstsCount} İstek</p>
                </div>
                <div class="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-1">
                    <span class="text-xs text-slate-400">CSP (Content Security Policy)</span>
                    <p class="text-xl font-bold text-purple-400">${audit.missingCspCount} İstek Eksik</p>
                </div>
            </div>
        `;
    }

    #renderComparisonBanner() {
        if (!this.compareBanner || !this.currentAnalysis || !this.compareAnalysis) return;

        const scoreDiff = this.compareAnalysis.score - this.currentAnalysis.score;
        const mbA = (this.currentAnalysis.summary.totalTransferredBytes / (1024 * 1024)).toFixed(2);
        const mbB = (this.compareAnalysis.summary.totalTransferredBytes / (1024 * 1024)).toFixed(2);
        const latencyDiff = this.compareAnalysis.summary.averageResponseTime - this.currentAnalysis.summary.averageResponseTime;

        this.compareBanner.classList.remove('hidden');
        this.compareBanner.innerHTML = `
            <div class="p-5 rounded-3xl bg-purple-950/40 border border-purple-500/30 backdrop-blur-xl space-y-3">
                <div class="flex items-center justify-between">
                    <h3 class="font-bold text-white text-base">A/B Karşılaştırma Analizi</h3>
                    <span class="px-3 py-1 rounded-full text-xs font-bold ${scoreDiff >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}">
                        ${scoreDiff >= 0 ? '+' : ''}${scoreDiff} Skor Değişimi
                    </span>
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div class="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                        <span class="text-slate-400 block">Baseline vs B Dosyası</span>
                        <span class="text-slate-200 font-semibold truncate block">${this.currentHarData.fileName} vs ${this.compareHarData.fileName}</span>
                    </div>
                    <div class="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                        <span class="text-slate-400 block">Boyut Değişimi</span>
                        <span class="text-slate-200 font-semibold block">${mbA} MB &rarr; ${mbB} MB</span>
                    </div>
                    <div class="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                        <span class="text-slate-400 block">Gecikme Farkı</span>
                        <span class="font-semibold block ${latencyDiff <= 0 ? 'text-emerald-400' : 'text-rose-400'}">${latencyDiff} ms</span>
                    </div>
                    <div class="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                        <span class="text-slate-400 block">İstek Sayısı Farkı</span>
                        <span class="text-slate-200 font-semibold block">${this.compareAnalysis.summary.totalRequests - this.currentAnalysis.summary.totalRequests} İstek</span>
                    </div>
                </div>
            </div>
        `;
    }

    #renderTopSlowest(slowestList) {
        if (!this.topSlowestContainer) return;

        if (!slowestList || slowestList.length === 0) {
            this.topSlowestContainer.innerHTML = '<p class="text-xs text-slate-400">Yavaş istek bulunamadı.</p>';
            return;
        }

        const rowsHtml = slowestList.map((item, index) => {
            const kbSize = (item.size / 1024).toFixed(1);
            return `
                <tr data-index="${index}" class="top-slowest-row border-b border-slate-800/50 hover:bg-slate-800/40 cursor-pointer transition-colors">
                    <td class="py-2.5 px-3 text-xs font-bold text-slate-400">${index + 1}</td>
                    <td class="py-2.5 px-3 text-xs font-mono font-medium text-slate-200 truncate max-w-xs" title="${item.url}">
                        ${item.filename}
                    </td>
                    <td class="py-2.5 px-3 text-xs font-semibold text-rose-400">${item.duration} ms</td>
                    <td class="py-2.5 px-3 text-xs text-slate-400">${kbSize} KB</td>
                    <td class="py-2.5 px-3 text-xs">
                        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${item.status >= 400 ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}">
                            ${item.status}
                        </span>
                    </td>
                </tr>
            `;
        }).join('');

        this.topSlowestContainer.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                            <th class="py-2 px-3">#</th>
                            <th class="py-2 px-3">Kaynak (Tıklayın)</th>
                            <th class="py-2 px-3">Süre</th>
                            <th class="py-2 px-3">Boyut</th>
                            <th class="py-2 px-3">Durum</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
        `;

        this.topSlowestContainer.querySelectorAll('.top-slowest-row').forEach(row => {
            row.addEventListener('click', () => {
                const idx = parseInt(row.dataset.index, 10);
                this.openRequestDetailsModal(slowestList[idx].rawEntry);
            });
        });
    }

    #renderDomainStats(domainBreakdown) {
        if (!this.domainStatsContainer || !domainBreakdown) return;

        this.domainStatsContainer.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <span class="text-xs text-slate-400">Ana Domain (1st Party)</span>
                    <p class="text-base font-bold text-indigo-400 mt-1 truncate">${domainBreakdown.mainHost}</p>
                    <p class="text-[11px] text-slate-500 mt-0.5">${domainBreakdown.firstPartyCount} İstek</p>
                </div>
                <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <span class="text-xs text-slate-400">3. Taraf Servisler (3rd Party)</span>
                    <p class="text-base font-bold text-pink-400 mt-1">${domainBreakdown.thirdPartyCount} İstek</p>
                    <p class="text-[11px] text-slate-500 mt-0.5">Analytics, CDN, Ads, API</p>
                </div>
                <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                    <span class="text-xs text-slate-400">Farklı Host Sayısı</span>
                    <p class="text-base font-bold text-white mt-1">${domainBreakdown.domains.length} Domain</p>
                </div>
            </div>
        `;
    }

    #renderWarnings(warnings) {
        if (this.navWarningsBadge) {
            this.navWarningsBadge.textContent = warnings.totalWarningCount;
            if (warnings.totalWarningCount > 0) {
                this.navWarningsBadge.classList.remove('hidden');
            } else {
                this.navWarningsBadge.classList.add('hidden');
            }
        }

        if (!this.warningsListContainer) return;

        if (warnings.totalWarningCount === 0) {
            this.warningsListContainer.innerHTML = `
                <div class="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 text-center space-y-2">
                    <p class="text-emerald-400 font-semibold text-sm">Tebrikler! Hiçbir Performans İhlali Bulunamadı 🎉</p>
                    <p class="text-xs text-slate-400">Ağ istekleriniz sıkıştırma, önbellek ve dosya boyutları açısından oldukça iyi durumda.</p>
                </div>
            `;
            return;
        }

        let html = '';
        if (warnings.httpErrors.length > 0) {
            html += this.#createWarningCardGroup('HTTP Hataları (4xx / 5xx)', 'rose', warnings.httpErrors.map(e => `${e.method} ${e.filename} (${e.status} ${e.statusText})`));
        }
        if (warnings.uncompressed.length > 0) {
            html += this.#createWarningCardGroup('Sıkıştırılmamış Metin Dosyaları (>2KB)', 'amber', warnings.uncompressed.map(u => `${u.filename} (${(u.size / 1024).toFixed(1)} KB) - Gzip/Brotli Eksik`));
        }
        if (warnings.largeImages.length > 0) {
            html += this.#createWarningCardGroup('Büyük & Optimize Edilmemiş Resimler (>500KB)', 'purple', warnings.largeImages.map(img => `${img.filename} (${(img.size / (1024 * 1024)).toFixed(2)} MB)`));
        }
        if (warnings.missingCache.length > 0) {
            html += this.#createWarningCardGroup('Önbellek Başlığı Bulunmayan Statik Dosyalar', 'blue', warnings.missingCache.map(c => `${c.filename} - Cache-Control veya Expires başlığı eksik`));
        }

        this.warningsListContainer.innerHTML = html;
    }

    #createWarningCardGroup(title, color, items) {
        const itemLi = items.map(item => `<li class="text-xs text-slate-300 font-mono py-1 border-b border-slate-800/40 last:border-0 truncate">${item}</li>`).join('');
        return `
            <div class="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-3">
                <div class="flex items-center space-x-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-${color}-500"></span>
                    <h4 class="font-bold text-sm text-white">${title} (${items.length})</h4>
                </div>
                <ul class="space-y-0.5 bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 max-h-48 overflow-y-auto">
                    ${itemLi}
                </ul>
            </div>
        `;
    }

    #renderRequestsTable(entries) {
        this.allEntries = entries;
        this.filterRequestsTable(this.requestSearchInput?.value || '', this.activeFilterCategory);
    }

    filterRequestsTable(searchTerm, category = 'all') {
        if (!this.requestsTableBody || !this.allEntries) return;

        const term = (searchTerm || '').toLowerCase();
        const filtered = this.allEntries.filter(entry => {
            const url = (entry.request?.url || '').toLowerCase();
            const method = (entry.request?.method || '').toLowerCase();
            const mimeType = (entry.response?.content?.mimeType || '').toLowerCase();

            const matchesSearch = url.includes(term) || method.includes(term);
            if (!matchesSearch) return false;

            if (category === 'all') return true;
            if (category === 'js') return mimeType.includes('javascript') || url.endsWith('.js');
            if (category === 'css') return mimeType.includes('css') || url.endsWith('.css');
            if (category === 'image') return mimeType.includes('image');
            if (category === 'xhr') return mimeType.includes('json') || url.includes('/api/');
            return true;
        });

        if (filtered.length === 0) {
            this.requestsTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="py-8 text-center text-xs text-slate-400">
                        Eşleşen ağ isteği bulunamadı.
                    </td>
                </tr>
            `;
            return;
        }

        this.requestsTableBody.innerHTML = filtered.slice(0, 150).map((entry, idx) => {
            const url = entry.request?.url || '';
            const filename = url.split('/').pop() || url;
            const method = entry.request?.method || 'GET';
            const status = entry.response?.status || 0;
            const mimeType = entry.response?.content?.mimeType || 'otomatik';
            const size = ( (entry.response?.bodySize > 0 ? entry.response.bodySize : (entry.response?.content?.size || 0)) / 1024 ).toFixed(1);
            const duration = Math.round(entry.time || 0);

            return `
                <tr data-index="${idx}" class="request-table-row border-b border-slate-800/40 hover:bg-slate-800/40 cursor-pointer transition-colors">
                    <td class="py-2.5 px-3 text-xs">
                        <span class="px-2 py-0.5 font-mono text-[10px] font-bold rounded bg-slate-800 text-indigo-300">${method}</span>
                    </td>
                    <td class="py-2.5 px-3 text-xs font-mono text-slate-200 truncate max-w-md" title="${url}">${filename}</td>
                    <td class="py-2.5 px-3 text-xs">
                        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${status >= 400 ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'}">${status}</span>
                    </td>
                    <td class="py-2.5 px-3 text-xs text-slate-400 truncate max-w-xs">${mimeType}</td>
                    <td class="py-2.5 px-3 text-xs text-slate-300 font-mono">${size} KB</td>
                    <td class="py-2.5 px-3 text-xs font-semibold text-amber-400">${duration} ms</td>
                </tr>
            `;
        }).join('');

        this.requestsTableBody.querySelectorAll('.request-table-row').forEach(row => {
            row.addEventListener('click', () => {
                const idx = parseInt(row.dataset.index, 10);
                this.openRequestDetailsModal(filtered[idx]);
            });
        });
    }

    showLoading(message) {
        if (!this.statusContainer) return;
        this.statusContainer.classList.remove('hidden');
        this.statusContainer.innerHTML = `<div class="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 animate-pulse">${message}</div>`;
    }

    showSuccess(harData) {
        if (!this.statusContainer) return;
        const mb = (harData.fileSize / (1024 * 1024)).toFixed(2);
        this.statusContainer.classList.remove('hidden');
        this.statusContainer.innerHTML = `
            <div class="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
                <p class="font-bold text-white truncate">${harData.fileName}</p>
                <p class="text-[11px] text-emerald-300/80 mt-0.5">${mb} MB &bull; ${harData.entries.length} İstek</p>
            </div>
        `;
    }

    showError(message) {
        if (!this.statusContainer) return;
        this.statusContainer.classList.remove('hidden');
        this.statusContainer.innerHTML = `<div class="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300">${message}</div>`;
    }

    showCompareLoading(message) {
        if (!this.compareStatusContainer) return;
        this.compareStatusContainer.classList.remove('hidden');
        this.compareStatusContainer.innerHTML = `<div class="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 animate-pulse">${message}</div>`;
    }

    showCompareSuccess(harData) {
        if (!this.compareStatusContainer) return;
        const mb = (harData.fileSize / (1024 * 1024)).toFixed(2);
        this.compareStatusContainer.classList.remove('hidden');
        this.compareStatusContainer.innerHTML = `
            <div class="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-xs text-purple-200">
                <p class="font-bold text-white truncate">B Dosyası: ${harData.fileName}</p>
                <p class="text-[11px] text-purple-300/80 mt-0.5">${mb} MB &bull; ${harData.entries.length} İstek</p>
            </div>
        `;
    }

    showCompareError(message) {
        if (!this.compareStatusContainer) return;
        this.compareStatusContainer.classList.remove('hidden');
        this.compareStatusContainer.innerHTML = `<div class="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300">${message}</div>`;
    }
}
