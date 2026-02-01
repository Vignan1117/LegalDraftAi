
import React from 'react';
import {
  FormInputsProps,
  DocumentType,
  NDAGenerationParams,
  EmploymentAgreementParams,
  RentalAgreementParams,
  LegalNoticeParams,
  AllDocumentParams,
} from '../types';

// Generic input component to reduce repetition
interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  type?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}

const InputField: React.FC<InputFieldProps> = ({ label, id, type = 'text', value, onChange, ...rest }) => (
  <div className="relative mb-6 group">
    <input
      type={type}
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      className="peer w-full p-4 pt-10 pb-2 bg-transparent border-0 border-b border-gray-300 focus:outline-none focus:ring-0 focus:border-indigo-600 text-gray-900 transition-all duration-300 relative"
      {...rest}
    />
    <label 
      htmlFor={id}
      className="absolute left-0 top-3 text-gray-500 peer-focus:top-1 peer-focus:text-indigo-600 peer-focus:text-sm transition-all duration-300 pointer-events-none text-sm"
    >
      {label}
    </label>
    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 peer-focus:w-full"></div>
    <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 transition-opacity duration-300 peer-focus:opacity-100"></div>
  </div>
);

// Generic Textarea component
interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  id: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
}

const TextareaField: React.FC<TextareaFieldProps> = ({ label, id, value, onChange, ...rest }) => (
  <div className="relative mb-6 group">
    <textarea
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      rows={rest.rows || 3}
      className="peer w-full p-4 pt-10 pb-2 bg-transparent border-0 border-b border-gray-300 focus:outline-none focus:ring-0 focus:border-indigo-600 text-gray-900 transition-all duration-300 resize-none relative"
      {...rest}
    />
    <label 
      htmlFor={id}
      className="absolute left-0 top-3 text-gray-500 peer-focus:top-1 peer-focus:text-indigo-600 peer-focus:text-sm transition-all duration-300 pointer-events-none text-sm"
    >
      {label}
    </label>
    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 peer-focus:w-full"></div>
    <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 transition-opacity duration-300 peer-focus:opacity-100"></div>
  </div>
);


