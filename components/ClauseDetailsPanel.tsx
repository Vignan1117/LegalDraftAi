import React, { useState } from 'react';
import { ClauseDetailsPanelProps, ClauseRiskSeverity, Risk, ReviewStatus, Clause } from '../types';
import Button from './Button';
import LoadingSpinner from './LoadingSpinner';
import Skeleton from './Skeleton';

const getSeverityBadgeClass = (severity: string) => {
  switch (severity) {
    case ClauseRiskSeverity.CRITICAL: return 'bg-rose-100 text-rose-800 border-rose-200';
    case ClauseRiskSeverity.HIGH: return 'bg-orange-100 text-orange-800 border-orange-200';
    case ClauseRiskSeverity.MEDIUM: return 'bg-amber-100 text-amber-800 border-amber-200';
    case ClauseRiskSeverity.LOW: return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    default: return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

const getReviewStatusClass = (status: ReviewStatus) => {
  switch (status) {
    case ReviewStatus.APPROVE: return 'bg-emerald-50 text-emerald-800 border-emerald-100';
    case ReviewStatus.NEEDS_REVISION: return 'bg-amber-50 text-amber-800 border-amber-100';
    case ReviewStatus.HIGH_RISK: return 'bg-rose-50 text-rose-800 border-rose-100';
    default: return 'bg-slate-50 text-slate-800 border-slate-100';
  }
};

const ClauseDetailsPanel: React.FC<ClauseDetailsPanelProps> = ({
  clause,
  onExplainClause,
  onAnalyzeClause,
  onReviewClause,
  onStandardizeClause,
  onApplyStandardizedText,
  onRegenerateClause,
  onCompareClauses,
  explaining,
  analyzing,
  reviewing,
  standardizing,
  regenerating,
  onClose,
}) => {
  const [regenerationPrompt, setRegenerationPrompt] = useState<string>('');
  const [showComparison, setShowComparison] = useState<boolean>(false);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [isComparing, setIsComparing] = useState<boolean>(false);

  if (!clause) return null;

  const handleRegenerate = () => {
    if (clause && regenerationPrompt.trim()) {
      // Track the original clause for comparison
      clause.originalText = clause.text; // Store original text before regeneration
      onRegenerateClause(clause, regenerationPrompt);
    }
  };

  const handleCompareWithOriginal = async () => {
    if (clause.originalText && clause.text) {
      setIsComparing(true);
      try {
        const result = await onCompareClauses(
          { ...clause, text: clause.originalText } as Clause, 
          clause.text
        );
        setComparisonResult(result);
        setShowComparison(true);
      } catch (error) {
        console.error("Error comparing clauses:", error);
      } finally {
        setIsComparing(false);
      }
    }
  };

  const isBusy = explaining || analyzing || reviewing || regenerating || standardizing;

  return (
    <div aria-busy={isBusy} role="region" aria-label={`Clause ${clause.id} details`} className="fixed top-0 right-0 h-full w-[400px] card-glass border-l border-slate-100 shadow-2xl z-50 flex flex-col animate-in fade-up duration-300">
      {/* Header */}
      <div className="flex justify-between items-center p-5 border-b border-slate-100 sticky top-0 z-10 bg-transparent">
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-widest">Clause Inspection</h2>
          <p className="text-[10px] text-muted font-mono mt-0.5">ID: {clause.id}</p>
        </div>
        <button onClick={onClose} className="p-2 rounded-full transition-colors bg-white/30 hover:bg-white/40 text-slate-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        {/* Source Text Section */}
        <section>
          <div className="flex items-center gap-2 mb-3">
             <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Source Context</h3>
          </div>
          <div className="bg-slate-900 rounded-xl p-4 shadow-lg">
             <h4 className="text-white font-bold text-sm mb-2">{clause.heading}</h4>
             <p className="text-xs text-slate-300 leading-relaxed font-serif italic">"{clause.text}"</p>
          </div>
        </section>

        {/* Action Center */}
        <section className="card-glass p-4 rounded-2xl">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            AI Actions
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => onExplainClause(clause)} loading={explaining} disabled={isBusy} variant="secondary" className="text-xs py-2 px-5 rounded-xl">
              Explain
            </Button>
            <Button onClick={() => onAnalyzeClause(clause)} loading={analyzing} disabled={isBusy} variant="secondary" className="text-xs py-2 px-5 rounded-xl">
              Analyze
            </Button>
            <Button onClick={() => onReviewClause(clause)} loading={reviewing} disabled={isBusy} variant="secondary" className="text-xs py-2 px-5 rounded-xl">
              Review
            </Button>
            <Button onClick={() => onStandardizeClause(clause)} loading={standardizing} disabled={isBusy} variant="secondary" className="text-xs py-2 px-5 rounded-xl">
              Normalize
            </Button>
          </div>
        </section>

        {isBusy && (
          <div className="py-4 px-6 bg-indigo-600 text-white rounded-xl animate-pulse text-xs font-bold flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/20">
             <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
             Legal Intelligence Processing...
          </div>
        )}

        {/* Content Displays */}
        <div className="space-y-6">
          {clause.review && !reviewing && (
            <div className={`p-4 border-2 rounded-2xl shadow-sm ${getReviewStatusClass(clause.review.status)}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2 h-2 rounded-full ${clause.review.status === ReviewStatus.APPROVE ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                <h3 className="font-bold text-xs uppercase tracking-widest">{clause.review.status} Recommendation</h3>
              </div>
              <p className="text-xs font-medium mb-3 leading-relaxed">{clause.review.reason}</p>
              <div className="p-3 bg-white/50 rounded-xl border border-white/50">
                 <p className="text-[10px] font-bold uppercase opacity-50 mb-1">Internal Note</p>
                 <p className="text-[11px] italic text-slate-600">{clause.review.reviewerNotes}</p>
              </div>
            </div>
          )}

          {standardizing && (
            <div className="p-4 rounded-2xl bg-white" aria-live="polite">
              <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-2">Standardized Draft</h3>
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-9 w-full" />
            </div>
          )}

          {clause.standardizedText && !standardizing && (
            <div className="p-5 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-500/20 text-white relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"></path></svg>
               </div>
               <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-2">Standardized Draft</h3>
               <p className="text-xs leading-relaxed font-serif italic mb-4">"{clause.standardizedText}"</p>
               <Button onClick={() => onApplyStandardizedText(clause, clause.standardizedText!)} className="w-full bg-white text-indigo-600 hover:bg-slate-100 py-2 px-5 rounded-xl">
                  Apply Draft to Agreement
               </Button>
            </div>
          )}

          {explaining && (
            <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4" aria-live="polite">
              <div className="flex items-center gap-3">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          )}

          {clause.explanation && !explaining && (
            <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                 <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                 Plain English Insight
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{clause.explanation}</p>
              {clause.implications && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Key Implications</p>
                  <ul className="space-y-1.5">
                    {clause.implications.map((imp, i) => (
                      <li key={i} className="text-[11px] text-slate-500 flex items-start gap-2">
                        <span className="mt-1 text-emerald-500">•</span>
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {analyzing && (
            <div className="space-y-3" aria-live="polite">
              <h3 className="text-xs font-bold text-rose-600 uppercase tracking-widest px-1">Detected Risks (processing)</h3>
              <div className="space-y-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            </div>
          )}

          {clause.risks && clause.risks.length > 0 && !analyzing && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-rose-600 uppercase tracking-widest px-1">Detected Risks ({clause.risks.length})</h3>
              {clause.risks.map((risk) => (
                <div key={risk.id} className={`p-4 border-l-4 rounded-r-xl shadow-sm ${getSeverityBadgeClass(risk.severity)}`}>
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Severity: {risk.severity}</span>
                   </div>
                   <p className="text-xs font-bold mb-2 leading-tight">{risk.description}</p>
                   <div className="flex items-start gap-2 text-[10px] opacity-70 italic">
                      <span className="font-bold">Recommendation:</span>
                      <span>{risk.recommendedAction}</span>
                   </div>
                </div>
              ))}
            </div>
          )}

          {/* Clause Comparison Results */}
          {showComparison && comparisonResult && (
            <div className="border-2 border-amber-200 bg-amber-50 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xs font-bold text-amber-800 uppercase tracking-widest">Clause Changes</h3>
                <button 
                  onClick={() => setShowComparison(false)} 
                  className="text-amber-600 hover:text-amber-800 text-xs font-bold"
                >
                  HIDE
                </button>
              </div>
              
              {comparisonResult.overallImpact && (
                <div className="mb-4 p-3 bg-amber-100 rounded-lg border border-amber-200">
                  <p className="text-xs text-amber-800 font-medium">{comparisonResult.overallImpact}</p>
                </div>
              )}
              
              {comparisonResult.changes && comparisonResult.changes.length > 0 && (
                <div className="space-y-3">
                  {comparisonResult.changes.map((change: any, index: number) => (
                    <div key={index} className={`p-3 rounded-lg border ${
                      change.type === 'Added' ? 'bg-green-50 border-green-200' :
                      change.type === 'Removed' ? 'bg-red-50 border-red-200' :
                      'bg-blue-50 border-blue-200'
                    }`}>
                      <div className="flex justify-between items-start">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded ${
                          change.type === 'Added' ? 'bg-green-200 text-green-800' :
                          change.type === 'Removed' ? 'bg-red-200 text-red-800' :
                          'bg-blue-200 text-blue-800'
                        }`}>
                          {change.type}
                        </span>
                        <span className="text-[10px] font-medium text-slate-500 ml-2">{change.summary}</span>
                      </div>
                      <p className="text-xs text-slate-700 mt-2">{change.impact}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {isComparing && (
            <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-2xl">
              <h3 className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-2">Comparing Clauses...</h3>
              <div className="flex items-center justify-center">
                <LoadingSpinner />
              </div>
            </div>
          )}
        </div>

        {/* Regeneration Interface */}
        <section className="card-glass p-4 rounded-2xl mt-8">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Refine with AI
          </h3>
          <textarea
            className="w-full bg-white/90 border border-slate-100 text-slate-800 text-sm p-3 rounded-lg focus:ring-2 focus:ring-indigo-200 placeholder-slate-400 resize-none mb-3"
            rows={4}
            placeholder="Tell AI how to adjust this clause... (e.g., 'Make it more protective for the landlord')"
            value={regenerationPrompt}
            onChange={(e) => setRegenerationPrompt(e.target.value)}
          />
          <div className="flex gap-2 mb-3">
            <Button 
              onClick={handleRegenerate} 
              loading={regenerating} 
              disabled={!regenerationPrompt.trim() || isBusy} 
              variant="brand"
              className="flex-1 py-2 px-5 text-xs rounded-xl"
            >
              Forge New Version
            </Button>
            {clause.originalText && (
              <Button 
                onClick={handleCompareWithOriginal}
                loading={isComparing}
                disabled={isBusy || isComparing}
                variant="outline"
                className="py-2 px-5 text-xs rounded-xl"
              >
                Compare
              </Button>
            )}
          </div>
          {!clause.originalText && (
            <p className="text-[10px] text-slate-500 italic">Compare becomes available after regeneration</p>
          )}
        </section>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
         <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Interactive Drafting Session</p>
      </div>
    </div>
  );
};

export default ClauseDetailsPanel;