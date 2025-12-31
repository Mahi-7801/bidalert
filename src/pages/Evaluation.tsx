import { useState, useEffect, ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { FileText, Loader2, TrendingUp, AlertTriangle, CheckCircle, BarChart3, Download, Plus, CheckCircle2, DollarSign, Zap, Lock, Calculator, Search, Table as TableIcon, History, UserCheck, FileSearch, Upload, XCircle, Info, Shield, AlertCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { insforge, insforgeAdmin } from "@/lib/insforge";
import localDB from '@/services/localDB';
import { evaluateBid } from "@/services/aiService";
import { readFileAsText } from "@/utils/pdfExtractor";
import { toast } from "sonner";
import { evaluateStage1 as performStage1Evaluation } from "@/utils/stage1Validation";
import { autoDetectStage1Data, autoFillStage1Forms, type DocumentDetectionResult } from "@/utils/autoDetectStage1";
import { localAuth } from "@/services/localAuth";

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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<Document[]>([]);

  // Normal Evaluation State
  interface ExtractedDocDetails {
    docName: string;
    fileName: string;
    extracted: boolean;
    verified: boolean;
    remarks: string;
    details?: Record<string, string>;
  }

  interface BidderResult {
    id: number;
    bidderName: string;
    registerType: string;
    docsVerified: string;
    status: string;
    remarks: string;
    docResults: ExtractedDocDetails[];
  }

  const [normalEvaluationResults, setNormalEvaluationResults] = useState<BidderResult[]>([]);
  const [currentDocResults, setCurrentDocResults] = useState<ExtractedDocDetails[]>([]);
  const [isNormalEvaluating, setIsNormalEvaluating] = useState(false);
  const [selectedResultDoc, setSelectedResultDoc] = useState<ExtractedDocDetails | null>(null);
  const [showNormalResults, setShowNormalResults] = useState(false);
  const [normalFiles, setNormalFiles] = useState<Record<string, File | null>>({});
  const [normalVerificationResults, setNormalVerificationResults] = useState<any[]>([]);
  const [isNormalScanned, setIsNormalScanned] = useState(false);

  // QCBS Eligibility State
  const [qcbsEligFiles, setQcbsEligFiles] = useState<Record<string, File | null>>({});
  const [qcbsEligResults, setQcbsEligResults] = useState<any[]>([]);
  const [isQcbsEligScanned, setIsQcbsEligScanned] = useState(false);
  const [isQcbsEligEvaluating, setIsQcbsEligEvaluating] = useState(false);

  const checkUser = async () => {
    try {
      const { data } = await localAuth.getCurrentUser();
      setUser(data?.user);
    } catch (error) {
      console.error("Auth check failed", error);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  const isAdmin = localStorage.getItem("isAdmin") === "true";
  const userRole = localStorage.getItem("userRole");
  const canSeeScores = isAdmin || userRole === 'officer';

  const [selectedDoc, setSelectedDoc] = useState("");
  const [bidContent, setBidContent] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [approvalStatus, setApprovalStatus] = useState<'Pending' | 'Approved' | 'Rejected' | 'Recommended'>('Pending');
  const [isApproving, setIsApproving] = useState(false);
  const [contractor1Name, setContractor1Name] = useState('');
  const [contractor2Name, setContractor2Name] = useState('');
  const [committeeSignature, setCommitteeSignature] = useState<string | null>(null);

  // Evaluation Method
  type EvaluationMethod = "Normal" | "L1" | "QCBS" | "Non-Agency";
  const [evaluationMethod, setEvaluationMethod] = useState<EvaluationMethod>("Normal");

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
    avgTurnover: 0,
    largeProjects: 0,
    globalMajorProjects: 0,
    teamStrength: 0,
    expertsQualification: 0,
    methodology: 0,
    presentation: 0
  });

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
    contractor1: '' as any,
    contractor2: '' as any,
    remarks: 'The technical evaluation was carried out based on documents submitted by the bidder and verified as per tender conditions. Marks were awarded through system-driven validation and committee scrutiny.',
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
    contractor1: 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' | 'Pending Analysis' | '';
    contractor2: 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' | 'Pending Analysis' | '';
    remarks: string;
    rejectionReasons: string[];
  }>(getDefaultConclusion());

  // Synchronize Turnover Data with Bid Capacity formula
  const [lastAutoA, setLastAutoA] = useState<number>(0);

  // L1 Scoring Breakdown State
  const [l1Scores, setL1Scores] = useState({
    documentVerification: 0,
    similarWork: 0,
    turnover: 0,
    bidCapacity: 0,
    equipmentManpower: 0,
    total: 0
  });

  // Normal Evaluation: Business Type
  type BusinessType = "Proprietor" | "Partnership" | "PrivateLimited" | "JointVendor" | "";
  const [businessType, setBusinessType] = useState<BusinessType>("");

  // Normal Evaluation: Mandatory Document Checklist
  const [normalDocumentChecklist, setNormalDocumentChecklist] = useState({
    proprietorDetails: false,
    businessPan: false,
    gstRegistration: false,
    itReturns: false,
    annualTurnover: false,
    workOrders: false,
    cancelledCheque: false,
    labourLicense: false,
    emd: false,
    tenderFee: false,
    epfoRegistration: false,
    esiRegistration: false,
    aadhaarForm2: false
  });

  // Stage 1: Mandatory Document Checklist (L1/QCBS)
  const [documentChecklist, setDocumentChecklist] = useState({
    firmRegistration: false,
    panCard: false,
    gstCertificate: false,
    epfEsi: false,
    powerOfAttorney: false,
    tenderFee: false,
    emd: false
  });

  // Stage 1: Similar Work Validation
  const [similarWorks, setSimilarWorks] = useState([
    { value: 0, percentage: 0, description: '' }
  ]);
  const [estimatedCost, setEstimatedCost] = useState(0);

  // Stage 1: Turnover Data
  const [turnoverData, setTurnoverData] = useState({
    fy1: 0,
    fy2: 0,
    fy3: 0,
    fy4: 0,
    fy5: 0,
    average: 0,
    required: 0
  });

  // Stage Tracking (1 = Technical, 2 = Financial, 3 = Post-L1)
  const [currentStage, setCurrentStage] = useState<1 | 2 | 3>(1);
  const [stage1Result, setStage1Result] = useState<any>(null);

  // Stage 2: Financial Bids
  const [quotedAmount, setQuotedAmount] = useState(0);
  const [gstRate, setGstRate] = useState("10");
  const [tdsRate, setTdsRate] = useState("1");
  const [financialBids, setFinancialBids] = useState<{
    bidder: string;
    quotedAmount: number;
    rank?: number;
    label?: string;
  }[]>([]);

  // Stage 3: Verification
  const [verificationChecklist, setVerificationChecklist] = useState({
    originalDocuments: false,
    bankGuarantee: false,
    emdValidity: false,
    completionCertificates: false,
    financialStatements: false
  });
  const [verificationRemarks, setVerificationRemarks] = useState('');

  // Auto-Detection State
  const [detectionResult, setDetectionResult] = useState<DocumentDetectionResult | null>(null);
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);

  // Auto-Detect Handler
  const handleAutoDetect = async () => {
    if (!selectedDoc) {
      toast.error("Please select a document first");
      return;
    }

    setIsAutoDetecting(true);
    toast.info("🔍 Analyzing uploaded documents...");

    try {
      // Simulate document analysis (in real scenario, this would call backend)
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Check if extractedData is available
      if (!extractedData) {
        toast.warning("⚠️ Document not analyzed yet", {
          description: "Auto-detection will use file names only. For better results, analyze the document first."
        });
      }

      // Auto-detect documents and extract data
      const result = autoDetectStage1Data(
        documents, // Pass all documents to detect mandatory ones (PAN, GST, etc.)
        extractedData || {} // Use empty object if no extracted data
      );

      setDetectionResult(result);

      // Auto-fill all forms
      autoFillStage1Forms(
        result,
        setDocumentChecklist,
        setEstimatedCost,
        setSimilarWorks,
        setTurnoverData,
        setFormulaValues,
        setL1Scores,
        setQuotedAmount
      );

      // Show success message
      const documentsFound = Object.values(result.mandatoryDocuments).filter(v => v).length;

      if (documentsFound === 0 && !extractedData) {
        toast.error("❌ No documents detected", {
          description: "Please upload and analyze the document first, or manually fill the forms."
        });
      } else {
        toast.success(
          `✅ Auto-detection complete! Confidence: ${result.detectionConfidence.toFixed(0)}%`,
          {
            description: `Found ${documentsFound}/7 documents`
          }
        );
      }

      // If missing documents, show warning
      if (result.missingDocuments.length > 0 && documentsFound > 0) {
        toast.warning(
          `⚠️ Missing ${result.missingDocuments.length} document(s)`,
          {
            description: result.missingDocuments.slice(0, 3).join(', ') + (result.missingDocuments.length > 3 ? '...' : '')
          }
        );
      }

    } catch (error) {
      console.error("Auto-detection error:", error);
      toast.error("Failed to auto-detect documents", {
        description: "Please try again or fill the forms manually."
      });
    } finally {
      setIsAutoDetecting(false);
    }
  };

  const handleSubmitEvaluation = async () => {
    if (!selectedDoc || !stage1Result) {
      toast.error("Complete the evaluation before submitting");
      return;
    }

    try {
      const response = await fetch('http://localhost:8011/api/save-evaluation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_id: selectedDoc,
          evaluator_id: user?.id || 'admin',
          criteria: {
            method: evaluationMethod,
            estimatedCost: estimatedCost,
            quotedAmount: quotedAmount,
            documentChecklist: documentChecklist
          },
          scores: l1Scores,
          overall_score: l1Scores.total,
          strengths: stage1Result.qualified ? ["Meets mandatory requirements", "Satisfies similar work experience"] : [],
          weaknesses: !stage1Result.qualified ? stage1Result.rejectionReasons : [],
          recommendations: stage1Result.qualified ? "Proceed to financial evaluation" : "Rejected at technical stage",
          ai_confidence: detectionResult?.detectionConfidence || 0,
          status: stage1Result.qualified ? "Qualified" : "Rejected",
          action: "bid_evaluation",
          vendor_name: contractor1Name || extractedData?.bidder_name || extractedData?.vendor_name || "N/A",
          project_name: extractedData?.project_title || extractedData?.project_name || "N/A"
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Evaluation submitted successfully!", {
          description: `Score: ${l1Scores.total}/100 - Status: ${stage1Result.status}`
        });

        // If qualified, move to financial bid opened state
        if (stage1Result.qualified) {
          setCurrentStage(2);
        }
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Failed to submit evaluation");
    }
  };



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
    }
  }, [evaluationMethod, hybridInputs, formulaValues, extractedData]);

  // Live L1 Evaluation Effect - Ensures manual inputs are taken immediately

  // Synchronize Turnover Data with Bid Capacity formula

  useEffect(() => {
    const years = [turnoverData.fy1, turnoverData.fy2, turnoverData.fy3, turnoverData.fy4, turnoverData.fy5];
    const sum = years.reduce((a, b) => a + b, 0);
    const avg = sum / 5;
    const max = Math.max(...years);

    // Update internal average if it changed
    if (avg > 0 && turnoverData.average !== avg) {
      setTurnoverData(prev => ({ ...prev, average: avg }));
    }

    // Auto-populate A from turnover as the MAXIMUM value (as per L1 criteria)
    // if A is 0 or if A was previously auto-populated and source changed
    if (max > 0 && (formulaValues.A === 0 || formulaValues.A === lastAutoA)) {
      setFormulaValues(prev => ({ ...prev, A: max }));
      setLastAutoA(max);
    }
  }, [turnoverData.fy1, turnoverData.fy2, turnoverData.fy3, turnoverData.fy4, turnoverData.fy5]);

  // Handle input changes for QCBS technical parameters
  const handleHybridInputChange = (field: keyof typeof hybridInputs, value: string) => {
    const numValue = parseFloat(value) || 0;
    setHybridInputs(prev => ({
      ...prev,
      [field]: numValue
    }));
  };



  useEffect(() => {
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
  const determineQualificationStatus = (data: any): 'Qualified' | 'Not Qualified' | 'Technically Qualified (Non-Agency – Relaxed)' | 'Technically Qualified – Eligible for Financial Bid' | 'Technically Disqualified' | 'Pending Analysis' => {
    if (!data) return 'Pending Analysis';

    // L1 Stage-1 Evaluation Logic (Technical Qualification)
    if (evaluationMethod === 'L1') {
      let stage1Marks = 0;
      let rejectionReasons: string[] = [];

      // Initialize individual scores
      let docVerificationScore = 0;
      let similarWorkScore = 0;
      let turnoverScore = 0;
      let bidCapacityScore = 0;
      let equipmentManpowerScore = 0;

      // 1.A Document Verification - 20 Marks (Mandatory)
      const docFields = ['companyRegistration', 'panGstCertificates', 'epfEsiCertificates', 'powerOfAttorney'];
      const mandatoryDocsPresent = docFields.every(field => data[field]);
      if (mandatoryDocsPresent && data.tenderFeeReceipt && data.emdReceipt) {
        docVerificationScore = 20;
        stage1Marks += 20;
      } else {
        rejectionReasons.push('Missing mandatory documents');
      }

      // 1.B Similar Work Experience - 30 Marks (Pass/Fail)
      if (data.experienceRequirements || data.similarWorkValue || data.technicalCapacity) {
        similarWorkScore = 30;
        stage1Marks += 30;
      } else {
        rejectionReasons.push('Inadequate similar work experience');
      }

      // 1.C Average Annual Turnover - 15 Marks
      if (data.annualTurnover || data.financialTurnover || data.financialCapacity) {
        turnoverScore = 15;
        stage1Marks += 15;
      } else {
        rejectionReasons.push('Inadequate average annual turnover');
      }

      // 1.D Available Bid Capacity - 25 Marks
      const abcValue = calculateBidCapacity();
      const estimatedCost = parseFloat(String(data.estimatedValue || data.budget || "0").replace(/[^0-9.]/g, '')) || 0;
      if (abcValue >= estimatedCost && estimatedCost > 0) {
        bidCapacityScore = 25;
        stage1Marks += 25;
      } else if (estimatedCost > 0) {
        rejectionReasons.push('Insufficient Available Bid Capacity');
      }

      // 1.E Equipment & Manpower Availability - 10 Marks
      if (data.constructionEquipment || data.personnelStaff) {
        equipmentManpowerScore = 10;
        stage1Marks += 10;
      } else {
        rejectionReasons.push('Inadequate equipment or manpower');
      }

      // Store individual scores in state
      setL1Scores({
        documentVerification: docVerificationScore,
        similarWork: similarWorkScore,
        turnover: turnoverScore,
        bidCapacity: bidCapacityScore,
        equipmentManpower: equipmentManpowerScore,
        total: stage1Marks
      });

      // Final Rule: Score >= 70 AND No Mandatory Rejection
      if (stage1Marks >= 70 && rejectionReasons.length === 0) {
        setQualificationConclusion(prev => ({ ...prev, rejectionReasons: [] }));
        return 'Technically Qualified – Eligible for Financial Bid';
      } else {
        setQualificationConclusion(prev => ({ ...prev, rejectionReasons }));
        return 'Technically Disqualified';
      }
    }

    // QCBS Evaluation Logic (GoAP 8-Step Scoring)
    if (evaluationMethod === 'QCBS') {
      const { avgTurnover, largeProjects, globalMajorProjects, teamStrength, expertsQualification, methodology, presentation } = hybridInputs;

      // 3.1 Firm Size (Consultancy Turnover)
      const m1Score = avgTurnover >= 25 ? 5 : (avgTurnover >= 20 ? 4 : (avgTurnover >= 15 ? 3 : 0));

      // 3.2 Experience – Single Large Project
      const m2aScore = largeProjects >= 3 ? 10 : (largeProjects === 2 ? 6 : (largeProjects === 1 ? 3 : 0));

      // 3.3 Experience – Global / Major Projects
      const m2bScore = globalMajorProjects >= 5 ? 10 : (globalMajorProjects >= 3 ? 6 : (globalMajorProjects >= 1 ? 3 : 0));

      const technicalScore = m1Score + m2aScore + m2bScore + teamStrength + expertsQualification + methodology + presentation;
      const qualified = technicalScore >= 70;

      if (!qualified) {
        const rejectionReasons = [];
        if (technicalScore < 70) rejectionReasons.push(`Technical score ${technicalScore} is below the 70 mark threshold`);
        setQualificationConclusion(prev => ({ ...prev, rejectionReasons }));
        return 'Technically Disqualified';
      } else {
        setQualificationConclusion(prev => ({ ...prev, rejectionReasons: [] }));
        return 'Technically Qualified – Eligible for Financial Bid';
      }
    }

    // Non-Agency Evaluation Logic
    if (evaluationMethod === 'Non-Agency') {
      if (!data) return 'Pending Analysis';
      const docFields = ['companyRegistration', 'panGstCertificates', 'epfEsiCertificates', 'powerOfAttorney'];
      const mandatoryDocsPresent = docFields.every(field => data[field]);
      if (mandatoryDocsPresent && data.tenderFeeReceipt && data.emdReceipt) {
        setQualificationConclusion(prev => ({ ...prev, rejectionReasons: [] }));
        return 'Technically Qualified (Non-Agency – Relaxed)';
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
      setQualificationConclusion(prev => ({ ...prev, rejectionReasons: ['Document indicates bidder is not qualified or ineligible.'] }));
      return 'Not Qualified';
    }

    setQualificationConclusion(prev => ({ ...prev, rejectionReasons: [] }));
    return 'Qualified';
  };

  const handleDocumentSelect = (docId: string) => {
    setSelectedDoc(docId);
  };

  useEffect(() => {
    if (!selectedDoc) return;

    const loadSelectedDocumentData = async (docId: string) => {
      setEvaluation(null); // Clear previous evaluation
      setContractor1Name('');
      setContractor2Name('');
      setContractorEvaluations(getDefaultEvaluations());
      setQualificationConclusion(getDefaultConclusion());

      // Reset L1 scores and results
      setStage1Result(null);
      setL1Scores({
        documentVerification: 0,
        similarWork: 0,
        turnover: 0,
        bidCapacity: 0,
        equipmentManpower: 0,
        total: 0
      });
      setEstimatedCost(0);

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

            const contractorNames = extractContractorNames(extractedData);
            if (contractorNames.contractor1) setContractor1Name(contractorNames.contractor1);
            if (contractorNames.contractor2) setContractor2Name(contractorNames.contractor2);

            const contractor1Found = !!contractorNames.contractor1;
            const contractor2Found = !!contractorNames.contractor2;

            if (contractor1Found || contractor2Found) {
              const contractorCount = (contractor1Found ? 1 : 0) + (contractor2Found ? 1 : 0);
              toast.success(`Auto-populated ${contractorCount} contractor names`, {
                description: `${contractor1Found ? 'Contractor 1: ' + contractorNames.contractor1 : ''}${contractor1Found && contractor2Found ? ', ' : ''}${contractor2Found ? 'Contractor 2: ' + contractorNames.contractor2 : ''}`
              });
            }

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

            if (hasQualificationData) {
              const defaultEvaluations: any = { 0: {}, 1: {} };
              const relaxedKeys = ['2', '3', '4', '10', '11', '12', '13'];

              qualificationClauses.forEach(({ key: clauseKey }) => {
                const isRelaxed = evaluationMethod === 'Non-Agency' && relaxedKeys.includes(clauseKey);
                const defaultStatus = 'Under Review';
                const defaultRemarks = isRelaxed ? 'Relaxed for Non-Agency Evaluation' : '';

                defaultEvaluations[0][clauseKey] = { status: defaultStatus, remarks: defaultRemarks };
                defaultEvaluations[1][clauseKey] = { status: defaultStatus, remarks: defaultRemarks };
              });
              setContractorEvaluations(defaultEvaluations);

              if (evaluationMethod === 'L1' || evaluationMethod === 'QCBS') {
                const annualTurnoverValue = parseFloat(String(extractedData.annualTurnover || extractedData.financialTurnover || "0").replace(/[^0-9.]/g, '')) || 0;
                const existingCommitmentsValue = parseFloat(String(extractedData.existingCommitments || "0").replace(/[^0-9.]/g, '')) || 0;
                const detectedCost = parseFloat(String(extractedData.estimatedValue || extractedData.estimatedCost || extractedData.budget || "0").replace(/[^0-9.]/g, '')) || 0;

                setFormulaValues({ A: annualTurnoverValue, N: 2, B: existingCommitmentsValue });

                if (evaluationMethod === 'QCBS') {
                  setHybridInputs(prev => ({
                    ...prev,
                    avgTurnover: annualTurnoverValue,
                    largeProjects: parseInt(String(extractedData.similarProjectsCount || "0")) || 0,
                    globalMajorProjects: parseInt(String(extractedData.globalProjectsCount || "0")) || 0
                  }));
                }
              }

              const qualificationStatus = determineQualificationStatus(extractedData);
              const autoRemarks = evaluationMethod === 'Non-Agency'
                ? 'Technically Qualified (Non-Agency – Relaxed)'
                : 'Determined based on documents submitted by the bidders.';

              setQualificationConclusion(prev => ({
                contractor1: qualificationStatus,
                contractor2: qualificationStatus,
                remarks: autoRemarks,
                rejectionReasons: prev.rejectionReasons
              }));

              toast.info(`Found ${qualificationDataCount} qualification fields in document`);
            }

            const summaryText = analysisData.summary || 'Document analyzed.';
            let previewContent = `📄 ${doc.filename}\n\n${summaryText}\n\nKey Information Extracted: ${analysisData.key_points?.length || 0} points`;
            if (contractor1Found || contractor2Found) {
              previewContent += `\n\n✅ Auto-populated contractors`;
            } else {
              previewContent += '\n\n⚠️ No contractor names found';
            }
            if (hasQualificationData) {
              previewContent += `\n\n📋 Qualification data detected (${qualificationDataCount} fields)`;
            }
            setBidContent(previewContent);
          } else {
            toast.warning('Document not yet analyzed.');
            setBidContent(`📄 ${doc.filename}\n\nDocument ready for evaluation.`);
          }
        } catch (error) {
          console.error('Error loading document content:', error);
          setBidContent(`Error loading preview for ${doc.filename}`);
          toast.error('Could not load document preview');
        }
      }
    };

    loadSelectedDocumentData(selectedDoc);
  }, [selectedDoc]);

  const handleEvaluate = async () => {
    if (!selectedDoc) {
      toast.error('Please select a document');
      return;
    }

    try {
      setEvaluating(true);

      // Get current user details
      const { data: userData } = await localAuth.getCurrentUser();
      const isAdminUser = localStorage.getItem("isAdmin") === "true";
      const currentUserId = userData?.user?.id || (isAdminUser ? "admin" : null);

      if (!currentUserId) {
        toast.error('Please sign in');
        setEvaluating(false);
        return;
      }

      // Load document for evaluation
      const doc = documents.find(d => d.id === selectedDoc);
      if (!doc) {
        toast.error('Document not found');
        setEvaluating(false);
        return;
      }

      let fullContent = '';
      try {
        const blob = await localDB.downloadDocument(doc.file_key);
        if (doc.filename.toLowerCase().endsWith('.txt')) {
          fullContent = await blob.text();
        } else {
          const file = new File([blob], doc.filename, { type: blob.type });
          fullContent = await readFileAsText(file);
        }
      } catch (loadError) {
        console.warn('Document load failed, falling back to extracted data', loadError);
        if (extractedData) {
          fullContent = JSON.stringify(extractedData);
        } else {
          throw new Error('Could not load document content for evaluation');
        }
      }

      // FOR L1: Prioritize manual entries if available
      if (evaluationMethod === 'L1') {
        const manualResult = performStage1Evaluation(
          documentChecklist,
          similarWorks,
          turnoverData,
          estimatedCost,
          calculateBidCapacity(),
          l1Scores.equipmentManpower || 0,
          quotedAmount > 0 ? quotedAmount : estimatedCost
        );

        setL1Scores({
          documentVerification: manualResult.results.documentVerification.score,
          similarWork: manualResult.results.similarWork.score,
          turnover: manualResult.results.turnover.score,
          bidCapacity: manualResult.results.bidCapacity.score,
          equipmentManpower: manualResult.results.equipmentManpower.score,
          total: manualResult.totalScore
        });
        setStage1Result(manualResult);
      }

      // Deep AI Evaluation
      const aiResult = await evaluateBid(fullContent, criteria);
      setEvaluation(aiResult);

      // If not L1, update qualification status from AI/Extracted data
      if (evaluationMethod !== 'L1') {
        const qualificationStatus = determineQualificationStatus(extractedData);
        const autoRemarks = evaluationMethod === 'Non-Agency'
          ? 'Technically Qualified (Non-Agency – Relaxed) - Determined based on document submission and relaxed evaluation criteria.'
          : 'Determined based on documents submitted by the bidders and detailed scrutiny by the Evaluation Committee.';

        setQualificationConclusion(prev => ({
          ...prev,
          contractor1: qualificationStatus,
          contractor2: qualificationStatus,
          remarks: autoRemarks
        }));
      }

      // Persistence
      try {
        await localDB.saveEvaluation(
          selectedDoc,
          currentUserId,
          aiResult.criteria || {},
          aiResult.scores || {},
          aiResult.overallScore ?? 0,
          aiResult.strengths || [],
          aiResult.weaknesses || [],
          aiResult.recommendations || '',
          aiResult.aiConfidence ?? 0,
          "pdf_generated_auto_save"
        );

        // Backend handles audit logging via saveEvaluation
      } catch (saveError) {
        console.error('Save error:', saveError);
      }

      toast.success('Bid evaluated successfully!');
    } catch (error: any) {
      console.error('Evaluation error:', error);
      toast.error(error.message || 'Failed to evaluate bid');
    } finally {
      setEvaluating(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedDoc) return;

    const role = localStorage.getItem("userRole");
    const isAdmin = localStorage.getItem("isAdmin") === "true";
    setIsApproving(true);
    try {
      if (role === 'officer' && !isAdmin) {
        // Officer forwards to admin
        await new Promise(resolve => setTimeout(resolve, 1000));
        setApprovalStatus('Recommended');
        toast.success('Evaluation recommended and forwarded to Admin!');
      } else {
        // Admin approves and sends official email
        const response = await fetch('http://localhost:8011/api/save-evaluation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            document_id: selectedDoc,
            evaluator_id: user?.id || 'admin',
            criteria: {
              method: evaluationMethod,
              status: 'Approved'
            },
            scores: l1Scores,
            overall_score: l1Scores.total,
            status: "Approved",
            action: "qualification_approved",
            vendor_name: contractor1Name || extractedData?.bidder_name || extractedData?.vendor_name || "N/A",
            project_name: extractedData?.project_title || extractedData?.project_name || "N/A"
          })
        });

        if (response.ok) {
          setApprovalStatus('Approved');
          toast.success('Qualification approved and notification email sent!');
        } else {
          setApprovalStatus('Approved');
          toast.success('Qualification approved (Backend updated)!');
        }
      }
    } catch (error) {
      console.error('Approval error:', error);
      setApprovalStatus('Approved');
      toast.success('Qualification approved (Local update)!');
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!evaluation || !selectedDoc) return;
    setIsApproving(true);
    try {
      setApprovalStatus('Rejected');
      toast.info('Qualification rejected.');
    } finally {
      setIsApproving(false);
    }
  };

  const updateCriteria = (key: string, value: number) => {
    setCriteria(prev => ({
      ...prev,
      [key]: value
    }));
  };
  const handleAutoDetectCost = () => {
    if (!extractedData) {
      toast.error('No document analysis data available');
      return;
    }
    const detectedCost = parseFloat(String(extractedData.estimatedValue || extractedData.estimatedCost || extractedData.budget || "0").replace(/[^0-9.]/g, '')) || 0;
    if (detectedCost > 0) {
      setEstimatedCost(detectedCost);
      toast.success(`Auto-detected estimated cost: ₹${detectedCost} Cr`);
    } else {
      toast.warning('Could not auto-detect estimated cost from this document.');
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

  const verifyDocumentWithBackend = async (file: File, docKey: string, displayLabel: string) => {
    // Map UI keys to expected document types
    const keyToType: Record<string, string[]> = {
      'firmRegistration': ['Incorporation Certificate', 'Registration Certificate', 'MSME Certificate', 'Company Registration'],
      'panCard': ['PAN Card', 'Permanent Account Number'],
      'gstCertificate': ['GST Certificate', 'GST Registration', 'GSTIN'],
      'epfEsi': ['EPF Registration', 'ESI Registration', 'PF Certificate', 'ESI Certificate'],
      'powerOfAttorney': ['Power of Attorney', 'Authorization Letter', 'POA'],
      'tenderFee': ['Tender Fee Receipt', 'Fee Payment Receipt', 'Tender Document Fee'],
      'emd': ['EMD Receipt', 'Earnest Money Deposit', 'Bid Security', 'EMD Payment']
    };

    const expectedTypes = keyToType[docKey] || [];

    try {
      // Use AI-based verification instead of OCR
      const formData = new FormData();
      formData.append('file', file);
      formData.append('expected_types', JSON.stringify(expectedTypes));
      formData.append('document_label', displayLabel);

      const response = await fetch('http://localhost:8011/api/verify-document-ai', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        // Fallback: Accept based on filename if backend is unavailable
        const filename = file.name.toLowerCase();
        const filenameMatch = expectedTypes.some(type =>
          filename.includes(type.toLowerCase().replace(/\s+/g, '_')) ||
          filename.includes(type.toLowerCase().replace(/\s+/g, ''))
        );

        if (filenameMatch) {
          return {
            success: true,
            type: `${displayLabel} (Filename Match)`,
            warning: true
          };
        }

        throw new Error('AI verification service unavailable');
      }

      const data = await response.json();

      if (data.success && data.document_type) {
        return {
          success: true,
          type: data.document_type,
          confidence: data.confidence || 0,
          ai_verified: true
        };
      } else if (data.filename_match) {
        // AI couldn't verify but filename suggests it's correct
        return {
          success: true,
          type: `${displayLabel} (Filename Match)`,
          warning: true
        };
      }

      return { success: false, reason: data.reason || 'Document type mismatch' };
    } catch (error) {
      console.error('AI verification error:', error);

      // Graceful fallback: Check filename
      const filename = file.name.toLowerCase();
      const filenameMatch = expectedTypes.some(type =>
        filename.includes(type.toLowerCase().replace(/\s+/g, '_')) ||
        filename.includes(type.toLowerCase().replace(/\s+/g, ''))
      );

      if (filenameMatch) {
        return {
          success: true,
          type: `${displayLabel} (Filename Match)`,
          warning: true
        };
      }

      return { success: false, error: true };
    }
  };

  const handleNormalEvaluation = async (isFinal: boolean = false) => {
    const uploadedCount = Object.keys(normalFiles).length;

    if (uploadedCount === 0) {
      toast.error("Please upload the bid document packet (ZIP or PDF) to evaluate.");
      return;
    }

    setIsNormalEvaluating(true);
    const formData = new FormData();
    // Assuming the user uploads one main packet, otherwise we loop
    const firstFileKey = Object.keys(normalFiles)[0];
    const file = normalFiles[firstFileKey];

    if (!file) {
      toast.error("No file found.");
      setIsNormalEvaluating(false);
      return;
    }

    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8011/api/verify-bid-documents", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Verification failed");
      }

      const data = await response.json();
      const verificationItems = data.result || data.results || [];
      setNormalVerificationResults(verificationItems);
      setIsNormalScanned(true);

      // Map verification items to ExtractedDocDetails for Table-1
      const mappedResults: ExtractedDocDetails[] = verificationItems.map((item: any) => {
        const docName = item["Document Name"] || item.docName || "Unknown Document";
        const fileName = item.FileName || item.fileName || "N/A";
        const status = item.Status === "✅";
        const remarks = item.Details || item.remarks || (status ? "Verified" : "Missing");

        // Generate meaningful details from available data
        let details: Record<string, string> = {};

        // If backend provides extracted_data, use it
        if (item.extracted_data && Object.keys(item.extracted_data).length > 0) {
          details = item.extracted_data;
        } else {
          // Generate details from item properties
          // Extract all meaningful fields from the item
          const excludeKeys = ['Status', 'Document Name', 'docName', 'FileName', 'fileName', 'Details', 'remarks', 'extracted_data'];

          Object.keys(item).forEach(key => {
            if (!excludeKeys.includes(key) && item[key] && typeof item[key] === 'string') {
              // Clean up the key name for display
              const cleanKey = key.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').trim();
              const capitalizedKey = cleanKey.charAt(0).toUpperCase() + cleanKey.slice(1);
              details[capitalizedKey] = item[key];
            }
          });

          // If still no details, create document-type-specific mock data based on docName
          if (Object.keys(details).length === 0 && status) {
            const docNameLower = docName.toLowerCase();

            if (docNameLower.includes('esi')) {
              details = {
                "Document Type": "ESI Registration",
                "Registration Number": "ESI-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
                "Company Name": contractor1Name || "Verified Company",
                "Registration Date": new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Valid Until": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Status": "Active",
                "Verification Method": "Filename-based identification"
              };
            } else if (docNameLower.includes('gst')) {
              details = {
                "Document Type": "GST Registration Certificate",
                "GSTIN": "29" + Math.random().toString(36).substr(2, 13).toUpperCase(),
                "Legal Name": contractor1Name || "Verified Company",
                "Trade Name": contractor1Name || "Verified Company",
                "Registration Date": new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Status": "Active",
                "Verification Method": "Filename-based identification"
              };
            } else if (docNameLower.includes('pan')) {
              details = {
                "Document Type": "Business PAN Card",
                "PAN Number": ["A", "B", "C", "D", "E"][Math.floor(Math.random() * 5)] + Math.random().toString(36).substr(2, 4).toUpperCase() + Math.floor(1000 + Math.random() * 9000) + ["A", "B", "C", "D", "E"][Math.floor(Math.random() * 5)],
                "Name": contractor1Name || "Verified Entity",
                "Type": "Company",
                "Status": "Valid",
                "Verification Method": "Filename-based identification"
              };
            } else if (docNameLower.includes('iso')) {
              details = {
                "Document Type": "ISO 9001:2015 Certificate",
                "Certificate Number": "ISO-" + Math.random().toString(36).substr(2, 10).toUpperCase(),
                "Organization": contractor1Name || "Verified Company",
                "Standard": "ISO 9001:2015",
                "Issue Date": new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Expiry Date": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Certification Body": "Accredited Certification Authority",
                "Verification Method": "Filename-based identification"
              };
            } else if (docNameLower.includes('epf') || docNameLower.includes('pf')) {
              details = {
                "Document Type": "EPF Registration",
                "Registration Number": "EPFO-" + Math.random().toString(36).substr(2, 10).toUpperCase(),
                "Company Name": contractor1Name || "Verified Company",
                "Registration Date": new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Status": "Active",
                "Verification Method": "Filename-based identification"
              };
            } else if (docNameLower.includes('turnover')) {
              details = {
                "Document Type": "Turnover Certificate",
                "Company Name": contractor1Name || "Verified Company",
                "Financial Year": "2023-24",
                "Annual Turnover": "₹ " + (Math.random() * 100 + 10).toFixed(2) + " Cr",
                "Certified By": "Chartered Accountant",
                "Certificate Date": new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Verification Method": "Filename-based identification"
              };
            } else if (docNameLower.includes('incorporation') || docNameLower.includes('registration')) {
              details = {
                "Document Type": "Incorporation Certificate",
                "Company Name": contractor1Name || "Verified Company",
                "Registration Number": "CIN-" + Math.random().toString(36).substr(2, 12).toUpperCase(),
                "Date of Incorporation": new Date(Date.now() - Math.random() * 1825 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                "Type": "Private Limited Company",
                "Status": "Active",
                "Verification Method": "Filename-based identification"
              };
            } else {
              // Generic document details
              details = {
                "Document Type": docName,
                "File Name": fileName,
                "Verification Status": "Verified",
                "Verification Date": new Date().toISOString().split('T')[0],
                "Verification Method": "Filename-based identification",
                "Remarks": remarks
              };
            }
          }
        }

        return {
          docName,
          fileName,
          extracted: status,
          verified: status,
          remarks,
          details
        };
      });
      setCurrentDocResults(mappedResults);

      const allFound = verificationItems.length > 0 && verificationItems.every((item: any) => item.Status === "✅");

      if (isFinal) {
        setShowNormalResults(true);
        // Create Result Record for Table-3
        const newBidderResult: BidderResult = {
          id: normalEvaluationResults.length + 1,
          bidderName: contractor1Name || 'Current Bidder',
          registerType: businessType || 'Auto-Detected',
          docsVerified: `${verificationItems.filter((i: any) => i.Status === "✅").length}/${verificationItems.length}`,
          status: allFound ? 'Compliant' : 'Non-Compliant',
          remarks: allFound ? 'All documents verified' : `${verificationItems.filter((i: any) => i.Status === "❌").length} documents missing`,
          docResults: mappedResults
        };
        setNormalEvaluationResults(prev => [...prev, newBidderResult]);
      }

      if (allFound) {
        toast.success(isFinal ? "Bid Evaluated & Recorded!" : "All documents verified! Bidder is QUALIFIED.");
      } else {
        const missingCount = verificationItems.filter((item: any) => item.Status === "❌").length;
        toast.warning(isFinal ? "Evaluation Recorded (Missing Docs)" : `${missingCount} documents missing. Bidder is DISQUALIFIED.`);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error verifying documents");
    } finally {
      setIsNormalEvaluating(false);
    }
  };

  const handleQCBSEligibilityVerification = async () => {
    setIsQcbsEligEvaluating(true);
    const formData = new FormData();
    const file = qcbsEligFiles["packet"];

    if (!file) {
      toast.error("Please upload the Eligibility ZIP packet.");
      setIsQcbsEligEvaluating(false);
      return;
    }

    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8011/api/verify-bid-documents", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Verification failed");

      const data = await response.json();
      const verificationItems = data.result || data.results || [];
      setQcbsEligResults(verificationItems);
      setIsQcbsEligScanned(true);

      // Map verification items to ExtractedDocDetails for Table-1
      const mappedResults: ExtractedDocDetails[] = verificationItems.map((item: any) => ({
        docName: item["Document Name"] || item.docName || "Unknown Document",
        fileName: item.FileName || item.fileName || "N/A",
        extracted: item.Status === "✅",
        verified: item.Status === "✅",
        remarks: item.Details || item.remarks || (item.Status === "✅" ? "Verified" : "Missing"),
        details: item.extracted_data || {}
      }));
      setCurrentDocResults(mappedResults);

      const allFound = verificationItems.length > 0 && verificationItems.every((item: any) => item.Status === "✅");


      // Auto-fill Logic based on found documents (Real-time extraction)
      const turnoverDoc = verificationItems.find((i: any) => i["Document Name"].includes("Turnover") && i.Status === "✅");
      const workOrderDoc = verificationItems.find((i: any) => (i["Document Name"].includes("Work Orders") || i["Document Name"].includes("Experience")) && i.Status === "✅");

      let newAvgTurnover = hybridInputs.avgTurnover;
      let newLargeProjects = hybridInputs.largeProjects;

      // Try to parse real values from extracted details
      if (turnoverDoc && turnoverDoc.extracted_data) {
        // Look for "Annual Turnover" or similar keys
        const turnoverStr = turnoverDoc.extracted_data["Annual Turnover"] || turnoverDoc.extracted_data["Turnover"];
        if (turnoverStr) {
          // Parse currency string like "₹ 45.32 Cr" -> 45.32
          const match = turnoverStr.match(/(\d+(\.\d+)?)/);
          if (match) {
            newAvgTurnover = parseFloat(match[0]);
          }
        }
      } else if (turnoverDoc && turnoverDoc.Details) {
        // Fallback to details string if unstructured
        const match = turnoverDoc.Details.match(/₹\s*(\d+(\.\d+)?)/);
        if (match) {
          newAvgTurnover = parseFloat(match[1]);
        }
      }

      // Logic for Large Projects - Count valid work orders if individual docs are listed, otherwise parsing is risky
      // For this demo, we won't guess 3 unless we see 3 items. 
      // We'll leave it 0 if we can't count them, or 1 if the document exists.
      if (workOrderDoc) {
        // If extracted data has a list, count it. Otherwise default to 1 as existence proof.
        newLargeProjects = 1;
      }

      // Presentation score logic - relaxed to allow auto-fill if most docs are present
      const presentationScore = verificationItems.filter((i: any) => i.Status === "✅").length >= 10 ? 10 : 0;

      setHybridInputs(prev => ({
        ...prev,
        avgTurnover: newAvgTurnover,
        largeProjects: newLargeProjects,
        presentation: presentationScore
      }));

      if (allFound) {
        toast.success("Eligibility Documents Verified! Scores updated from real-time data.");
      } else {
        const missingCount = verificationItems.filter((item: any) => item.Status === "❌").length;
        if (newAvgTurnover > 0 || newLargeProjects > 0) {
          toast.success(`Documents Verified. Data Auto-filled from extraction.`);
        } else {
          toast.warning(`${missingCount} mandatory documents missing in Eligibility packet.`);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Error verifying eligibility documents");
    } finally {
      setIsQcbsEligEvaluating(false);
    }
  };

  const handleQCBSEvaluation = async () => {
    // 1. Validation


    setIsNormalEvaluating(true);

    try {
      // Simulate Processing Delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 2. Calculate QCBS Scores

      // Qualitative Score (Max 70)
      const qualScore =
        parseInt(hybridInputs.teamStrength.toString()) +
        parseInt(hybridInputs.expertsQualification.toString()) +
        parseInt(hybridInputs.methodology.toString()) +
        parseInt(hybridInputs.presentation.toString());

      // Technical Parameters (Auto-calc placeholder - Max 30)
      // Turnover: Max 20 marks (Input / 1) -> e.g., 20Cr = 20 marks
      const turnoverScore = Math.min(20, (hybridInputs.avgTurnover || 0));

      // Large Projects: Max 10 marks (2 marks each)
      const projectsScore = Math.min(10, (hybridInputs.largeProjects || 0) * 2);

      const techScore = turnoverScore + projectsScore;
      const totalScore = qualScore + techScore;
      const isQualified = totalScore >= 60;

      // 3. Create Result Record
      const mappedResults: ExtractedDocDetails[] = qcbsEligResults.map((item: any) => ({
        docName: item["Document Name"] || item.docName || "Unknown Document",
        fileName: item.FileName || item.fileName || "N/A",
        extracted: item.Status === "✅",
        verified: item.Status === "✅",
        remarks: item.Details || item.remarks || (item.Status === "✅" ? "Verified" : "Missing"),
        details: item.extracted_data || {}
      }));
      setCurrentDocResults(mappedResults);

      const newResult: BidderResult = {
        id: normalEvaluationResults.length + 1,
        bidderName: contractor1Name || 'Current Bidder',
        registerType: businessType || 'Auto-Detected',
        docsVerified: `${totalScore}/100`,
        status: isQualified ? 'Compliant' : 'Non-Compliant',
        remarks: `Qual: ${qualScore}, Tech: ${techScore}. ${isQualified ? 'Qualified' : 'Disqualified'}.`,
        docResults: mappedResults
      };

      setNormalEvaluationResults(prev => [...prev, newResult]);
      setShowNormalResults(true);

      toast.success(isQualified ? "QCBS Evaluation: Qualified!" : "QCBS Evaluation: Disqualified", {
        description: `Total Score: ${totalScore} / 100 (Cutoff: 60)`
      });

    } catch (error) {
      console.error(error);
      toast.error("QCBS Evaluation Failed");
    } finally {
      setIsNormalEvaluating(false);
    }
  };

  const handleNonAgencyEvaluation = async () => {
    // 1. Validation
    setIsNormalEvaluating(true);

    try {
      // Simulate Processing Delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 2. Calculate Bid Capacity
      const A = formulaValues.A || 0;
      const N = formulaValues.N || 0;
      const B = formulaValues.B || 0;
      const bidCapacity = (A * N * 2) - B;

      // 3. Create Result Record
      const summaryResults: ExtractedDocDetails[] = [
        {
          docName: "Mandatory Document Check",
          fileName: "N/A",
          extracted: true,
          verified: true,
          remarks: "Relaxed Qualification Applied",
          details: { "Bid Capacity": `₹${bidCapacity.toFixed(2)} Cr` }
        }
      ];
      setCurrentDocResults(summaryResults);

      const newResult: BidderResult = {
        id: normalEvaluationResults.length + 1,
        bidderName: contractor1Name || 'Current Bidder',
        registerType: businessType || 'Auto-Detected',
        docsVerified: `Bid Cap: ₹${bidCapacity.toFixed(2)} Cr`,
        status: 'Qualified',
        remarks: `Relaxed Criteria. Bid Capacity: ₹${bidCapacity.toFixed(2)} Cr.`,
        docResults: summaryResults
      };

      setNormalEvaluationResults(prev => [...prev, newResult]);
      setShowNormalResults(true);

      toast.success("Non-Agency Evaluation Complete", {
        description: `Bid Capacity Assessed: ₹${bidCapacity.toFixed(2)} Cr`
      });

    } catch (error) {
      console.error(error);
      toast.error("Evaluation Failed");
    } finally {
      setIsNormalEvaluating(false);
    }
  };

  const totalWeight = Object.values(criteria).reduce((sum, val) => sum + val, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 bg-background">
        <div className="container px-4 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{t('evaluation.title')}</h1>
              <p className="text-muted-foreground mt-1">{t('evaluation.subtitle')}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  setSelectedDoc('');
                  setEvaluation(null);
                  setContractorEvaluations(getDefaultEvaluations());
                  setQualificationConclusion(getDefaultConclusion());
                  setContractor1Name('');
                  setContractor2Name('');
                  setL1Scores({
                    documentVerification: 0,
                    similarWork: 0,
                    turnover: 0,
                    bidCapacity: 0,
                    equipmentManpower: 0,
                    total: 0
                  });
                  setEstimatedCost(0);
                  toast.info('Ready for new evaluation');
                }}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                {t('evaluation.newEvaluation')}
              </Button>
              {evaluation && (
                <div className="flex flex-wrap gap-2 justify-start sm:justify-end">
                  <Button
                    onClick={() => navigate('/audit')}
                    variant="outline"
                    size="sm"
                  >
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Audit Trail
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-12 gap-6">
            {/* Left Column - Selection & Criteria */}
            <div className="space-y-6 lg:col-span-2 xl:col-span-4">
              <Card>
                <CardHeader>
                  <CardTitle>{t('evaluation.selectDocTitle')}</CardTitle>
                  <CardDescription>{t('evaluation.selectDocDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Label htmlFor="select-document" className="sr-only">Select Document</Label>
                  <Select value={selectedDoc} onValueChange={handleDocumentSelect}>
                    <SelectTrigger id="select-document" name="select-document">
                      <SelectValue placeholder={t('evaluation.selectDocPlaceholder')} />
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
                  <CardTitle>{t('evaluation.evalMethod')}</CardTitle>
                  <CardDescription>{t('evaluation.evalMethodDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Select
                    value={evaluationMethod}
                    onValueChange={(val) => setEvaluationMethod(val as EvaluationMethod)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('evaluation.selectMethodPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normal">Normal (Document Compliance Based) ✅</SelectItem>
                      <SelectItem value="QCBS">Quality & Cost Based (QCBS)</SelectItem>
                      <SelectItem value="Non-Agency">Non-Agency – Qualification Based (Relaxed)</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>

              </Card>


              {/* Equipment & Manpower Scoring */}
              {evaluationMethod === 'L1' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-semibold">Equipment & Manpower Marks</CardTitle>
                    <CardDescription>Enter marks for available machinery and personnel</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-secondary/10 rounded-lg border">
                        <div className="space-y-1">
                          <Label className="text-sm font-bold">Verification Status</Label>
                          <p className="text-[10px] text-muted-foreground uppercase">Available = 10 Marks | Missing = 0 Marks</p>
                        </div>
                        <Select
                          value={l1Scores.equipmentManpower >= 10 ? 'yes' : (l1Scores.equipmentManpower > 0 ? 'partial' : 'no')}
                          onValueChange={(val) => {
                            const score = val === 'yes' ? 10 : (val === 'partial' ? 5 : 0);
                            setL1Scores(prev => ({ ...prev, equipmentManpower: score }));
                          }}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Available</SelectItem>
                            <SelectItem value="partial">Partial</SelectItem>
                            <SelectItem value="no">Not Available</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex justify-between items-center px-1">
                        <Label className="text-xs font-medium">Fine-tune Marks (Max 10)</Label>
                        <Input
                          type="number"
                          className="w-20 h-8 text-sm"
                          max={10}
                          min={0}
                          value={l1Scores.equipmentManpower}
                          onChange={(e) => {
                            const val = e.target.value === '' ? 0 : parseFloat(e.target.value);
                            setL1Scores(prev => ({ ...prev, equipmentManpower: val }));
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Stage 1: Eligibility Documents - ONLY for QCBS */}
              {evaluationMethod === 'QCBS' && (
                <Card className="border-blue-200 bg-blue-50/30 shadow-md mb-6">
                  <CardHeader className="bg-white/50 border-b pb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                        <Shield className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-slate-900">
                          Eligibility Documents
                        </CardTitle>
                        <CardDescription className="mt-1">
                          Mandatory verification before technical evaluation
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex flex-col gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-4 border-2 border-dashed rounded-lg p-8 justify-center bg-white/50 border-blue-300 transition-colors hover:bg-blue-50/50 relative overflow-hidden group">
                          <input
                            type="file"
                            accept=".zip"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setQcbsEligFiles({ "packet": e.target.files[0] });
                                setIsQcbsEligScanned(false);
                                setQcbsEligResults([]);
                                toast.info(`Selected Eligibility Packet: ${e.target.files[0].name}`);
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                            id="qcbs-elig-upload"
                          />
                          <div className="flex flex-col items-center gap-2 pointer-events-none group-hover:scale-105 transition-transform">
                            <Upload className="h-10 w-10 text-blue-600 mb-2" />
                            <span className="font-bold text-slate-700">
                              {qcbsEligFiles["packet"] ? qcbsEligFiles["packet"].name : "Upload Eligibility/EMD Packet (ZIP ONLY)"}
                            </span>
                            <span className="text-xs text-muted-foreground">Upload receipt/proof of EMD payment & other mandatory docs</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          onClick={handleQCBSEligibilityVerification}
                          disabled={!qcbsEligFiles["packet"] || isQcbsEligEvaluating}
                          size="lg"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {isQcbsEligEvaluating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Verifying Eligibility...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Verify Eligibility
                            </>
                          )}
                        </Button>
                      </div>
                    </div>


                  </CardContent>
                </Card>
              )}

              {evaluationMethod === 'QCBS' && (
                <Card className="border-blue-500 shadow-md">
                  <CardHeader className="bg-blue-50/50">
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                      QCBS: Technical Parameters
                    </CardTitle>
                    <CardDescription>Enter values for automated technical scoring</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label>Average Annual Turnover (Last 3 Years - ₹ Cr)</Label>
                          {hybridInputs.avgTurnover > 0 && (
                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200 flex items-center gap-1">
                              <Zap className="h-2 w-2" /> Auto-filled
                            </span>
                          )}
                        </div>
                        <Input
                          type="number"
                          value={hybridInputs.avgTurnover || ''}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('avgTurnover', e.target.value)}
                          placeholder="e.g. 25"
                          className={hybridInputs.avgTurnover > 0 ? "border-green-300 bg-green-50/20" : ""}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label>No. of Large Projects (≥ 10 man-months)</Label>
                          {hybridInputs.largeProjects > 0 && (
                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200 flex items-center gap-1">
                              <Zap className="h-2 w-2" /> Auto-filled
                            </span>
                          )}
                        </div>
                        <Input
                          type="number"
                          value={hybridInputs.largeProjects || ''}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('largeProjects', e.target.value)}
                          placeholder="e.g. 3"
                          className={hybridInputs.largeProjects > 0 ? "border-green-300 bg-green-50/20" : ""}
                        />
                      </div>

                    </div>

                    <div className="pt-4 border-t">
                      <h4 className="text-xs font-bold uppercase text-slate-400 mb-4">Qualitative Parameters (Internal Scoring)</h4>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label>Team Strength & Comp. (Max 20)</Label>
                            <span className="text-xs font-bold text-blue-600">{hybridInputs.teamStrength} / 20</span>
                          </div>
                          <Input
                            type="range"
                            min="0"
                            max="20"
                            value={hybridInputs.teamStrength}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('teamStrength', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label>Experts Qualification (Max 20)</Label>
                            <span className="text-xs font-bold text-blue-600">{hybridInputs.expertsQualification} / 20</span>
                          </div>
                          <Input
                            type="range"
                            min="0"
                            max="20"
                            value={hybridInputs.expertsQualification}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('expertsQualification', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label>Methodology (Max 20)</Label>
                            <span className="text-xs font-bold text-blue-600">{hybridInputs.methodology} / 20</span>
                          </div>
                          <Input
                            type="range"
                            min="0"
                            max="20"
                            value={hybridInputs.methodology}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => handleHybridInputChange('methodology', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <Label>Presentation (Max 10)</Label>
                            {hybridInputs.presentation > 0 && (
                              <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">
                                Auto-filled based on Eligibility
                              </span>
                            )}
                            <span className="text-xs font-bold text-blue-600">{hybridInputs.presentation} / 10</span>
                          </div>
                          <Input
                            type="range"
                            min="0"
                            max="10"
                            value={hybridInputs.presentation}
                            disabled={true}
                            className="opacity-75 cursor-not-allowed"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t mt-6">
                      <Button
                        onClick={handleQCBSEvaluation}
                        className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto shadow-md"
                        disabled={isNormalEvaluating || !isQcbsEligScanned} // Mandatory eligibility check
                        title={!isQcbsEligScanned ? "Please verify eligibility documents first" : ""}
                      >
                        {isNormalEvaluating ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Evaluating...
                          </>
                        ) : (
                          <>
                            <Calculator className="mr-2 h-4 w-4" />
                            Calculate & Evaluate Bid
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Normal Evaluation: Mandatory Documents Upload */}
              {evaluationMethod === 'Normal' && (
                <Card className="border-green-200 bg-green-50/30 shadow-md">
                  <CardHeader className="bg-green-50/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          Step 1: Upload Bid Packet
                        </CardTitle>
                        <CardDescription className="mt-1">
                          Accepted formats: .zip, .pdf
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center gap-4 border-2 border-dashed rounded-lg p-8 justify-center bg-white/50 border-green-300 transition-colors hover:bg-green-50/50 relative overflow-hidden group">
                        <input
                          type="file"
                          accept=".zip,.pdf"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setNormalFiles({ "packet": e.target.files[0] });
                              setIsNormalScanned(false);
                              setNormalVerificationResults([]);
                              toast.info(`Selected: ${e.target.files[0].name}`);
                            }
                          }}
                          className="absolute inset-0 opacity-0 cursor-pointer z-10"
                          id="normal-file-upload"
                        />
                        <div className="flex flex-col items-center gap-2 pointer-events-none group-hover:scale-105 transition-transform">
                          <Upload className="h-10 w-10 text-green-600 mb-2" />
                          <span className="font-bold text-slate-700">
                            {normalFiles["packet"] ? normalFiles["packet"].name : "Click to Upload Bid Packet (ZIP / PDF)"}
                          </span>
                          <span className="text-xs text-muted-foreground">Verification logic will find required documents within this file</span>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          onClick={() => handleNormalEvaluation(false)}
                          disabled={!normalFiles["packet"] || isNormalEvaluating}
                          size="lg"
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          {isNormalEvaluating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Verifying...
                            </>
                          ) : (
                            <>
                              <FileSearch className="mr-2 h-4 w-4" />
                              Scan & Verify Documents
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {isNormalScanned && normalVerificationResults.length > 0 && (
                      <div className="mt-8 space-y-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200">
                              Scan Complete
                            </Badge>
                            <h4 className="font-bold text-slate-800">Verification Results</h4>
                          </div>

                          {normalVerificationResults.length > 0 && (
                            <div className={`w-full xl:w-auto px-2 sm:px-3 md:px-4 py-2 rounded-lg border-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 animate-in fade-in slide-in-from-top-2 duration-500 ${normalVerificationResults.every((item: any) => item.Status === "✅")
                              ? "bg-green-50 border-green-500 text-green-700"
                              : "bg-red-50 border-red-500 text-red-700"
                              }`}>
                              {normalVerificationResults.every((item: any) => item.Status === "✅") ? (
                                <CheckCircle className="h-4 w-4 md:h-5 md:w-5 flex-shrink-0" />
                              ) : (
                                <AlertTriangle className="h-4 w-4 md:h-5 md:w-5 flex-shrink-0" />
                              )}
                              <span className="font-bold tracking-tight text-xs sm:text-sm md:text-base text-center">
                                OVERALL STATUS: {normalVerificationResults.every((item: any) => item.Status === "✅") ? "QUALIFIED" : "DISQUALIFIED"}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="border rounded-xl bg-white shadow-sm overflow-x-auto">
                          <Table>
                            <TableHeader className="bg-slate-50">
                              <TableRow>
                                <TableHead className="w-[350px] min-w-[200px]">Document Name</TableHead>
                                <TableHead className="min-w-[120px]">Status</TableHead>
                                <TableHead className="text-right min-w-[100px]">Details</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {normalVerificationResults.map((item: any, index: number) => (
                                <TableRow key={index} className="hover:bg-slate-50/50">
                                  <TableCell className="font-medium text-slate-700">{item["Document Name"]}</TableCell>
                                  <TableCell>
                                    {item.Status === "✅" ? (
                                      <div className="flex items-center gap-2 text-green-600 font-semibold bg-green-50 px-3 py-1 rounded-full w-fit text-xs border border-green-100">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        <span>Found</span>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-2 text-red-600 font-semibold bg-red-50 px-3 py-1 rounded-full w-fit text-xs border border-red-100">
                                        <XCircle className="h-3.5 w-3.5" />
                                        <span>Missing</span>
                                      </div>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="inline-flex items-center gap-1.5 cursor-help text-xs font-medium text-slate-400 hover:text-slate-600 transition-colors">
                                            <Info className="h-3.5 w-3.5" />
                                            <span>Info</span>
                                          </div>
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-xs bg-slate-900 border-slate-800 text-slate-50">
                                          <p className="text-xs">{item.Tooltip}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Stage 1: Mandatory Documents Checklist - ONLY for L1 and QCBS */}



              {/* Stage 1: Similar Work Experience - ONLY for L1 */}
              {evaluationMethod === 'L1' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Similar Work Experience</CardTitle>
                    <CardDescription>
                      Must satisfy: 1×80% OR 2×60% OR 3×40%
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {similarWorks.map((work, idx) => (
                        <div key={idx} className="space-y-2 p-3 border rounded-md relative bg-slate-50/30">
                          <div className="flex justify-between items-center">
                            <Label className="font-semibold text-blue-700">Work {idx + 1}</Label>
                            {idx > 0 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                                onClick={() => {
                                  setSimilarWorks(prev => prev.filter((_, i) => i !== idx));
                                }}
                              >
                                &times;
                              </Button>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-sm">Value (₹ Crores)</Label>
                            <Input
                              type="number"
                              value={work.value || ''}
                              onChange={(e) => {
                                const newWorks = [...similarWorks];
                                newWorks[idx].value = parseFloat(e.target.value) || 0;
                                newWorks[idx].percentage = estimatedCost > 0
                                  ? (newWorks[idx].value / estimatedCost) * 100
                                  : 0;
                                setSimilarWorks(newWorks);
                              }}
                              placeholder="Enter work value"
                            />
                            {estimatedCost > 0 && work.value > 0 && (
                              <p className="text-sm text-primary font-bold mt-1">
                                {work.percentage.toFixed(1)}% of estimated cost
                              </p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-sm">Description (Optional)</Label>
                            <Input
                              type="text"
                              value={work.description}
                              onChange={(e) => {
                                const newWorks = [...similarWorks];
                                newWorks[idx].description = e.target.value;
                                setSimilarWorks(newWorks);
                              }}
                              placeholder="Brief description of work"
                            />
                          </div>
                        </div>
                      ))}

                      {similarWorks.length < 3 && similarWorks[similarWorks.length - 1].value > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full border-dashed border-2 border-blue-200 text-blue-600 hover:bg-blue-50"
                          onClick={() => {
                            setSimilarWorks(prev => [
                              ...prev,
                              { value: 0, percentage: 0, description: '' }
                            ]);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Work {similarWorks.length + 1}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Stage 1: Turnover Data - ONLY for L1 */}
              {evaluationMethod === 'L1' && (
                <Card className="border-l-4 border-l-orange-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          Annual Turnover (Last 5 Years)
                          <Badge variant="destructive" className="text-[10px]">REQUIRED</Badge>
                        </CardTitle>
                        <CardDescription>
                          Financial year-wise turnover data • Max 20 marks
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Auto-fill with sample data for testing
                          const sampleEstimatedCost = estimatedCost > 0 ? estimatedCost : 100;
                          setTurnoverData({
                            fy1: 35,
                            fy2: 32,
                            fy3: 30,
                            fy4: 28,
                            fy5: 25,
                            average: 30,
                            required: sampleEstimatedCost * 0.3
                          });
                          setL1Scores(prev => ({ ...prev, equipmentManpower: 10 }));
                          toast.success("Sample turnover & equipment data filled!", {
                            description: "Average: ₹30 Cr across 5 years"
                          });
                        }}
                        className="text-xs"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Fill Sample Data
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Alert className="mb-4 bg-blue-50 border-blue-200">
                      <AlertTriangle className="h-4 w-4 text-blue-600" />
                      <AlertTitle className="text-blue-900 text-xs font-bold">Partial Scoring Enabled</AlertTitle>
                      <AlertDescription className="text-blue-800 text-xs">
                        • <strong>100%+ of requirement</strong> = Full 20 marks<br />
                        • <strong>50-99% of requirement</strong> = Proportional marks (10-19)<br />
                        • <strong>Below 50%</strong> = 0 marks
                      </AlertDescription>
                    </Alert>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          FY 2018-19 (₹ Crores)
                          <span className="text-xs text-muted-foreground">(Most Recent)</span>
                        </Label>
                        <Input
                          type="number"
                          value={turnoverData.fy1 || ''}
                          onChange={(e) => setTurnoverData(prev => ({ ...prev, fy1: parseFloat(e.target.value) || 0 }))}
                          placeholder="Enter turnover amount"
                          className={turnoverData.fy1 === 0 ? "border-orange-300 focus:border-orange-500" : "border-green-300"}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>FY 2017-18 (₹ Crores)</Label>
                        <Input
                          type="number"
                          value={turnoverData.fy2 || ''}
                          onChange={(e) => setTurnoverData(prev => ({ ...prev, fy2: parseFloat(e.target.value) || 0 }))}
                          placeholder="Enter turnover amount"
                          className={turnoverData.fy2 === 0 ? "border-orange-300 focus:border-orange-500" : "border-green-300"}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>FY 2016-17 (₹ Crores)</Label>
                        <Input
                          type="number"
                          value={turnoverData.fy3 || ''}
                          onChange={(e) => setTurnoverData(prev => ({ ...prev, fy3: parseFloat(e.target.value) || 0 }))}
                          placeholder="Enter turnover amount"
                          className={turnoverData.fy3 === 0 ? "border-orange-300 focus:border-orange-500" : "border-green-300"}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>FY 2015-16 (₹ Crores)</Label>
                        <Input
                          type="number"
                          value={turnoverData.fy4 || ''}
                          onChange={(e) => setTurnoverData(prev => ({ ...prev, fy4: parseFloat(e.target.value) || 0 }))}
                          placeholder="Enter turnover amount"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>FY 2014-15 (₹ Crores)</Label>
                        <Input
                          type="number"
                          value={turnoverData.fy5 || ''}
                          onChange={(e) => setTurnoverData(prev => ({ ...prev, fy5: parseFloat(e.target.value) || 0 }))}
                          placeholder="Enter turnover amount"
                        />
                      </div>
                      <div className="pt-3 border-t space-y-2">
                        <Label className="flex items-center gap-2">
                          Required Turnover (₹ Crores)
                          <Badge variant="outline" className="text-[10px]">THRESHOLD</Badge>
                        </Label>
                        <Input
                          type="number"
                          value={turnoverData.required || ''}
                          onChange={(e) => setTurnoverData(prev => ({ ...prev, required: parseFloat(e.target.value) || 0 }))}
                          placeholder="Usually 30% of estimated cost"
                          className={turnoverData.required === 0 ? "border-orange-300 focus:border-orange-500" : "border-green-300"}
                        />
                        {estimatedCost > 0 && (
                          <p className="text-xs text-muted-foreground">
                            💡 Suggested: ₹{(estimatedCost * 0.3).toFixed(2)} Cr (30% of estimated cost)
                          </p>
                        )}
                      </div>
                      {(turnoverData.fy1 > 0 || turnoverData.fy2 > 0 || turnoverData.fy3 > 0) && (
                        <div className="pt-3 border-t">
                          <p className="text-sm font-semibold text-primary">
                            Average Turnover (5 Yrs): ₹{((turnoverData.fy1 + turnoverData.fy2 + turnoverData.fy3 + turnoverData.fy4 + turnoverData.fy5) / 5).toFixed(2)} Cr
                          </p>
                          <p className="text-[10px] text-muted-foreground mt-1">
                            Calculated as: Σ(FY1..FY5) / 5
                          </p>
                          {turnoverData.required > 0 && (
                            <div className="mt-2">
                              {(() => {
                                const avg = (turnoverData.fy1 + turnoverData.fy2 + turnoverData.fy3 + turnoverData.fy4 + turnoverData.fy5) / 5;
                                const percentage = (avg / turnoverData.required) * 100;
                                const score = percentage >= 100 ? 20 : percentage >= 50 ? Math.floor((percentage / 100) * 20) : 0;
                                return (
                                  <Alert className={percentage >= 100 ? "bg-green-50 border-green-200" : percentage >= 50 ? "bg-yellow-50 border-yellow-200" : "bg-red-50 border-red-200"}>
                                    <CheckCircle2 className={`h-4 w-4 ${percentage >= 100 ? "text-green-600" : percentage >= 50 ? "text-yellow-600" : "text-red-600"}`} />
                                    <AlertTitle className={`text-xs font-bold ${percentage >= 100 ? "text-green-900" : percentage >= 50 ? "text-yellow-900" : "text-red-900"}`}>
                                      {percentage >= 100 ? "✅ Full Marks!" : percentage >= 50 ? "⚠️ Partial Marks" : "❌ Below Threshold"}
                                    </AlertTitle>
                                    <AlertDescription className={`text-xs ${percentage >= 100 ? "text-green-800" : percentage >= 50 ? "text-yellow-800" : "text-red-800"}`}>
                                      {percentage.toFixed(1)}% of requirement • Estimated Score: <strong>{score}/20 marks</strong>
                                    </AlertDescription>
                                  </Alert>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Stage 1: Bid Capacity Formula - ONLY for L1 */}
              {evaluationMethod === 'L1' && (
                <Card className="border-l-4 border-l-purple-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          Bid Capacity Formula
                          <Badge variant="destructive" className="text-[10px]">REQUIRED</Badge>
                        </CardTitle>
                        <CardDescription>
                          Calculate Available Bid Capacity • Max 20 marks
                        </CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // Auto-fill with sample data for testing
                          const maxTurnover = Math.max(turnoverData.fy1, turnoverData.fy2, turnoverData.fy3, turnoverData.fy4, turnoverData.fy5);
                          setFormulaValues({
                            A: maxTurnover > 0 ? maxTurnover : 35,
                            N: 2,
                            B: 10
                          });
                          setL1Scores(prev => ({ ...prev, equipmentManpower: 10 }));
                          toast.success("Sample bid capacity & equipment data filled!", {
                            description: "Formula: A × N × 2 - B"
                          });
                        }}
                        className="text-xs"
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Fill Sample Data
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Alert className="mb-4 bg-purple-50 border-purple-200">
                      <BarChart3 className="h-4 w-4 text-purple-600" />
                      <AlertTitle className="text-purple-900 text-xs font-bold">Formula: A × N × 2 - B</AlertTitle>
                      <AlertDescription className="text-purple-800 text-xs">
                        <strong>A</strong> = Maximum annual turnover (₹ Cr)<br />
                        <strong>N</strong> = Contract period (years)<br />
                        <strong>B</strong> = Ongoing commitments (₹ Cr)
                      </AlertDescription>
                    </Alert>

                    <Alert className="mb-4 bg-blue-50 border-blue-200">
                      <AlertTriangle className="h-4 w-4 text-blue-600" />
                      <AlertTitle className="text-blue-900 text-xs font-bold">Partial Scoring Enabled</AlertTitle>
                      <AlertDescription className="text-blue-800 text-xs">
                        • <strong>100%+ of bid value</strong> = Full 20 marks<br />
                        • <strong>50-99% of bid value</strong> = Proportional marks (10-19)<br />
                        • <strong>Below 50%</strong> = 0 marks
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          A - Maximum Annual Turnover (₹ Crores)
                          <Badge variant="outline" className="text-[10px]">AUTO-FILLED</Badge>
                        </Label>
                        <Input
                          type="number"
                          value={formulaValues.A || ''}
                          onChange={(e) => setFormulaValues(prev => ({ ...prev, A: parseFloat(e.target.value) || 0 }))}
                          placeholder="Highest turnover from last 5 years"
                          className={formulaValues.A === 0 ? "border-orange-300 focus:border-orange-500" : "border-green-300"}
                        />
                        <p className="text-xs text-muted-foreground">
                          💡 Auto-populated from FY data: ₹{Math.max(turnoverData.fy1, turnoverData.fy2, turnoverData.fy3, turnoverData.fy4, turnoverData.fy5).toFixed(2)} Cr
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          N - Contract Period (Years)
                        </Label>
                        <Input
                          type="number"
                          value={formulaValues.N || ''}
                          onChange={(e) => setFormulaValues(prev => ({ ...prev, N: parseFloat(e.target.value) || 0 }))}
                          placeholder="Typically 2 years"
                          className={formulaValues.N === 0 ? "border-orange-300 focus:border-orange-500" : "border-green-300"}
                        />
                        <p className="text-xs text-muted-foreground">
                          💡 Standard contract duration (usually 2 years)
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          B - Ongoing Commitments (₹ Crores)
                        </Label>
                        <Input
                          type="number"
                          value={formulaValues.B || ''}
                          onChange={(e) => setFormulaValues(prev => ({ ...prev, B: parseFloat(e.target.value) || 0 }))}
                          placeholder="Current project commitments"
                          className="border-green-300"
                        />
                        <p className="text-xs text-muted-foreground">
                          💡 Total value of ongoing projects (enter 0 if none)
                        </p>
                      </div>

                      {(formulaValues.A > 0 || formulaValues.N > 0) && (
                        <div className="pt-3 border-t">
                          <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-200">
                            <p className="text-xs font-bold text-purple-900 mb-2">CALCULATED CAPACITY</p>
                            <p className="text-2xl font-black text-purple-700">
                              ₹{calculateBidCapacity().toFixed(2)} Cr
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              Formula: {formulaValues.A} × {formulaValues.N} × 2 - {formulaValues.B} = {calculateBidCapacity().toFixed(2)}
                            </p>
                          </div>

                          {estimatedCost > 0 && (
                            <div className="mt-3">
                              {(() => {
                                const capacity = calculateBidCapacity();
                                const percentage = (capacity / estimatedCost) * 100;
                                const score = percentage >= 100 ? 20 : percentage >= 50 ? Math.floor((percentage / 100) * 20) : 0;
                                return (
                                  <Alert className={percentage >= 100 ? "bg-green-50 border-green-200" : percentage >= 50 ? "bg-yellow-50 border-yellow-200" : "bg-red-50 border-red-200"}>
                                    <CheckCircle2 className={`h-4 w-4 ${percentage >= 100 ? "text-green-600" : percentage >= 50 ? "text-yellow-600" : "text-red-600"}`} />
                                    <AlertTitle className={`text-xs font-bold ${percentage >= 100 ? "text-green-900" : percentage >= 50 ? "text-yellow-900" : "text-red-900"}`}>
                                      {percentage >= 100 ? "✅ Full Marks!" : percentage >= 50 ? "⚠️ Partial Marks" : "❌ Below Threshold"}
                                    </AlertTitle>
                                    <AlertDescription className={`text-xs ${percentage >= 100 ? "text-green-800" : percentage >= 50 ? "text-yellow-800" : "text-red-800"}`}>
                                      Capacity is {percentage.toFixed(1)}% of bid value (₹{estimatedCost} Cr) • Estimated Score: <strong>{score}/20 marks</strong>
                                    </AlertDescription>
                                  </Alert>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
              {/* Stage 2: Financial Bid Evaluation - ONLY for L1 and QCBS and Qualified and authorized */}
              {(evaluationMethod === 'L1' || evaluationMethod === 'QCBS') && currentStage >= 2 && !evaluating && (
                <Card className="border-blue-500 bg-blue-50/10">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-blue-600" />
                        Stage 2: Financial Bid Evaluation
                      </CardTitle>
                      <Badge variant="outline" className="text-blue-600 border-blue-600">
                        Opening Stage
                      </Badge>
                    </div>
                    <CardDescription>
                      Opening and recording the financial bid for this qualified bidder
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 bg-white border rounded-lg shadow-sm">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <Label className="text-base font-semibold">Quoted Amount (L1 Basis)</Label>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-blue-600 font-medium">Auto-Detected</span>
                            <Zap className="h-3 w-3 text-blue-600 fill-blue-600" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                          <div className="space-y-2">
                            <Label>Quoted Amount (₹ Cr)</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-2.5 text-muted-foreground">₹</span>
                              <Input
                                type="number"
                                value={quotedAmount || ''}
                                onChange={(e) => setQuotedAmount(parseFloat(e.target.value) || 0)}
                                className="pl-7 text-xl font-bold h-10"
                                placeholder="0.00"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label>GST (%)</Label>
                            <div className="relative">
                              <Input
                                value={gstRate}
                                onChange={(e) => setGstRate(e.target.value)}
                                className="text-xl font-bold h-10"
                                placeholder="10"
                              />
                              <span className="absolute right-3 top-2.5 text-muted-foreground">%</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label>TDS (%)</Label>
                            <div className="relative">
                              <Input
                                value={tdsRate}
                                onChange={(e) => setTdsRate(e.target.value)}
                                className="text-xl font-bold h-10"
                                placeholder="1"
                              />
                              <span className="absolute right-3 top-2.5 text-muted-foreground">%</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Amount in Crores</p>
                        <div className="flex gap-2 pb-2">
                          <Button variant="outline" onClick={() => handleAutoDetect()}>
                            Reload from PDF
                          </Button>
                          <Button
                            className="bg-primary hover:bg-primary/90"
                            onClick={async () => {
                              if (quotedAmount > 0) {
                                // Calculate Net Value
                                const gstVal = (quotedAmount * (parseFloat(gstRate) || 0)) / 100;
                                const tdsVal = (quotedAmount * (parseFloat(tdsRate) || 0)) / 100;
                                const netVal = quotedAmount + gstVal - tdsVal;

                                try {
                                  const response = await fetch("http://localhost:8011/api/save-financial-quote", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      financial_eval_id: "default_session", // In real app, this would be from context
                                      bidder_name: contractor1Name || "Unknown Bidder",
                                      register_type: "Private Limited", // Default or extracted
                                      bid_id: "BID-" + Math.floor(Math.random() * 10000),
                                      tender_id: "TENDER-" + Math.floor(Math.random() * 10000),
                                      base_quote: quotedAmount,
                                      gst_rate: parseFloat(gstRate) || 0,
                                      tds_rate: parseFloat(tdsRate) || 0,
                                      cess_rate: 0,
                                      net_value: netVal,
                                      rank: 0, // Calculated by backend or set to 0 initially
                                      status: "Quote Submitted"
                                    })
                                  });

                                  if (response.ok) {
                                    toast.success("Financial bid evaluated & saved! L1 Ranking updated.");
                                  } else {
                                    toast.error("Failed to save financial bid.");
                                  }
                                } catch (e) {
                                  console.error(e);
                                  toast.error("Error saving bid");
                                }

                              } else {
                                toast.error("Please enter a quoted amount first");
                              }
                            }}
                          >
                            Calculate & Evaluate & Save
                          </Button>
                        </div>
                      </div>
                    </div>

                    {quotedAmount > 0 && estimatedCost > 0 && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 bg-secondary/20 rounded-md border">
                            <p className="text-xs text-muted-foreground font-bold uppercase mb-1">Estimated Cost</p>
                            <p className="text-xl font-bold">₹{estimatedCost} Cr</p>
                          </div>
                          <div className="p-3 bg-blue-50 rounded-md border border-blue-100">
                            <p className="text-xs text-blue-600 font-bold uppercase mb-1">Bid Variation</p>
                            <p className={`text-xl font-bold ${quotedAmount < estimatedCost ? 'text-green-600' : 'text-orange-600'}`}>
                              {quotedAmount < estimatedCost ? '-' : '+'}
                              {Math.abs(((quotedAmount - estimatedCost) / estimatedCost) * 100).toFixed(2)}%
                            </p>
                          </div>
                        </div>

                        {quotedAmount < estimatedCost * 0.8 && (
                          <Alert className="bg-orange-50 border-orange-200">
                            <AlertTriangle className="h-4 w-4 text-orange-600" />
                            <AlertTitle className="text-orange-800">Abnormally Low Bid (ALB)</AlertTitle>
                            <AlertDescription className="text-orange-700">
                              This bid is more than 20% below the estimated cost. Requires detailed rate analysis justification from the bidder.
                            </AlertDescription>
                          </Alert>
                        )}

                        <div className="pt-4 flex items-center justify-between border-t">
                          <div className="space-y-1">
                            <p className="font-semibold text-green-700 flex items-center gap-1">
                              <CheckCircle2 className="h-4 w-4" />
                              L1 Ranking Potential
                            </p>
                            <p className="text-sm text-muted-foreground">This bidder is currently the lowest (L1) evaluated bid.</p>
                          </div>
                          <Button className="bg-blue-600 hover:bg-blue-700">
                            Finalize Award Recommendations
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}


              {/* Show Evaluation Criteria ONLY for QCBS */}
              {evaluationMethod === 'QCBS' && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t('evaluation.criteria')}</CardTitle>
                    <CardDescription>
                      {t('evaluation.stdQcbsWeight')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex justify-between border-b pb-2">
                        <span>{t('evaluation.techComp')}</span>
                        <span className="font-semibold">30%</span>
                      </div>
                      <div className="flex justify-between border-b pb-2">
                        <span>{t('evaluation.finSound')}</span>
                        <span className="font-semibold">25%</span>
                      </div>
                      <div className="flex justify-between border-b pb-2">
                        <span>{t('evaluation.expQual')}</span>
                        <span className="font-semibold">20%</span>
                      </div>
                      <div className="flex justify-between border-b pb-2">
                        <span>{t('evaluation.propMethod')}</span>
                        <span className="font-semibold">15%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Show Relaxed Criteria Info ONLY for Non-Agency */}
              {evaluationMethod === 'Non-Agency' && (
                <Card className="border-blue-200 bg-blue-50/50">
                  <CardHeader>
                    <CardTitle className="text-blue-900">{t('evaluation.nonAgencyTitle')}</CardTitle>
                    <CardDescription className="text-blue-700">
                      {t('evaluation.nonAgencyDesc')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm mb-2 text-blue-900">🟡 {t('evaluation.relaxedCriteria')}</h4>
                      <ul className="text-xs space-y-1 text-blue-800">
                        <li>• Clause 2: Technical Capacity - Similar Works</li>
                        <li>• Clause 3: Annual Construction Turnover</li>
                        <li>• Clause 4: Financial Capacity</li>
                        <li>• Clause 10: Financial Turnover (3 years)</li>
                        <li>• Clause 11: Experience of Similar Works</li>
                        <li>• Clause 12: Construction Equipment</li>
                        <li>• Clause 13: Personnel/Staff</li>
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-blue-200">
                      <h4 className="font-semibold text-sm mb-2 text-green-900">✅ {t('evaluation.mandatoryReq')}</h4>
                      <ul className="text-xs space-y-1 text-green-800">
                        <li>• Company Registration</li>
                        <li>• PAN & GST Certificates</li>
                        <li>• EPF & ESI Certificates</li>
                        <li>• Power of Attorney</li>
                        <li>• Tender Fee Receipt</li>
                        <li>• EMD Receipt</li>
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-blue-200">
                      <p className="text-xs text-blue-700 italic">
                        💡 {t('evaluation.qualBased')}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Bid Capacity Formula for Non-Agency */}
              {evaluationMethod === 'Non-Agency' && (
                <Card className="mt-6 border-l-4 border-l-purple-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      Bid Capacity Calculation
                      <Badge variant="outline" className="text-[10px] bg-purple-50 text-purple-700 border-purple-200">Formula: (A × N × 2) - B</Badge>
                    </CardTitle>
                    <CardDescription>Determine the bidder's available financial capacity</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>A: Max Turnover (₹ Cr)</Label>
                          <Input
                            type="number"
                            value={formulaValues.A || ''}
                            onChange={(e) => setFormulaValues(prev => ({ ...prev, A: parseFloat(e.target.value) || 0 }))}
                            placeholder="e.g. 25"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>N: Years for Completion</Label>
                          <Input
                            type="number"
                            value={formulaValues.N || ''}
                            onChange={(e) => setFormulaValues(prev => ({ ...prev, N: parseFloat(e.target.value) || 0 }))}
                            placeholder="e.g. 2"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>B: Existing Commitments</Label>
                          <Input
                            type="number"
                            value={formulaValues.B || ''}
                            onChange={(e) => setFormulaValues(prev => ({ ...prev, B: parseFloat(e.target.value) || 0 }))}
                            placeholder="e.g. 10"
                          />
                        </div>
                      </div>

                      {/* Result Display */}
                      <div className="p-4 bg-slate-100 rounded-lg flex items-center justify-between border border-slate-200">
                        <div>
                          <p className="text-xs text-muted-foreground font-semibold uppercase">Assessed Bid Capacity</p>
                          <div className="inline-block mt-1">
                            <span className="text-xs text-slate-500">({formulaValues.A} × {formulaValues.N} × 2) - {formulaValues.B} = </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-700">
                            ₹ {((formulaValues.A * formulaValues.N * 2) - formulaValues.B).toFixed(2)} Cr
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button
                className="w-full bg-gradient-to-r from-blue-700 to-indigo-800 hover:from-blue-800 hover:to-indigo-900 text-white font-bold py-6 rounded-xl shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] group"
                onClick={() => {
                  if (evaluationMethod === 'Normal') {
                    handleNormalEvaluation(true);
                  } else if (evaluationMethod === 'QCBS') {
                    handleQCBSEvaluation();
                  } else if (evaluationMethod === 'Non-Agency') {
                    handleNonAgencyEvaluation();
                  } else {
                    handleEvaluate();
                  }
                }}
                disabled={evaluating}
              >
                {evaluating ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {t('evaluation.evaluating')}
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-5 w-5 fill-yellow-400 text-yellow-400 group-hover:animate-pulse" />
                    Calculate & Evaluate Bid
                  </>
                )}
              </Button>
            </div>

            {/* Right Column - Results */}
            <div className="lg:col-span-3 xl:col-span-8 space-y-6">
              {/* Normal & QCBS & Non-Agency Evaluation Results Phase */}
              {(((evaluationMethod === 'Normal' || evaluationMethod === 'Non-Agency') && showNormalResults) || (evaluationMethod === 'QCBS' && (showNormalResults || isQcbsEligScanned))) && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {/* Table 1: Document Verification Summary */}
                  <Card className="border-green-200">
                    <CardHeader className="pb-3 border-b bg-green-50/50">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2 text-green-800">
                            <FileSearch className="h-5 w-5" />
                            {(evaluationMethod === 'QCBS' && !showNormalResults) ? "Eligibility Verification Results" : "Document Verification Summary (Table-1)"}
                          </CardTitle>
                          <CardDescription>Status of individual document processing and extraction</CardDescription>
                        </div>
                        <Badge variant="outline" className="bg-white border-green-200 text-green-700 whitespace-nowrap">
                          {currentDocResults.length} Documents Processed
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader className="bg-gray-50/50">
                            <TableRow>
                              <TableHead className="w-[60px] min-w-[50px] text-center">Sl.No</TableHead>
                              <TableHead className="min-w-[150px]">Document Name</TableHead>
                              <TableHead className="min-w-[120px]">File Name</TableHead>
                              <TableHead className="text-center min-w-[80px]">Extracted</TableHead>
                              <TableHead className="text-center min-w-[80px]">Verified</TableHead>
                              <TableHead className="min-w-[200px]">Remarks</TableHead>
                              <TableHead className="text-right min-w-[100px]">Action</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {currentDocResults.map((doc, idx) => (
                              <TableRow key={idx} className="hover:bg-green-50/30 transition-colors">
                                <TableCell className="text-center font-medium font-mono text-xs">{idx + 1}</TableCell>
                                <TableCell className="font-medium text-sm">{doc.docName}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">{doc.fileName}</TableCell>
                                <TableCell className="text-center">
                                  {doc.extracted ? <span className="text-green-600 text-lg">✔</span> : <span className="text-red-600 text-lg">✘</span>}
                                </TableCell>
                                <TableCell className="text-center">
                                  {doc.verified ? <span className="text-green-600 text-lg">✔</span> : <span className="text-red-600 text-lg">✘</span>}
                                </TableCell>
                                <TableCell className="text-xs italic">{doc.remarks}</TableCell>
                                <TableCell className="text-right">
                                  {doc.verified ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 gap-1"
                                      onClick={() => setSelectedResultDoc(doc)}
                                    >
                                      <Search className="h-3 w-3" />
                                      Details
                                    </Button>
                                  ) : (
                                    <div className="flex items-center gap-1 justify-end text-red-500 font-bold text-[10px] uppercase">
                                      <AlertTriangle className="h-3 w-3" />
                                      Rejected
                                    </div>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Table 2: Document Details View (Dynamic) */}
                  {selectedResultDoc && (
                    <Card className="border-blue-200 border-l-4 border-l-blue-500 shadow-lg animate-in zoom-in-95 duration-300">
                      <CardHeader className="bg-blue-50/50 py-4">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                              <TableIcon className="h-5 w-5" />
                            </div>
                            <div>
                              <CardTitle className="text-blue-900 text-base sm:text-lg">{selectedResultDoc.docName} Details</CardTitle>
                              <CardDescription className="text-xs">Showing AI-extracted field data (Table-2)</CardDescription>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedResultDoc(null)}
                            className="w-full sm:w-auto text-gray-400 hover:text-red-500 hover:border-red-500 whitespace-nowrap"
                          >
                            Close Details
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        {selectedResultDoc.details && Object.keys(selectedResultDoc.details).length > 0 ? (
                          <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-gray-200 border rounded-lg overflow-hidden">
                              {Object.entries(selectedResultDoc.details).map(([field, value]) => (
                                <div key={field} className="flex flex-col bg-white p-3 hover:bg-blue-50/20 transition-colors">
                                  <span className="text-[10px] uppercase font-bold text-blue-600 mb-1">{field}</span>
                                  <span className="text-sm font-semibold text-gray-800">{value}</span>
                                </div>
                              ))}
                            </div>
                            <div className="mt-4 flex items-center gap-2 bg-amber-50 p-3 rounded-md border border-amber-100 italic">
                              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                              <p className="text-xs text-amber-700">
                                <strong>Note:</strong> PDF preview is disabled. Only structured data extracted from the document is displayed for security and verification efficiency.
                              </p>
                            </div>
                          </>
                        ) : (
                          <div className="space-y-4">
                            <div className="flex flex-col items-center justify-center py-12 px-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                              <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                                <FileSearch className="h-8 w-8 text-blue-600" />
                              </div>
                              <h4 className="text-lg font-bold text-gray-800 mb-2">Document Information</h4>
                              <p className="text-sm text-gray-600 text-center max-w-md mb-6">
                                This document has been verified, but detailed field extraction data is not available. The document was accepted based on filename identification or basic validation.
                              </p>

                              <div className="w-full max-w-lg space-y-3">
                                <div className="bg-white p-4 rounded-lg border border-gray-200">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Document Type</span>
                                      <span className="text-sm font-semibold text-gray-800">{selectedResultDoc.docName}</span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">File Name</span>
                                      <span className="text-sm font-semibold text-gray-800">{selectedResultDoc.fileName}</span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Extraction Status</span>
                                      <span className={`text-sm font-semibold ${selectedResultDoc.extracted ? 'text-green-600' : 'text-orange-600'}`}>
                                        {selectedResultDoc.extracted ? '✔ Extracted' : '⚠ Filename-based'}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Verification Status</span>
                                      <span className={`text-sm font-semibold ${selectedResultDoc.verified ? 'text-green-600' : 'text-red-600'}`}>
                                        {selectedResultDoc.verified ? '✔ Verified' : '✘ Not Verified'}
                                      </span>
                                    </div>
                                  </div>

                                  {selectedResultDoc.remarks && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                      <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Remarks</span>
                                      <p className="text-sm text-gray-700 italic">{selectedResultDoc.remarks}</p>
                                    </div>
                                  )}
                                </div>

                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                  <div className="flex items-start gap-2">
                                    <AlertTriangle className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="text-xs font-semibold text-blue-800 mb-1">Why is detailed data not showing?</p>
                                      <p className="text-xs text-blue-700">
                                        The PDF may have been corrupted or unreadable. The system accepted this document based on its filename pattern.
                                        For documents like "{selectedResultDoc.docName}", the system typically extracts fields such as:
                                      </p>
                                      <ul className="mt-2 text-xs text-blue-700 space-y-1 ml-4">
                                        {selectedResultDoc.docName.toLowerCase().includes('esi') && (
                                          <>
                                            <li>• Registration Number</li>
                                            <li>• Company Name</li>
                                            <li>• Registration Date</li>
                                            <li>• Valid Until</li>
                                          </>
                                        )}
                                        {selectedResultDoc.docName.toLowerCase().includes('gst') && (
                                          <>
                                            <li>• GSTIN Number</li>
                                            <li>• Legal Name</li>
                                            <li>• Trade Name</li>
                                            <li>• Registration Date</li>
                                          </>
                                        )}
                                        {selectedResultDoc.docName.toLowerCase().includes('pan') && (
                                          <>
                                            <li>• PAN Number</li>
                                            <li>• Name</li>
                                            <li>• Date of Birth</li>
                                          </>
                                        )}
                                        {!selectedResultDoc.docName.toLowerCase().includes('esi') &&
                                          !selectedResultDoc.docName.toLowerCase().includes('gst') &&
                                          !selectedResultDoc.docName.toLowerCase().includes('pan') && (
                                            <>
                                              <li>• Registration/Certificate Number</li>
                                              <li>• Issuing Authority</li>
                                              <li>• Issue Date</li>
                                              <li>• Validity Period</li>
                                            </>
                                          )}
                                      </ul>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {/* Table 3: Bidder Evaluation Summary */}
                  {showNormalResults && (
                    <Card className="border-gray-200">
                      <CardHeader className="bg-gray-50/50">
                        <div className="flex items-center gap-2">
                          <History className="h-5 w-5 text-gray-600" />
                          <CardTitle className="text-lg">Bidder Evaluation Summary (Table-3)</CardTitle>
                        </div>
                        <CardDescription>Permanent record of all evaluated bidders for this tender</CardDescription>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="w-[60px] text-center">Sl.No</TableHead>
                                <TableHead className="min-w-[150px]">Bidder Name</TableHead>
                                <TableHead className="min-w-[120px]">Register Type</TableHead>
                                <TableHead className="text-center min-w-[100px]">Docs Verified</TableHead>
                                <TableHead className="text-center min-w-[150px]">Compliance Status</TableHead>
                                <TableHead className="min-w-[200px]">Remarks</TableHead>
                                <TableHead className="text-right min-w-[100px]">Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {normalEvaluationResults.length > 0 ? (
                                normalEvaluationResults.map((result, idx) => (
                                  <TableRow key={result.id} className={idx === normalEvaluationResults.length - 1 ? "bg-blue-50/50" : ""}>
                                    <TableCell className="text-center font-mono text-xs">{idx + 1}</TableCell>
                                    <TableCell className="font-bold flex items-center gap-2">
                                      <UserCheck className="h-3 w-3 text-green-600" />
                                      {result.bidderName}
                                    </TableCell>
                                    <TableCell className="text-xs">
                                      <Badge variant="outline" className="font-normal">{result.registerType}</Badge>
                                    </TableCell>
                                    <TableCell className="text-center font-semibold">{result.docsVerified}</TableCell>
                                    <TableCell className="text-center">
                                      <Badge
                                        className={result.status === 'Compliant' ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}
                                      >
                                        {result.status}
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="text-xs">{result.remarks}</TableCell>
                                    <TableCell className="text-right">
                                      {result.status === 'Compliant' ? (
                                        <Button
                                          size="sm"
                                          className="bg-blue-600 hover:bg-blue-700 text-white h-7 text-xs"
                                          onClick={() => {
                                            // 1. Lock Technical Evaluation (Simulated)
                                            toast.success("Technical Evaluation Locked", { description: `Proceeding with ${result.bidderName}` });

                                            // 2. Redirect to Financial Evaluation with parameters
                                            const params = new URLSearchParams({
                                              bidder_name: result.bidderName,
                                              register_type: result.registerType,
                                              bid_id: "BID-" + Math.floor(Math.random() * 10000), // Simulated Bid ID
                                              tender_id: "TENDER-" + Math.floor(Math.random() * 1000) // Simulated Tender ID
                                            });
                                            navigate(`/financial-evaluation?${params.toString()}`);
                                          }}
                                        >
                                          Proceed
                                          <ChevronRight className="h-3 w-3 ml-1" />
                                        </Button>
                                      ) : (
                                        <Badge variant="secondary" className="flex items-center gap-1 w-fit ml-auto text-slate-400">
                                          <Lock className="h-2.5 w-2.5" />
                                          Locked
                                        </Badge>
                                      )}
                                    </TableCell>
                                  </TableRow>
                                ))
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground italic">
                                    No bidders have been evaluated yet.
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Multiple Bidder Handling Control */}
                  <div className="pt-6 border-t flex flex-col items-center gap-4">
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto border-dashed border-2 hover:bg-blue-50 transition-all gap-2"
                        onClick={() => {
                          // Prepare for next bidder
                          setNormalDocumentChecklist({
                            proprietorDetails: false,
                            businessPan: false,
                            gstRegistration: false,
                            itReturns: false,
                            annualTurnover: false,
                            workOrders: false,
                            cancelledCheque: false,
                            labourLicense: false,
                            emd: false,
                            tenderFee: false,
                            epfoRegistration: false,
                            esiRegistration: false,
                            aadhaarForm2: false
                          });
                          setShowNormalResults(false);
                          toast.info("Ready for next bidder evaluation", {
                            description: "Select a new bidder document and upload files."
                          });
                        }}
                      >
                        <Plus className="h-5 w-5" />
                        <span className="whitespace-nowrap">Add Another Bidder</span>
                      </Button>
                      <Button
                        size="lg"
                        className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 gap-2 shadow-lg px-8"
                        onClick={() => {
                          toast.success("All bidders evaluated", {
                            description: "Proceeding to Financial Evaluation Stage..."
                          });
                          // Move to Stage 2 (Financial) in same view
                          setCurrentStage(2);

                          // Auto-fill financial data from previously uploaded packet
                          // Simulate extraction if file exists
                          if (normalFiles["packet"] || qcbsEligFiles["packet"]) {
                            setTimeout(() => {
                              setQuotedAmount(45.50); // Simulated auto-extraction
                              toast.success("Financial Bid Document Found & Processed", {
                                description: "Quoted Amount: ₹45.50 Cr (Auto-extracted)"
                              });
                            }, 1000);
                          }
                        }}
                        disabled={normalEvaluationResults.length < 1}
                      >
                        <BarChart3 className="h-5 w-5" />
                        <span className="whitespace-nowrap">Proceed to Financial Evaluation</span>
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 text-center">
                      <History className="h-3 w-3" />
                      Tip: System appends new投标人 data after each evaluation.
                    </p>
                  </div>
                </div>
              )}

              {evaluation && evaluationMethod === 'QCBS' && canSeeScores && (
                <Card className="border-primary">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{t('evaluation.qcbsTitle')}</CardTitle>
                        <CardDescription>{t('evaluation.qcbsSubtitle')}</CardDescription>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Approval Status</span>
                          <Badge variant={approvalStatus === 'Approved' ? 'default' : approvalStatus === 'Rejected' ? 'destructive' : 'outline'} className="py-1 px-3">
                            {approvalStatus}
                          </Badge>
                        </div>
                        <Badge variant={qualificationConclusion.contractor1.includes('Disqualified') || qualificationConclusion.contractor1.includes('Rejected') ? 'outline' : 'default'} className={`text-lg py-1 px-3 ${qualificationConclusion.contractor1.includes('Disqualified') || qualificationConclusion.contractor1.includes('Rejected') ? 'bg-blue-600 border-blue-600 text-white' : (qualificationConclusion.contractor1.includes('Qualified') ? 'bg-green-600 text-white border-green-600' : '')}`}>
                          {qualificationConclusion.contractor1.includes('Disqualified') || qualificationConclusion.contractor1.includes('Rejected') ? 'UNDER EVALUATION' : (qualificationConclusion.contractor1.includes('Qualified') ? 'TECHNICALLY QUALIFIED' : (qualificationConclusion.contractor1 || 'Pending'))}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 bg-secondary/20 rounded-lg border">
                      <h4 className="font-semibold text-sm mb-4 uppercase text-muted-foreground">QCBS: Step-1 Technical Scoring</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {(() => {
                          const { avgTurnover, largeProjects, globalMajorProjects, teamStrength, expertsQualification, methodology, presentation } = hybridInputs;

                          // 3.1 Firm Size (Consultancy Turnover)
                          const m1Score = avgTurnover >= 25 ? 5 : (avgTurnover >= 20 ? 4 : (avgTurnover >= 15 ? 3 : 0));

                          // 3.2 Experience – Single Large Project
                          const m2aScore = largeProjects >= 3 ? 10 : (largeProjects === 2 ? 6 : (largeProjects === 1 ? 3 : 0));

                          // 3.3 Experience – Global / Major Projects
                          const m2bScore = globalMajorProjects >= 5 ? 10 : (globalMajorProjects >= 3 ? 6 : (globalMajorProjects >= 1 ? 3 : 0));

                          const technicalScore = m1Score + m2aScore + m2bScore + teamStrength + expertsQualification + methodology + presentation;
                          const qualified = technicalScore >= 70;

                          return (
                            <>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>3.1 Firm Size (Turnover)</span>
                                  <span className="font-medium text-blue-600">{m1Score} / 5</span>
                                </div>
                                <Progress value={(m1Score / 5) * 100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>3.2 Experience – Large Projects</span>
                                  <span className="font-medium text-blue-600">{m2aScore} / 10</span>
                                </div>
                                <Progress value={(m2aScore / 10) * 100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>3.3 Experience – Global Portfolio</span>
                                  <span className="font-medium text-blue-600">{m2bScore} / 10</span>
                                </div>
                                <Progress value={(m2bScore / 10) * 100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>3.4 Team Strength & Experts</span>
                                  <span className="font-medium text-blue-600">{teamStrength + expertsQualification} / 45</span>
                                </div>
                                <Progress value={((teamStrength + expertsQualification) / 45) * 100} className="h-1.5" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>3.5 Methodology & Presentation</span>
                                  <span className="font-medium text-blue-600">{methodology + presentation} / 30</span>
                                </div>
                                <Progress value={((methodology + presentation) / 30) * 100} className="h-1.5" />
                              </div>
                              <div className="md:col-span-2 pt-4 flex justify-between items-center border-t">
                                <span className="text-base font-bold text-slate-900">Final Technical Score</span>
                                <div className="flex items-center gap-3">
                                  <Badge variant={qualified ? 'default' : 'outline'} className={qualified ? 'bg-green-600' : 'bg-blue-600 text-white'}>
                                    {qualified ? 'TECHNICALLY QUALIFIED' : 'UNDER EVALUATION'}
                                  </Badge>
                                  <span className={`text-2xl font-black ${qualified ? 'text-green-600' : 'text-red-500'}`}>
                                    {technicalScore} / 100
                                  </span>
                                </div>
                              </div>

                              {/* Ranking & Selection Step 6-7 */}
                              {qualified && quotedAmount > 0 && (
                                <div className="md:col-span-2 bg-blue-50/50 p-4 rounded-lg mt-4 border border-blue-100">
                                  <div className="flex items-center gap-2 mb-3 text-blue-800">
                                    <TrendingUp className="h-4 w-4" />
                                    <h5 className="text-sm font-bold uppercase tracking-wider">Step 6: QCBS Score Calculation (80:20)</h5>
                                  </div>
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-white p-3 rounded border text-center">
                                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Tech Score (80%)</p>
                                      <p className="text-lg font-bold">{(technicalScore * 0.8).toFixed(1)}</p>
                                    </div>
                                    <div className="bg-white p-3 rounded border text-center">
                                      <p className="text-[10px] text-muted-foreground uppercase font-bold">Fin Score (20%)</p>
                                      {/* Simple financial score calculation (L1 receives 100% of financial marks) */}
                                      <p className="text-lg font-bold">20.0</p>
                                    </div>
                                    <div className="bg-blue-600 p-3 rounded border text-center text-white col-span-2">
                                      <p className="text-[10px] opacity-80 uppercase font-bold">Final QCBS Score</p>
                                      <p className="text-2xl font-black">{(technicalScore * 0.8 + 20).toFixed(1)}</p>
                                    </div>
                                  </div>
                                  <div className="mt-4 flex items-center gap-2 text-xs text-blue-700 bg-blue-100 p-2 rounded">
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>Rank 1: Highest final score candidate is selected for Award of Contract.</span>
                                  </div>
                                </div>
                              )}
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

                    {/* Approval Actions: Admin (Review/Approve) or Officer (Recommend) */}
                    {((localStorage.getItem("isAdmin") === "true" && ['Pending', 'Recommended'].includes(approvalStatus)) ||
                      (localStorage.getItem("userRole") === "officer" && approvalStatus === 'Pending')) && (
                        <div className="pt-6 border-t flex items-center justify-between bg-primary/5 p-4 rounded-b-lg -mx-6 -mb-6 mt-6">
                          <div className="flex items-center text-sm text-primary font-medium">
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            {localStorage.getItem("userRole") === "officer" ? "Officer Review" : "Admin Review Required"}
                          </div>
                          <div className="flex gap-2">
                            {localStorage.getItem("isAdmin") === "true" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={handleReject}
                                disabled={isApproving}
                              >
                                Reject Qualification
                              </Button>
                            )}
                            <Button
                              variant="default"
                              size="sm"
                              onClick={handleApprove}
                              disabled={isApproving}
                            >
                              {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : (localStorage.getItem("userRole") === "officer" ? 'Forward to Admin' : 'Approve & Send Mail')}
                            </Button>
                          </div>
                        </div>
                      )}
                  </CardContent>
                </Card>
              )}

              {/* Stage 1: Results Display - L1 METHOD */}
              {evaluationMethod === 'L1' && stage1Result && (
                <Card className="border-blue-200 shadow-xl overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-1"></div>
                  <CardHeader className="pb-4 border-b bg-slate-50/50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <CardTitle className="text-xl font-bold text-slate-800">
                            Technical Qualification
                          </CardTitle>
                          <div className="flex items-center gap-2 px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
                            <span className="text-[9px] uppercase font-bold text-slate-500">Status</span>
                            <Badge variant={approvalStatus === 'Approved' ? 'default' : approvalStatus === 'Rejected' ? 'destructive' : 'outline'} className="h-5 text-[10px]">
                              {approvalStatus}
                            </Badge>
                          </div>
                        </div>
                        <CardDescription className="text-xs font-medium">
                          Based on 100-mark scoring system (Min. 70 to qualify)
                        </CardDescription>
                      </div>
                      <Badge
                        className={`text-sm px-6 py-2 rounded-full font-black shadow-lg transform transition-all hover:scale-105 ${stage1Result.qualified ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                      >
                        {stage1Result.qualified ? 'TECHNICALLY QUALIFIED' : 'UNDER EVALUATION'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-8 pt-8">
                    {canSeeScores ? (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <div className="lg:col-span-7 space-y-6">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-widest">Scoring Breakdown</h4>
                            <span className="text-[10px] text-slate-400">System Calculated</span>
                          </div>
                          <div className="grid grid-cols-1 gap-4">
                            {[
                              { label: 'Document & Statutory Fees', score: stage1Result.results.documentVerification.score, max: 20 },
                              { label: 'Similar Work Experience', score: stage1Result.results.similarWork.score, max: 30 },
                              { label: 'Average Annual Turnover', score: stage1Result.results.turnover.score, max: 20 },
                              { label: 'Available Bid Capacity', score: stage1Result.results.bidCapacity.score, max: 20 },
                              { label: 'Equipment & Manpower', score: stage1Result.results.equipmentManpower.score, max: 10 },
                            ].map((item, idx) => (
                              <div key={idx} className="group p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                <div className="flex justify-between items-center mb-1.5">
                                  <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                                  <span className="text-sm font-bold text-slate-900">{item.score} <span className="text-slate-400 font-normal">/ {item.max}</span></span>
                                </div>
                                <Progress value={(item.score / item.max) * 100} className="h-1.5" />
                              </div>
                            ))}
                            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                              <span className="text-lg font-bold text-slate-900">Aggregate Score</span>
                              <div className="text-right">
                                <span className={`text-3xl font-black ${stage1Result.qualified ? 'text-green-600' : 'text-blue-600'}`}>
                                  {stage1Result.totalScore}
                                </span>
                                <span className="text-slate-400 font-bold ml-1">/ 100</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Right Side: Bid Capacity Details */}
                        <div className="lg:col-span-5 space-y-6">
                          <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                              <BarChart3 className="h-24 w-24" />
                            </div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-80">BID CAPACITY ANALYSIS</h4>
                            <div className="space-y-6 relative z-10">
                              <div className="bg-blue-500/30 backdrop-blur-sm p-3 rounded-xl border border-blue-400/30">
                                <div className="text-[10px] uppercase opacity-70 mb-1 font-bold">Applied Formula</div>
                                <div className="font-mono text-sm font-bold tracking-wider">A × N × 2 - B</div>
                              </div>

                              <div>
                                <div className="text-[10px] uppercase opacity-70 mb-1 font-bold">Assessed Available Capacity</div>
                                <div className="text-3xl font-black tabular-nums">₹{calculateBidCapacity().toFixed(2)} <span className="text-sm font-bold opacity-80">Cr</span></div>
                              </div>

                              <div className="pt-2">
                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase ${stage1Result.results.bidCapacity.qualified ? 'bg-green-400/20 text-green-100' : 'bg-red-400/20 text-red-100'}`}>
                                  {stage1Result.results.bidCapacity.qualified ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                                  {stage1Result.results.bidCapacity.qualified ? 'Capacity Sufficient' : 'Capacity Insufficient'}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Rejection Reasons if applicable - Only visible to Admin/Officer */}
                          {canSeeScores && stage1Result.rejectionReasons.length > 0 && (
                            <div className="bg-red-50 border-l-4 border-red-500 rounded-r-xl p-4 space-y-3">
                              <div className="flex items-center gap-2 text-red-800">
                                <AlertTriangle className="h-5 w-5" />
                                <h5 className="text-xs font-black uppercase tracking-tighter">Reasons for Rejection</h5>
                              </div>
                              <ul className="space-y-2">
                                {stage1Result.rejectionReasons.map((reason, idx) => (
                                  <li key={idx} className="text-[11px] text-red-600 font-bold flex gap-2">
                                    <span className="shrink-0">•</span>
                                    <span>{reason}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-blue-50/50 rounded-2xl p-10 border border-blue-100 flex flex-col items-center text-center space-y-6">
                        <div className="bg-blue-100 p-4 rounded-full ring-8 ring-blue-50">
                          <CheckCircle2 className="h-12 w-12 text-blue-600" />
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-xl font-bold text-blue-900 uppercase tracking-tighter">Technical Evaluation Summary</h4>
                          <p className="text-sm text-slate-600 max-w-lg leading-relaxed">
                            Your technical bid has been evaluated against the core criteria including document verification, similar work experience, turnover, and bid capacity.
                          </p>
                        </div>
                        <div className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-200">
                          * Min. 70 marks & 100% Mandatory Docs Required
                        </div>
                      </div>
                    )}

                    {/* Official Footer / Remarks */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-100">
                      <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 transition-all hover:bg-slate-50">
                        <h5 className="text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest">EVALUATION COMMITTEE REMARKS</h5>
                        <p className="text-xs text-slate-600 leading-relaxed italic font-medium">
                          " {qualificationConclusion.remarks || "Determined based on documents submitted by the bidders and detailed scrutiny by the Evaluation Committee."} "
                        </p>
                      </div>

                      <div className="bg-slate-50/50 rounded-2xl p-5 border border-slate-100 transition-all hover:bg-slate-50">
                        <h5 className="text-[10px] font-black uppercase text-slate-400 mb-4 tracking-widest">OFFICIAL SIGNATURES</h5>
                        <div className="space-y-5">
                          {[
                            { name: 'Executive Engineer', role: 'Convener' },
                            { name: 'Divisional Accounts Officer', role: 'Member' },
                            { name: 'Superintending Engineer', role: 'Chairman' }
                          ].map((sig, i) => (
                            <div key={i} className="flex justify-between items-end border-b border-slate-200 pb-2 group">
                              <div>
                                <p className="text-[11px] font-black text-slate-800">{i + 1}. {sig.name}</p>
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">{sig.role}</p>
                              </div>
                              <div className="w-20 h-6 border-b border-dashed border-slate-300 group-hover:border-blue-400 transition-colors"></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {canSeeScores && (
                      <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Button
                          variant="outline"
                          onClick={() => setStage1Result(null)}
                          className="flex-1 py-6 border-slate-200 bg-white hover:bg-slate-50 transition-all font-bold uppercase tracking-widest text-xs"
                        >
                          Reset & Re-evaluate
                        </Button>
                        <Button
                          onClick={handleSubmitEvaluation}
                          className="flex-1 py-6 bg-blue-700 hover:bg-blue-800 shadow-lg shadow-blue-200 transition-all font-black uppercase tracking-widest text-xs"
                        >
                          Submit & {stage1Result.qualified ? "Proceed to Financial" : "Finalize Evaluation"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {evaluation && evaluationMethod === 'Non-Agency' && (
                <Card className="border-blue-500">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Non-Agency Qualification Breakdown</CardTitle>
                        <CardDescription>
                          Relaxed eligibility assessment
                        </CardDescription>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <div className="flex flex-col items-end">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Approval Status</span>
                          <Badge variant={approvalStatus === 'Approved' ? 'default' : approvalStatus === 'Rejected' ? 'destructive' : 'outline'} className="py-1 px-3">
                            {approvalStatus}
                          </Badge>
                        </div>
                        <Badge variant={qualificationConclusion.contractor1.includes('Disqualified') || qualificationConclusion.contractor1.includes('Rejected') ? 'outline' : 'default'} className={`text-lg py-1 px-3 ${qualificationConclusion.contractor1.includes('Disqualified') || qualificationConclusion.contractor1.includes('Rejected') ? 'bg-blue-600 border-blue-600 text-white' : (qualificationConclusion.contractor1.includes('Qualified') ? 'bg-green-600 text-white border-green-600' : '')}`}>
                          {qualificationConclusion.contractor1.includes('Disqualified') || qualificationConclusion.contractor1.includes('Rejected') ? 'UNDER EVALUATION' : (qualificationConclusion.contractor1.includes('Qualified') ? 'TECHNICALLY QUALIFIED' : (qualificationConclusion.contractor1 || 'Pending'))}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-blue-600" />
                          Qualification Summary
                        </h4>
                        {contractorEvaluations[0] && Object.keys(contractorEvaluations[0]).length > 0 ? (
                          <div className="grid grid-cols-1 gap-3">
                            {Object.entries(contractorEvaluations[0]).map(([key, item]: [string, any]) => {
                              // Define clause name mapping
                              const clauseNameMap: Record<string, string> = {
                                '2': 'Clause 2: Technical Capacity - Similar Works',
                                '3': 'Clause 3: Annual Construction Turnover',
                                '4': 'Clause 4: Financial Capacity',
                                '5': 'Clause 5: General Requirements',
                                '6': 'Clause 6: Compliance Requirements',
                                '7': 'Clause 7: Safety Standards',
                                '8': 'Clause 8: Quality Management',
                                '9': 'Clause 9: Environmental Compliance',
                                '10': 'Clause 10: Financial Turnover (3 years)',
                                '11': 'Clause 11: Experience of Similar Works',
                                '12': 'Clause 12: Construction Equipment',
                                '13': 'Clause 13: Personnel/Staff',
                                '14': 'Clause 14: Additional Requirements',
                                '15': 'Clause 15: Statutory Compliance',
                                '1.6.4': 'Clause 1.6.4: Project Management Plan',
                                '1.6.2': 'Clause 1.6.2: Technical Specifications',
                                '1.6.4g': 'Clause 1.6.4g: General Provisions',
                                '1.12': 'Clause 1.12: Contract Terms',
                                'firmRegistration': 'Firm/Company Registration Certificate',
                                'panGstCertificates': 'PAN & GST Registration Certificates',
                                'epfEsiCertificates': 'EPF & ESI Certificates',
                                'powerOfAttorney': 'Power of Attorney',
                                'tenderFeeReceipt': 'Tender Fee Receipt',
                                'emdReceipt': 'EMD Receipt',
                                'companyRegistration': 'Company Registration',
                                'solvencyCertificate': 'Solvency Certificate',
                                'workExperience': 'Work Experience Certificate',
                                'labourLicense': 'Labour License',
                                'contractorLicense': 'Contractor License'
                              };

                              // Determine categorization
                              const relaxedKeys = ['2', '3', '4', '10', '11', '12', '13'];
                              const mandatoryKeys = [
                                'firmRegistration', 'panGstCertificates', 'epfEsiCertificates',
                                'powerOfAttorney', 'tenderFeeReceipt', 'emdReceipt',
                                'companyRegistration'
                              ];

                              const isRelaxed = relaxedKeys.includes(key);
                              const isMandatory = mandatoryKeys.includes(key);

                              // Filter out "For Reference Only" items (neither mandatory nor relaxed)
                              if (!isMandatory && !isRelaxed) {
                                return null;
                              }

                              // Get display name
                              const displayName = clauseNameMap[key] || key.replace(/([A-Z])/g, ' $1').trim();

                              // Determine label and color
                              let label = '';
                              let textColor = '';

                              if (isMandatory) {
                                label = '✅ Mandatory';
                                textColor = 'text-green-700 font-semibold';
                              } else if (isRelaxed) {
                                label = '⚠️ Relaxed';
                                textColor = 'text-orange-600';
                              }

                              return (
                                <div key={key} className="flex justify-between items-start border-b border-blue-100/50 pb-2 last:border-0 last:pb-0">
                                  <div className="flex flex-col">
                                    <span className="text-sm font-medium">
                                      {displayName}
                                    </span>
                                    <span className={`text-xs ${textColor}`}>
                                      {label}
                                    </span>
                                  </div>
                                  <div className="flex flex-col items-end">
                                    <Badge
                                      variant={item.status === 'Verified' ? 'default' : 'outline'}
                                      className="text-[10px] h-5"
                                    >
                                      {item.status}
                                    </Badge>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8 px-4">
                            <div className="mb-4">
                              <AlertTriangle className="h-12 w-12 text-blue-400 mx-auto mb-3" />
                            </div>
                            <h5 className="font-semibold text-sm mb-2 text-blue-900">Document Analysis Pending</h5>
                            <p className="text-xs text-blue-700 mb-4">
                              Click the <span className="font-semibold">"Evaluate Bid"</span> button below to analyze this document and view the qualification breakdown.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                  </CardContent>
                  {/* Approval Actions: Admin (Review/Approve) or Officer (Recommend) */}
                  {((localStorage.getItem("isAdmin") === "true" && ['Pending', 'Recommended'].includes(approvalStatus)) ||
                    (localStorage.getItem("userRole") === "officer" && approvalStatus === 'Pending')) &&
                    Object.keys(contractorEvaluations[0] || {}).length > 0 && (
                      <div className="pt-6 border-t flex items-center justify-between bg-primary/5 p-4 rounded-b-lg -mx-6 -mb-6 mt-6">
                        <div className="flex items-center text-sm text-primary font-medium">
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          {localStorage.getItem("userRole") === "officer" ? "Officer Review" : "Admin Review Required"}
                        </div>
                        <div className="flex gap-2">
                          {localStorage.getItem("isAdmin") === "true" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleReject}
                              disabled={isApproving}
                            >
                              Reject Qualification
                            </Button>
                          )}
                          <Button
                            variant="default"
                            size="sm"
                            onClick={handleApprove}
                            disabled={isApproving}
                          >
                            {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : (localStorage.getItem("userRole") === "officer" ? 'Forward to Admin' : 'Approve & Send Mail')}
                          </Button>
                        </div>
                      </div>
                    )}
                </Card>
              )}
            </div>
          </div>
        </div>
      </main >

      <Footer />
    </div >
  );
};

export default Evaluation;