const FormInputs: React.FC<FormInputsProps<AllDocumentParams>> = ({ documentType, params, onChange }) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    onChange({
      ...params,
      [name]: type === 'number' ? parseInt(value, 10) : value,
    } as AllDocumentParams); // Cast back to AllDocumentParams
  };

  // Generalized party change handler
  const handlePartyChange = (e: React.ChangeEvent<HTMLInputElement>, partyKey: string) => {
    const { value } = e.target;
    onChange({
      ...params,
      parties: {
        ...(params as any).parties, // Access parties dynamically
        [partyKey]: value,
      },
    } as AllDocumentParams); // Cast back to AllDocumentParams
  };

  const renderNDAInputs = (ndaParams: NDAGenerationParams) => (
    <>
      <TextareaField
        label="Purpose / Justification"
        id="purposeJustification"
        value={ndaParams.purposeJustification || ""}
        onChange={(e) => handleInputChange(e)}
        placeholder="Describe the purpose or justification for this document..."
      />
      <InputField
        label="Party A (Disclosing Party)"
        id="partyA"
        value={ndaParams.parties.partyA}
        onChange={(e) => handlePartyChange(e, 'partyA')}
        placeholder="e.g., InnovateCorp Pvt. Ltd."
      />
      <InputField
        label="Party B (Receiving Party)"
        id="partyB"
        value={ndaParams.parties.partyB}
        onChange={(e) => handlePartyChange(e, 'partyB')}
        placeholder="e.g., TechSolutions India"
      />
      <InputField
        label="Effective Date"
        id="effectiveDate"
        type="date"
        value={ndaParams.effectiveDate}
        onChange={handleInputChange}
      />
      <TextareaField
        label="Confidential Information Definition"
        id="confidentialInfoDefinition"
        value={ndaParams.confidentialInfoDefinition}
        onChange={handleInputChange}
        placeholder="e.g., business plans, customer lists, software code"
      />
      <InputField
        label="Term (in Months)"
        id="termMonths"
        type="number"
        value={ndaParams.termMonths}
        onChange={handleInputChange}
        min="1"
      />
    </>
  );

  const renderEmploymentAgreementInputs = (eaParams: EmploymentAgreementParams) => (
    <>
      <TextareaField
        label="Purpose / Justification"
        id="purposeJustification"
        value={eaParams.purposeJustification || ""}
        onChange={(e) => handleInputChange(e)}
        placeholder="Describe the purpose or justification for this document..."
      />
      <InputField
        label="Employer Name"
        id="employer"
        value={eaParams.parties.employer}
        onChange={(e) => handlePartyChange(e, 'employer')}
        placeholder="e.g., Global Solutions Inc."
      />
      <InputField
        label="Employee Name"
        id="employee"
        value={eaParams.parties.employee}
        onChange={(e) => handlePartyChange(e, 'employee')}
        placeholder="e.g., Priya Sharma"
      />
      <InputField
        label="Effective Date"
        id="effectiveDate"
        type="date"
        value={eaParams.effectiveDate}
        onChange={handleInputChange}
      />
      <InputField
        label="Job Title"
        id="jobTitle"
        value={eaParams.jobTitle}
        onChange={handleInputChange}
        placeholder="e.g., Software Engineer"
      />
      <InputField
        label="Start Date"
        id="startDate"
        type="date"
        value={eaParams.startDate}
        onChange={handleInputChange}
      />
      <InputField
        label="Salary (INR)"
        id="salary"
        type="number"
        value={eaParams.salary}
        onChange={handleInputChange}
        min="0"
      />
      <InputField
        label="Probation Period (Months)"
        id="probationPeriodMonths"
        type="number"
        value={eaParams.probationPeriodMonths}
        onChange={handleInputChange}
        min="0"
      />
    </>
  );

  const renderRentalAgreementInputs = (raParams: RentalAgreementParams) => (
    <>
      <TextareaField
        label="Purpose / Justification"
        id="purposeJustification"
        value={raParams.purposeJustification || ""}
        onChange={(e) => handleInputChange(e)}
        placeholder="Describe the purpose or justification for this document..."
      />
      <InputField
        label="Landlord Name"
        id="landlord"
        value={raParams.parties.landlord}
        onChange={(e) => handlePartyChange(e, 'landlord')}
        placeholder="e.g., Mr. Rajesh Kumar"
      />
      <InputField
        label="Tenant Name"
        id="tenant"
        value={raParams.parties.tenant}
        onChange={(e) => handlePartyChange(e, 'tenant')}
        placeholder="e.g., Ms. Anjali Singh"
      />
      <InputField
        label="Effective Date"
        id="effectiveDate"
        type="date"
        value={raParams.effectiveDate}
        onChange={handleInputChange}
      />
      <TextareaField
        label="Property Address"
        id="propertyAddress"
        value={raParams.propertyAddress}
        onChange={handleInputChange}
        placeholder="e.g., Apt 4B, Sky View Towers, Noida, UP"
      />
      <InputField
        label="Rent Amount (INR)"
        id="rentAmount"
        type="number"
        value={raParams.rentAmount}
        onChange={handleInputChange}
        min="0"
      />
      <InputField
        label="Security Deposit (INR)"
        id="depositAmount"
        type="number"
        value={raParams.depositAmount}
        onChange={handleInputChange}
        min="0"
      />
      <InputField
        label="Lease Term (Months)"
        id="leaseTermMonths"
        type="number"
        value={raParams.leaseTermMonths}
        onChange={handleInputChange}
        min="1"
      />
      <InputField
        label="Lease Start Date"
        id="startDate"
        type="date"
        value={raParams.startDate}
        onChange={handleInputChange}
      />
    </>
  );

  const renderLegalNoticeInputs = (lnParams: LegalNoticeParams) => (
    <>
      <TextareaField
        label="Purpose / Justification"
        id="purposeJustification"
        value={lnParams.purposeJustification || ""}
        onChange={(e) => handleInputChange(e)}
        placeholder="Describe the purpose or justification for this document..."
      />
      <InputField
        label="Sender Name"
        id="sender"
        value={lnParams.parties.sender}
        onChange={(e) => handlePartyChange(e, 'sender')}
        placeholder="e.g., Advocate J. K. Singh"
      />
      <InputField
        label="Recipient Name"
        id="recipient"
        value={lnParams.parties.recipient}
        onChange={(e) => handlePartyChange(e, 'recipient')}
        placeholder="e.g., Mr. Suresh Reddy"
      />
      <InputField
        label="Notice Date"
        id="effectiveDate" // Reusing effectiveDate for noticeDate
        type="date"
        value={lnParams.effectiveDate}
        onChange={handleInputChange}
      />
      <InputField
        label="Subject"
        id="subject"
        value={lnParams.subject}
        onChange={handleInputChange}
        placeholder="e.g., Demand for outstanding payment"
      />
      <TextareaField
        label="Issue Description"
        id="issueDescription"
        value={lnParams.issueDescription}
        onChange={handleInputChange}
        placeholder="e.g., Despite repeated reminders, an outstanding payment..."
      />
      <TextareaField
        label="Demand / Relief Sought"
        id="demand"
        value={lnParams.demand}
        onChange={handleInputChange}
        placeholder="e.g., Immediate payment of INR 50,000"
      />
      <InputField
        label="Response Days"
        id="responseDays"
        type="number"
        value={lnParams.responseDays}
        onChange={handleInputChange}
        min="1"
      />
    </>
  );

  switch (documentType) {
    case DocumentType.NDA:
      return renderNDAInputs(params as NDAGenerationParams);
    case DocumentType.EMPLOYMENT_AGREEMENT:
      return renderEmploymentAgreementInputs(params as EmploymentAgreementParams);
    case DocumentType.RENTAL_AGREEMENT:
      return renderRentalAgreementInputs(params as RentalAgreementParams);
    case DocumentType.LEGAL_NOTICE:
      return renderLegalNoticeInputs(params as LegalNoticeParams);
    default:
      return (
        <div className="text-center p-6 bg-gray-50 rounded-md border border-gray-200">
          <p className="text-gray-500">Select a document type to see its specific inputs.</p>
        </div>
      );
  }
};

export default FormInputs;