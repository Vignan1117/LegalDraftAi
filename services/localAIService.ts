import {
  DocumentGenerationResponse,
  ClauseExplanationResponse,
  DocumentAnalysisResponse,
  ConflictDetectionResponse,
  ClauseRegenerationResponse,
  ClauseAnalysisResponse,
  ClauseReviewResponse,
  ClauseStandardizationResponse,
  OverallRiskAssessmentResponse,
  DocumentType,
  Clause,
  ClauseRiskSeverity,
  RiskCategory,
  ReviewStatus
} from '../types';

/**
 * Local AI Service - Mock implementation for legal document generation and analysis
 * This simulates AI functionality without external API dependencies
 */
export class LocalAIService {
  /**
   * Generates a legal document based on the specified parameters
   */
  async generateDocument(documentType: DocumentType, params: any): Promise<DocumentGenerationResponse> {
    // Simulate processing delay
    await this.delay(800);

    // Generate document based on type
    switch(documentType) {
      case DocumentType.NDA:
        return this.generateNDADocument(params);
      case DocumentType.EMPLOYMENT_AGREEMENT:
        return this.generateEmploymentAgreement(params);
      case DocumentType.RENTAL_AGREEMENT:
        return this.generateRentalAgreement(params);
      case DocumentType.LEGAL_NOTICE:
        return this.generateLegalNotice(params);
      default:
        return this.generateGenericDocument(documentType, params);
    }
  }

  /**
   * Generates a sample NDA document
   */
  private generateNDADocument(params: any): DocumentGenerationResponse {
    const parties = params.parties || { partyA: 'Company A', partyB: 'Company B' };
    const effectiveDate = params.effectiveDate || new Date().toISOString().split('T')[0];
    const termMonths = params.termMonths || 12;
    const confidentialInfo = params.confidentialInfoDefinition || 'proprietary business information';

    const clauses: Clause[] = [
      {
        id: '1',
        heading: 'Purpose and Definition',
        text: `This Non-Disclosure Agreement ("Agreement") is entered into between ${parties.partyA} ("Disclosing Party") and ${parties.partyB} ("Receiving Party") on ${effectiveDate}. The purpose of this Agreement is to protect confidential and proprietary information disclosed by Disclosing Party to Receiving Party.`,
      },
      {
        id: '2',
        heading: 'Confidential Information',
        text: `Confidential Information includes, but is not limited to, ${confidentialInfo}. This includes all information marked as confidential or that would reasonably be considered confidential under the circumstances.`,
      },
      {
        id: '3',
        heading: 'Obligations of Receiving Party',
        text: `Receiving Party agrees to hold all Confidential Information in strict confidence and not to disclose such information to third parties without prior written consent from Disclosing Party.`,
      },
      {
        id: '4',
        heading: 'Term',
        text: `This Agreement shall remain in effect for ${termMonths} months from the effective date and shall survive termination for an additional 24 months.`,
      },
      {
        id: '5',
        heading: 'Remedies',
        text: `Receiving Party acknowledges that breach of this Agreement would cause irreparable harm to Disclosing Party, and therefore, Disclosing Party shall be entitled to seek injunctive relief without posting bond.`,
      }
    ];

    const fullText = clauses.map(clause => `${clause.heading}\n${clause.text}`).join('\n\n');

    return {
      documentId: `doc_${Date.now()}`,
      documentType: DocumentType.NDA,
      clauses,
      fullText,
      overallRisks: [
        {
          id: 'risk_1',
          description: 'Broad definition of confidential information may lead to disputes',
          severity: ClauseRiskSeverity.MEDIUM,
          recommendedAction: 'Narrow the definition to specific types of information'
        },
        {
          id: 'risk_2',
          description: 'No exceptions for independently developed information',
          severity: ClauseRiskSeverity.LOW,
          recommendedAction: 'Add exception for information independently developed by receiving party'
        }
      ],
      missingClauses: [
        {
          id: 'missing_1',
          name: 'Jurisdiction and Governing Law',
          reasonForInclusion: 'Essential for resolving disputes'
        },
        {
          id: 'missing_2',
          name: 'Return of Materials',
          reasonForInclusion: 'Specifies obligations upon agreement termination'
        }
      ]
    };
  }

