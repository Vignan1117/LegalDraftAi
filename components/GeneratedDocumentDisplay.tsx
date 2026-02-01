import React, { useState } from 'react';
import { GeneratedDocumentDisplayProps, Clause, Risk, MissingClause, DetectedConflict, OverallRiskAssessment, RiskCategory, ReviewStatus } from '../types';
import LoadingSpinner from './LoadingSpinner';
import Alert from './Alert';
import Button from './Button';

const getSeverityClass = (severity: string) => {
  switch (severity) {
    case 'CRITICAL': return 'text-rose-700 bg-rose-50 border-rose-200';
    case 'HIGH': return 'text-orange-700 bg-orange-50 border-orange-200';
    case 'MEDIUM': return 'text-amber-700 bg-amber-50 border-amber-200';
    case 'LOW': return 'text-indigo-700 bg-indigo-50 border-indigo-200';
    default: return 'text-slate-700 bg-slate-50 border-slate-200';
  }
};

const getReviewStatusColor = (status?: ReviewStatus) => {
  switch (status) {
    case ReviewStatus.APPROVE: return 'border-emerald-500 bg-emerald-50/30';
    case ReviewStatus.NEEDS_REVISION: return 'border-amber-500 bg-amber-50/30';
    case ReviewStatus.HIGH_RISK: return 'border-rose-500 bg-rose-50/30';
    default: return 'border-transparent';
  }
};

const getOverallRiskCategoryClass = (category: RiskCategory) => {
  switch (category) {
    case RiskCategory.HIGH: return 'bg-rose-600 text-white';
    case RiskCategory.MEDIUM: return 'bg-amber-500 text-white';
    case RiskCategory.LOW: return 'bg-emerald-600 text-white';
    default: return 'bg-slate-500 text-white';
  }
};

