import { diffWords } from 'diff';
import { getCitationSuggestions } from './citationSuggestionService';

interface Change {
  type: 'Added' | 'Removed' | 'Modified';
  summary: string;
  impact: string;
}

interface ComparisonResult {
  changes: Change[];
  overallImpact: string;
}

/**
 * Compares two clauses and identifies legally significant changes
 */
export const compareClauses = async (originalClause: string, regeneratedClause: string): Promise<ComparisonResult> => {
  // Extract key terms and phrases that typically carry legal significance
  const legalKeywords = [
    'shall', 'must', 'may', 'will', 'should', 'obligation', 'right', 'liability', 
    'responsibility', 'require', 'comply', 'indemnify', 'terminate', 'breach',
    'limitation', 'restriction', 'condition', 'warranty', 'representation',
    'dispute', 'arbitration', 'govern', 'jurisdiction', 'time', 'period',
    'amount', 'fee', 'cost', 'payment', 'delivery', 'performance', 'standard',
    'risk', 'penalty', 'remedy', 'notice', 'deadline', 'consequence', 'effect'
  ];

  // Perform word-by-word comparison
  const diff = diffWords(originalClause, regeneratedClause);

  const changes: Change[] = [];
  let addedText = '';
  let removedText = '';

  diff.forEach((part) => {
    if (part.added) {
      addedText += part.value;
    } else if (part.removed) {
      removedText += part.value;
    }
  });

  // Analyze added content
  if (addedText.trim()) {
    const addedTerms = legalKeywords.filter(keyword => 
      addedText.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (addedTerms.length > 0) {
      changes.push({
        type: 'Added',
        summary: `Added ${addedTerms.length} legal term(s): ${addedTerms.join(', ')}`,
        impact: 'Introduces new obligations, rights, or conditions that may affect the parties involved.'
      });
    } else {
      changes.push({
        type: 'Added',
        summary: 'Added new text',
        impact: 'Additional provisions that may affect the interpretation or enforceability of the clause.'
      });
    }
  }

  // Analyze removed content
  if (removedText.trim()) {
    const removedTerms = legalKeywords.filter(keyword => 
      removedText.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (removedTerms.length > 0) {
      changes.push({
        type: 'Removed',
        summary: `Removed ${removedTerms.length} legal term(s): ${removedTerms.join(', ')}`,
        impact: 'Removes certain obligations, rights, or conditions that were previously applicable.'
      });
    } else {
      changes.push({
        type: 'Removed',
        summary: 'Removed text',
        impact: 'Eliminates provisions that were previously part of the clause.'
      });
    }
  }

  // Check for modifications in numbers, amounts, or periods
  const numberPattern = /\b\d+\s*(?:days?|months?|years?|hours?|percent|%|₹|Rs\.?|\$|USD|EUR|GBP)?\b/gi;
  const originalNumbers = originalClause.match(numberPattern) || [];
  const regeneratedNumbers = regeneratedClause.match(numberPattern) || [];
  
  const numberChanges = findNumberDifferences(originalNumbers, regeneratedNumbers);
  if (numberChanges.length > 0) {
    numberChanges.forEach(change => {
      changes.push({
        type: 'Modified',
        summary: `Changed ${change.type}: ${change.oldValue} → ${change.newValue}`,
        impact: change.explanation
      });
    });
  }

  // Check for changes in key legal concepts
  const obligationChanges = detectObligationChanges(originalClause, regeneratedClause);
  if (obligationChanges.length > 0) {
    obligationChanges.forEach(change => {
      changes.push(change);
    });
  }

  // Check for risk-related changes
  const riskChanges = detectRiskChanges(originalClause, regeneratedClause);
  if (riskChanges.length > 0) {
    riskChanges.forEach(change => {
      changes.push(change);
    });
  }

  // Generate overall impact
  let overallImpact = 'No significant legal changes detected.';
  if (changes.length > 0) {
    const changeTypes = changes.map(c => c.type.toLowerCase()).filter((type, index, arr) => arr.indexOf(type) === index);
    const changeSummary = changeTypes.join(', ');
    overallImpact = `Detected ${changeTypes.length} type(s) of legal changes: ${changeSummary}. Review these changes carefully as they may affect rights and obligations.`;
  } else {
    overallImpact = 'No significant legal changes detected between the original and regenerated clauses.';
  }

  return {
    changes,
    overallImpact
  };
};

interface NumberChange {
  type: string;
  oldValue: string;
  newValue: string;
  explanation: string;
}

const findNumberDifferences = (originalNumbers: string[], regeneratedNumbers: string[]): NumberChange[] => {
  const changes: NumberChange[] = [];

  // Compare numbers in sequence
  const minLength = Math.min(originalNumbers.length, regeneratedNumbers.length);
  for (let i = 0; i < minLength; i++) {
    if (originalNumbers[i].toLowerCase() !== regeneratedNumbers[i].toLowerCase()) {
      // Determine the type of change
      const type = determineNumberType(originalNumbers[i], regeneratedNumbers[i]);
      const explanation = generateNumberChangeExplanation(type, originalNumbers[i], regeneratedNumbers[i]);
      
      changes.push({
        type,
        oldValue: originalNumbers[i],
        newValue: regeneratedNumbers[i],
        explanation
      });
    }
  }

  // Handle additional numbers in the regenerated clause
  if (regeneratedNumbers.length > originalNumbers.length) {
    for (let i = originalNumbers.length; i < regeneratedNumbers.length; i++) {
      const type = determineNumberType('', regeneratedNumbers[i]);
      const explanation = `Adds a new ${type.toLowerCase()} which may affect the terms of the agreement.`;
      
      changes.push({
        type: 'Value',
        oldValue: '',
        newValue: regeneratedNumbers[i],
        explanation
      });
    }
  }

  // Handle removed numbers
  if (originalNumbers.length > regeneratedNumbers.length) {
    for (let i = regeneratedNumbers.length; i < originalNumbers.length; i++) {
      const type = determineNumberType(originalNumbers[i], '');
      const explanation = `Removes a ${type.toLowerCase()} which may affect the terms of the agreement.`;
      
      changes.push({
        type: 'Value',
        oldValue: originalNumbers[i],
        newValue: '',
        explanation
      });
    }
  }

  return changes;
};

const determineNumberType = (oldVal: string, newVal: string): string => {
  const value = oldVal || newVal;
  if (/\b\d+\s*days?\b/i.test(value)) return 'Time Period';
  if (/\b\d+\s*months?\b/i.test(value)) return 'Time Period';
  if (/\b\d+\s*years?\b/i.test(value)) return 'Time Period';
  if (/\b\d+\s*hours?\b/i.test(value)) return 'Time Period';
  if (/\b\d+%|\b\d+\s*percent\b/i.test(value)) return 'Percentage';
  if (/\b\d+\.?\d*\s*(?:₹|Rs\.?|\$|USD|EUR|GBP)\b/i.test(value)) return 'Monetary Amount';
  return 'Value';
};

const generateNumberChangeExplanation = (type: string, oldValue: string, newValue: string): string => {
  switch (type) {
    case 'Time Period':
      return `Changes the ${type.toLowerCase()} from ${oldValue} to ${newValue}, which may affect deadlines, compliance requirements, or termination conditions.`;
    case 'Monetary Amount':
      return `Changes the ${type.toLowerCase()} from ${oldValue} to ${newValue}, which may affect financial obligations or compensation.`;
    case 'Percentage':
      return `Changes the ${type.toLowerCase()} from ${oldValue} to ${newValue}, which may affect liability limits, performance thresholds, or other proportional measures.`;
    default:
      return `Changes the ${type.toLowerCase()} from ${oldValue} to ${newValue}, which may affect the terms of the agreement.`;
  }
};

const detectObligationChanges = (original: string, regenerated: string): Change[] => {
  const changes: Change[] = [];
  
  // Look for changes in obligation-modifying words
  const obligationWords = ['shall', 'must', 'will', 'may', 'should'];
  const originalLower = original.toLowerCase();
  const regeneratedLower = regenerated.toLowerCase();
  
  obligationWords.forEach(word => {
    const origCount = (originalLower.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length;
    const newCount = (regeneratedLower.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length;
    
    if (origCount !== newCount) {
      const action = origCount > newCount ? 'Removed' : 'Added';
      const verb = origCount > newCount ? 'weakened' : 'strengthened';
      changes.push({
        type: action,
        summary: `${action} "${word}" obligation`,
        impact: `${action === 'Added' ? 'Adds' : 'Removes'} a binding obligation or permission, which ${verb} the legal commitment and significantly changes the rights and responsibilities of the parties involved.`
      });
    }
  });
  
  return changes;
};

const detectRiskChanges = (original: string, regenerated: string): Change[] => {
  const changes: Change[] = [];
  
  // Look for changes in risk-related terms
  const riskTerms = ['liability', 'indemnify', 'warranty', 'limitation', 'exclusion', 'exclusive', 'sole'];
  const originalLower = original.toLowerCase();
  const regeneratedLower = regenerated.toLowerCase();
  
  riskTerms.forEach(term => {
    const origCount = (originalLower.match(new RegExp(`\\b${term}\\b`, 'g')) || []).length;
    const newCount = (regeneratedLower.match(new RegExp(`\\b${term}\\b`, 'g')) || []).length;
    
    if (origCount !== newCount) {
      const action = origCount > newCount ? 'Removed' : 'Added';
      changes.push({
        type: action,
        summary: `${action} risk-related term "${term}"`,
        impact: `${action === 'Added' ? 'Introduces' : 'Removes'} provisions that affect legal risk exposure, which could impact financial or legal liability for the parties involved.`
      });
    }
  });
  
  return changes;
};