  /**
   * Generates a sample employment agreement
   */
  private generateEmploymentAgreement(params: any): DocumentGenerationResponse {
    const parties = params.parties || { employer: 'Company', employee: 'Employee Name' };
    const effectiveDate = params.effectiveDate || new Date().toISOString().split('T')[0];
    const jobTitle = params.jobTitle || 'Position';
    const salary = params.salary || 500000;
    const startDate = params.startDate || new Date().toISOString().split('T')[0];
    const probationPeriod = params.probationPeriodMonths || 3;

    const clauses: Clause[] = [
      {
        id: '1',
        heading: 'Parties',
        text: `This Employment Agreement is made between ${parties.employer} ("Company") and ${parties.employee} ("Employee") as of ${effectiveDate}.`,
      },
      {
        id: '2',
        heading: 'Position and Duties',
        text: `Employee is employed in the position of ${jobTitle} and shall perform duties as assigned by Company. Employee agrees to devote full business time and attention to the performance of services.`,
      },
      {
        id: '3',
        heading: 'Compensation',
        text: `Employee shall receive an annual salary of Rs. ${salary.toLocaleString()} payable in accordance with Company's standard payroll practices.`,
      },
      {
        id: '4',
        heading: 'Start Date and Probation',
        text: `Employee's employment begins on ${startDate}. The initial ${probationPeriod}-month probationary period may result in termination without cause notice requirement.`,
      },
      {
        id: '5',
        heading: 'Confidentiality',
        text: `Employee acknowledges access to Company's confidential information and agrees to maintain confidentiality during and after employment.`,
      }
    ];

    const fullText = clauses.map(clause => `${clause.heading}\n${clause.text}`).join('\n\n');

    return {
      documentId: `doc_${Date.now()}`,
      documentType: DocumentType.EMPLOYMENT_AGREEMENT,
      clauses,
      fullText,
      overallRisks: [
        {
          id: 'risk_1',
          description: 'Lack of termination clause may create uncertainty',
          severity: ClauseRiskSeverity.HIGH,
          recommendedAction: 'Define grounds and procedures for termination'
        },
        {
          id: 'risk_2',
          description: 'No intellectual property assignment clause',
          severity: ClauseRiskSeverity.MEDIUM,
          recommendedAction: 'Include IP assignment for work-related inventions'
        }
      ],
      missingClauses: [
        {
          id: 'missing_1',
          name: 'Non-compete Clause',
          reasonForInclusion: 'Protects company interests post-employment'
        },
        {
          id: 'missing_2',
          name: 'Dispute Resolution',
          reasonForInclusion: 'Provides mechanism for resolving conflicts'
        }
      ]
    };
  }

  /**
   * Generates a sample rental agreement
   */
  private generateRentalAgreement(params: any): DocumentGenerationResponse {
    const parties = params.parties || { landlord: 'Landlord Name', tenant: 'Tenant Name' };
    const effectiveDate = params.effectiveDate || new Date().toISOString().split('T')[0];
    const rentAmount = params.rentAmount || 15000;
    const propertyAddress = params.propertyAddress || 'Property Address';
    const leaseTerm = params.leaseTermMonths || 12;

    const clauses: Clause[] = [
      {
        id: '1',
        heading: 'Parties',
        text: `This Rental Agreement is made between ${parties.landlord} ("Landlord") and ${parties.tenant} ("Tenant") for the property located at ${propertyAddress}.`,
      },
      {
        id: '2',
        heading: 'Lease Term',
        text: `This lease shall commence on ${effectiveDate} and continue for ${leaseTerm} months, unless terminated earlier in accordance with this Agreement.`,
      },
      {
        id: '3',
        heading: 'Rent Payment',
        text: `Tenant agrees to pay monthly rent of Rs. ${rentAmount.toLocaleString()} on or before the 5th day of each month. Late fees of 5% apply after 5 days.`,
      },
      {
        id: '4',
        heading: 'Security Deposit',
        text: `Tenant shall provide a security deposit of Rs. ${(rentAmount * 2).toLocaleString()} upon signing this Agreement.`,
      },
      {
        id: '5',
        heading: 'Maintenance and Repairs',
        text: `Landlord is responsible for structural repairs. Tenant is responsible for routine maintenance and damages caused by negligence.`,
      }
    ];

    const fullText = clauses.map(clause => `${clause.heading}\n${clause.text}`).join('\n\n');

    return {
      documentId: `doc_${Date.now()}`,
      documentType: DocumentType.RENTAL_AGREEMENT,
      clauses,
      fullText,
      overallRisks: [
        {
          id: 'risk_1',
          description: 'Vague maintenance responsibilities may cause disputes',
          severity: ClauseRiskSeverity.MEDIUM,
          recommendedAction: 'Specify exact responsibilities for each party'
        },
        {
          id: 'risk_2',
          description: 'No provision for rent escalation',
          severity: ClauseRiskSeverity.LOW,
          recommendedAction: 'Include rent adjustment terms'
        }
      ],
      missingClauses: [
        {
          id: 'missing_1',
          name: 'Entry Notice',
          reasonForInclusion: 'Defines landlord\'s right to enter property'
        },
        {
          id: 'missing_2',
          name: 'Subletting Provisions',
          reasonForInclusion: 'Controls tenant\'s right to sublet'
        }
      ]
    };
  }

