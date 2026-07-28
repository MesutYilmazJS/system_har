/**
 * ChartManager
 * Encapsulates Chart.js instances for content breakdown, response time, domain distribution,
 * mobile network simulations, and renders interactive HTML/CSS Waterfall timeline visualization.
 */
class ChartManager {
    #doughnutChart = null;
    #barChart = null;
    #domainChart = null;
    #mobileChart = null;

    constructor() {
        if (window.Chart) {
            Chart.defaults.color = '#94a3b8';
            Chart.defaults.font.family = "'Inter', sans-serif";
            Chart.defaults.plugins.tooltip.backgroundColor = '#0f172a';
            Chart.defaults.plugins.tooltip.titleColor = '#f8fafc';
            Chart.defaults.plugins.tooltip.bodyColor = '#cbd5e1';
            Chart.defaults.plugins.tooltip.borderColor = '#334155';
            Chart.defaults.plugins.tooltip.borderWidth = 1;
            Chart.defaults.plugins.tooltip.padding = 12;
            Chart.defaults.plugins.tooltip.cornerRadius = 10;
        }
    }

    renderContentBreakdownChart(canvas, contentBreakdown) {
        const ctx = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
        if (!ctx) return;

        if (this.#doughnutChart) {
            this.#doughnutChart.destroy();
            this.#doughnutChart = null;
        }

        const labels = [];
        const dataValues = [];
        const backgroundColors = [];
        const counts = [];

        Object.keys(contentBreakdown).forEach(key => {
            const cat = contentBreakdown[key];
            if (cat.count > 0) {
                labels.push(cat.label);
                const mbValue = parseFloat((cat.bytes / (1024 * 1024)).toFixed(3));
                dataValues.push(mbValue);
                backgroundColors.push(cat.color);
                counts.push(cat.count);
            }
        });

        this.#doughnutChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: dataValues,
                    backgroundColor: backgroundColors,
                    borderColor: '#020617',
                    borderWidth: 3,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 16,
                            usePointStyle: true,
                            font: { size: 12, weight: '500' }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const index = context.dataIndex;
                                const label = context.label || '';
                                const valMB = context.parsed;
                                const count = counts[index];
                                return ` ${label}: ${valMB} MB (${count} istek)`;
                            }
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }

    renderResponseTimeChart(canvas, entries) {
        const ctx = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
        if (!ctx) return;

        if (this.#barChart) {
            this.#barChart.destroy();
            this.#barChart = null;
        }

        const buckets = {
            '< 100ms': 0,
            '100 - 300ms': 0,
            '300 - 500ms': 0,
            '500 - 1000ms': 0,
            '> 1000ms': 0
        };

        entries.forEach(entry => {
            const duration = entry.time || 0;
            if (duration < 100) buckets['< 100ms']++;
            else if (duration < 300) buckets['100 - 300ms']++;
            else if (duration < 500) buckets['300 - 500ms']++;
            else if (duration < 1000) buckets['500 - 1000ms']++;
            else buckets['> 1000ms']++;
        });

        this.#barChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(buckets),
                datasets: [{
                    label: 'İstek Sayısı',
                    data: Object.values(buckets),
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(249, 115, 22, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderColor: [
                        '#10b981',
                        '#3b82f6',
                        '#f59e0b',
                        '#f97316',
                        '#ef4444'
                    ],
                    borderWidth: 1,
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => ` ${context.parsed.y} istek`
                        }
                    }
                },
                scales: {
                    x: { grid: { display: false }, ticks: { font: { size: 11 } } },
                    y: { beginAtZero: true, grid: { color: '#1e293b' }, ticks: { stepSize: 1, precision: 0, font: { size: 11 } } }
                }
            }
        });
    }

    renderDomainChart(canvas, domainData) {
        const ctx = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
        if (!ctx || !domainData || !domainData.domains) return;

        if (this.#domainChart) {
            this.#domainChart.destroy();
            this.#domainChart = null;
        }

        const topDomains = domainData.domains.slice(0, 8);
        const labels = topDomains.map(d => d.domain);
        const dataValues = topDomains.map(d => parseFloat((d.bytes / 1024).toFixed(1)));
        const colors = topDomains.map(d => d.isFirstParty ? '#6366f1' : '#ec4899');

        this.#domainChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Boyut (KB)',
                    data: dataValues,
                    backgroundColor: colors,
                    borderRadius: 6
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => ` ${context.parsed.x} KB`
                        }
                    }
                },
                scales: {
                    x: { grid: { color: '#1e293b' } },
                    y: { grid: { display: false } }
                }
            }
        });
    }

    /**
     * Renders Mobile 3G/4G Throttling Simulation Bar Chart.
     */
    renderMobileSimulationChart(canvas, mobileData) {
        const ctx = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
        if (!ctx || !mobileData) return;

        if (this.#mobileChart) {
            this.#mobileChart.destroy();
            this.#mobileChart = null;
        }

        this.#mobileChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Masaüstü Wi-Fi', 'Mobil 4G', 'Fast 3G', 'Slow 3G'],
                datasets: [{
                    label: 'Tahmini Yükleme Süresi (sn)',
                    data: [
                        parseFloat(mobileData.wifi),
                        parseFloat(mobileData.mobile4G),
                        parseFloat(mobileData.fast3G),
                        parseFloat(mobileData.slow3G)
                    ],
                    backgroundColor: [
                        '#10b981',
                        '#3b82f6',
                        '#f59e0b',
                        '#ef4444'
                    ],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => ` ~${context.parsed.y} saniye`
                        }
                    }
                },
                scales: {
                    x: { grid: { display: false } },
                    y: { beginAtZero: true, grid: { color: '#1e293b' } }
                }
            }
        });
    }

    renderWaterfallTimeline(container, entries, minStartTime, onRowClick) {
        const target = typeof container === 'string' ? document.getElementById(container) : container;
        if (!target || !entries || entries.length === 0) return;

        let maxTimeMs = 0;
        entries.forEach(entry => {
            const startOffset = new Date(entry.startedDateTime).getTime() - minStartTime;
            const endOffset = startOffset + (entry.time || 0);
            if (endOffset > maxTimeMs) maxTimeMs = endOffset;
        });

        if (maxTimeMs === 0) maxTimeMs = 1;

        const rowsHtml = entries.slice(0, 50).map((entry, idx) => {
            const url = entry.request?.url || '';
            const filename = url.split('/').pop() || url;
            const totalDuration = Math.round(entry.time || 0);
            const startOffset = Math.max(0, new Date(entry.startedDateTime).getTime() - minStartTime);

            const leftPercent = Math.min(100, Math.max(0, (startOffset / maxTimeMs) * 100));
            const widthPercent = Math.min(100 - leftPercent, Math.max(0.5, (totalDuration / maxTimeMs) * 100));

            const status = entry.response?.status || 200;
            const statusColor = status >= 400 ? 'text-rose-400' : 'text-emerald-400';

            return `
                <div data-index="${idx}" class="waterfall-row flex items-center text-xs py-1.5 border-b border-slate-800/40 hover:bg-slate-800/50 cursor-pointer font-mono transition-colors">
                    <div class="w-1/3 pr-3 truncate text-slate-300 flex items-center justify-between" title="${url}">
                        <span class="truncate">${idx + 1}. ${filename}</span>
                        <span class="${statusColor} text-[10px] ml-2 shrink-0 font-bold">${status}</span>
                    </div>
                    <div class="w-2/3 relative h-5 bg-slate-950/80 rounded-md overflow-hidden border border-slate-800/80 flex items-center">
                        <div class="absolute h-full rounded" 
                             style="left: ${leftPercent}%; width: ${widthPercent}%; background: linear-gradient(to right, #3b82f6, #8b5cf6);" 
                             title="Başlangıç: ${Math.round(startOffset)}ms | Süre: ${totalDuration}ms">
                        </div>
                        <span class="relative z-10 text-[10px] text-white font-semibold pl-2 drop-shadow" style="margin-left: ${leftPercent}%;">
                            ${totalDuration}ms
                        </span>
                    </div>
                </div>
            `;
        }).join('');

        target.innerHTML = `
            <div class="space-y-2">
                <div class="flex items-center text-[11px] font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800">
                    <div class="w-1/3">Kaynak / İstek (İncelemek için Tıklayın)</div>
                    <div class="w-2/3 flex justify-between">
                        <span>0 ms</span>
                        <span>${Math.round(maxTimeMs / 2)} ms</span>
                        <span>${Math.round(maxTimeMs)} ms</span>
                    </div>
                </div>
                <div class="max-h-[500px] overflow-y-auto pr-1 space-y-0.5">
                    ${rowsHtml}
                </div>
            </div>
        `;

        if (typeof onRowClick === 'function') {
            target.querySelectorAll('.waterfall-row').forEach(row => {
                row.addEventListener('click', () => {
                    const idx = parseInt(row.dataset.index, 10);
                    onRowClick(entries[idx]);
                });
            });
        }
    }

    destroyCharts() {
        if (this.#doughnutChart) {
            this.#doughnutChart.destroy();
            this.#doughnutChart = null;
        }
        if (this.#barChart) {
            this.#barChart.destroy();
            this.#barChart = null;
        }
        if (this.#domainChart) {
            this.#domainChart.destroy();
            this.#domainChart = null;
        }
        if (this.#mobileChart) {
            this.#mobileChart.destroy();
            this.#mobileChart = null;
        }
    }
}
