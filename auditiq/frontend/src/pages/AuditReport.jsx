import React, { useState, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import html2pdf from 'html2pdf.js';
import { Download, PlayCircle, Loader2, FileText, FileCheck2 } from 'lucide-react';
import PageWrapper from '../components/PageWrapper';

export default function AuditReport() {
    const [report, setReport] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const contentRef = useRef();

    const generateReport = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('http://localhost:8000/report/generate');
            setReport(response.data.report);
        } catch (err) {
            console.error("Failed to generate report", err);
            setError("Failed to generate report. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = () => {
        if (!contentRef.current) return;
        
        const opt = {
            margin:       0.5,
            filename:     'AuditIQ_Executive_Report.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2 },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        // Create a temporary clone to apply some light theme styling for the PDF if needed
        // Or just let it render dark if that's preferred. We'll render exactly as is.
        html2pdf().set(opt).from(contentRef.current).save();
    };

    return (
        <PageWrapper title="Executive Audit Report">
            <div className="h-full flex flex-col pt-4">
                <div className="flex justify-between items-end mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white tracking-tight">Executive Audit Report</h2>
                        <p className="text-sm text-auditiq-muted mt-1">
                            Generate a comprehensive, AI-driven report summarizing all analytical findings.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        {report && (
                            <button 
                                onClick={downloadPDF}
                                className="flex items-center gap-2 bg-auditiq-card border border-auditiq-border hover:bg-white/5 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                <Download size={16} />
                                Export PDF
                            </button>
                        )}
                        <button 
                            onClick={generateReport}
                            disabled={loading}
                            className="flex items-center gap-2 bg-auditiq-teal hover:bg-[#00D4DE] text-gray-900 px-5 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                        >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <PlayCircle size={16} />}
                            {report ? "Regenerate Report" : "Generate Report"}
                        </button>
                    </div>
                </div>

                {/* Report Content Area */}
                <div className="flex-1 bg-auditiq-card border border-auditiq-border rounded-xl  overflow-hidden flex flex-col">
                    {!report && !loading && !error && (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                            <div className="w-16 h-16 bg-white/5 object-cover rounded-full flex items-center justify-center mb-4 border border-auditiq-border">
                                <FileText size={24} className="text-auditiq-teal" />
                            </div>
                            <h3 className="text-lg font-medium text-white">Generate Your First Report</h3>
                            <p className="text-sm text-auditiq-muted max-w-sm mt-2">
                                AuditIQ will analyze context from your recent uploads, benford laws, temporal sequences, and duplicates to summarize an executive report.
                            </p>
                            <button 
                                onClick={generateReport}
                                className="mt-6 flex items-center gap-2 bg-auditiq-border hover:bg-white/10 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium border border-transparent hover:border-white/10"
                            >
                                <PlayCircle size={16} className="text-auditiq-teal" />
                                Start Analysis
                            </button>
                        </div>
                    )}

                    {loading && (
                        <div className="flex-1 flex flex-col items-center justify-center p-8">
                            <Loader2 size={32} className="text-auditiq-teal animate-spin mb-4" />
                            <h3 className="text-white font-medium">Analyzing Data Context...</h3>
                            <p className="text-sm text-auditiq-muted mt-2">Correlating risk scores, sequence variations, and statistical anomalies using Grok AI.</p>
                        </div>
                    )}

                    {error && (
                        <div className="flex-1 flex flex-col items-center justify-center p-8">
                            <div className="text-red-400 font-medium mb-2">Error Processing Request</div>
                            <p className="text-sm text-auditiq-muted">{error}</p>
                            <button onClick={generateReport} className="mt-4 px-4 py-2 bg-white/5 border border-auditiq-border rounded text-white text-sm hover:bg-white/10">Try Again</button>
                        </div>
                    )}

                    {report && !loading && (
                        <div className="flex-1 overflow-auto p-8 custom-scrollbar relative">
                             {/* Decorative header inside the document for PDF export rendering */}
                            <div ref={contentRef} className="bg-auditiq-card p-6 md:p-8 rounded-lg max-w-4xl mx-auto shadow-sm ring-1 ring-white/5">
                                <div className="border-b border-auditiq-border pb-6 mb-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 bg-auditiq-teal rounded flex items-center justify-center text-gray-900">
                                            <FileCheck2 size={18} />
                                        </div>
                                        <h1 className="text-2xl font-bold text-white m-0">AuditIQ Executive Report</h1>
                                    </div>
                                    <p className="text-sm text-gray-400 m-0">AI-Generated Synthesis from Analytical Modules</p>
                                </div>
                                <div className="prose prose-invert prose-teal max-w-none 
                                    prose-h1:text-xl prose-h1:font-bold prose-h1:text-white prose-h1:border-b prose-h1:border-white/10 prose-h1:pb-2
                                    prose-h2:text-lg prose-h2:font-semibold prose-h2:text-gray-200 prose-h2:mt-6
                                    prose-h3:text-base prose-h3:font-medium prose-h3:text-gray-300
                                    prose-p:text-gray-400 prose-p:leading-relaxed
                                    prose-ul:text-gray-400 prose-li:my-1
                                    prose-strong:text-auditiq-teal prose-strong:font-semibold">
                                    <ReactMarkdown>{report}</ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}
