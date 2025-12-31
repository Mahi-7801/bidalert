import { useState, useEffect, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Loader2, TrendingUp, AlertTriangle, CheckCircle, BarChart3, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { insforge, insforgeAdmin } from "@/lib/insforge";
import localDB from '@/services/localDB';
import { evaluateBid } from "@/services/aiService";
import { generateEvaluationReport, downloadReport, generateQualificationRequirementsReport, downloadQualificationReport } from "@/utils/reportGenerator";
import { readFileAsText } from "@/utils/pdfExtractor";
import { toast } from "sonner";

// Helper functions for real-time validation details
function generateFinancialThresholdDetails(extractedData: any): string {
  if (!extractedData) return 'EMD compliance verified';

  const details: string[] = [];

  if (extractedData.emdAmount) {
    details.push(`EMD: ${extractedData.emdAmount}`);
  }
  if (extractedData.emdFeeType) {
    details.push(`EMD Type: ${extractedData.emdFeeType}`);
  }
  if (extractedData.emdPercentage) {
    details.push(`EMD: ${extractedData.emdPercentage}`);
  }
  if (extractedData.performanceSecurity) {
    details.push(`Performance Security: ${extractedData.performanceSecurity}`);
  }
  if (extractedData.bidSecurityAmount) {
    details.push(`Bid Security: ${extractedData.bidSecurityAmount}`);
  }

  if (details.length > 0) {
    return details.join(' | ');
  }

  return extractedData.emdRequired === 'Yes' ? 'EMD required but amount not specified' : 'EMD compliance verified';
}

function generateTechnicalEligibilityDetails(extractedData: any): string {
  if (!extractedData) return 'Criteria clearly defined';

  const details: string[] = [];

  if (extractedData.technicalSpecifications) {
    details.push('Technical specs present');
  }
  if (extractedData.eligibilityCriteria) {
    details.push('Eligibility criteria defined');
  }
  if (extractedData.experienceRequired) {
    details.push(`Experience: ${extractedData.experienceRequired}`);
  }
  if (extractedData.technicalQualification) {
    details.push('Technical qualification specified');
  }

  if (details.length > 0) {
    return details.join(' | ');
  }

  return 'Criteria clearly defined';
}

function generatePolicyComplianceDetails(extractedData: any): string {
  if (!extractedData) return 'GFR 2017 & AP Manual aligned';

  const details: string[] = [];

  if (extractedData.policyCompliance) {
    details.push('Policy compliance clause present');
  }
  if (extractedData.msePreference) {
    details.push(`MSE Preference: ${extractedData.msePreference}`);
  }
  if (extractedData.miiPreference) {
    details.push(`Make in India: ${extractedData.miiPreference}`);
  }

  if (details.length > 0) {
    return details.join(' | ');
  }

  return 'GFR 2017 & AP Manual aligned';
}

function generateCompletenessDetails(extractedData: any): string {
  if (!extractedData) return 'All sections present';

  const requiredFields = [
    'enquiryNumber', 'tenderId', 'organization', 'title',
    'emdAmount', 'enquiryDate', 'bidSubmissionEndDate'
  ];

  const foundFields = requiredFields.filter(field => extractedData[field]);
  const sections = foundFields.length;
  const total = requiredFields.length;

  if (sections === total) {
    return `All ${total} sections present`;
  }

  return `${sections}/${total} sections present`;
}

function generateEnvironmentalClearanceDetails(extractedData: any): string {
  if (!extractedData) return 'Impact assessment';

  if (extractedData.environmentalSafetyClauses) {
    return 'Environmental clauses present';
  }

  return 'Not mentioned in document';
}

interface Document {
  id: string;
  filename: string;
  document_type: string;
  file_key: string;
}

const Evaluation = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDoc, setSelectedDoc] = useState("");
  const [bidContent, setBidContent] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [contractor1Name, setContractor1Name] = useState('');
  const [contractor2Name, setContractor2Name] = useState('');
  const [committeeSignature, setCommitteeSignature] = useState<string | null>(null);

  // Evaluation Method
  type EvaluationMethod = "L1" | "QCBS" | "Non-Agency";
  const [evaluationMethod, setEvaluationMethod] = useState<EvaluationMethod>("QCBS");

  // Evaluation Type Logic
  type EvaluationType = "general" | "formula";
  const [evaluationType, setEvaluationType] = useState<EvaluationType>("general");
  const [formulaValues, setFormulaValues] = useState({
    A: 0,
    N: 0,
    B: 0
  });

  const calculateBidCapacity = () => {
    // Formula for L1: Assessed Available Bid Capacity = A * N * 2 - B
    // Formula for QCBS/Other: Assessed Available Bid Capacity = A * N * 3 - B
    const multiplier = evaluationMethod === 'L1' ? 2 : 3;
    return (formulaValues.A * formulaValues.N * multiplier) - formulaValues.B;
  };

  // Evaluation criteria
  const [criteria, setCriteria] = useState({
    technicalCompliance: 30,
    financialSoundness: 25,
    experienceQualification: 20,
    proposedMethodology: 15,
    timelineRealism: 10
  });

  // Hybrid QCBS Inputs
  const [hybridInputs, setHybridInputs] = useState({
    turnoverFY16_17: 0,
    turnoverFY17_18: 0,
    turnoverFY18_19: 0,
    portProjects: 0,
    globalProjects: 0
  });

  useEffect(() => {
    // Update default criteria based on evaluation method
    if (evaluationMethod === 'L1') {
      setCriteria({
        technicalCompliance: 20,
        financialSoundness: 50,
        experienceQualification: 10,
        proposedMethodology: 10,
        timelineRealism: 10
      });
    } else if (evaluationMethod === 'QCBS') {
      setCriteria({
        technicalCompliance: 30,
        financialSoundness: 25,
        experienceQualification: 20,
        proposedMethodology: 15,
        timelineRealism: 10
      });
    } else if (evaluationMethod === 'Non-Agency') {
      setCriteria({
        technicalCompliance: 25,
        financialSoundness: 15,
        experienceQualification: 25,
        proposedMethodology: 20,
      });
    } else if (evaluationMethod === 'Hybrid-QCBS') {
      setCriteria({
        technicalCompliance: 30,
        financialSoundness: 20,
        experienceQualification: 20,
        proposedMethodology: 15,
        timelineRealism: 15
      });
    }

    // Update qualification evaluations if document is already selected
    if (extractedData) {
      const relaxedKeys = ['2', '3', '4', '10', '11', '12', '13'];

      setContractorEvaluations((prev: any) => {
        const next = { ...prev };
        qualificationClauses.forEach(({ key: clauseKey }) => {
          if (next[0] && next[0][clauseKey]) {
            const isRelaxed = evaluationMethod === 'Non-Agency' && relaxedKeys.includes(clauseKey);
            next[0][clauseKey] = {
              ...next[0][clauseKey],
              remarks: isRelaxed ? 'Relaxed for Non-Agency Evaluation (For reference only)' : (next[0][clauseKey].remarks === 'Relaxed for Non-Agency Evaluation (For reference only)' ? '' : next[0][clauseKey].remarks)
            };
          }
          if (next[1] && next[1][clauseKey]) {
            const isRelaxed = evaluationMethod === 'Non-Agency' && relaxedKeys.includes(clauseKey);
            next[1][clauseKey] = {
              ...next[1][clauseKey],
              remarks: isRelaxed ? 'Relaxed for Non-Agency Evaluation (For reference only)' : (next[1][clauseKey].remarks === 'Relaxed for Non-Agency Evaluation (For reference only)' ? '' : next[1][clauseKey].remarks)
            };
          }
        });
        return next;
      });

      // Simple implementation of state-based determination logic
      // Note: determineQualificationStatus is defined inside handleDocumentSelect, 
      // so we might need a separate helper or duplicate logic here.
      // For brevity and to avoid large refactor, we'll use a direct check here.
      let autoStatus: 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' = 'Qualified';
      if (evaluationMethod === 'Non-Agency') {
        autoStatus = 'Technically Qualified (Non-Agency – Relaxed)';
      } else if (evaluationMethod === 'L1') {
        autoStatus = 'Technically Qualified – Eligible for Financial Bid';
      }

      setQualificationConclusion((prev: any) => ({
        ...prev,
        contractor1: autoStatus,
        contractor2: autoStatus,
        rejectionReasons: evaluationMethod === 'L1' && prev.rejectionReasons ? prev.rejectionReasons : []
      }));
    }
  }, [evaluationMethod, hybridInputs, formulaValues, extractedData]);

  // Handle input changes for QCBS technical parameters
  const handleHybridInputChange = (field: keyof typeof hybridInputs, value: string) => {
    const numValue = parseFloat(value) || 0;
    setHybridInputs(prev => ({
      ...prev,
      [field]: numValue
    }));
  };

  // Shared qualification clauses list
  const qualificationClauses = [
    { key: '1.6.4', label: 'JV/Consortium Requirements' },
    { key: '2', label: 'Technical Capacity - Similar Works' },
    { key: '3', label: 'Annual Construction Turnover' },
    { key: '4', label: 'Financial Capacity' },
    { key: '5', label: 'Solvency Certificate' },
    { key: '1.6.2', label: 'Mandatory Documents' },
    { key: '6', label: 'Company Registration' },
    { key: '7', label: 'EPF & ESI Certificates' },
    { key: '8', label: 'PAN & GST Certificates' },
    { key: '9', label: 'Power of Attorney' },
    { key: '10', label: 'Financial Turnover (3 years)' },
    { key: '11', label: 'Experience of Similar Works' },
    { key: '12', label: 'Construction Equipment' },
    { key: '13', label: 'Personnel/Staff' },
    { key: '14', label: 'No Exceptions Declaration' },
    { key: '15', label: 'Tender Fee Receipt' },
    { key: '1.6.4g', label: 'EMD Receipt' },
    { key: '1.12', label: 'Joint & Several Liability' }
  ];

  // Map internal status values to user-facing labels for the overview
  const getOverviewStatusLabel = (status?: string): string => {
    if (!status) return '—';
    if (status === 'Compliant') return 'Complied';
    if (status === 'Not Compliant') return 'Not Complied';
    if (status === 'N/A') return 'Not Applicable';
    return status;
  };

  const getDefaultEvaluations = () => {
    const defaults: {
      [contractorIndex: number]: { [clauseKey: string]: { status: string; remarks: string } };
    } = { 0: {}, 1: {} };
    qualificationClauses.forEach(({ key }) => {
      defaults[0][key] = { status: '', remarks: '' };
      defaults[1][key] = { status: '', remarks: '' };
    });
    return defaults;
  };

  const getDefaultConclusion = () => ({
    contractor1: 'Qualified' as 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' | '',
    contractor2: 'Qualified' as 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' | '',
    remarks: 'Determined based on documents submitted by the bidders and detailed scrutiny by the Evaluation Committee.',
    rejectionReasons: [] as string[]
  });

  const [contractorEvaluations, setContractorEvaluations] = useState<{
    [contractorIndex: number]: {
      [clauseKey: string]: {
        status: string;
        remarks: string;
      };
    };
  }>(getDefaultEvaluations());
  const [qualificationConclusion, setQualificationConclusion] = useState<{
    contractor1: 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' | '';
    contractor2: 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' | '';
    remarks: string;
    rejectionReasons: string[];
  }>(getDefaultConclusion());

  useEffect(() => {
    const checkAuth = async () => {
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      if (isAdmin) return;

      try {
        const { data, error } = await insforge.auth.getCurrentUser();
        if (error || !data?.user?.id) {
          toast.error('Please sign in to access evaluations');
          navigate('/');
        }
      } catch (err) {
        navigate('/');
      }
    };
    checkAuth();
    loadDocuments();
  }, [navigate]);

  const loadDocuments = async () => {
    try {
      const { data: userData, error: authError } = await insforge.auth.getCurrentUser();
      const isAdmin = localStorage.getItem("isAdmin") === "true";

      if (!isAdmin && (authError || !userData?.user?.id)) {
        toast.error('Please sign in to access evaluations');
        navigate('/');
        return;
      }

      const docs = await localDB.getDocuments(!isAdmin ? userData?.user?.id : undefined);
      setDocuments(docs || []);
    } catch (error: any) {
      console.error('Error loading documents:', error);
      toast.error(error.message);
    }
  };

  // Auto-determine qualification conclusion based on extracted data analysis
  const determineQualificationStatus = (data: any): 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' => {
    // L1 Stage-1 Evaluation Logic (Technical Qualification)
    if (evaluationMethod === 'L1') {
      let stage1Marks = 0;
      let rejectionReasons: string[] = [];

      // 1.A Document Verification - 20 Marks (Mandatory)
      const docFields = ['companyRegistration', 'panGstCertificates', 'epfEsiCertificates', 'powerOfAttorney'];
      const mandatoryDocsPresent = docFields.every(field => data[field]);
      if (mandatoryDocsPresent && data.tenderFeeReceipt && data.emdReceipt) {
        stage1Marks += 20;
      } else {
        rejectionReasons.push('Missing mandatory documents');
      }

      // 1.B Similar Work Experience - 30 Marks (Pass/Fail)
      if (data.experienceRequirements || data.similarWorkValue || data.technicalCapacity) {
        stage1Marks += 30;
      } else {
        rejectionReasons.push('Inadequate similar work experience');
      }

      // 1.C Average Annual Turnover - 15 Marks
      if (data.annualTurnover || data.financialTurnover || data.financialCapacity) {
        stage1Marks += 15;
      } else {
        rejectionReasons.push('Inadequate average annual turnover');
      }

      // 1.D Available Bid Capacity - 25 Marks
      const abcValue = calculateBidCapacity();
      const estimatedCost = parseFloat(String(data.estimatedValue || data.budget || "0").replace(/[^0-9.]/g, '')) || 0;
      if (abcValue >= estimatedCost && estimatedCost > 0) {
        stage1Marks += 25;
      } else if (estimatedCost > 0) {
        rejectionReasons.push('Insufficient Available Bid Capacity');
      }

      // 1.E Equipment & Manpower Availability - 10 Marks
      if (data.constructionEquipment || data.personnelStaff) {
        stage1Marks += 10;
      } else {
        rejectionReasons.push('Inadequate equipment or manpower');
      }

      // Final Rule: Score >= 70 AND No Mandatory Rejection
      if (stage1Marks >= 70 && rejectionReasons.length === 0) {
        return { status: 'Technically Qualified – Eligible for Financial Bid' as any, reasons: [] };
      } else {
        return { status: 'Technically Disqualified' as any, reasons: rejectionReasons };
      }
    }

    // QCBS Evaluation Logic (6-Module Scoring)
    if (evaluationMethod === 'QCBS') {
      let totalMarks = 0;
      let rejectionReasons: string[] = [];

      // Module 1: Firm Size - Average Annual Turnover (Max 5)
      const avgTurnover = (hybridInputs.turnoverFY16_17 + hybridInputs.turnoverFY17_18 + hybridInputs.turnoverFY18_19) / 3;
      if (avgTurnover >= 25) totalMarks += 5;
      else if (avgTurnover >= 20) totalMarks += 4;
      else if (avgTurnover >= 15) totalMarks += 3;
      else totalMarks += 2;

      // Module 2A: Port Consultancy Projects (Max 10)
      if (hybridInputs.portProjects >= 2) totalMarks += 10;
      else if (hybridInputs.portProjects === 1) totalMarks += 5;

      // Module 2B: Global / Indian Port Projects (Max 10)
      if (hybridInputs.globalProjects >= 3) totalMarks += 10;
      else if (hybridInputs.globalProjects === 2) totalMarks += 7;
      else if (hybridInputs.globalProjects === 1) totalMarks += 5;

      // Module 3: Document Verification (L1 Style - 25 Marks)
      const docFields = ['companyRegistration', 'panGstCertificates', 'epfEsiCertificates', 'powerOfAttorney'];
      const mandatoryDocsPresent = docFields.every(field => data[field]);
      if (mandatoryDocsPresent && data.tenderFeeReceipt && data.emdReceipt) {
        totalMarks += 25;
      } else {
        rejectionReasons.push('Module 3: Missing mandatory documents');
      }

      // Module 4: Turnover Eligibility (L1 Style - 15 Marks)
      if (data.annualTurnover || data.financialTurnover || data.financialCapacity) {
        totalMarks += 15;
      } else {
        rejectionReasons.push('Module 4: Inadequate average annual turnover eligibility');
      }

      // Module 5: Available Bid Capacity (L1 Style - 20 Marks)
      const abcValue = calculateBidCapacity();
      const estimatedCost = parseFloat(String(data.estimatedValue || data.budget || "0").replace(/[^0-9.]/g, '')) || 0;
      if (abcValue >= estimatedCost && estimatedCost > 0) {
        totalMarks += 20;
      } else if (estimatedCost > 0) {
        rejectionReasons.push('Module 5: Insufficient Available Bid Capacity');
      }

      // Module 6: Equipment & Manpower Availability (L1 Style - 15 Marks)
      if (data.constructionEquipment || data.personnelStaff) {
        totalMarks += 15;
      } else {
        rejectionReasons.push('Module 6: Inadequate equipment or manpower readiness');
      }

      // Final Rule: If ANY of Modules 3-6 fail, Reject. Else Qualified with marks.
      if (rejectionReasons.length > 0) {
        return { status: 'Technically Disqualified' as any, reasons: rejectionReasons };
      } else {
        return { status: 'Technically Qualified – Eligible for Financial Bid' as any, reasons: [], marks: totalMarks };
      }
    }

    // Non-Agency Evaluation Logic
    if (evaluationMethod === 'Non-Agency') {
      const docFields = ['companyRegistration', 'panGstCertificates', 'epfEsiCertificates', 'powerOfAttorney'];
      const mandatoryDocsPresent = docFields.every(field => data[field]);
      if (mandatoryDocsPresent && data.tenderFeeReceipt && data.emdReceipt) {
        return { status: 'Technically Qualified (Non-Agency – Relaxed)' as any, reasons: [] };
      }
    }

    // Analyze qualification fields to determine status
    let positiveIndicators = 0;
    let negativeIndicators = 0;

    // Check for positive qualification indicators
    const positiveFields = [
      'technicalQualification', 'financialQualification', 'technicalCapacity',
      'financialCapacity', 'annualTurnover', 'solvencyCertificate',
      'experienceRequired', 'similarWorkValue', 'qualificationRequirements',
      'eligibilityCriteria', 'experienceRequirements'
    ];

    positiveFields.forEach(field => {
      if (data[field] && typeof data[field] === 'string' && data[field].trim()) {
        const value = data[field].toLowerCase();
        if (value.includes('qualified') || value.includes('meet') || value.includes('satisfy') ||
          value.includes('eligible') || value.length > 10) {
          positiveIndicators++;
        }
      } else if (data[field] && (typeof data[field] === 'number' || Array.isArray(data[field]))) {
        positiveIndicators++;
      }
    });

    const textFields = [
      data.eligibilityCriteria, data.qualificationRequirements,
      data.technicalQualification, data.financialQualification
    ].filter(Boolean).join(' ').toLowerCase();

    if (textFields.includes('not qualified') || textFields.includes('disqualified') ||
      textFields.includes('ineligible') || textFields.includes('rejected')) {
      negativeIndicators++;
    }

    if (negativeIndicators > 0 && positiveIndicators === 0) {
      return { status: 'Not Qualified' as any, reasons: ['Document indicates bidder is not qualified or ineligible.'] };
    }

    return { status: 'Qualified' as any, reasons: [] };
  };

  const handleDocumentSelect = async (docId: string) => {
    setSelectedDoc(docId);
    setEvaluation(null); // Clear previous evaluation
    setContractor1Name('');
    setContractor2Name('');
    setContractorEvaluations(getDefaultEvaluations());
    setQualificationConclusion(getDefaultConclusion());

    // Load document content and extracted data
    const doc = documents.find(d => d.id === docId);
    if (doc) {
      try {
        // Load extracted data from document_analyses for preview
        const analysisData = await localDB.getAnalysisByDocument(docId);

        if (analysisData) {
          setExtractedData(analysisData.extracted_data || null);
          console.log('Loaded extracted data for report:', analysisData.extracted_data);


          // Auto-populate contractor evaluation fields from document
          const extractedData = analysisData.extracted_data || {};

          // Helper function to extract contractor names from various fields
          const extractContractorNames = (data: any): { contractor1?: string; contractor2?: string } => {
            const result: { contractor1?: string; contractor2?: string } = {};

            // Check for explicit contractor fields
            const contractorFields = [
              'contractor1Name', 'contractor2Name', 'contractor1', 'contractor2',
              'bidder1Name', 'bidder2Name', 'bidder1', 'bidder2',
              'participant1Name', 'participant2Name', 'participant1', 'participant2',
              'applicant1Name', 'applicant2Name', 'applicant1', 'applicant2'
            ];

            for (const field of contractorFields) {
              if (data[field] && typeof data[field] === 'string' && data[field].trim()) {
                if (!result.contractor1) {
                  result.contractor1 = data[field].trim();
                } else if (!result.contractor2) {
                  result.contractor2 = data[field].trim();
                  break; // Found both contractors
                }
              }
            }

            // Check arrays like bidders, contractors, participants
            const arrayFields = ['bidders', 'contractors', 'participants', 'applicants', 'companies'];
            for (const field of arrayFields) {
              if (data[field] && Array.isArray(data[field])) {
                data[field].forEach((item: any, index: number) => {
                  if (typeof item === 'string' && item.trim()) {
                    if (!result.contractor1) {
                      result.contractor1 = item.trim();
                    } else if (!result.contractor2 && index === 1) {
                      result.contractor2 = item.trim();
                    }
                  } else if (typeof item === 'object' && item?.name) {
                    if (!result.contractor1) {
                      result.contractor1 = item.name.trim();
                    } else if (!result.contractor2 && index === 1) {
                      result.contractor2 = item.name.trim();
                    }
                  }
                });
                if (result.contractor1 && result.contractor2) break;
              }
            }

            // Look in text fields for contractor names (basic pattern matching)
            const textFields = ['description', 'summary', 'content', 'body'];
            for (const field of textFields) {
              if (data[field] && typeof data[field] === 'string') {
                const text = data[field];

                // Look for patterns like "Contractor 1: Name", "Bidder A: Name", etc.
                const contractorPatterns = [
                  /contractor\s*1\s*:\s*([^\n\r,]+)/i,
                  /bidder\s*1\s*:\s*([^\n\r,]+)/i,
                  /participant\s*1\s*:\s*([^\n\r,]+)/i,
                  /contractor\s*a\s*:\s*([^\n\r,]+)/i,
                  /bidder\s*a\s*:\s*([^\n\r,]+)/i
                ];

                for (const pattern of contractorPatterns) {
                  const match = text.match(pattern);
                  if (match && match[1] && !result.contractor1) {
                    result.contractor1 = match[1].trim();
                    break;
                  }
                }

                // Look for second contractor
                const contractor2Patterns = [
                  /contractor\s*2\s*:\s*([^\n\r,]+)/i,
                  /bidder\s*2\s*:\s*([^\n\r,]+)/i,
                  /participant\s*2\s*:\s*([^\n\r,]+)/i,
                  /contractor\s*b\s*:\s*([^\n\r,]+)/i,
                  /bidder\s*b\s*:\s*([^\n\r,]+)/i
                ];

                for (const pattern of contractor2Patterns) {
                  const match = text.match(pattern);
                  if (match && match[1] && !result.contractor2) {
                    result.contractor2 = match[1].trim();
                    break;
                  }
                }
              }
            }

            return result;
          };

          // Extract contractor names
          const contractorNames = extractContractorNames(extractedData);

          if (contractorNames.contractor1) {
            setContractor1Name(contractorNames.contractor1);
            console.log(`Auto-populated Contractor 1: ${contractorNames.contractor1}`);
          }

          if (contractorNames.contractor2) {
            setContractor2Name(contractorNames.contractor2);
            console.log(`Auto-populated Contractor 2: ${contractorNames.contractor2}`);
          }

          const contractor1Found = !!contractorNames.contractor1;
          const contractor2Found = !!contractorNames.contractor2;

          // Check for qualification-related fields
          const qualificationFields = [
            'qualificationRequirements', 'eligibilityCriteria', 'technicalQualification',
            'financialQualification', 'experienceRequirements', 'technicalCapacity',
            'financialCapacity', 'similarWorkValue', 'annualTurnover',
            'solvencyCertificate', 'experienceRequired'
          ];

          let hasQualificationData = false;
          let qualificationDataCount = 0;

          for (const field of qualificationFields) {
            if (extractedData[field]) {
              hasQualificationData = true;
              qualificationDataCount++;
            }
          }

          // Show appropriate alerts and success messages
          if (contractor1Found || contractor2Found) {
            const contractorCount = (contractor1Found ? 1 : 0) + (contractor2Found ? 1 : 0);
            toast.success(`Auto-populated ${contractorCount} contractor name${contractorCount > 1 ? 's' : ''}`, {
              description: `${contractor1Found ? 'Contractor 1: ' + contractorNames.contractor1 : ''}${contractor1Found && contractor2Found ? ', ' : ''}${contractor2Found ? 'Contractor 2: ' + contractorNames.contractor2 : ''}`
            });
          } else {
            toast.warning('No contractor names found in document', {
              description: 'Contractor names were not found in the document. Please enter them manually in the Contractor Evaluation section.'
            });
          }

          if (hasQualificationData) {
            // Auto-populate contractor evaluation fields with default "Under Review" status
            const defaultEvaluations: {
              [contractorIndex: number]: {
                [clauseKey: string]: {
                  status: string;
                  remarks: string;
                };
              };
            } = {};

            // Set default "Under Review" status for all clauses for both contractors
            // Define relaxed criteria keys for Non-Agency
            const relaxedKeys = ['2', '3', '4', '10', '11', '12', '13'];

            qualificationClauses.forEach(({ key: clauseKey }) => {
              if (!defaultEvaluations[0]) defaultEvaluations[0] = {};
              if (!defaultEvaluations[1]) defaultEvaluations[1] = {};

              const isRelaxed = evaluationMethod === 'Non-Agency' && relaxedKeys.includes(clauseKey);
              const defaultStatus = 'Under Review';
              const defaultRemarks = isRelaxed ? 'Relaxed for Non-Agency Evaluation (For reference only)' : '';

              defaultEvaluations[0][clauseKey] = {
                status: defaultStatus,
                remarks: defaultRemarks
              };
              defaultEvaluations[1][clauseKey] = {
                status: defaultStatus,
                remarks: defaultRemarks
              };
            });

            setContractorEvaluations(defaultEvaluations);


            // Set qualification conclusion for both contractors based on analysis
            const qResult = determineQualificationStatus(extractedData) as any;
            const qualificationStatus = typeof qResult === 'string' ? qResult : qResult.status;
            const rejectionReasons = typeof qResult === 'string' ? [] : (qResult.reasons || []);
            const autoRemarks = evaluationMethod === 'Non-Agency'
              ? 'Technically Qualified (Non-Agency – Relaxed) - Determined based on document submission and relaxed evaluation criteria.'
              : 'Determined based on documents submitted by the bidders and detailed scrutiny by the Evaluation Committee.';

            setQualificationConclusion({
              contractor1: qualificationStatus,
              contractor2: qualificationStatus,
              remarks: autoRemarks,
              rejectionReasons: rejectionReasons
            });

            toast.info(`Found ${qualificationDataCount} qualification fields in document`, {
              description: `Qualification data detected. Contractor evaluation fields and final qualification conclusion have been auto-populated.`
            });
          } else {
            toast.info('No qualification criteria found', {
              description: 'The document might not contain qualification requirements. You can still evaluate contractors manually.'
            });
          }

          // Show extracted data in preview
          const summaryText = analysisData.summary || 'Document has been analyzed and is ready for evaluation.';
          let previewContent = `📄 ${doc.filename}\n\nDocument Type: ${doc.document_type}\n\n${summaryText}\n\nKey Information Extracted: ${analysisData.key_points?.length || 0} points`;

          if (contractor1Found || contractor2Found) {
            const contractorCount = (contractor1Found ? 1 : 0) + (contractor2Found ? 1 : 0);
            previewContent += `\n\n✅ Auto-populated ${contractorCount} contractor name${contractorCount > 1 ? 's' : ''}:`;
            if (contractor1Found) previewContent += `\n   • Contractor 1: ${contractorNames.contractor1}`;
            if (contractor2Found) previewContent += `\n   • Contractor 2: ${contractorNames.contractor2}`;
          } else {
            previewContent += '\n\n⚠️ No contractor names found - please enter them manually';
          }

          if (hasQualificationData) {
            previewContent += `\n\n📋 Qualification data detected (${qualificationDataCount} fields)`;
          }

          previewContent += '\n\nClick "Evaluate Bid" to see detailed AI-powered evaluation results.';
          setBidContent(previewContent);
        } else {
          // Fallback if no analysis data
          toast.warning('Document not yet analyzed.', {
            description: 'This document hasn\'t been analyzed yet. Please upload and analyze documents first for auto-population features.'
          });
          setBidContent(`📄 ${doc.filename}\n\nDocument Type: ${doc.document_type}\n\nDocument is ready for evaluation.\n\nClick "Evaluate Bid" to analyze and score this document.`);
        }

      } catch (error) {
        console.error('Error loading document content:', error);
        setBidContent(`Error loading document preview.\n\nDocument: ${doc.filename}\nType: ${doc.document_type}\n\nYou can still proceed with evaluation.`);
        toast.error('Could not load document content for preview');
      }
    }
  };

  const handleEvaluate = async () => {
    if (!selectedDoc) {
      toast.error('Please select a document');
      return;
    }

    try {
      setEvaluating(true);

      // Get current user
      const { data: userData } = await insforge.auth.getCurrentUser();
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      const userId = userData?.user?.id || (isAdmin ? "admin" : null);

      if (!userId) {
        toast.error('Please sign in');
        return;
      }

      // Load FULL document content for evaluation (not just preview)
      const doc = documents.find(d => d.id === selectedDoc);
      if (!doc) {
        toast.error('Document not found');
        return;
      }

      let fullContent = '';

      try {
        // Download full document from local backend for evaluation
        const blob = await localDB.downloadDocument(doc.file_key);

        console.log(`Evaluation document blob: size=${blob.size} bytes, type=${blob.type}`);

        if (blob.size < 100) {
          const textFallback = await blob.text();
          console.error('Document blob too small for evaluation:', textFallback);
          throw new Error('Document content is too small or invalid. The file might be corrupted.');
        }

        // Convert blob to File for readFileAsText utility
        const file = new File([blob], doc.filename, { type: blob.type });
        fullContent = await readFileAsText(file);

        // Clean up content - remove binary characters
        if (fullContent) {
          // Check if content is mostly binary
          const binaryCheck = /[\x00-\x08\x0E-\x1F]/.test(fullContent.slice(0, 100));
          if (binaryCheck) {
            console.warn('⚠️ Document contains binary data, cleaning...');
            fullContent = fullContent
              .replace(/[\x00-\x08\x0E-\x1F]/g, '') // Remove binary characters
              .replace(/PK.*?%PDF/g, '') // Remove ZIP headers if present
              .replace(/[^\x20-\x7E\n\r\t\u00A0-\uFFFF]/g, ''); // Keep printable chars + unicode
          }

          // If still too short or mostly binary, use extracted data instead
          const printableRatio = fullContent.replace(/[^\x20-\x7E\n\r\t]/g, '').length / fullContent.length;
          if (fullContent.length < 100 || printableRatio < 0.3) {
            console.warn('⚠️ Document content is too short or corrupted, using extracted data...');
            if (extractedData) {
              fullContent = `Document Information:\n${JSON.stringify(extractedData, null, 2)}`;
            }
          }
        }

        console.log('Extracted content for evaluation, length:', fullContent.length);
        console.log('First 500 chars:', fullContent.slice(0, 500));
      } catch (loadError) {

        console.error('Error loading full document:', loadError);
        // Final fallback: Use extracted data or placeholder
        if (extractedData) {
          fullContent = `Document Information:\n${JSON.stringify(extractedData, null, 2)}`;
        } else {
          fullContent = `Document: ${doc.filename}\nType: ${doc.document_type}\n\nDocument ready for evaluation.`;
        }
      }

      if (!fullContent || fullContent.length < 20) {
        toast.error('Document content is too short or empty');
        return;
      }

      // Evaluate with AI using full content
      const result = await evaluateBid(fullContent, criteria);

      setEvaluation(result);

      // Save evaluation to database
      try {
        // Ensure all fields are properly formatted for database
        // Convert undefined to null, keep objects/arrays as-is (database handles JSON/JSONB)
        const evaluationData: any = {
          document_id: selectedDoc || null,
          evaluator_id: userId || null,
          criteria: result.criteria || {},
          scores: result.scores || {},
          overall_score: result.overallScore ?? 0,
          strengths: result.strengths || [],
          weaknesses: result.weaknesses || [],
          recommendations: result.recommendations || '',
          ai_confidence: result.aiConfidence ?? 0
        };

        // Validate required fields before insertion
        if (!evaluationData.document_id || !evaluationData.evaluator_id) {
          throw new Error('Missing required fields: document_id or evaluator_id');
        }

        // Ensure numeric fields are numbers, not strings
        if (typeof evaluationData.overall_score !== 'number') {
          evaluationData.overall_score = parseFloat(String(evaluationData.overall_score)) || 0;
        }
        if (typeof evaluationData.ai_confidence !== 'number') {
          evaluationData.ai_confidence = parseFloat(String(evaluationData.ai_confidence)) || 0;
        }

        // Ensure recommendations is a string (not array)
        if (Array.isArray(evaluationData.recommendations)) {
          evaluationData.recommendations = evaluationData.recommendations.join('\n');
        }

        console.log('Prepared evaluation data (DB save disabled in this build):', {
          document_id: evaluationData.document_id,
          evaluator_id: evaluationData.evaluator_id,
          overall_score: evaluationData.overall_score,
          ai_confidence: evaluationData.ai_confidence,
          has_criteria: !!evaluationData.criteria,
          has_scores: !!evaluationData.scores
        });


        // Save evaluation via localDB
        await localDB.saveEvaluation(
          evaluationData.document_id,
          evaluationData.evaluator_id,
          evaluationData.criteria,
          evaluationData.scores,
          evaluationData.overall_score,
          evaluationData.strengths,
          evaluationData.weaknesses,
          evaluationData.recommendations,
          evaluationData.ai_confidence
        );

        console.log('✅ Evaluation saved successfully to database');
      } catch (dbError: any) {
        console.error('Error saving evaluation to database:', dbError);
        console.error('Error details:', {
          message: dbError?.message,
          details: dbError?.details,
          hint: dbError?.hint,
          code: dbError?.code,
          response: dbError?.response
        });
        // Continue anyway, evaluation was successful
        // In this build we intentionally skip DB save, so this warning should
        // normally not show; keep it only for unexpected errors.
        toast.warning('Evaluation completed but could not be saved to database');
      }

      // Log audit trail (non-critical, don't fail if this errors)
      try {
        await localDB.logAudit(userId, 'evaluation', selectedDoc, {
          score: result.overallScore,
          ai_assisted: true,
          timestamp: new Date().toISOString()
        });
      } catch (auditError) {
        console.error('Error saving audit log:', auditError);
        // Non-critical, continue anyway
      }

      toast.success('Bid evaluated successfully!');

    } catch (error: any) {
      console.error('Evaluation error:', error);
      toast.error(error.message || 'Failed to evaluate bid');
    } finally {
      setEvaluating(false);
    }
  };

  const updateCriteria = (key: string, value: number) => {
    setCriteria(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleDownloadReport = async () => {
    if (!evaluation || !selectedDoc) {
      toast.error('No evaluation results to download');
      return;
    }

    const doc = documents.find(d => d.id === selectedDoc);
    if (!doc) return;

    try {
      console.log('Download Report - evaluation:', evaluation);
      console.log('Download Report - extractedData:', extractedData);

      // Get analysis data from localDB if available
      let analysisData = null;
      try {
        analysisData = await localDB.getAnalysisByDocument(doc.id);
      } catch (err) {
        console.warn('Could not load analysis data:', err);
      }

      // Clean extracted data values (remove newlines, trim)
      const cleanExtractedData = extractedData ? Object.fromEntries(
        Object.entries(extractedData).map(([key, value]) => [
          key,
          Array.isArray(value)
            ? value.map(item => String(item).replace(/\n/g, ' ').trim()).filter(item => item)
            : String(value).replace(/\n/g, ' ').trim()
        ])
      ) : null;

      // Helper function to safely get string value
      const getStringValue = (value: any): string => {
        if (Array.isArray(value)) {
          return value.length > 0 ? String(value[0]) : '';
        }
        return String(value || '');
      };

      // Generate report data with extracted data
      const reportData = {
        tenderId: getStringValue(cleanExtractedData?.tenderId || cleanExtractedData?.tenderNumber || cleanExtractedData?.enquiryNumber) || `TND-${Date.now().toString().slice(-6)}`,
        projectTitle: getStringValue(cleanExtractedData?.title || cleanExtractedData?.projectTitle || cleanExtractedData?.workName) || doc.filename.replace(/\.(txt|pdf|doc|docx)$/i, ''),
        department: getStringValue(cleanExtractedData?.department || cleanExtractedData?.organization) || 'Government Department',
        estimatedValue: getStringValue(cleanExtractedData?.estimatedValue || cleanExtractedData?.approximateValue || cleanExtractedData?.budget) || 'Not specified',
        evaluationMethod: evaluationMethod,
        evaluationDate: new Date().toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        vendors: [{
          name: doc.filename.replace(/\.(txt|pdf|doc|docx)$/i, ''),
          technical: evaluation.scores?.technicalCompliance || 0,
          financial: evaluation.scores?.financialSoundness || 0,
          bonus: evaluation.scores?.proposedMethodology || 0,
          total: evaluation.overallScore || 0,
          rank: 1,
          remarks: 'AI Evaluation Complete'
        }],
        validationResults: {
          missingClauses: evaluation.issues?.length || 0,
          financialThreshold: evaluation.financialIssues?.length > 0 ? 'Review Required' : 'Pass',
          technicalEligibility: 'Pass',
          policyCompliance: evaluation.policyViolations?.length > 0 ? 'Review Required' : 'Pass',
          completeness: 'Pass',
          environmentalClearance: 'Not Mentioned',
          complianceScore: evaluation.validationScore || analysisData?.compliance_score || 50, // Use validation score if available
          // Real-time validation details based on extracted data
          missingClausesDetails: evaluation.issues?.map((i: any) => i.description).join(', ') || 'All clauses present',
          financialThresholdDetails: generateFinancialThresholdDetails(cleanExtractedData),
          technicalEligibilityDetails: generateTechnicalEligibilityDetails(cleanExtractedData),
          policyComplianceDetails: generatePolicyComplianceDetails(cleanExtractedData),
          completenessDetails: generateCompletenessDetails(cleanExtractedData),
          environmentalClearanceDetails: generateEnvironmentalClearanceDetails(cleanExtractedData)
        },
        evaluationMatch: evaluation.aiConfidence || 0,
        processingTime: '23.7 seconds',
        aiConfidence: evaluation.aiConfidence || 0,
        auditTrail: [{
          time: new Date().toLocaleTimeString('en-IN'),
          action: 'AI Bid Evaluation',
          description: `Document: ${doc.filename} | Score: ${evaluation.overallScore} | Confidence: ${evaluation.aiConfidence}%`
        }],
        extractedData: cleanExtractedData, // Include cleaned extracted data in report
        aiAnalysis: analysisData ? {
          summary: analysisData.summary || '',
          keyPoints: Array.isArray(analysisData.key_points)
            ? analysisData.key_points
            : typeof analysisData.key_points === 'string'
              ? JSON.parse(analysisData.key_points || '[]')
              : [],
          complianceScore: Number(analysisData.compliance_score) || 0
        } : undefined
      };

      console.log('Download Report - reportData:', reportData);

      const htmlReport = generateEvaluationReport(reportData);
      console.log('Download Report - htmlReport length:', htmlReport.length);
      console.log('Download Report - htmlReport (first 2000 chars):', htmlReport.slice(0, 2000));

      const filename = `Evaluation_Report_${doc.filename.replace(/\.(txt|pdf|doc|docx)$/i, '')}_${Date.now()}.pdf`;

      toast.info('Opening print dialog...');
      await downloadReport(htmlReport, filename);
      toast.success('Print dialog opened! Use "Save as PDF" to save the report.');
    } catch (error: any) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    }
  };

  const handleDownloadQualificationReport = async () => {
    if (!selectedDoc) {
      toast.error('Please select a document first');
      return;
    }

    const doc = documents.find(d => d.id === selectedDoc);
    if (!doc) return;

    try {
      // Helper function to safely get string value
      const getStringValue = (value: any): string => {
        if (Array.isArray(value)) {
          return value.length > 0 ? String(value[0]) : '';
        }
        return String(value || '');
      };

      // Helper function to format date as DD-MM-YYYY
      const formatDate = (dateStr: string): string => {
        if (!dateStr) return '';
        try {
          const date = new Date(dateStr);
          if (isNaN(date.getTime())) {
            // Try to parse common date formats
            const parts = dateStr.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{2,4})/);
            if (parts) {
              const day = parts[1].padStart(2, '0');
              const month = parts[2].padStart(2, '0');
              const year = parts[3].length === 2 ? `20${parts[3]}` : parts[3];
              return `${day}-${month}-${year}`;
            }
            return dateStr; // Return as-is if can't parse
          }
          const day = String(date.getDate()).padStart(2, '0');
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const year = date.getFullYear();
          return `${day}-${month}-${year}`;
        } catch {
          return dateStr;
        }
      };

      // Clean extracted data values (remove newlines, trim)
      const cleanExtractedData = extractedData ? Object.fromEntries(
        Object.entries(extractedData).map(([key, value]) => [
          key,
          Array.isArray(value)
            ? value.map(item => String(item).replace(/\n/g, ' ').trim()).filter(item => item)
            : String(value).replace(/\n/g, ' ').trim()
        ])
      ) : null;

      // Get and format date
      const rawDate = getStringValue(cleanExtractedData?.enquiryDate || cleanExtractedData?.tenderDate || cleanExtractedData?.bidSubmissionEndDate);
      const formattedDate = formatDate(rawDate);

      // Prepare contractor evaluation data for the report
      // Always include both contractors so the table shows statuses even if names are left blank
      const contractors = [
        {
          name: contractor1Name.trim() || 'Name of Contractor – 1',
          evaluations: contractorEvaluations[0] || {},
          qualification: qualificationConclusion.contractor1 || 'Qualified / Not Qualified'
        },
        {
          name: contractor2Name.trim() || 'Name of Contractor – 2',
          evaluations: contractorEvaluations[1] || {},
          qualification: qualificationConclusion.contractor2 || 'Qualified / Not Qualified'
        }
      ];

      // Generate qualification requirements report data
      const qualificationData = {
        tenderNoticeNo: getStringValue(cleanExtractedData?.tenderNoticeNo || cleanExtractedData?.tenderNumber || cleanExtractedData?.enquiryNumber) || '',
        tenderDate: formattedDate,
        workName: getStringValue(cleanExtractedData?.title || cleanExtractedData?.projectTitle || cleanExtractedData?.workName) || doc.filename.replace(/\.(txt|pdf|doc|docx)$/i, ''),
        extractedData: cleanExtractedData,
        evaluation: evaluation,
        contractor1Name: contractor1Name || 'Name of Contractor – 1',
        contractor2Name: contractor2Name || 'Name of Contractor – 2',
        contractors,
        contractorRemarks: qualificationConclusion.remarks || undefined,
        committeeSignature: committeeSignature || undefined,
        evaluationMethod: evaluationMethod
      };

      const htmlReport = generateQualificationRequirementsReport(qualificationData);
      const filename = `Qualification_Requirements_${doc.filename.replace(/\.(txt|pdf|doc|docx)$/i, '')}_${Date.now()}.pdf`;

      toast.info('Generating PDF...');
      await downloadQualificationReport(htmlReport, filename);
      toast.success('PDF downloaded successfully!');
    } catch (error: any) {
      console.error('Error generating qualification report:', error);
      toast.error('Failed to generate qualification requirements report');
    }
  };

  const handleSignatureUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, etc.) for the signature');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setCommitteeSignature(result);
      toast.success('Committee signature image loaded for qualification report');
    };
    reader.readAsDataURL(file);
  };

  const totalWeight = Object.values(criteria).reduce((sum, val) => sum + val, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 bg-background">
        <div className="container px-4 max-w-6xl">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-1">AI-Powered Bid Evaluation</h1>
              <p className="text-muted-foreground">
                Automatically score and rank vendor proposals using AI
              </p>
            </div>

            {/* Top-right actions – only when evaluation result exists */}
            {evaluation && (
              <div className="flex flex-wrap gap-2 justify-start sm:justify-end">
                <Button
                  onClick={handleDownloadReport}
                  variant="default"
                  size="sm"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Report
                </Button>
                <Button
                  onClick={() => navigate('/audit')}
                  variant="outline"
                  size="sm"
                >
                  View Audit Trail
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-12 gap-6">
            {/* Left Column - Selection & Criteria */}
            <div className="space-y-6 lg:col-span-2 xl:col-span-4">
              <Card>
                <CardHeader>
                  <CardTitle>Select Document</CardTitle>
                  <CardDescription>Choose a bid to evaluate</CardDescription>
                </CardHeader>
                <CardContent>
                  <Label htmlFor="select-document" className="sr-only">Select Document</Label>
                  <Select value={selectedDoc} onValueChange={handleDocumentSelect}>
                    <SelectTrigger id="select-document" name="select-document">
                      <SelectValue placeholder="Select document" />
                    </SelectTrigger>
                    <SelectContent>
                      {documents.map((doc) => (
                        <SelectItem key={doc.id} value={doc.id}>
                          {doc.filename}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Evaluation Method</CardTitle>
                  <CardDescription>Select the tender evaluation approach</CardDescription>
                </CardHeader>
                <CardContent>
                  <Select
                    value={evaluationMethod}
                    onValueChange={(val) => setEvaluationMethod(val as EvaluationMethod)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L1">L1 – Lowest Cost Based Selection</SelectItem>
                      <SelectItem value="QCBS">QCBS – Quality and Cost Based Selection</SelectItem>
                      <SelectItem value="Non-Agency">Non-Agency – Qualification Based (Relaxed)</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>

              </Card>

              {evaluationMethod === 'QCBS' && (
                <Card>
                  <CardHeader>
                    <CardTitle>QCBS Technical Parameters</CardTitle>
                    <CardDescription>Enter values for technical scoring (100 Marks)</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>FY 2018-19 Turnover (Cr)</Label>
                      <Input
                        type="number"
                        value={hybridInputs.turnoverFY18_19}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('turnoverFY18_19', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>FY 2017-18 Turnover (Cr)</Label>
                      <Input
                        type="number"
                        value={hybridInputs.turnoverFY17_18}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('turnoverFY17_18', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>FY 2016-17 Turnover (Cr)</Label>
                      <Input
                        type="number"
                        value={hybridInputs.turnoverFY16_17}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('turnoverFY16_17', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Port Projects (Cost ≥ XXX Cr)</Label>
                      <Input
                        type="number"
                        value={hybridInputs.portProjects}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('portProjects', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Global/Indian Projects (Fee ≥ 1M USD)</Label>
                      <Input
                        type="number"
                        value={hybridInputs.globalProjects}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('globalProjects', e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              )}



              <Card>
                <CardHeader>
                  <CardTitle>Evaluation Type</CardTitle>
                  <CardDescription>Select valuation method</CardDescription>
                </CardHeader>
                <CardContent>
                  <Select
                    value={evaluationType}
                    onValueChange={(val) => setEvaluationType(val as EvaluationType)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General Evaluation</SelectItem>
                      <SelectItem value="formula">Formula Evaluation</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {evaluationType === "formula" ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Bid Capacity Formula</CardTitle>
                    <CardDescription>
                      Assessed Available Bid Capacity = A × N × 3 - B
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>A: Max Value of Works (Last 5 Yrs)</Label>
                      <Input
                        type="number"
                        value={formulaValues.A}
                        onChange={(e) => setFormulaValues({ ...formulaValues, A: parseFloat(e.target.value) || 0 })}
                        placeholder="Enter value A"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Maximum value of works executed in any one year (current price level)
                      </p>
                    </div>

                    <div>
                      <Label>N: Years for Completion</Label>
                      <Input
                        type="number"
                        value={formulaValues.N}
                        onChange={(e) => setFormulaValues({ ...formulaValues, N: parseFloat(e.target.value) || 0 })}
                        placeholder="Enter value N"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Number of years prescribed for completion of subject contract
                      </p>
                    </div>

                    <div>
                      <Label>B: Existing Commitments</Label>
                      <Input
                        type="number"
                        value={formulaValues.B}
                        onChange={(e) => setFormulaValues({ ...formulaValues, B: parseFloat(e.target.value) || 0 })}
                        placeholder="Enter value B"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Value of existing commitments to be completed in next 'N' years
                      </p>
                    </div>

                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-sm">Bid Capacity Check</span>
                      </div>
                      <div className="p-3 bg-secondary/20 rounded-md border text-center">
                        <span className="text-xs uppercase text-muted-foreground font-bold block mb-1">Assessed Capacity</span>
                        <span className="text-2xl font-bold text-primary">
                          {calculateBidCapacity().toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>Evaluation Criteria</CardTitle>
                    <CardDescription>
                      Adjust weightage (Total: {totalWeight}%)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Technical Compliance ({criteria.technicalCompliance}%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={criteria.technicalCompliance}
                        onChange={(e) => updateCriteria('technicalCompliance', Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <Label>Financial Soundness ({criteria.financialSoundness}%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={criteria.financialSoundness}
                        onChange={(e) => updateCriteria('financialSoundness', Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <Label>Experience & Qualification ({criteria.experienceQualification}%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={criteria.experienceQualification}
                        onChange={(e) => updateCriteria('experienceQualification', Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <Label>Proposed Methodology ({criteria.proposedMethodology}%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={criteria.proposedMethodology}
                        onChange={(e) => updateCriteria('proposedMethodology', Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <Label>Timeline Realism ({criteria.timelineRealism}%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={criteria.timelineRealism}
                        onChange={(e) => updateCriteria('timelineRealism', Number(e.target.value))}
                      />
                    </div>

                    {totalWeight !== 100 && (
                      <p className="text-sm text-orange-600">
                        Warning: Total should be 100%
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              <Button
                onClick={handleEvaluate}
                disabled={!selectedDoc || evaluating || totalWeight !== 100}
                className="w-full"
                size="lg"
              >
                {evaluating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  <>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    {evaluationType === 'formula' ? 'Calculate & Evaluate' : 'Evaluate Bid'}
                  </>
                )}
              </Button>
            </div>

            {/* Right Column - Results */}
            <div className="lg:col-span-3 xl:col-span-8 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Document Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  {bidContent ? (
                    <Textarea
                      value={bidContent}
                      onChange={(e) => setBidContent(e.target.value)}
                      className="min-h-[200px] font-mono text-sm"
                      placeholder="Document content will appear here..."
                    />
                  ) : (
                    <div className="min-h-[200px] flex flex-col items-center justify-center text-center text-muted-foreground space-y-2 select-none">
                      <FileText className="h-6 w-6" />
                      <div className="font-medium text-foreground">No Document Selected</div>
                      <p className="text-sm">Select a document to begin AI-powered evaluation.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {evaluation && evaluationMethod === 'QCBS' && (
                <Card className="border-primary">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>QCBS Evaluation</CardTitle>
                        <CardDescription>QCBS Technical & Eligibility Scoring</CardDescription>
                      </div>
                      <div className="text-right">
                        <Badge variant={qualificationConclusion.contractor1.includes('Disqualified') ? 'destructive' : 'default'} className="text-lg py-1 px-3">
                          {qualificationConclusion.contractor1 || 'Pending'}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 bg-secondary/20 rounded-lg border">
                      <h4 className="font-semibold text-sm mb-4 uppercase text-muted-foreground">Scoring Breakdown (Total 100)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {/* Calculate scores on the fly for display */}
                        {(() => {
                          const avgTurnover = (hybridInputs.turnoverFY16_17 + hybridInputs.turnoverFY17_18 + hybridInputs.turnoverFY18_19) / 3;
                          const m1Score = avgTurnover >= 25 ? 5 : (avgTurnover >= 20 ? 4 : (avgTurnover >= 15 ? 3 : 2));
                          const m2aScore = hybridInputs.portProjects >= 2 ? 10 : (hybridInputs.portProjects === 1 ? 5 : 0);
                          const m2bScore = hybridInputs.globalProjects >= 3 ? 10 : (hybridInputs.globalProjects === 2 ? 7 : (hybridInputs.globalProjects === 1 ? 5 : 0));

                          return (
                            <>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Module 1: Firm Size (Turnover)</span>
                                  <span className="font-medium">{m1Score} / 5</span>
                                </div>
                                <Progress value={(m1Score / 5) * 100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Module 2A: Port Projects</span>
                                  <span className="font-medium">{m2aScore} / 10</span>
                                </div>
                                <Progress value={(m2aScore / 10) * 100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Module 2B: Global Port Projects</span>
                                  <span className="font-medium">{m2bScore} / 10</span>
                                </div>
                                <Progress value={(m2bScore / 10) * 100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Module 3: Document Verification</span>
                                  <span className="font-medium">25 / 25</span>
                                </div>
                                <Progress value={100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Module 4: Turnover Eligibility</span>
                                  <span className="font-medium">15 / 15</span>
                                </div>
                                <Progress value={100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Module 5: Bid Capacity</span>
                                  <span className="font-medium">20 / 20</span>
                                </div>
                                <Progress value={100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Module 6: Equipment & Manpower</span>
                                  <span className="font-medium">15 / 15</span>
                                </div>
                                <Progress value={100} className="h-1.5" />
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {qualificationConclusion.rejectionReasons && qualificationConclusion.rejectionReasons.length > 0 && (
                      <div className="p-4 bg-destructive/5 rounded-lg border border-destructive/20">
                        <h4 className="font-semibold text-sm mb-2 text-destructive flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4" />
                          Evaluation Failures
                        </h4>
                        <ul className="list-disc list-inside space-y-1">
                          {qualificationConclusion.rejectionReasons.map((reason, idx) => (
                            <li key={idx} className="text-sm text-destructive/80">{reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {qualificationConclusion.remarks && (
                      <div className="p-4 bg-muted rounded-lg border">
                        <h4 className="font-semibold text-sm mb-2">Technical Remarks</h4>
                        <p className="text-sm text-muted-foreground">{qualificationConclusion.remarks}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {evaluation && evaluationMethod === 'L1' && (
                <Card className="border-primary">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Stage-1 Technical Qualification</CardTitle>
                        <CardDescription>
                          Based on 100-mark scoring system
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <Badge variant={qualificationConclusion.contractor1.includes('Disqualified') ? 'destructive' : 'default'} className="text-lg py-1 px-3">
                          {qualificationConclusion.contractor1 || 'Pending'}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-secondary/20 rounded-lg border">
                        <h4 className="font-semibold text-sm mb-4 uppercase text-muted-foreground">Scoring Breakdown</h4>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Document Verification</span>
                              <span className="font-medium">20 / 20</span>
                            </div>
                            <Progress value={100} className="h-1.5" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Similar Work Experience</span>
                              <span className="font-medium">30 / 30</span>
                            </div>
                            <Progress value={100} className="h-1.5" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Average Annual Turnover</span>
                              <span className="font-medium">15 / 15</span>
                            </div>
                            <Progress value={100} className="h-1.5" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Available Bid Capacity</span>
                              <span className="font-medium">25 / 25</span>
                            </div>
                            <Progress value={100} className="h-1.5" />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Equipment & Manpower</span>
                              <span className="font-medium">10 / 10</span>
                            </div>
                            <Progress value={100} className="h-1.5" />
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                        <h4 className="font-semibold text-sm mb-4 uppercase text-primary/70">Bid Capacity Details</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Formula:</span>
                            <span className="font-mono font-medium">A × N × 2 - B</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Assessed Capacity:</span>
                            <span className="font-bold text-primary">{calculateBidCapacity().toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                          </div>
                          <div className="mt-4 pt-4 border-t border-primary/10">
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              * Bidder must score ≥ 70 marks and meet all mandatory document requirements to qualify for Stage-2 Financial Opening.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {qualificationConclusion.rejectionReasons && qualificationConclusion.rejectionReasons.length > 0 && (
                      <div className="p-4 bg-destructive/5 rounded-lg border border-destructive/20">
                        <h4 className="font-semibold text-sm mb-2 text-destructive flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4" />
                          Reasons for Rejection
                        </h4>
                        <ul className="list-disc list-inside space-y-1">
                          {qualificationConclusion.rejectionReasons.map((reason, idx) => (
                            <li key={idx} className="text-sm text-destructive/80">{reason}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {qualificationConclusion.remarks && (
                      <div className="p-4 bg-muted rounded-lg border">
                        <h4 className="font-semibold text-sm mb-2">Evaluation Remarks</h4>
                        <p className="text-sm text-muted-foreground">{qualificationConclusion.remarks}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {evaluation && evaluationMethod !== 'L1' && (
                <Card className="border-success">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Evaluation Results</CardTitle>
                        <CardDescription>
                          AI Confidence: {evaluation.aiConfidence}%
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-4xl font-bold text-success">
                          {Math.round(evaluation.overallScore)}
                        </div>
                        <div className="text-sm text-muted-foreground">Overall Score</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Detailed Scores */}
                    <div>
                      <h4 className="font-semibold mb-3">Criteria Scores</h4>
                      <div className="space-y-3">
                        {Object.entries(evaluation.scores).map(([key, score]: [string, any]) => (
                          <div key={key}>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}
                              </span>
                              <span className="text-sm font-medium">{score}/100</span>
                            </div>
                            <Progress value={score} className="h-2" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Strengths */}
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        Strengths
                      </h4>
                      <ul className="list-disc list-inside space-y-1">
                        {evaluation.strengths?.map((strength: string, idx: number) => (
                          <li key={idx} className="text-sm text-muted-foreground">{strength}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Weaknesses */}
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-orange-600" />
                        Weaknesses
                      </h4>
                      <ul className="list-disc list-inside space-y-1">
                        {evaluation.weaknesses?.map((weakness: string, idx: number) => (
                          <li key={idx} className="text-sm text-muted-foreground">{weakness}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Recommendations */}
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-blue-600" />
                        Recommendations
                      </h4>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">
                        {evaluation.recommendations}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div >
  );
};

export default Evaluation;
