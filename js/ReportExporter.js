/**
 * ReportExporter
 * Handles downloading analysis data as JSON or generating a printable PDF/HTML report window.
 */
class ReportExporter {
    /**
     * Downloads full analysis results as formatted JSON file.
     * @param {Object} analysis 
     * @param {string} fileName 
     */
    exportAsJson(analysis, fileName = 'har_performance_report.json') {
        if (!analysis) return;

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analysis, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", fileName.replace('.har', '') + '_analysis.json');
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    }

    /**
     * Opens a styled printable window for PDF/Print report generation.
     * @param {Object} analysis 
     * @param {Object} harData 
     */
    exportAsPdf(analysis, harData) {
        if (!analysis || !harData) return;

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Lütfen tarayıcınızda açılır pencere (popup) engelleyicisini kapatın.');
            return;
        }

        const summary = analysis.summary;
        const mb = (summary.totalTransferredBytes / (1024 * 1024)).toFixed(2);

        const html = `
            <!DOCTYPE html>
            <html lang="tr">
            <head>
                <meta charset="UTF-8">
                <title>HAR Performans Analiz Raporu - ${harData.fileName}</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
                    .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
                    .score { font-size: 36px; font-weight: 800; color: #4f46e5; border: 2px solid #6366f1; padding: 10px 20px; border-radius: 12px; }
                    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
                    .card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; }
                    .card-title { font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase; }
                    .card-value { font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 5px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
                    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; }
                    th { background: #f1f5f9; font-weight: 600; color: #475569; }
                    .warning { background: #fff1f2; border-left: 4px solid #f43f5e; padding: 10px; margin-bottom: 10px; border-radius: 4px; font-size: 13px; }
                    @media print { body { padding: 0; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1 style="margin:0; font-size:24px;">HAR Performans Analiz Raporu</h1>
                        <p style="margin:5px 0 0 0; color:#64748b; font-size:14px;">Dosya: ${harData.fileName} &bull; Araç: ${harData.creator.name}</p>
                    </div>
                    <div class="score">Skor: ${analysis.score}/100</div>
                </div>

                <div class="grid">
                    <div class="card">
                        <div class="card-title">Toplam İstek</div>
                        <div class="card-value">${summary.totalRequests}</div>
                    </div>
                    <div class="card">
                        <div class="card-title">Aktarılan Veri</div>
                        <div class="card-value">${mb} MB</div>
                    </div>
                    <div class="card">
                        <div class="card-title">Ort. Gecikme</div>
                        <div class="card-value">${summary.averageResponseTime} ms</div>
                    </div>
                    <div class="card">
                        <div class="card-title">Toplam Süre</div>
                        <div class="card-value">${(summary.totalDuration / 1000).toFixed(2)} sn</div>
                    </div>
                </div>

                <h2>Performans Uyarıları (${analysis.warnings.totalWarningCount})</h2>
                ${analysis.warnings.totalWarningCount === 0 ? '<p>İhlal veya uyarı bulunamadı.</p>' : ''}
                ${analysis.warnings.httpErrors.map(e => `<div class="warning"><strong>HTTP Hatası:</strong> ${e.method} ${e.filename} (${e.status} ${e.statusText})</div>`).join('')}
                ${analysis.warnings.uncompressed.map(u => `<div class="warning"><strong>Sıkıştırılmamış Dosya:</strong> ${u.filename} (${(u.size/1024).toFixed(1)} KB)</div>`).join('')}
                ${analysis.warnings.largeImages.map(img => `<div class="warning"><strong>Büyük Görsel:</strong> ${img.filename} (${(img.size/(1024*1024)).toFixed(2)} MB)</div>`).join('')}
                ${analysis.warnings.missingCache.map(c => `<div class="warning"><strong>Eksik Cache Başlığı:</strong> ${c.filename}</div>`).join('')}

                <h2>En Yavaş 5 İstek</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Kaynak</th>
                            <th>Süre</th>
                            <th>Boyut</th>
                            <th>Durum</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${analysis.topSlowest.slice(0, 5).map(item => `
                            <tr>
                                <td>${item.filename}</td>
                                <td>${item.duration} ms</td>
                                <td>${(item.size/1024).toFixed(1)} KB</td>
                                <td>${item.status}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <script>
                    window.onload = function() { window.print(); }
                </script>
            </body>
            </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
    }
}
