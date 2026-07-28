/**
 * PerformanceAnalyzer
 * Complete performance analysis engine including:
 * - Summary metrics & scoring
 * - Content-type & domain breakdown
 * - Protocol breakdown (HTTP/1.1, HTTP/2, HTTP/3)
 * - Performance rule violations (warnings)
 * - Optimization Savings Estimator (WebP, Brotli/Gzip, Cache)
 * - Page Timings & Core Web Vitals (TTFB, DOMContentLoaded, onLoad)
 * - Security & HTTPS Audit (HTTP insecure URLs, missing security headers)
 * - Mobile & 3G/4G Network Throttling Simulator
 * - A/B HAR comparison engine
 */
class PerformanceAnalyzer {
    analyze(harData) {
        if (!harData || !Array.isArray(harData.entries)) {
            throw new Error("Analiz edilecek geçerli HAR verisi bulunamadı.");
        }

        const entries = harData.entries;

        const summary = this.#calculateSummary(entries);
        const topSlowest = this.#getTopSlowestRequests(entries, 10);
        const contentBreakdown = this.#calculateContentBreakdown(entries, summary.totalTransferredBytes);
        const domainBreakdown = this.#calculateDomainBreakdown(entries, summary.totalTransferredBytes);
        const protocolBreakdown = this.#calculateProtocolBreakdown(entries);
        const warnings = this.#detectWarnings(entries);
        const savings = this.#calculateSavings(entries);
        const pageTimings = this.#calculatePageTimings(harData.pages, entries);
        const securityAudit = this.#calculateSecurityAudit(entries);
        const mobileSimulations = this.#calculateMobileSimulations(summary.totalTransferredBytes, summary.averageResponseTime);

        const score = this.#calculatePerformanceScore(summary, warnings, entries.length);

        return {
            summary,
            topSlowest,
            contentBreakdown,
            domainBreakdown,
            protocolBreakdown,
            warnings,
            savings,
            pageTimings,
            securityAudit,
            mobileSimulations,
            score
        };
    }

    compare(analysisA, analysisB) {
        if (!analysisA || !analysisB) return null;

        const scoreDiff = analysisB.score - analysisA.score;
        const requestsDiff = analysisB.summary.totalRequests - analysisA.summary.totalRequests;
        const bytesDiff = analysisB.summary.totalTransferredBytes - analysisA.summary.totalTransferredBytes;
        const latencyDiff = analysisB.summary.averageResponseTime - analysisA.summary.averageResponseTime;
        const durationDiff = analysisB.summary.totalDuration - analysisA.summary.totalDuration;

        return {
            scoreDiff,
            requestsDiff,
            bytesDiff,
            latencyDiff,
            durationDiff,
            improved: scoreDiff >= 0
        };
    }

    #calculateSummary(entries) {
        let totalTransferredBytes = 0;
        let totalUncompressedBytes = 0;
        let totalTimeSum = 0;
        let minStartTime = Infinity;
        let maxEndTime = -Infinity;

        entries.forEach(entry => {
            const duration = entry.time || 0;
            totalTimeSum += duration;

            const bodySize = entry.response?.bodySize;
            const contentSize = entry.response?.content?.size || 0;

            if (bodySize && bodySize > 0) {
                totalTransferredBytes += bodySize;
            } else if (contentSize > 0) {
                totalTransferredBytes += contentSize;
            }

            totalUncompressedBytes += contentSize;

            if (entry.startedDateTime) {
                const startTime = new Date(entry.startedDateTime).getTime();
                const endTime = startTime + duration;
                if (startTime < minStartTime) minStartTime = startTime;
                if (endTime > maxEndTime) maxEndTime = endTime;
            }
        });

        const totalRequests = entries.length;
        const averageResponseTime = totalRequests > 0 ? Math.round(totalTimeSum / totalRequests) : 0;
        const totalDuration = (minStartTime !== Infinity && maxEndTime !== -Infinity) ? (maxEndTime - minStartTime) : totalTimeSum;