  /**
   * Generates a sample legal notice
   */
  private generateLegalNotice(params: any): DocumentGenerationResponse {
    const recipient = params.recipient || 'Recipient Name';
    const sender = params.sender || 'Sender Name';
    const subject = params.subject || 'Legal Matter';
    const effectiveDate = params.effectiveDate || new Date().toISOString().split('T')[0];
    const noticeContent = params.noticeContent || 'Notice content';

    const clauses: Clause[] = [
      {
        id: '1',
        heading: 'Notice Recipient',
        text: `This legal notice is served to ${recipient} by ${sender} regarding ${subject}.`,
      },
      {
        id: '2',
        heading: 'Statement of Facts',
        text: `On ${effectiveDate}, the following occurred: ${noticeContent}. This notice serves to formally address the matter.`,
      },
      {
        id: '3',
        heading: 'Demands',
        text: `The recipient is hereby demanded to take corrective action within 30 days of receipt of this notice.`,
      },
      {
        id: '4',
        heading: 'Legal Consequences',
        text: `Failure to comply with the demands herein may result in legal proceedings without further notice.`,
      },
      {
        id: '5',
        heading: 'Delivery Method',
        text: `This notice is served via registered post, email, and personal delivery to ensure receipt.`,
      }
    ];

    const fullText = clauses.map(clause => `${clause.heading}\n${clause.text}`).join('\n\n');

    return {
      documentId: `doc_${Date.now()}`,
      documentType: DocumentType.LEGAL_NOTICE,
      clauses,
      fullText,
      overallRisks: [
        {
          id: 'risk_1',
          description: 'Timeframe for response may not align with legal requirements',
          severity: ClauseRiskSeverity.MEDIUM,
          recommendedAction: 'Verify applicable notice periods under local law'
        },
        {
          id: 'risk_2',
          description: 'No proof of service provisions',
          severity: ClauseRiskSeverity.LOW,
          recommendedAction: 'Include affidavit of service requirements'
        }
      ],
      missingClauses: [
        {
          id: 'missing_1',
          name: 'Governing Law',
          reasonForInclusion: 'Specifies applicable jurisdiction'
        },
        {
          id: 'missing_2',
          name: 'Counter-Notice Rights',
          reasonForInclusion: 'Allows recipient to respond to claims'
        }
      ]
    };
  }

  /**
   * Generates a generic document for unsupported types
   */
  private generateGenericDocument(documentType: DocumentType, params: any): DocumentGenerationResponse {
    const clauses: Clause[] = [
      {
        id: '1',
        heading: 'Agreement Overview',
        text: `This ${documentType} document outlines the terms and conditions between the parties involved. All parties agree to be bound by the terms herein.`,
      },
      {
        id: '2',
        heading: 'Parties Obligations',
        text: 'Each party agrees to fulfill their respective obligations as detailed in this agreement.',
      },
      {
        id: '3',
        heading: 'Term and Termination',
        text: 'This agreement remains in effect until fulfilled by all parties or terminated according to the specified conditions.',
      },
      {
        id: '4',
        heading: 'Governing Law',
        text: 'This agreement is governed by the laws of India and any disputes shall be resolved in the courts of jurisdiction.',
      },
      {
        id: '5',
        heading: 'General Provisions',
        text: 'This agreement constitutes the entire agreement between the parties and may only be modified in writing.',
      }
    ];

    const fullText = clauses.map(clause => `${clause.heading}\n${clause.text}`).join('\n\n');

    return {
      documentId: `doc_${Date.now()}`,
      documentType,
      clauses,
      fullText,
      overallRisks: [
        {
          id: 'risk_generic_1',
          description: 'Generic terms may not address specific requirements',
          severity: ClauseRiskSeverity.HIGH,
          recommendedAction: 'Customize terms to specific use case'
        }
      ],
      missingClauses: [
        {
          id: 'missing_generic_1',
          name: 'Specific Performance Terms',
          reasonForInclusion: 'Defines exact obligations for each party'
        }
      ]
    };
  }

