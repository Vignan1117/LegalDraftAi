import React, { useState, useCallback, useEffect } from 'react';
import {
  DocumentType,
  DocumentGenerationResponse,
  NDAGenerationParams,
  EmploymentAgreementParams,
  RentalAgreementParams,
  LegalNoticeParams,
  AllDocumentParams,
  Clause
} from './types';
import { apiService } from './services/apiService';
import { compareClauses } from './services/clauseComparisonService';
import { getCitationSuggestions } from './services/citationSuggestionService';
import DocumentTypeSelector from './components/DocumentTypeSelector';
import FormInputs from './components/FormInputs';
import GeneratedDocumentDisplay from './components/GeneratedDocumentDisplay';
import ClauseDetailsPanel from './components/ClauseDetailsPanel';
import Button from './components/Button';
import Alert from './components/Alert';
import Hero from './components/Hero';

function App() {
  const [selectedDocumentType, setSelectedDocumentType] = useState<DocumentType>(DocumentType.NDA);
  
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const [generationParams, setGenerationParams] = useState<AllDocumentParams>({
    documentType: DocumentType.NDA,
    effectiveDate: new Date().toISOString().split('T')[0],
    purposeJustification: '',
    parties: { partyA: 'InnovateCorp Pvt. Ltd.', partyB: 'TechSolutions India' },
    confidentialInfoDefinition: 'business plans, software code',
    termMonths: 24
  });
  const [generatedDocument, setGeneratedDocument] = useState<DocumentGenerationResponse | null>(null);
  const [loadingGeneration, setLoadingGeneration] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedClause, setSelectedClause] = useState<Clause | null>(null);
  const [referenceDocuments, setReferenceDocuments] = useState<File[]>([]);
  const [loadingExplanation, setLoadingExplanation] = useState<boolean>(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState<boolean>(false);
  const [loadingReview, setLoadingReview] = useState<boolean>(false);
  const [loadingStandardization, setLoadingStandardization] = useState<boolean>(false);
  const [loadingDocumentAnalysis, setLoadingDocumentAnalysis] = useState<boolean>(false);
  const [loadingConflicts, setLoadingConflicts] = useState<boolean>(false);
  const [loadingRegeneration, setLoadingRegeneration] = useState<boolean>(false);
  const [loadingOverallRiskAssessment, setLoadingOverallRiskAssessment] = useState<boolean>(false);
  const [loadingCitationSuggestions, setLoadingCitationSuggestions] = useState<boolean>(false);

  // Contact form state
  const [showContactModal, setShowContactModal] = useState<boolean>(false);
  const [contactFormData, setContactFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: ''
  });

  // Contact form handlers
  const handleContactInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setContactFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitContactForm = (e: React.FormEvent) => {
    e.preventDefault();
    // Show the confirmation modal
    setShowContactModal(true);
  };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    let newParams: AllDocumentParams;

    switch (selectedDocumentType) {
      case DocumentType.NDA:
        newParams = {
          documentType: DocumentType.NDA,
          effectiveDate: today,
          parties: { partyA: 'InnovateCorp Pvt. Ltd.', partyB: 'TechSolutions India' },
          confidentialInfoDefinition: 'business plans, software code',
          termMonths: 24
        };
        break;
      case DocumentType.EMPLOYMENT_AGREEMENT:
        newParams = {
          documentType: DocumentType.EMPLOYMENT_AGREEMENT,
          effectiveDate: today,
          parties: { employer: 'Global Solutions Inc.', employee: 'Priya Sharma' },
          jobTitle: 'Software Engineer',
          startDate: today,
          salary: 850000,
          probationPeriodMonths: 6
        };
        break;
      default:
        newParams = { ...generationParams, documentType: selectedDocumentType };
    }
    setGenerationParams(newParams);
    setGeneratedDocument(null);
    setSelectedClause(null);
  }, [selectedDocumentType]);

  const handleGenerateDocument = useCallback(async () => {
    setError(null);
    setLoadingGeneration(true);
    setGeneratedDocument(null);
    setSelectedClause(null);
    try {
      const doc = await apiService.generateDocument(generationParams);
      setGeneratedDocument(doc);
    } catch (err) {
      setError("Failed to generate document.");
    } finally {
      setLoadingGeneration(false);
    }
  }, [generationParams]);

  const handleAnalyzeDocumentOverall = useCallback(async (id: string, text: string, type: DocumentType) => {
    setError(null);
    setLoadingDocumentAnalysis(true);
    try {
      const response = await apiService.analyzeDocument({ documentId: id, fullText: text, documentType: type });
      setGeneratedDocument(prev => prev ? { ...prev, overallRisks: response.risks, missingClauses: response.missingClauses } : null);
    } catch (err) {
      setError("Analysis failed.");
    } finally {
      setLoadingDocumentAnalysis(false);
    }
  }, []);

  const handleDetectConflictsOverall = useCallback(async (id: string, text: string, type: DocumentType) => {
    setError(null);
    setLoadingConflicts(true);
    try {
      const response = await apiService.detectConflicts({ documentId: id, fullText: text, documentType: type });
      setGeneratedDocument(prev => prev ? { ...prev, conflicts: response.conflicts } : null);
    } catch (err) {
      setError("Conflict detection failed.");
    } finally {
      setLoadingConflicts(false);
    }
  }, []);

  const handleAssessOverallRisk = useCallback(async (id: string, text: string, type: DocumentType) => {
    setError(null);
    setLoadingOverallRiskAssessment(true);
    try {
      const response = await apiService.assessOverallRisk({ documentId: id, fullText: text, documentType: type });
      setGeneratedDocument(prev => prev ? { ...prev, overallRiskAssessment: response.overallRiskAssessment } : null);
    } catch (err) {
      setError("Risk assessment failed.");
    } finally {
      setLoadingOverallRiskAssessment(false);
    }
  }, []);

  const handleSelectClause = useCallback((clause: Clause) => {
    setSelectedClause(clause);
  }, []);

  const handleExplainClause = useCallback(async (clause: Clause) => {
    setError(null);
    setLoadingExplanation(true);
    try {
      if (generatedDocument) {
        const response = await apiService.explainClause({
          documentId: generatedDocument.documentId,
          clauseId: clause.id,
          clauseText: clause.text,
          documentType: generatedDocument.documentType
        });
        const updatedClause = { ...clause, explanation: response.explanation, keyTerms: response.keyTerms, implications: response.implications };
        setSelectedClause(updatedClause);
        setGeneratedDocument(prev => prev ? {
          ...prev,
          clauses: prev.clauses.map(c => c.id === clause.id ? updatedClause : c)
        } : null);
      }
    } catch (err) {
      setError("Explanation failed.");
    } finally {
      setLoadingExplanation(false);
    }
  }, [generatedDocument]);

  const handleAnalyzeClause = useCallback(async (clause: Clause) => {
    setError(null);
    setLoadingAnalysis(true);
    try {
      if (generatedDocument) {
        const response = await apiService.analyzeClause({
          documentId: generatedDocument.documentId,
          clauseId: clause.id,
          clauseText: clause.text,
          documentType: generatedDocument.documentType
        });
        const updatedClause = { ...clause, risks: response.risks, missingClauses: response.missingClauses };
        setSelectedClause(updatedClause);
        setGeneratedDocument(prev => prev ? {
          ...prev,
          clauses: prev.clauses.map(c => c.id === clause.id ? updatedClause : c)
        } : null);
      }
    } catch (err) {
      setError("Clause analysis failed.");
    } finally {
      setLoadingAnalysis(false);
    }
  }, [generatedDocument]);

  const handleReviewClause = useCallback(async (clause: Clause) => {
    setError(null);
    setLoadingReview(true);
    try {
      const response = await apiService.reviewClause({ clauseText: clause.text });
      const updatedClause = { ...clause, review: response };
      setSelectedClause(updatedClause);
      setGeneratedDocument(prev => prev ? {
        ...prev,
        clauses: prev.clauses.map(c => c.id === clause.id ? updatedClause : c)
      } : null);
    } catch (err) {
      setError("Clause review failed.");
    } finally {
      setLoadingReview(false);
    }
  }, []);

  const handleStandardizeClause = useCallback(async (clause: Clause) => {
    setError(null);
    setLoadingStandardization(true);
    try {
      const response = await apiService.standardizeClause({ clauseText: clause.text });
      const updatedClause = { ...clause, standardizedText: response.normalizedClauseText };
      setSelectedClause(updatedClause);
      setGeneratedDocument(prev => prev ? {
        ...prev,
        clauses: prev.clauses.map(c => c.id === clause.id ? updatedClause : c)
      } : null);
    } catch (err) {
      setError("Clause standardization failed.");
    } finally {
      setLoadingStandardization(false);
    }
  }, []);

  const handleApplyStandardizedText = useCallback((clause: Clause, text: string) => {
    setGeneratedDocument(prev => {
      if (!prev) return null;
      const updatedClauses = prev.clauses.map(c => c.id === clause.id ? { ...c, text: text, standardizedText: undefined } : c);
      const newFullText = updatedClauses.map(c => `${c.heading}\n${c.text}`).join('\n\n');
      return {
        ...prev,
        clauses: updatedClauses,
        fullText: newFullText
      };
    });
    setSelectedClause(prev => prev ? { ...prev, text: text, standardizedText: undefined, explanation: undefined, risks: undefined, review: undefined } : null);
  }, []);

  const handleRegenerateClause = useCallback(async (clause: Clause, prompt: string) => {
    setError(null);
    setLoadingRegeneration(true);
    try {
      if (generatedDocument) {
        const response = await apiService.regenerateClause({
          documentId: generatedDocument.documentId,
          clauseId: clause.id,
          originalClauseText: clause.text,
          documentType: generatedDocument.documentType,
          prompt: prompt
        });

        const newText = response.newClauseText;

        setGeneratedDocument(prev => {
          if (!prev) return null;
          const updatedClauses = prev.clauses.map(c => c.id === clause.id ? { ...c, text: newText } : c);
          const newFullText = updatedClauses.map(c => `${c.heading}\n${c.text}`).join('\n\n');
          return {
            ...prev,
            clauses: updatedClauses,
            fullText: newFullText
          };
        });

        setSelectedClause(prev => prev ? { ...prev, text: newText, explanation: undefined, risks: undefined, review: undefined, standardizedText: undefined } : null);
      }
    } catch (err) {
      setError("Regeneration failed.");
    } finally {
      setLoadingRegeneration(false);
    }
  }, [generatedDocument]);

  const handleCompareClauses = useCallback(async (originalClause: Clause, regeneratedClause: string) => {
    setError(null);
    try {
      // Use the comparison service to analyze differences
      const result = await compareClauses(originalClause.text, regeneratedClause);
      return result;
    } catch (err) {
      setError("Clause comparison failed.");
      console.error("Error comparing clauses:", err);
      throw err;
    }
  }, []);

  const handleGetCitationSuggestions = useCallback(async (documentType: string, documentText: string) => {
    setError(null);
    try {
      // Use the citation service to get legal grounding for suggestions
      const result = await getCitationSuggestions(documentType, documentText);
      return result;
    } catch (err) {
      setError("Citation suggestions failed.");
      console.error("Error getting citation suggestions:", err);
      throw err;
    }
  }, []);

  const mainPadding = selectedClause ? 'pr-[400px]' : 'pr-0';

  // Global status for long-running operations (accessible via aria-live)
  const globalStatus = loadingGeneration ? 'Generating document...' : loadingDocumentAnalysis ? 'Running document analysis...' : loadingConflicts ? 'Detecting conflicts...' : loadingOverallRiskAssessment ? 'Assessing overall risk...' : null;

  const handleCancelOperation = React.useCallback(() => {
    setError('Operation cancelled by user');
    setLoadingGeneration(false);
    setLoadingExplanation(false);
    setLoadingAnalysis(false);
    setLoadingReview(false);
    setLoadingStandardization(false);
    setLoadingDocumentAnalysis(false);
    setLoadingConflicts(false);
    setLoadingRegeneration(false);
    setLoadingOverallRiskAssessment(false);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-40 w-full header-plain px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-md overflow-hidden flex items-center justify-center border border-gray-100 bg-white">
            <img src="/logo1.png" alt="LegalDraftAI logo" className="w-12 h-12 lg:w-16 lg:h-16 object-contain" />
          </div>
          <div className="leading-tight -mt-0.5">
            <h1 className="text-lg lg:text-xl font-semibold text-slate-900 tracking-tight">LegalDraftAI</h1>
            <p className="text-[11px] text-muted">AI-assisted legal drafting for modern teams</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" onClick={(e) => { e.preventDefault(); scrollToSection('home-section'); }} className="text-sm text-slate-700 hover:text-indigo-600 transition-colors font-medium cursor-pointer">Home</a>
            <a href="#" onClick={(e) => { e.preventDefault(); scrollToSection('generate-document-section'); }} className="text-sm text-slate-700 hover:text-indigo-600 transition-colors font-medium cursor-pointer">Generate Document</a>
            <a href="#" onClick={(e) => { e.preventDefault(); scrollToSection('benefits-section'); }} className="text-sm text-slate-700 hover:text-indigo-600 transition-colors font-medium cursor-pointer">Benefits</a>
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted hidden md:inline-block">Grounding: Indian Legal Standards v2.1</span>
          </div>
        </div>
      </header>

      {globalStatus && (
        <div role="status" aria-live="polite" className="w-full bg-gray-50 border-t border-gray-100 text-sm text-gray-700 py-2 px-6 flex items-center gap-4">
          <svg className="w-4 h-4 text-gray-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
          <span>{globalStatus}</span>
          <button onClick={handleCancelOperation} className="ml-auto text-xs text-rose-600">Cancel</button>
        </div>
      )}

          <div id="home-section">
        {/* Enterprise hero */}
        <Hero onPrimaryClick={() => {}} onSecondaryClick={() => { /* TODO: open features */ }} loading={loadingGeneration} />
      </div>

      <main id="generate-document-section" className={`scroll-mt-20 flex-1 p-8 transition-all duration-500 ease-in-out ${mainPadding}`}>
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Column */}
            <div id="document-form-section" className="lg:col-span-4 space-y-6">
              <div className="relative bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-xl overflow-hidden group">
                {/* Animated gradient border */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-indigo-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute inset-0 rounded-2xl shadow-[inset_0_0_20px_-10px_rgba(99,102,241,0.2)]"></div>
                <div className="relative z-10">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                   <svg className={`w-4 h-4 ${selectedDocumentType === 'NDA' ? 'text-blue-600' : selectedDocumentType === 'EMPLOYMENT_AGREEMENT' ? 'text-green-600' : selectedDocumentType === 'RENTAL_AGREEMENT' ? 'text-purple-600' : 'text-indigo-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     {selectedDocumentType === 'NDA' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />}
                     {selectedDocumentType === 'EMPLOYMENT_AGREEMENT' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />}
                     {selectedDocumentType === 'RENTAL_AGREEMENT' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />}
                     {selectedDocumentType === 'LEGAL_NOTICE' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />}
                     {!selectedDocumentType && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />}
                   </svg>
                   {selectedDocumentType === 'NDA' ? 'Configure NDA' : selectedDocumentType === 'EMPLOYMENT_AGREEMENT' ? 'Configure Employment' : selectedDocumentType === 'RENTAL_AGREEMENT' ? 'Configure Rental' : selectedDocumentType === 'LEGAL_NOTICE' ? 'Configure Notice' : 'Configure Document'}
                </h2>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-muted">Quick Examples:</span>
                  <div className="flex gap-2 flex-wrap">
                    <button className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">NDA with vendor</button>
                    <button className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">Employment - contractor</button>
                    <button className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">Lease - short term</button>
                  </div>
                </div>
                {error && <Alert type="error" message={error} onClose={() => setError(null)} className="mb-4" />}
                <div className="mb-4">
                                <DocumentTypeSelector onSelect={setSelectedDocumentType} selectedType={selectedDocumentType} />
                                <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                                  <div 
                                    className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500 ease-in-out" 
                                    style={{ width: `${selectedDocumentType ? 25 : 10}%` }}
                                  ></div>
                                </div>
                              </div>
                <div className="space-y-4">
                  <FormInputs documentType={selectedDocumentType} params={generationParams} onChange={setGenerationParams} />
                </div>
                <button
                onClick={handleGenerateDocument}
                disabled={loadingGeneration}
                className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-indigo-500/40 focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:opacity-70 disabled:cursor-not-allowed relative overflow-hidden group"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loadingGeneration && (
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                  {loadingGeneration ? 'Forging Document...' : 'Generate Agreement'}
                </span>
                <span className="absolute inset-0 bg-gradient-to-r from-indigo-700 to-purple-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="absolute -inset-4 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out rounded-xl bg-white/10"></span>
              </button>
              
              {/* Reference Documents Upload */}
              <div className="mt-6">
                <label className="block text-sm font-bold text-slate-700 mb-2">Upload Reference Documents (optional)</label>
                <div 
                  className="relative border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center transition-all duration-300 hover:border-indigo-400 hover:bg-indigo-50/30 group cursor-pointer"
                  onClick={() => document.getElementById('reference-documents-input')?.click()}
                >
                  <input
                    id="reference-documents-input"
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.rtf,.odt"
                    onChange={(e) => {
                      if (e.target.files) {
                        setReferenceDocuments(Array.from(e.target.files));
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center group-hover:from-indigo-200 group-hover:to-purple-200 transition-all duration-300">
                      <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-slate-700">Click to upload documents</p>
                      <p className="text-sm text-slate-500 mt-1">or drag and drop files here</p>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">PDF, DOC, DOCX, TXT, RTF, ODT (Max 10MB each)</p>
                  </div>
                </div>
                {referenceDocuments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Array.from(referenceDocuments).map((file: File, index) => (
                      <div key={index} className="flex items-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="truncate max-w-[120px]">{file.name}</span>
                        <span className="text-xs opacity-70">{(file.size / 1024 / 1024).toFixed(2)}MB</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
                </div>
              </div>
            </div>



            {/* Document Column */}
            <div className="lg:col-span-8">
              <GeneratedDocumentDisplay
                document={generatedDocument}
                onClauseSelect={handleSelectClause}
                selectedClauseId={selectedClause?.id || null}
                loading={loadingGeneration}
                onAnalyzeDocument={handleAnalyzeDocumentOverall}
                loadingAnalysis={loadingDocumentAnalysis}
                onDetectConflicts={handleDetectConflictsOverall}
                loadingConflicts={loadingConflicts}
                onAssessOverallRisk={handleAssessOverallRisk}
                loadingOverallRiskAssessment={loadingOverallRiskAssessment}
                onGetCitationSuggestions={handleGetCitationSuggestions}
                loadingCitationSuggestions={loadingCitationSuggestions}
              />
            </div>


          </div>
        </div>
      </main>

      {selectedClause && (
        <ClauseDetailsPanel
          clause={selectedClause}
          onExplainClause={handleExplainClause}
          onAnalyzeClause={handleAnalyzeClause}
          onReviewClause={handleReviewClause}
          onStandardizeClause={handleStandardizeClause}
          onApplyStandardizedText={handleApplyStandardizedText}
          onRegenerateClause={handleRegenerateClause}
          onCompareClauses={handleCompareClauses}
          explaining={loadingExplanation}
          analyzing={loadingAnalysis}
          reviewing={loadingReview}
          standardizing={loadingStandardization}
          regenerating={loadingRegeneration}
          onClose={() => setSelectedClause(null)}
        />
      )}

  {/* Benefits Footer Section */}
      <div id="benefits-section" className="scroll-mt-20 mt-12 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100/30 shadow-sm animate-fade-in-up relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-purple-200/30 rounded-full blur-xl animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-24 h-24 bg-indigo-200/40 rounded-full blur-xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-20 left-1/3 w-28 h-28 bg-blue-200/30 rounded-full blur-xl animate-blob animation-delay-4000"></div>
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          Why Choose LegalDraftAI?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-white/20 animate-fade-in-up animation-delay-200">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center text-emerald-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-1">AI-Powered Precision</h4>
                <p className="text-sm text-slate-600">Our advanced AI analyzes legal precedents and ensures compliance with current regulations.</p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-white/20 animate-fade-in-up animation-delay-400">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-indigo-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-1">Enterprise Security</h4>
                <p className="text-sm text-slate-600">Military-grade encryption keeps your sensitive legal documents completely secure.</p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-white/20 animate-fade-in-up animation-delay-600">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-amber-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-1">Instant Generation</h4>
                <p className="text-sm text-slate-600">Generate professional legal documents in seconds instead of hours or days.</p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-white/20 animate-fade-in-up animation-delay-800">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center text-purple-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-1">Expert Guidance</h4>
                <p className="text-sm text-slate-600">Get real-time explanations and recommendations from our legal AI experts.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Contact Section */}
      <div className="mt-12 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100/30 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-10 left-1/4 w-24 h-24 bg-purple-200/20 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-10 right-1/4 w-32 h-32 bg-indigo-200/20 rounded-full blur-xl animate-pulse animation-delay-2000"></div>
        </div>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Connect with Our Legal Team</h3>
            <p className="text-slate-600 max-w-2xl mx-auto">Reach out to our experienced lawyers for personalized assistance with your legal matters.</p>
          </div>
          
          <form onSubmit={handleSubmitContactForm} className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                <input 
                  type="text" 
                  id="name" 
                  name="name"
                  value={contactFormData.name}
                  onChange={handleContactInputChange}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-colors"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                <input 
                  type="email" 
                  id="email" 
                  name="email"
                  value={contactFormData.email}
                  onChange={handleContactInputChange}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-colors"
                  placeholder="Enter your email address"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-bold text-slate-700 mb-2">Phone Number</label>
                <input 
                  type="tel" 
                  id="phone" 
                  name="phone"
                  value={contactFormData.phone}
                  onChange={handleContactInputChange}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-colors"
                  placeholder="Enter your phone number"
                />
              </div>
              <div>
                <label htmlFor="service" className="block text-sm font-bold text-slate-700 mb-2">Service Interest</label>
                <select 
                  id="service" 
                  name="service"
                  value={contactFormData.service}
                  onChange={handleContactInputChange}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-colors"
                >
                  <option value="">Select a service</option>
                  <option value="nda">NDA Review & Drafting</option>
                  <option value="employment">Employment Agreement</option>
                  <option value="rental">Rental Agreement</option>
                  <option value="legal-notice">Legal Notice</option>
                  <option value="other">Other Legal Matter</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="message" className="block text-sm font-bold text-slate-700 mb-2">Your Legal Inquiry</label>
                <textarea 
                  id="message" 
                  name="message"
                  value={contactFormData.message}
                  onChange={handleContactInputChange}
                  rows={5}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 transition-colors resize-none"
                  placeholder="Describe your legal matter in detail..."
                ></textarea>
              </div>
            </div>
            <div className="mt-6 text-center">
              <button 
                type="submit" 
                className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/40 focus:outline-none focus:ring-4 focus:ring-indigo-500/30"
              >
                Connect with a Lawyer
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <div className="mt-8 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white animate-fade-in-up animation-delay-1000 relative overflow-hidden">
        {/* Animated background elements for testimonial section */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-1/4 left-1/4 w-20 h-20 bg-indigo-500/10 rounded-full blur-lg animate-pulse"></div>
          <div className="absolute bottom-1/3 right-1/5 w-16 h-16 bg-purple-500/10 rounded-full blur-lg animate-pulse animation-delay-2000"></div>
        </div>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-xl bg-indigo-500/20">
            <svg className="w-8 h-8 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-2">Trusted by Legal Professionals</h4>
            <p className="text-slate-300 mb-3">Join thousands of lawyers and businesses who save countless hours with our platform.</p>
            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461c.969 0 1.371-1.24.588-1.81l-1.07-3.292z" />
                  </svg>
                  <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461c.969 0 1.371-1.24.588-1.81l-1.07-3.292z" />
                  </svg>
                  <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461c.969 0 1.371-1.24.588-1.81l-1.07-3.292z" />
                  </svg>
                  <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461c.969 0 1.371-1.24.588-1.81l-1.07-3.292z" />
                  </svg>
                  <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461c.969 0 1.371-1.24.588-1.81l-1.07-3.292z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-slate-300">4.9/5 from 2,847 reviews</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Company Footer */}
      <footer className="mt-0 bg-gradient-to-r from-slate-900 to-slate-800 text-slate-300 pt-12 pb-8 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            
            {/* Company Info */}
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white">LegalDraftAI</h3>
              </div>
              <p className="text-slate-400 max-w-md mb-4">
                Empowering legal professionals with AI-powered document generation and analysis tools.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-slate-400 hover:text-white transition-colors">
                  <span className="sr-only">Twitter</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-slate-400 hover:text-white transition-colors">
                  <span className="sr-only">LinkedIn</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
                <a href="#" className="text-slate-400 hover:text-white transition-colors">
                  <span className="sr-only">GitHub</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                </a>
              </div>
            </div>
            
            {/* Solutions */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Solutions</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Contract Generation</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Legal Review</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Compliance Check</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Document Analysis</a></li>
              </ul>
            </div>
            
            {/* Support */}
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Help Center</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Contact Us</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Privacy Policy</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          {/* Bottom Footer */}
          <div className="pt-8 mt-8 border-t border-slate-700 text-center text-sm text-slate-500">
            <p>&copy; 2024 LegalDraftAI. All rights reserved. | AI-powered legal document solutions</p>
          </div>
        </div>
      </footer>
      
      {/* Contact Form Submission Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all duration-300 scale-95 animate-in fade-in zoom-in">
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Request Received!</h3>
              <p className="text-slate-600 mb-6">
                Thank you for contacting our legal team. We'll reach out to you within 24 hours.
              </p>
              <button
                onClick={() => setShowContactModal(false)}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/40 focus:outline-none focus:ring-4 focus:ring-indigo-500/30"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  
  );
}

export default App;