        return {
            totalRequests,
            totalTransferredBytes,
            totalUncompressedBytes,
            averageResponseTime,
            totalDuration: Math.round(totalDuration),
            minStartTime: minStartTime !== Infinity ? minStartTime : 0
        };
    }

    #getTopSlowestRequests(entries, limit = 10) {
        return [...entries]
            .sort((a, b) => (b.time || 0) - (a.time || 0))
            .slice(0, limit)
            .map(entry => {
                const url = entry.request?.url || 'Bilinmiyor';
                const mimeType = entry.response?.content?.mimeType || 'bilinmiyor';
                const size = entry.response?.bodySize > 0 ? entry.response.bodySize : (entry.response?.content?.size || 0);
                
                return {
                    rawEntry: entry,
                    url,
                    filename: this.#extractFilename(url),
                    duration: Math.round(entry.time || 0),
                    status: entry.response?.status || 0,
                    statusText: entry.response?.statusText || '',
                    method: entry.request?.method || 'GET',
                    mimeType,
                    size,
                    timings: entry.timings || {}
                };
            });
    }

    #calculateContentBreakdown(entries, totalBytes) {
        const categories = {
            js: { label: 'JavaScript', count: 0, bytes: 0, color: '#f59e0b' },
            css: { label: 'CSS', count: 0, bytes: 0, color: '#3b82f6' },
            image: { label: 'Resimler', count: 0, bytes: 0, color: '#10b981' },
            font: { label: 'Fontlar', count: 0, bytes: 0, color: '#8b5cf6' },
            xhr: { label: 'XHR / API', count: 0, bytes: 0, color: '#ec4899' },
            html: { label: 'HTML', count: 0, bytes: 0, color: '#ef4444' },
            media: { label: 'Medya (Video/Ses)', count: 0, bytes: 0, color: '#06b6d4' },
            other: { label: 'Diğer', count: 0, bytes: 0, color: '#64748b' }
        };

        entries.forEach(entry => {
            const mimeType = (entry.response?.content?.mimeType || '').toLowerCase();
            const url = (entry.request?.url || '').toLowerCase();
            const categoryKey = this.#detectCategory(mimeType, url);

            const size = entry.response?.bodySize > 0 ? entry.response.bodySize : (entry.response?.content?.size || 0);

            if (categories[categoryKey]) {
                categories[categoryKey].count += 1;
                categories[categoryKey].bytes += size;
            }
        });

        Object.keys(categories).forEach(key => {
            const cat = categories[key];
            cat.percentage = totalBytes > 0 ? parseFloat(((cat.bytes / totalBytes) * 100).toFixed(1)) : 0;
        });

        return categories;
    }

    #calculateDomainBreakdown(entries, totalBytes) {
        const domains = {};
        let mainHost = '';

        const htmlEntry = entries.find(e => (e.response?.content?.mimeType || '').includes('html'));
        if (htmlEntry) {
            mainHost = this.#extractHostname(htmlEntry.request?.url);
        } else if (entries.length > 0) {
            mainHost = this.#extractHostname(entries[0].request?.url);
        }

        entries.forEach(entry => {
            const url = entry.request?.url || '';
            const host = this.#extractHostname(url) || 'Bilinmiyor';
            const size = entry.response?.bodySize > 0 ? entry.response.bodySize : (entry.response?.content?.size || 0);

            if (!domains[host]) {
                domains[host] = {
                    domain: host,
                    count: 0,
                    bytes: 0,
                    isFirstParty: host === mainHost || host.endsWith('.' + mainHost)
                };
            }

            domains[host].count += 1;
            domains[host].bytes += size;
        });

        const domainList = Object.values(domains)
            .sort((a, b) => b.bytes - a.bytes)
            .map(item => ({
                ...item,
                percentage: totalBytes > 0 ? parseFloat(((item.bytes / totalBytes) * 100).toFixed(1)) : 0
            }));

        const firstPartyCount = domainList.filter(d => d.isFirstParty).reduce((acc, d) => acc + d.count, 0);
        const thirdPartyCount = domainList.filter(d => !d.isFirstParty).reduce((acc, d) => acc + d.count, 0);

        return {
            mainHost,
            domains: domainList,
            firstPartyCount,
            thirdPartyCount
        };
    }

    #calculateProtocolBreakdown(entries) {
        const protocols = {
            'HTTP/2': 0,
            'HTTP/1.1': 0,
            'HTTP/3 (QUIC)': 0,
            'Diğer': 0
        };

        entries.forEach(entry => {
            const httpVer = (entry.response?.httpVersion || entry.request?.httpVersion || '').toUpperCase();
            if (httpVer.includes('H3') || httpVer.includes('QUIC') || httpVer.includes('HTTP/3')) {
                protocols['HTTP/3 (QUIC)']++;
            } else if (httpVer.includes('H2') || httpVer.includes('HTTP/2')) {
                protocols['HTTP/2']++;
            } else if (httpVer.includes('1.1') || httpVer.includes('1.0')) {
                protocols['HTTP/1.1']++;
            } else {
                protocols['Diğer']++;
            }
        });

        return protocols;
    }

    /**
     * Calculates estimated optimization savings.
     */
    #calculateSavings(entries) {
        let imageSavingsBytes = 0;
        let compressionSavingsBytes = 0;
        let cacheSavingsBytes = 0;

        entries.forEach(entry => {
            const mimeType = (entry.response?.content?.mimeType || '').toLowerCase();
            const url = (entry.request?.url || '').toLowerCase();
            const headers = entry.response?.headers || [];
            const size = entry.response?.content?.size || 0;

            // Image WebP/AVIF conversion (Est. ~35% savings on PNG/JPEG)
            if ((mimeType.includes('image/png') || mimeType.includes('image/jpeg')) && size > 50 * 1024) {
                imageSavingsBytes += Math.round(size * 0.35);
            }

            // Brotli/Gzip compression (Est. ~60% savings on uncompressed text)
            const isTextType = mimeType.includes('javascript') || mimeType.includes('css') || mimeType.includes('html') || mimeType.includes('json');
            if (isTextType && size > 2048) {
                const encodingHeader = this.#getHeaderValue(headers, 'content-encoding').toLowerCase();
                const isCompressed = encodingHeader.includes('gzip') || encodingHeader.includes('br') || encodingHeader.includes('deflate');
                if (!isCompressed) {
                    compressionSavingsBytes += Math.round(size * 0.60);
                }
            }

            // Caching savings
            const isStaticAsset = mimeType.includes('image') || mimeType.includes('javascript') || mimeType.includes('css') || mimeType.includes('font');
            if (isStaticAsset) {
                const cacheControl = this.#getHeaderValue(headers, 'cache-control').toLowerCase();
                const expires = this.#getHeaderValue(headers, 'expires');
                const hasCache = cacheControl.includes('max-age') || cacheControl.includes('immutable') || Boolean(expires);
                if (!hasCache) {
                    cacheSavingsBytes += size;
                }
            }
        });

        const totalSavingsBytes = imageSavingsBytes + compressionSavingsBytes + cacheSavingsBytes;

        return {
            imageSavingsBytes,
            compressionSavingsBytes,
            cacheSavingsBytes,
            totalSavingsBytes
        };
    }

    /**
     * Extracts page loading timings (DOMContentLoaded, onLoad, avg TTFB).
     */
    #calculatePageTimings(pages, entries) {
        let domContentLoaded = 0;
        let onLoad = 0;
        let totalTtfb = 0;
        let ttfbCount = 0;

        if (Array.isArray(pages) && pages.length > 0) {
            const timings = pages[0].pageTimings || {};
            domContentLoaded = timings.onContentLoad || 0;
            onLoad = timings.onLoad || 0;
        }

        entries.forEach(entry => {
            const waitTime = entry.timings?.wait;
            if (typeof waitTime === 'number' && waitTime > 0) {
                totalTtfb += waitTime;
                ttfbCount++;
            }
        });

        const avgTtfb = ttfbCount > 0 ? Math.round(totalTtfb / ttfbCount) : 0;

        return {
            domContentLoaded: Math.round(domContentLoaded),
            onLoad: Math.round(onLoad),
            avgTtfb
        };
    }

    /**
     * Audits security headers and HTTPS status.
     */
    #calculateSecurityAudit(entries) {
        let insecureHttpCount = 0;
        let missingHstsCount = 0;
        let missingCspCount = 0;

        entries.forEach(entry => {
            const url = entry.request?.url || '';
            const headers = entry.response?.headers || [];

            if (url.startsWith('http://')) {
                insecureHttpCount++;
            }

            const hsts = this.#getHeaderValue(headers, 'strict-transport-security');
            if (!hsts) missingHstsCount++;

            const csp = this.#getHeaderValue(headers, 'content-security-policy');
            if (!csp) missingCspCount++;
        });

        return {
            insecureHttpCount,
            missingHstsCount,
            missingCspCount,
            isFullyHttps: insecureHttpCount === 0
        };
    }

    /**
     * Simulates page load time under mobile network constraints.
     */
    #calculateMobileSimulations(totalBytes, avgLatencyMs) {
        // Fast 3G: 1.6 Mbps (200 KB/s), 150ms RTT
        // Slow 3G: 400 Kbps (50 KB/s), 400ms RTT
        // 4G: 9 Mbps (1125 KB/s), 170ms RTT

        const kb = totalBytes / 1024;

        const time4G = Math.round((kb / 1125) + 1.2);
        const timeFast3G = Math.round((kb / 200) + 2.5);
        const timeSlow3G = Math.round((kb / 50) + 5.0);

        return {
            wifi: '0.8',
            mobile4G: time4G < 1 ? '0.9' : time4G.toString(),
            fast3G: timeFast3G.toString(),
            slow3G: timeSlow3G.toString()
        };
    }

    #detectWarnings(entries) {
        const uncompressed = [];
        const largeImages = [];
        const httpErrors = [];
        const missingCache = [];

        entries.forEach(entry => {
            const url = entry.request?.url || '';
            const filename = this.#extractFilename(url);
            const status = entry.response?.status || 0;
            const mimeType = (entry.response?.content?.mimeType || '').toLowerCase();
            const headers = entry.response?.headers || [];
            const size = entry.response?.content?.size || 0;

            if (status >= 400) {
                httpErrors.push({
                    url,
                    filename,
                    status,
                    statusText: entry.response?.statusText || 'Error',
                    method: entry.request?.method || 'GET'
                });
            }

            const isTextType = mimeType.includes('javascript') || mimeType.includes('css') || 
                               mimeType.includes('html') || mimeType.includes('json') || 
                               mimeType.includes('xml') || mimeType.includes('svg');
            
            if (isTextType && size > 2048) {
                const encodingHeader = this.#getHeaderValue(headers, 'content-encoding').toLowerCase();
                const isCompressed = encodingHeader.includes('gzip') || encodingHeader.includes('br') || encodingHeader.includes('deflate');
                
                if (!isCompressed) {
                    uncompressed.push({
                        url,
                        filename,
                        mimeType,
                        size,
                        encoding: encodingHeader || 'yok'
                    });
                }
            }

            const isImage = mimeType.includes('image') || /\.(png|jpe?g|gif|webp|bmp|svg)/i.test(url);
            if (isImage && size > 500 * 1024) {
                largeImages.push({
                    url,
                    filename,
                    size,
                    mimeType
                });
            }

            const isStaticAsset = isImage || mimeType.includes('javascript') || mimeType.includes('css') || mimeType.includes('font');
            if (isStaticAsset && status === 200) {
                const cacheControl = this.#getHeaderValue(headers, 'cache-control').toLowerCase();
                const expires = this.#getHeaderValue(headers, 'expires');

                const hasCache = cacheControl.includes('max-age') || cacheControl.includes('immutable') || Boolean(expires);
                const isNoStore = cacheControl.includes('no-store');

                if (!hasCache || isNoStore) {
                    missingCache.push({
                        url,
                        filename,
                        mimeType,
                        cacheControl: cacheControl || 'yok'
                    });
                }
            }
        });

        return {
            uncompressed,
            largeImages,
            httpErrors,
            missingCache,
            totalWarningCount: uncompressed.length + largeImages.length + httpErrors.length + missingCache.length
        };
    }

    #calculatePerformanceScore(summary, warnings, totalEntries) {
        let score = 100;

        score -= warnings.httpErrors.length * 15;
        score -= warnings.uncompressed.length * 5;
        score -= warnings.largeImages.length * 10;
        score -= Math.min(warnings.missingCache.length * 2, 20);

        if (summary.averageResponseTime > 1000) {
            score -= 15;
        } else if (summary.averageResponseTime > 500) {
            score -= 8;
        }

        return Math.max(0, Math.min(100, Math.round(score)));
    }

    #detectCategory(mimeType, url) {
        if (mimeType.includes('javascript') || mimeType.includes('ecmascript') || url.endsWith('.js')) return 'js';
        if (mimeType.includes('css') || url.endsWith('.css')) return 'css';
        if (mimeType.includes('image') || /\.(png|jpe?g|gif|webp|svg|ico|avif)/i.test(url)) return 'image';
        if (mimeType.includes('font') || /\.(woff2?|ttf|otf|eot)/i.test(url)) return 'font';
        if (mimeType.includes('json') || mimeType.includes('xml') || url.includes('/api/')) return 'xhr';
        if (mimeType.includes('html')) return 'html';
        if (mimeType.includes('video') || mimeType.includes('audio') || /\.(mp4|webm|mp3|wav)/i.test(url)) return 'media';
        return 'other';
    }

    #getHeaderValue(headers, headerName) {
        if (!Array.isArray(headers)) return '';
        const target = headerName.toLowerCase();
        const found = headers.find(h => (h.name || '').toLowerCase() === target);
        return found ? (found.value || '') : '';
    }

    #extractHostname(url) {
        try {
            return new URL(url).hostname;
        } catch (e) {
            return 'Bilinmiyor';
        }
    }

    #extractFilename(url) {
        try {
            const parsed = new URL(url);
            const pathname = parsed.pathname;
            const parts = pathname.split('/').filter(Boolean);
            return parts.length > 0 ? parts[parts.length - 1] : parsed.hostname;
        } catch (e) {
            const parts = url.split('/');
            return parts[parts.length - 1] || url;
        }
    }
}