  /**
   * Explains a legal clause in plain English
   */
  async explainClause(clause: Clause): Promise<ClauseExplanationResponse> {
    await this.delay(400);
    
    // Generate explanation based on clause content
    const explanation = `This clause defines ${this.extractKeyElements(clause.text)}. It establishes the rights and obligations of the parties regarding this specific aspect of the agreement.`;
    
    const keyTerms = this.extractKeyTerms(clause.text);
    const implications = [
      `Creates binding obligations for all parties`,
      `May carry legal consequences for non-compliance`,
      `Should be interpreted according to Indian legal precedents`
    ];
    
    return {
      clauseId: clause.id,
      explanation,
      keyTerms,
      implications
    };
  }

  /**
   * Analyzes a legal clause for risks and missing elements
   */
  async analyzeClause(clause: Clause): Promise<ClauseAnalysisResponse> {
    await this.delay(600);
    
    const risks = [
      {
        id: `risk_${Date.now()}_1`,
        description: 'Potential ambiguity in interpretation',
        severity: ClauseRiskSeverity.MEDIUM,
        recommendedAction: 'Clarify language to prevent disputes'
      },
      {
        id: `risk_${Date.now()}_2`,
        description: 'May conflict with other agreement terms',
        severity: ClauseRiskSeverity.LOW,
        recommendedAction: 'Cross-reference with other clauses'
      }
    ];
    
    const missingClauses = [
      {
        id: `missing_${Date.now()}_1`,
        name: 'Exception Provisions',
        reasonForInclusion: 'Provides necessary exceptions to general rule'
      }
    ];
    
    return {
      clauseId: clause.id,
      risks,
      missingClauses
    };
  }

  /**
   * Reviews a clause for legal soundness
   */
  async reviewClause(clause: Clause): Promise<ClauseReviewResponse> {
    await this.delay(500);
    
    // Determine status based on clause quality
    const status = Math.random() > 0.3 ? ReviewStatus.APPROVE : Math.random() > 0.5 ? ReviewStatus.NEEDS_REVISION : ReviewStatus.HIGH_RISK;
    
    const reasons = {
      [ReviewStatus.APPROVE]: 'Clause is well-structured and legally sound',
      [ReviewStatus.NEEDS_REVISION]: 'Requires clarification of certain terms',
      [ReviewStatus.HIGH_RISK]: 'Contains provisions that may create liability'
    };
    
    return {
      status,
      reason: reasons[status],
      reviewerNotes: 'This is a simulated review based on legal document patterns'
    };
  }

  /**
   * Standardizes a clause according to legal best practices
   */
  async standardizeClause(clause: Clause): Promise<ClauseStandardizationResponse> {
    await this.delay(500);
    
    // Create a standardized version
    const standardizedText = `WHEREAS, the parties wish to ${clause.text.toLowerCase().includes('agreement') ? 'establish terms' : 'define obligations'},\nNOW THEREFORE, the parties agree as follows:\n\n${clause.text}`;
    
    return {
      normalizedClauseText: standardizedText
    };
  }

  /**
   * Regenerates a clause based on user input
   */
  async regenerateClause(clause: Clause, prompt: string): Promise<ClauseRegenerationResponse> {
    await this.delay(700);
    
    // Simulate regeneration based on prompt
    const newClauseText = `${clause.text} In addition, and in response to the requested modification: ${prompt} This amendment shall be effective immediately upon acceptance by all parties.`;
    
    return {
      clauseId: clause.id,
      newClauseText,
      updatedClauses: []
    };
  }