const downloadAsText = (content: string, documentType: string) => {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${documentType.replace(/\s+/g, '_')}_document.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const downloadAsPDF = (content: string, documentType: string) => {
  // For now, we'll create a simple text-based PDF using a library approach
  // In a real implementation, we would use a proper PDF generation library like jsPDF
  const element = document.createElement('div');
  element.innerHTML = `
    <html>
      <head>
        <title>${documentType}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
          h1 { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; }
        </style>
      </head>
      <body>
        <h1>${documentType}</h1>
        <pre style="white-space: pre-wrap;">${content}</pre>
      </body>
    </html>
  `;
  
  const htmlContent = element.innerHTML;
  const blob = new Blob([htmlContent], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${documentType.replace(/\s+/g, '_')}_document.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const GeneratedDocumentDisplay: React.FC<GeneratedDocumentDisplayProps> = ({
  document,
  onClauseSelect,
  selectedClauseId,
  loading,
  onAnalyzeDocument,
  loadingAnalysis,
  onDetectConflicts,
  loadingConflicts,
  onAssessOverallRisk,
  loadingOverallRiskAssessment,
  onGetCitationSuggestions,
  loadingCitationSuggestions
}) => {
  // Add state for citation suggestions
  const [citationSuggestions, setCitationSuggestions] = useState<any>(null);
  const [showCitationSuggestions, setShowCitationSuggestions] = useState<boolean>(false);

  // Function to handle citation suggestions
  const handleGetCitationSuggestions = async () => {
    if (document) {
      try {
        const result = await onGetCitationSuggestions(document.documentType, document.fullText);
        setCitationSuggestions(result);
        setShowCitationSuggestions(true);
      } catch (error) {
        console.error("Error getting citation suggestions:", error);
      }
    }
  };

  if (loading) {
    return (
      <div role="status" aria-live="polite" className="space-y-6">
        {/* Toolbar skeleton */}
        <div className="card-glass p-3">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-gray-200 rounded w-48 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
          </div>
        </div>

        {/* Analytics skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white border border-gray-100">
            <div className="h-4 w-28 bg-gray-200 rounded animate-pulse mb-3" />
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white border border-gray-100">
            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-3" />
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>

        {/* Paper/document skeleton */}
        <div className="bg-white p-12 rounded-sm">
          <div className="h-6 w-1/3 bg-gray-200 rounded animate-pulse mb-6" />
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </div>

        {/* Screenreader friendly text */}
        <div className="sr-only">Generating document, please wait</div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="h-[600px] flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-dashed border-slate-200 text-center p-12">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Awaiting Generation</h3>
        <p className="text-slate-500 max-w-sm">Configure the parameters on the left and click "Generate Agreement" to create your legally grounded document.</p>
      </div>
    );
  }

  const isAnyAnalysisLoading = loadingAnalysis || loadingConflicts || loadingOverallRiskAssessment || loadingCitationSuggestions;

  return (
    <div className="space-y-6">
      {/* Action Toolbar */}
        <div className="relative bg-gradient-to-r from-indigo-500/10 to-purple-500/10 p-0.5 rounded-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5"></div>
          <div className="relative bg-white/80 backdrop-blur-sm p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-xl border border-indigo-200/50">
                <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-tighter">Draft ID</span>
                  <span className="text-xs font-mono font-bold text-indigo-700 ml-1">{document.documentId.slice(-8)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-6 w-px bg-slate-200"></div>
                <span className="text-xs font-bold text-slate-500">{document.documentType}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => onAnalyzeDocument(document.documentId, document.fullText, document.documentType)} loading={loadingAnalysis} disabled={isAnyAnalysisLoading} variant="primary" className="text-sm py-2.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/20 text-white">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Risk Scan
              </Button>
              <Button onClick={() => onAssessOverallRisk(document.documentId, document.fullText, document.documentType)} loading={loadingOverallRiskAssessment} disabled={isAnyAnalysisLoading} variant="secondary" className="text-sm py-2.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-500/20 text-white">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Score Card
              </Button>
              <Button onClick={handleGetCitationSuggestions} loading={loadingCitationSuggestions} disabled={isAnyAnalysisLoading} variant="secondary" className="text-sm py-2.5 px-6 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-500/20 text-white">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Citations
              </Button>
              <Button onClick={() => downloadAsText(document.fullText, document.documentType)} variant="secondary" className="text-sm py-2.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/20 text-white">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Save Text
              </Button>
              <Button onClick={() => downloadAsPDF(document.fullText, document.documentType)} variant="secondary" className="text-sm py-2.5 px-6 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-500/20 text-white">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Save PDF
              </Button>
            </div>
          </div>
        </div>

      {/* Citation Suggestions Results */}
      {showCitationSuggestions && citationSuggestions && (
        <div className="relative bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-0.5 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-yellow-500/5"></div>
          <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"></path></svg>
                </div>
                Citation-Backed Suggestions
              </h3>
              <button 
                onClick={() => setShowCitationSuggestions(false)} 
                className="text-amber-600 hover:text-amber-800 text-xs font-bold"
              >
                HIDE
              </button>
            </div>
            {citationSuggestions.suggestions && citationSuggestions.suggestions.length > 0 ? (
              <div className="space-y-3 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
                {citationSuggestions.suggestions.map((suggestion: any, index: number) => (
                  <div key={index} className="text-[11px] p-3 rounded-xl bg-white text-amber-800 border border-amber-100 shadow-sm">
                    <p className="font-bold">{suggestion.issue}</p>
                    <p className="opacity-90 text-[10px] italic">Reason: {suggestion.reason}</p>
                    <p className="opacity-80 text-[10px]">Legal Grounding: {suggestion.legalGrounding}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[11px] p-3 rounded-xl bg-white text-slate-600 border border-slate-200 shadow-sm">
                No citation-backed suggestions found for this document.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Analytics Overlays */}
      {(document.overallRisks?.length > 0 || document.missingClauses?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {document.overallRisks?.length > 0 && (
            <div className="relative bg-gradient-to-br from-rose-50 to-red-50 rounded-2xl p-0.5 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-red-500/5"></div>
              <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-lg">
                <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.306 2.583-1.306 3.348 0l.861 1.472A3 3 0 0114 6.574v.852c0 .991.806 1.797 1.797 1.797L17 9.223a3 3 0 010 5.554l-1.203.626c-.99.516-1.796 1.322-1.797 2.313v.852c0 .991-.806 1.797-1.797 1.797h-.852c-.99-.001-1.797-.807-2.313-1.797L10 18.257a3 3 0 01-5.554 0l-.626-1.203c-.516-.99-.807-1.796-1.797-1.797h-.852c-.991 0-1.797-.806-1.797-1.797v-.852c-.001-.991.805-1.797 1.797-1.797L3 9.223a3 3 0 010-5.554l1.203-.626c.99-.516 1.796-1.322 1.797-2.313V3.099zM10 15a1 1 0 100-2 1 1 0 000 2zm0-8a1 1 0 00-1 1v3a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"></path></svg>
                  </div>
                  Draft Issues ({document.overallRisks?.length || 0})
                </h3>
                <div className="space-y-3 max-h-[140px] overflow-y-auto custom-scrollbar pr-2">
                  {document.overallRisks?.map((risk) => (
                    <div key={risk.id} className={`text-[11px] p-3 rounded-xl border ${getSeverityClass(risk.severity)} bg-white shadow-sm`}>
                      <p className="font-bold mb-1">{risk.description}</p>
                      <p className="opacity-90">Rec: {risk.recommendedAction}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {document.missingClauses?.length > 0 && (
            <div className="relative bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-0.5 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-yellow-500/5"></div>
              <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-lg">
                <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"></path></svg>
                  </div>
                  Gaps Found ({document.missingClauses?.length || 0})
                </h3>
                <div className="space-y-3 max-h-[140px] overflow-y-auto custom-scrollbar pr-2">
                  {document.missingClauses?.map((mc) => (
                    <div key={mc.id} className="text-[11px] p-3 rounded-xl bg-white text-amber-800 border border-amber-100 shadow-sm">
                      <p className="font-bold">{mc.name}</p>
                      <p className="opacity-90">{mc.reasonForInclusion}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {document.overallRiskAssessment && (
        <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-0.5 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-700/30 to-slate-900/50"></div>
          <div className="relative bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-sm rounded-2xl p-6 text-white flex items-center gap-8 shadow-xl shadow-slate-900/30">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-2">Risk Score</span>
              <div className={`w-16 h-16 rounded-full border-4 flex items-center justify-center font-bold text-2xl ${document.overallRiskAssessment?.score > 70 ? 'border-rose-500 text-rose-400' : 'border-emerald-500 text-emerald-400'} bg-black/20`}>
                {document.overallRiskAssessment?.score}
              </div>
              <div className="mt-2 w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${document.overallRiskAssessment?.score > 70 ? 'bg-rose-500' : document.overallRiskAssessment?.score > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(100, document.overallRiskAssessment?.score || 0)}%` }}
                ></div>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h4 className="text-sm font-bold uppercase tracking-tight">Risk Category</h4>
                <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${getOverallRiskCategoryClass(document.overallRiskAssessment?.category)}`}>
                  {document.overallRiskAssessment?.category}
                </span>
              </div>
              <p className="text-sm text-slate-300 italic border-l-2 border-slate-600 pl-4 py-1">"{document.overallRiskAssessment?.executiveSummary}"</p>
            </div>
          </div>
        </div>
      )}

      {/* The Paper Document */}
      <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 p-1 rounded-2xl shadow-inner">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-100/80 to-slate-200/80 rounded-2xl"></div>
        <div className="relative bg-white p-12 md:p-20 paper-shadow rounded-xl min-h-[1000px] overflow-hidden">
          {/* Paper Texture Overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>
                
          {/* Header Ribbon */}
          <div className="absolute top-0 right-0 w-32 h-32 overflow-hidden pointer-events-none">
            <div className="absolute top-6 -right-10 w-44 bg-gradient-to-r from-amber-400 to-amber-500 text-white py-1 text-center font-bold text-[8px] uppercase tracking-widest rotate-45 border-y border-amber-300 shadow-lg">
              DRAFT VERSION
            </div>
          </div>
      
          <div className="max-w-2xl mx-auto space-y-12">
            {/* Document Title Section */}
            <div className="text-center space-y-4 border-b-2 border-slate-100 pb-10 relative">
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-0.5 bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>
              <h1 className="text-4xl font-serif font-bold text-slate-900 tracking-tight uppercase underline decoration-double underline-offset-8 relative z-10 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {document.documentType}
              </h1>
              <p className="text-xs font-serif italic text-slate-500 relative z-10">
                Generated via LegalDraftAI Engine • Grounded in Indian Law
              </p>
            </div>
      
            <div className="font-serif text-[15px] leading-[1.9] text-slate-800 space-y-8 relative z-10">
              {document.clauses?.map((clause) => (
                <div 
                  key={clause.id} 
                  onClick={() => onClauseSelect(clause)}
                  className={`group relative p-6 -mx-4 rounded-2xl cursor-pointer transition-all duration-500 border-2 ${selectedClauseId === clause.id ? 'bg-gradient-to-br from-indigo-50/70 to-purple-50/70 border-indigo-200 ring-4 ring-indigo-500/20 shadow-lg' : 'hover:bg-slate-50/50 border-slate-100 hover:border-indigo-200'} ${getReviewStatusColor(clause.review?.status)} bg-white/80 backdrop-blur-sm`}>
                  {/* Status Indicator Dot */}
                  {clause.review && (
                    <div className={`absolute -left-2 top-6 w-3 h-3 rounded-full border-2 border-white shadow-sm ${clause.review.status === ReviewStatus.APPROVE ? 'bg-emerald-500' : clause.review.status === ReviewStatus.HIGH_RISK ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                  )}
                        
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1 w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 text-sm font-bold border border-indigo-200">
                      {parseInt(clause.id.replace(/[^0-9]/g, '') || '1')}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900 text-lg mb-3 tracking-tight group-hover:text-indigo-600 transition-colors">
                        {clause.heading}
                      </h3>
                      <p className="whitespace-pre-wrap text-slate-700">
                        {clause.text}
                      </p>
                            
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                          </svg>
                          Inspect Clause
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
      
            {/* Signature Placeholder */}
            <div className="mt-20 pt-10 border-t-2 border-slate-200 grid grid-cols-2 gap-20 relative">
              <div className="space-y-4">
                 <div className="relative">
                   <div className="border-b-2 border-slate-300 w-full h-12 flex items-end">
                     <div className="w-full h-0.5 bg-gradient-to-r from-slate-300 to-transparent"></div>
                   </div>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-2">For Party A</p>
                 </div>
              </div>
              <div className="space-y-4">
                 <div className="relative">
                   <div className="border-b-2 border-slate-300 w-full h-12 flex items-end">
                     <div className="w-full h-0.5 bg-gradient-to-r from-slate-300 to-transparent"></div>
                   </div>
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-2">For Party B</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
};

export default GeneratedDocumentDisplay;