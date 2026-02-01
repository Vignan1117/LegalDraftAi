import { localAIService } from "./localAIService";
import {
  DocumentGenerationResponse,
  ClauseExplanationRequest,
  ClauseExplanationResponse,
  DocumentAnalysisRequest,
  DocumentAnalysisResponse,
  ConflictDetectionRequest,
  ConflictDetectionResponse,
  ClauseRegenerationRequest,
  ClauseRegenerationResponse,
  ClauseAnalysisRequest,
  ClauseAnalysisResponse,
  ClauseReviewRequest,
  ClauseReviewResponse,
  ClauseStandardizationRequest,
  ClauseStandardizationResponse,
  OverallRiskAssessmentRequest,
  OverallRiskAssessmentResponse,
} from "../types";


export const apiService = {
  // ================================
  // DOCUMENT GENERATION
  // ================================
  async generateDocument(params: any): Promise<DocumentGenerationResponse> {
    return localAIService.generateDocument(params.documentType, params);
  },

  // ================================
  // CLAUSE EXPLANATION
  // ================================
  async explainClause(
    request: ClauseExplanationRequest
  ): Promise<ClauseExplanationResponse> {
    const clause = {
      id: request.clauseId,
      heading: '',
      text: request.clauseText
    };
    return localAIService.explainClause(clause);
  },

  // ================================
  // FULL DOCUMENT ANALYSIS
  // ================================
  async analyzeDocument(
    request: DocumentAnalysisRequest
  ): Promise<DocumentAnalysisResponse> {
    const data = await localAIService.analyzeDocument(request.fullText);
    return { ...data, documentId: request.documentId };
  },

  // ================================
  // CONFLICT DETECTION
  // ================================
  async detectConflicts(
    request: ConflictDetectionRequest
  ): Promise<ConflictDetectionResponse> {
    const data = await localAIService.detectConflicts(request.fullText);
    return { ...data, documentId: request.documentId };
  },

  // ================================
  // CLAUSE REGENERATION
  // ================================
  async regenerateClause(
    request: ClauseRegenerationRequest
  ): Promise<ClauseRegenerationResponse> {
    const clause = {
      id: request.clauseId,
      heading: '',
      text: request.originalClauseText
    };
    return localAIService.regenerateClause(clause, request.prompt);
  },

  // ================================
  // CLAUSE ANALYSIS
  // ================================
  async analyzeClause(request: ClauseAnalysisRequest): Promise<ClauseAnalysisResponse> {
    const clause = {
      id: request.clauseId,
      heading: '',
      text: request.clauseText
    };
    const data = await localAIService.analyzeClause(clause);
    return { ...data, clauseId: request.clauseId };
  },

  // ================================
  // CLAUSE REVIEW
  // ================================
  async reviewClause(request: ClauseReviewRequest): Promise<ClauseReviewResponse> {
    const clause = {
      id: '',
      heading: '',
      text: request.clauseText
    };
    return localAIService.reviewClause(clause);
  },

  // ================================
  // CLAUSE STANDARDIZATION
  // ================================
  async standardizeClause(request: ClauseStandardizationRequest): Promise<ClauseStandardizationResponse> {
    const clause = {
      id: '',
      heading: '',
      text: request.clauseText
    };
    return localAIService.standardizeClause(clause);
  },

  // ================================
  // OVERALL RISK ASSESSMENT
  // ================================
  async assessOverallRisk(request: OverallRiskAssessmentRequest): Promise<OverallRiskAssessmentResponse> {
    const data = await localAIService.assessOverallRisk(request.fullText);
    return { ...data, documentId: request.documentId };
  },
};
