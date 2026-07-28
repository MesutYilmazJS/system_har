/**
 * Main Application Orchestrator
 * Connects HarParser, PerformanceAnalyzer, ReportExporter, ChartManager, and UIController.
 */
document.addEventListener('DOMContentLoaded', async () => {
    const harParser = new HarParser();
    const performanceAnalyzer = new PerformanceAnalyzer();
    const chartManager = new ChartManager();
    const reportExporter = new ReportExporter();

    const onHarLoaded = (harData, isCompare = false) => {
        console.log(`HAR File loaded (isCompare: ${isCompare}):`, harData);
        
        const analysisResults = performanceAnalyzer.analyze(harData);
        console.log('HAR Performance Analysis Results:', analysisResults);
        
        uiController.renderAnalysis(analysisResults, isCompare);

        if (!isCompare) {
            chartManager.renderContentBreakdownChart('contentTypeChart', analysisResults.contentBreakdown);
            chartManager.renderResponseTimeChart('responseTimeChart', harData.entries);
            chartManager.renderDomainChart('domainChart', analysisResults.domainBreakdown);
            chartManager.renderMobileSimulationChart('mobileChart', analysisResults.mobileSimulations);
            chartManager.renderWaterfallTimeline(
                'waterfallContainer', 
                harData.entries, 
                analysisResults.summary.minStartTime,
                (entry) => uiController.openRequestDetailsModal(entry)
            );
        } else {
            if (uiController.currentAnalysis && uiController.compareAnalysis) {
                const comparisonDelta = performanceAnalyzer.compare(uiController.currentAnalysis, uiController.compareAnalysis);
                console.log('A/B Comparison Delta:', comparisonDelta);
            }
        }

        window.currentAnalysisResults = analysisResults;
    };

    const uiController = new UIController(harParser, reportExporter, onHarLoaded);

    try {
        const response = await fetch('sample.har');
        if (response.ok) {
            const blob = await response.blob();
            const sampleFile = new File([blob], 'sample.har', { type: 'application/json' });
            await uiController.handleFile(sampleFile, false);
        }
    } catch (e) {
        console.log('Auto sample load omitted:', e);
    }

    console.log('DevTools HAR Performance Analyzer - All Features Successfully Loaded.');
});
