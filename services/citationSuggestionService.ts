interface Suggestion {
  issue: string;
  reason: string;
  legalGrounding: string;
}

interface CitationSuggestionResult {
  suggestions: Suggestion[];
}

/**
 * Provides citation-backed suggestions for legal documents
 */
export const getCitationSuggestions = async (
  documentType: string,
  documentText: string
): Promise<CitationSuggestionResult> => {
  // Define common legal principles by document type
  const legalPrinciples: Record<string, { [key: string]: string }> = {
    NDA: {
      'confidentiality_duration': 'Standard NDA practice requires a clear confidentiality period to avoid disputes',
      'return_of_materials': 'Indian Contract Act principles suggest clear provisions for return/destruction of confidential materials',
      'exceptions_clause': 'Standard practice includes exceptions for publicly available information, independently developed information, etc.',
      'governing_law': 'Indian Contract Act requires clear provisions for governing law and jurisdiction',
      'remedies_for_breach': 'Equitable remedies under Specific Relief Act may be necessary for breach of confidentiality',
      'non_solicitation': 'Standard NDA practice includes non-solicitation provisions to protect business interests',
      'survival_clause': 'Standard contract practice includes survival of confidentiality obligations post-termination'
    },
    'Employment Agreement': {
      'confidentiality_obligations': 'Duty of confidentiality under Indian Contract Act applies to employee-employer relationships',
      'intellectual_property_assignment': 'IP ownership transfer provisions are standard in employment contracts',
      'non_compete_restrictions': 'Post-employment restrictions must be reasonable under Indian Contract Act',
      'termination_procedures': 'Clear termination procedures align with Indian Contract Act principles',
      'severability_clause': 'Severability provisions ensure enforceability of remaining contract terms',
      'work_for_hire': 'Copyright assignment for work-made-for-hire situations under Indian Copyright Act'
    },
    'Rental Agreement': {
      'security_deposit_limit': 'Local rental laws often specify maximum security deposit limits',
      'maintenance_responsibilities': 'Transfer of possession under Transfer of Property Act implies certain obligations',
      'subletting_permissions': 'Right to sublet is governed by specific contractual terms under TP Act',
      'rent_review_provisions': 'Standard tenancy practice includes periodic rent review mechanisms',
      'utilities_allocation': 'Clear allocation of utilities responsibility prevents future disputes',
      'entry_rights': 'Right of entry for repairs must comply with local tenancy laws'
    },
    'Legal Notice': {
      'acknowledgment_receipt': 'Receipt confirmation strengthens legal standing of the notice',
      'specific_performance': 'Notice serves as condition precedent for specific performance claims',
      'timeframe_for_response': 'Reasonable timeframe for response aligns with principles of natural justice',
      'clear_demand_statement': 'Specific demand with clear timeline strengthens legal position',
      'jurisdiction_clauses': 'Proper jurisdiction ensures enforceability of legal demands'
    }
  };

  // Identify issues based on document type and text content
  const suggestions: Suggestion[] = [];
  
  if (documentType && legalPrinciples[documentType]) {
    const principles = legalPrinciples[documentType];
    const lowerText = documentText.toLowerCase();
    
    // Check for missing elements based on document type
    switch(documentType) {
      case 'NDA':
        if (!lowerText.includes('duration') && !lowerText.includes('period') && !lowerText.includes('expire')) {
          suggestions.push({
            issue: 'Missing confidentiality duration clause',
            reason: 'Without a defined duration, confidentiality obligations may become ambiguous',
            legalGrounding: principles['confidentiality_duration']
          });
        }
        
        if (!lowerText.includes('return') && !lowerText.includes('destroy') && !lowerText.includes('materials')) {
          suggestions.push({
            issue: 'Missing return of materials clause',
            reason: 'Without clear provisions for return or destruction of confidential materials, obligations remain indefinite',
            legalGrounding: principles['return_of_materials']
          });
        }
        
        if (!lowerText.includes('public') && !lowerText.includes('independently') && !lowerText.includes('exception')) {
          suggestions.push({
            issue: 'Missing exceptions clause',
            reason: 'Standard exceptions for publicly known or independently developed information are absent',
            legalGrounding: principles['exceptions_clause']
          });
        }
        
        if (!lowerText.includes('govern') && !lowerText.includes('jurisdiction') && !lowerText.includes('court')) {
          suggestions.push({
            issue: 'Missing governing law clause',
            reason: 'Without clear governing law and jurisdiction, dispute resolution becomes complex',
            legalGrounding: principles['governing_law']
          });
        }
        
        if (!lowerText.includes('remedies') && !lowerText.includes('injunction') && !lowerText.includes('equitable')) {
          suggestions.push({
            issue: 'Missing remedies for breach clause',
            reason: 'Without clear remedy provisions, enforcement of confidentiality obligations is uncertain',
            legalGrounding: principles['remedies_for_breach']
          });
        }
        break;
        
      case 'Employment Agreement':
        if (!lowerText.includes('confidential') && !lowerText.includes('proprietary') && !lowerText.includes('secret')) {
          suggestions.push({
            issue: 'Missing confidentiality obligations',
            reason: 'Employee confidentiality duties are not clearly defined',
            legalGrounding: principles['confidentiality_obligations']
          });
        }
        
        if (!lowerText.includes('intellectual') && !lowerText.includes('ownership') && !lowerText.includes('assign')) {
          suggestions.push({
            issue: 'Missing intellectual property assignment',
            reason: 'Ownership of work product is not clearly assigned to employer',
            legalGrounding: principles['intellectual_property_assignment']
          });
        }
        
        if (!lowerText.includes('compete') && !lowerText.includes('competing') && !lowerText.includes('compete')) {
          suggestions.push({
            issue: 'Missing non-compete restrictions',
            reason: 'Post-employment competitive activity limitations are not defined',
            legalGrounding: principles['non_compete_restrictions']
          });
        }
        
        if (!lowerText.includes('terminate') && !lowerText.includes('termination') && !lowerText.includes('resign')) {
          suggestions.push({
            issue: 'Missing termination procedures',
            reason: 'Process for ending employment relationship is not clearly outlined',
            legalGrounding: principles['termination_procedures']
          });
        }
        break;
        
      case 'Rental Agreement':
        if (!lowerText.includes('deposit') && !lowerText.includes('security') && !lowerText.includes('refund')) {
          suggestions.push({
            issue: 'Missing security deposit provisions',
            reason: 'Security deposit amount and refund procedures are not defined',
            legalGrounding: principles['security_deposit_limit']
          });
        }
        
        if (!lowerText.includes('maintain') && !lowerText.includes('repair') && !lowerText.includes('responsib')) {
          suggestions.push({
            issue: 'Missing maintenance responsibilities',
            reason: 'Responsibilities for property upkeep are not clearly allocated',
            legalGrounding: principles['maintenance_responsibilities']
          });
        }
        
        if (!lowerText.includes('sublet') && !lowerText.includes('assign') && !lowerText.includes('transfer')) {
          suggestions.push({
            issue: 'Missing subletting permissions',
            reason: 'Rights and restrictions regarding property transfer/subletting are undefined',
            legalGrounding: principles['subletting_permissions']
          });
        }
        break;
        
      case 'Legal Notice':
        if (!lowerText.includes('acknowledgment') && !lowerText.includes('receipt') && !lowerText.includes('confirm')) {
          suggestions.push({
            issue: 'Missing acknowledgment receipt mechanism',
            reason: 'No provision for confirming receipt of the notice',
            legalGrounding: principles['acknowledgment_receipt']
          });
        }
        
        if (!lowerText.includes('timeframe') && !lowerText.includes('deadline') && !lowerText.includes('within')) {
          suggestions.push({
            issue: 'Missing timeframe for response',
            reason: 'No clear deadline for recipient to respond to the notice',
            legalGrounding: principles['timeframe_for_response']
          });
        }
        
        if (!lowerText.includes('demand') && !lowerText.includes('require') && !lowerText.includes('obligation')) {
          suggestions.push({
            issue: 'Unclear demand statement',
            reason: 'The specific demand or requirement is not clearly articulated',
            legalGrounding: principles['clear_demand_statement']
          });
        }
        break;
    }
  }
  
  // If no specific suggestions found, return a neutral result
  if (suggestions.length === 0) {
    return {
      suggestions: []
    };
  }
  
  return {
    suggestions
  };
};