  /**
   * Analyzes a full document for risks and missing elements
   */
  async analyzeDocument(fullText: string, documentId?: string): Promise<DocumentAnalysisResponse> {
    await this.delay(1000);
    
    const risks = [
      {
        id: 'doc_risk_1',
        description: 'Some clauses may overlap or conflict with each other',
        severity: ClauseRiskSeverity.MEDIUM,
        recommendedAction: 'Conduct a full conflict analysis'
      },
      {
        id: 'doc_risk_2',
        description: 'Missing specific termination conditions',
        severity: ClauseRiskSeverity.HIGH,
        recommendedAction: 'Add detailed termination clauses'
      }
    ];
    
    const missingClauses = [
      {
        id: 'doc_missing_1',
        name: 'Force Majeure',
        reasonForInclusion: 'Addresses unforeseeable events that prevent performance'
      },
      {
        id: 'doc_missing_2',
        name: 'Dispute Resolution',
        reasonForInclusion: 'Provides mechanism for resolving disagreements'
      }
    ];
    
    return {
      documentId: documentId || `doc_${Date.now()}`,
      risks,
      missingClauses
    };
  }

  /**
   * Detects conflicts between clauses in a document
   */
  async detectConflicts(fullText: string): Promise<ConflictDetectionResponse> {
    await this.delay(900);
    
    const conflicts = [
      {
        id: 'conflict_1',
        summary: 'Contradictory timeframes in different clauses',
        conflictingClauses: ['Clause 3', 'Clause 7'],
        explanation: 'Clause 3 requires action within 30 days while Clause 7 requires action within 15 days',
        riskLevel: ClauseRiskSeverity.HIGH
      }
    ];
    
    return {
      documentId: `doc_${Date.now()}`,
      conflicts
    };
  }

  /**
   * Assesses the overall risk of a document
   */
  async assessOverallRisk(fullText: string): Promise<OverallRiskAssessmentResponse> {
    await this.delay(800);
    
    // Generate a random risk score between 20-80
    const score = Math.floor(Math.random() * 60) + 20;
    
    let category = RiskCategory.LOW;
    if (score > 60) category = RiskCategory.HIGH;
    else if (score > 40) category = RiskCategory.MEDIUM;
    
    const topRiskFactors = [
      'Ambiguity in key terms',
      'Incomplete performance standards',
      'Limited liability protections'
    ];
    
    const executiveSummary = `This document presents a ${category.toLowerCase()} level of risk (${score}/100). The primary concerns include ${topRiskFactors[0]}, which could lead to disputes during execution. It is recommended to clarify key terms and add protective clauses before finalizing.`;
    
    return {
      documentId: `doc_${Date.now()}`,
      overallRiskAssessment: {
        score,
        category,
        topRiskFactors,
        executiveSummary
      }
    };
  }

  /**
   * Helper to simulate processing delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Helper to extract key terms from text
   */
  private extractKeyTerms(text: string): string[] {
    const terms: string[] = [];
    
    // Extract capitalized terms (potential legal terms)
    const capitalizedWords = text.match(/\b[A-Z]{2,}\b/g) || [];
    terms.push(...capitalizedWords.slice(0, 3));
    
    // Extract terms following "means" or "refers to"
    const definitionMatches = text.match(/([A-Za-z\s]+?)\s+(?:means|refers to|is defined as)\s+([A-Za-z\s]+)/gi) || [];
    if (definitionMatches.length > 0) {
      const termMatch = definitionMatches[0].match(/[A-Za-z\s]+?(?=\s+(?:means|refers to|is defined as))/i);
      if (termMatch) {
        terms.push(termMatch[0].trim());
      }
    }
    
    // Add default terms if we couldn't extract any
    if (terms.length === 0) {
      terms.push('Parties', 'Obligations', 'Termination');
    }
    
    return [...new Set(terms)]; // Remove duplicates
  }

  /**
   * Helper to extract key elements from text
   */
  private extractKeyElements(text: string): string {
    // Simple extraction of key concept
    if (text.toLowerCase().includes('confidential')) return 'confidential information protections';
    if (text.toLowerCase().includes('payment')) return 'financial obligations';
    if (text.toLowerCase().includes('term')) return 'duration and termination conditions';
    if (text.toLowerCase().includes('obligation')) return 'party responsibilities';
    return 'important legal provisions';
  }
}

// Export singleton instance
export const localAIService = new LocalAIService();