import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { FileText, Loader2, Sparkles, CheckCircle, Download, Copy, Plus, Trash2, Upload, ExternalLink, ArrowRight, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, AlertTriangle, FilePenLine } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { localAuth } from "@/services/localAuth";
import localDB from "@/services/localDB";
import { draftBidDocument, analyzeDocument } from "@/services/aiService";
import { toast } from "sonner";
import { formTemplates } from "@/data/formTemplates";

import { extractFieldsFromForms, extractFormFields, fillFormFields } from "@/utils/formFieldExtractor";
import ChatBot from "@/components/ChatBot";
import { DocumentValidation, DocumentItem } from "@/components/DocumentValidation";

// List of Andhra Pradesh Departments and Organizations
const ANDHRA_PRADESH_DEPARTMENTS = [
  "Greater Visakhapatnam Smart City Corporation Limited",
  "A P STATE HOUSING CORPORATION LIMITED",
  "A P Factories",
  "A P FOREST DEPARTMENT",
  "A P Labour Welfare Board",
  "APMSIDC",
  "A P PLANNING DEPARTMENT",
  "A P State Agro Industries Development Corporation Limited",
  "A P State Seed Certification Authority",
  "A.P Building & Other Construction Workers Welfare Board",
  "A.P. LEGISLATURE SECRETARIAT",
  "ACHARYA NAGARJUNA UNIVERSITY",
  "ACHARYA NG RANGA AGRICULTURAL UNIVERSITY",
  "Adult Education Department",
  "AGRICULTURAL MARKETING DEPARTMENT",
  "Amaravati Development Corporation Limited",
  "ANANTAPURAMU HINDUPUR URBAN DEVELOPMENT AUTHORITY",
  "ANDHRA PRADESH HOUSING BOARD",
  "Andhra Kesari University",
  "Andhra Pradesh Capital Region Development Authority",
  "Andhra Pradesh Medical Services Infrastructure Development Corporation",
  "Andhra Pradesh State Road Transport Corporation",
  "Andhra Pradesh Transmission Corporation Limited",
  "Andhra Pradesh Power Generation Corporation Limited",
  "Andhra Pradesh Power Distribution Corporation Limited",
  "Andhra Pradesh Industrial Infrastructure Corporation",
  "Andhra Pradesh Housing Board",
  "Andhra Pradesh Tourism Development Corporation",
  "Andhra Pradesh Mineral Development Corporation",
  "Andhra Pradesh State Warehousing Corporation",
  "Andhra Pradesh State Civil Supplies Corporation",
  "Andhra Pradesh State Financial Corporation",
  "Andhra Pradesh State Seeds Development Corporation",
  "Andhra Pradesh State Handloom Weavers Co-operative Society",
  "Andhra Pradesh State Co-operative Bank",
  "Department of Agriculture",
  "Department of Animal Husbandry & Fisheries",
  "Department of Cooperation",
  "Department of Energy",
  "Department of Finance",
  "Department of Health, Medical & Family Welfare",
  "Department of Higher Education",
  "Department of Industries & Commerce",
  "Department of Information Technology, Electronics & Communications",
  "Department of Infrastructure & Investment",
  "Department of Irrigation",
  "Department of Labour, Employment, Training & Factories",
  "Department of Municipal Administration & Urban Development",
  "Department of Panchayat Raj & Rural Development",
  "Department of Revenue",
  "Department of School Education",
  "Department of Social Welfare",
  "Department of Transport, Roads & Buildings",
  "Department of Water Resources",
  "Department of Women Development, Child Welfare & Disabled Welfare",
  "Department of Youth Services, Tourism & Culture",
  "DRDA (District Rural Development Agency)",
  "Municipal Corporation of Greater Visakhapatnam",
  "Municipal Corporation of Vijayawada",
  "Municipal Corporation of Guntur",
  "Municipal Corporation of Tirupati",
  "Urban Development Authority",
  "Water Resources Department",
  "Public Works Department",
  "Education Department",
  "Health Department",
  "Revenue Department",
  "Police Department",
  "Fire Services Department",
  "Environment, Forest, Science & Technology Department",
  "Food & Civil Supplies Department",
  "General Administration Department",
  "Law Department",
  "Minority Welfare Department",
  "Tribal Welfare Department",
  "Backward Classes Welfare Department",
  "Home Department",
  "Commercial Taxes Department",
  "Excise Department",
  "Registration & Stamps Department",
  "Endowments Department",
  "Horticulture Department",
  "Sericulture Department",
  "Fisheries Department",
  "Ground Water Department",
  "Mines & Geology Department",
  "Science & Technology Department",
  "Archaeology & Museums Department",
  "Library Services",
  "State Project Office",
  "District Collector Office",
  "Joint Collector Office",
  "Revenue Divisional Office",
  "Mandal Revenue Office",
  "Municipal Commissioner Office",
  "Panchayat Secretary Office",
  "Other (Specify)"
];

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

const TENDER_SECTORS = [
  "Infrastructure & Construction",
  "Power & Energy",
  "Water & Sanitation",
  "Healthcare & Medical",
  "Education & Skill Development",
  "IT, Software & Digital Services",
  "Agriculture & Allied Activities",
  "Transport & Logistics",
  "Manufacturing & Industrial",
  "Oil, Gas & Petroleum",
  "Urban Development & Municipal Services",
  "Defence & Security",
  "Office & Administration",
  "Chemicals & Pharmaceuticals",
  "Mining & Minerals",
  "Environment & Sustainability",
  "Consultancy & Professional Services",
  "Textiles, Clothing & Miscellaneous",
  "Other"
];

const Draft = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [drafting, setDrafting] = useState(false);
  const [draftedDocument, setDraftedDocument] = useState("");
  const [isValidationActive, setIsValidationActive] = useState(false);
  const [validationRfpText, setValidationRfpText] = useState("");
  const [bidId, setBidId] = useState("");
  const [activeTab, setActiveTab] = useState("draft");

  // New state for PDF generation workflow
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState("");
  const [showValidationButton, setShowValidationButton] = useState(false);
  const [amendmentIssues, setAmendmentIssues] = useState<{ section: string, field: string }[]>([]);


  useEffect(() => {
    // Generate unique Bid ID: BID-YYYY-XXXXXX
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 900000) + 100000;
    setBidId(`BID-${year}-${random}`);
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      if (isAdmin) return;

      try {
        const { data, error } = await localAuth.getCurrentUser();
        if (error || !data?.user?.id) {
          toast.error(t('draft.signIn'));
          navigate('/');
        }
      } catch (err) {
        navigate('/');
      }
    };
    checkAuth();
    loadRecentDrafts();
  }, [navigate]);

  const [recentDrafts, setRecentDrafts] = useState<any[]>([]);

  const loadRecentDrafts = async () => {
    try {
      const { data: userData } = await localAuth.getCurrentUser();
      const isAdmin = localStorage.getItem("isAdmin") === "true";

      // If admin, pass undefined to fetch all. If user, pass their ID.
      const userId = isAdmin ? undefined : userData?.user?.id;

      if (userId || isAdmin) {
        const drafts = await localDB.getDrafts(userId);
        setRecentDrafts(drafts);
      }
    } catch (err) {
      console.error('Error loading drafts:', err);
    }
  };

  // === FORM FIELDS BASED ON DETAILED TENDER STRUCTURE ===
  // 1. Basic Tender Identification
  const [tenderCategory, setTenderCategory] = useState<"work" | "service" | "product" | "">("");
  const [projectTitle, setProjectTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [projectType, setProjectType] = useState<string>("");
  const [bidToRaEnabled, setBidToRaEnabled] = useState<"yes" | "no" | "">("");
  const [raPercentage, setRaPercentage] = useState("");
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [branchName, setBranchName] = useState("");

  // Auto-filled Document Numbers
  const [panNumber, setPanNumber] = useState("");
  const [labourLicenseNumber, setLabourLicenseNumber] = useState("");
  const [firmRegistrationNumber, setFirmRegistrationNumber] = useState("");

  // 2. Location Details
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [mandal, setMandal] = useState("");
  const [city, setCity] = useState("");

  // 3. Sector & Classification
  const [sector, setSector] = useState("");
  const [selectedSector, setSelectedSector] = useState("");
  const [classification, setClassification] = useState("");
  const [bidStartDate, setBidStartDate] = useState("");
  const [bidEndDate, setBidEndDate] = useState("");
  const [preBidMeetingLocation, setPreBidMeetingLocation] = useState("");
  const [boqDetails, setBoqDetails] = useState("");
  const [govtNorms, setGovtNorms] = useState("");
  const [quantity, setQuantity] = useState("");

  // 4. Financial Details
  const [emd, setEmd] = useState("");
  const [pbg, setPbg] = useState("");
  const [benchmarkValue, setBenchmarkValue] = useState("");
  const [contractStartDate, setContractStartDate] = useState("");
  const [contractEndDate, setContractEndDate] = useState("");
  const [contractDuration, setContractDuration] = useState("");

  // Financial Eligibility
  const [financialEligibility, setFinancialEligibility] = useState({
    quotation: false,
    gst: false,
    itr: false,
    tds: false,
    gstReg: false,
    cgst: false,
    sgst: false,
    igst: false
  });

  // 5. GST Details
  const [gstin, setGstin] = useState("");
  const [gstApplicable, setGstApplicable] = useState<"yes" | "no" | "">("");
  const [cgst, setCgst] = useState("");
  const [sgst, setSgst] = useState("");
  const [igst, setIgst] = useState("");
  const [isInterState, setIsInterState] = useState(false);

  const totalGstPercent = useMemo(() => {
    const isApplicable = gstApplicable === "yes" || financialEligibility.gst;
    if (!isApplicable) return 0;
    if (isInterState) return parseFloat(igst) || 0;
    return (parseFloat(cgst) || 0) + (parseFloat(sgst) || 0);
  }, [gstApplicable, financialEligibility.gst, isInterState, igst, cgst, sgst]);

  // 6. Technical Requirements
  const [experienceYears, setExperienceYears] = useState("");
  const [percentageOption, setPercentageOption] = useState<"80%" | "60%" | "40%" | "">("");
  const [similarWorkExperience, setSimilarWorkExperience] = useState("");
  const [resourceRequirements, setResourceRequirements] = useState("");
  const [avgAnnualTurnover, setAvgAnnualTurnover] = useState("");

  // Similar Works Data (dynamic based on percentage option)
  interface SimilarWork {
    nameOfWork: string;
    departmentClient: string;
    agreementValue: string;
    completionDate: string;
    certificateFile: File | null;
  }

  const [similarWorks, setSimilarWorks] = useState<SimilarWork[]>([
    { nameOfWork: "", departmentClient: "", agreementValue: "", completionDate: "", certificateFile: null }
  ]);

  // Update similar works array when percentage option changes
  useEffect(() => {
    if (percentageOption === "80%") {
      setSimilarWorks([{ nameOfWork: "", departmentClient: "", agreementValue: "", completionDate: "", certificateFile: null }]);
    } else if (percentageOption === "60%") {
      setSimilarWorks([
        { nameOfWork: "", departmentClient: "", agreementValue: "", completionDate: "", certificateFile: null },
        { nameOfWork: "", departmentClient: "", agreementValue: "", completionDate: "", certificateFile: null }
      ]);
    } else if (percentageOption === "40%") {
      setSimilarWorks([
        { nameOfWork: "", departmentClient: "", agreementValue: "", completionDate: "", certificateFile: null },
        { nameOfWork: "", departmentClient: "", agreementValue: "", completionDate: "", certificateFile: null },
        { nameOfWork: "", departmentClient: "", agreementValue: "", completionDate: "", certificateFile: null }
      ]);
    } else {
      setSimilarWorks([]); // Clear if no option selected or other option
    }
  }, [percentageOption]);

  const updateSimilarWork = (index: number, field: keyof SimilarWork, value: string | File | null) => {
    setSimilarWorks(prev => prev.map((work, i) =>
      i === index ? { ...work, [field]: value } : work
    ));
  };

  const [exceptions, setExceptions] = useState({
    experience: false,
    turnover: false,
    emd: false
  });
  const [exemptionApplicable, setExemptionApplicable] = useState("");
  const [hasEpf, setHasEpf] = useState(false);
  const [hasEsi, setHasEsi] = useState(false);
  const [isStartupMsme, setIsStartupMsme] = useState(false);

  // 6. Document Declarations (checklist – actual upload handled elsewhere)
  const [communityCategory, setCommunityCategory] = useState("");
  const [organizationType, setOrganizationType] = useState("");
  const [vendorType, setVendorType] = useState<string>("");
  const [hasTechnicalDocs, setHasTechnicalDocs] = useState(false);
  const [hasFinancialDocs, setHasFinancialDocs] = useState(false);
  const [hasCertificates, setHasCertificates] = useState(false);
  const [hasAadhaar, setHasAadhaar] = useState(false);
  const [hasPan, setHasPan] = useState(false);
  const [hasEmd, setHasEmd] = useState(false);
  const [hasGstReg, setHasGstReg] = useState(false);
  const [hasLabourLicenseDoc, setHasLabourLicenseDoc] = useState(false);
  const [hasRegistrationCert, setHasRegistrationCert] = useState(false);
  const [hasItr, setHasItr] = useState(false);
  const [hasTurnoverCert, setHasTurnoverCert] = useState(false);
  const [hasEmpanelmentCert, setHasEmpanelmentCert] = useState(false);
  const [hasIsoCert, setHasIsoCert] = useState(false);
  const [hasOtherSupportingDocs, setHasOtherSupportingDocs] = useState(false);
  const [hasCancelledCheque, setHasCancelledCheque] = useState(false);
  const [hasPartnershipDeed, setHasPartnershipDeed] = useState(false);
  const [hasIncorporationCert, setHasIncorporationCert] = useState(false);
  const [hasMoa, setHasMoa] = useState(false);
  const [hasAoa, setHasAoa] = useState(false);
  const [hasJvAgreement, setHasJvAgreement] = useState(false);
  const [hasLeadPartnerAuth, setHasLeadPartnerAuth] = useState(false);
  const [hasPowerOfAttorney, setHasPowerOfAttorney] = useState(false);
  const [hasAnyOtherTechDoc, setHasAnyOtherTechDoc] = useState(false);
  const [hasAuthorizationLetter, setHasAuthorizationLetter] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [certificationFiles, setCertificationFiles] = useState<File[]>([]);
  const [quotationFile, setQuotationFile] = useState<File | null>(null);
  const [itrFile, setItrFile] = useState<File | null>(null);
  const [tdsFile, setTdsFile] = useState<File | null>(null);
  const [supportingInputsCount, setSupportingInputsCount] = useState(1);
  const [certificationInputsCount, setCertificationInputsCount] = useState(1);
  const [isScanning, setIsScanning] = useState(false);
  const [itrText, setItrText] = useState("");
  const [tdsText, setTdsText] = useState("");

  // Document Validation State
  const [documentFiles, setDocumentFiles] = useState<Record<string, File | null>>({});
  const [documentValidationStatus, setDocumentValidationStatus] = useState<Record<string, {
    validated: boolean;
    status: "pending" | "valid" | "invalid" | "missing";
    message?: string;
  }>>({});

  const [techDocDetails, setTechDocDetails] = useState<Record<string, {
    number: string;
    name: string;
    orgType?: string;
    startDate: string;
    endDate: string;
  }>>({});

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...newFiles]);
      toast.success(`${newFiles.length} ${t('draft.supportingAdded')}`);
    }
  };

  const handleCertificationUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setCertificationFiles(prev => [...prev, ...newFiles]);
      toast.success(`${newFiles.length} ${t('draft.certAdded')}`);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    toast.info(t('draft.supportingRemoved'));
  };

  const removeCertificationFile = (index: number) => {
    setCertificationFiles(prev => prev.filter((_, i) => i !== index));
    toast.info(t('draft.certRemoved'));
  };

  const handleQuotationUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setQuotationFile(file);
      toast.success(`${t('draft.quotationSelected')}: "${file.name}"`);
    }
  };

  const handleItrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setItrFile(file);
      toast.success(`${t('draft.itrSelected')}: "${file.name}"`);
    }
  };

  const handleTdsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setTdsFile(file);
      toast.success(`${t('draft.tdsSelected')}: "${file.name}"`);
    }
  };

  // 7. Technical Forms & Annexures
  // Initialize all forms as selected by default, or specific valid defaults
  const [selectedTechForms, setSelectedTechForms] = useState<Record<string, boolean>>({
    "Form 3A": false, "Form 3B": false, "Form 3C": false, "Form 3D": false,
    "Form 3E": false, "Form 3F": false, "Form 3G": false, "Form 3H": false,
    "Form 3I": false, "Form 3J": false, "Form 3K": false, "Form 3L": false,
    "Form 3M": false, "Form 3N": false, "Form 3O": false, "Form 3P": false,
    "Form 3Q": false
  });
  const [selectedFinForms, setSelectedFinForms] = useState<Record<string, boolean>>({
    "Form 4A": false, "Form 4B": false
  });
  const [selectedContractForms, setSelectedContractForms] = useState<Record<string, boolean>>({
    "Form of Contract": false,
    "General Conditions of Contract (GCC)": false,
    "Special Conditions of Contract (SCC)": false,
    "Performance Bank Guarantee Format": false
  });

  const toggleTechForm = (id: string) => {
    setSelectedTechForms(prev => ({ ...prev, [id]: !prev[id] }));
  };
  const toggleAllTechForms = (checked: boolean) => {
    const updated = { ...selectedTechForms };
    Object.keys(updated).forEach(k => updated[k] = checked);
    setSelectedTechForms(updated);
  };

  const toggleFinForm = (id: string) => {
    setSelectedFinForms(prev => ({ ...prev, [id]: !prev[id] }));
  };
  const toggleAllFinForms = (checked: boolean) => {
    const updated = { ...selectedFinForms };
    Object.keys(updated).forEach(k => updated[k] = checked);
    setSelectedFinForms(updated);
  };

  const toggleContractForm = (id: string) => {
    setSelectedContractForms(prev => ({ ...prev, [id]: !prev[id] }));
  };
  const toggleAllContractForms = (checked: boolean) => {
    const updated = { ...selectedContractForms };
    Object.keys(updated).forEach(k => updated[k] = checked);
    setSelectedContractForms(updated);
  };

  const handleScanDocument = async (file: File | null, type: string, documentId?: string) => {
    if (!file) {
      toast.error(t('draft.selectFileFirst').replace('{{type}}', type));
      return;
    }

    setIsScanning(true);
    const toastId = toast.loading(t('draft.aiScanning').replace('{{type}}', type));

    try {
      const formData = new FormData();
      formData.append('files', file);

      const response = await fetch('http://localhost:8011/api/analyze-documents', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        const analysis = result.analyses[0];
        const text = analysis.text;
        const data = analysis.extracted_data || {};

        // Auto-fill fields based on backend extraction
        if (data.turnover && (type.includes('ITR') || type.includes('Turnover'))) {
          setAvgAnnualTurnover(data.turnover);
          toast.success(`${t('draft.autoFillTurnover')}: ₹${data.turnover}`);
        }
        if (data.pan_number && type.includes('PAN')) {
          // Assuming there's a setPanNumber state, otherwise just notify
          toast.success(`${t('draft.verifyPan')}: ${data.pan_number}`);
        }
        if (data.gst_number && type.includes('GST')) {
          setGstin(data.gst_number);
          toast.success(`${t('draft.autoFillGst')}: ${data.gst_number}`);
        }
        if (data.registration_number && (type.includes('Firm') || type.includes('Registration'))) {
          // Use this for any generic registration number field if available
          toast.success(`${t('draft.capturedReg')}: ${data.registration_number}`);
        }

        // Update validation status if documentId is provided
        if (documentId) {
          handleDocumentFileChange(documentId, file);
          setDocumentValidationStatus(prev => ({
            ...prev,
            [documentId]: {
              validated: true,
              status: "valid",
              message: `AI scanned: ${text.slice(0, 50)}... [Data Extracted]`
            }
          }));

          // Store extracted technical details
          if (data.registration_number || data.entity_name || data.start_date || data.end_date) {

            // Auto-set organization type if extracted
            if (data.organization_type) {
              setOrganizationType(data.organization_type);

              // Map to vendorType dropdown
              const orgTypeLower = data.organization_type.toLowerCase();
              if (orgTypeLower.includes('private limited') || orgTypeLower.includes('pvt ltd')) {
                setVendorType('Private Limited Company');
              } else if (orgTypeLower.includes('partnership')) {
                setVendorType('Partnership Firm');
              } else if (orgTypeLower.includes('proprietor')) {
                setVendorType('Proprietor');
              } else if (orgTypeLower.includes('joint') || orgTypeLower.includes('consortium')) {
                setVendorType('Joint Vendor');
              } else {
                setVendorType('Others');
              }

              toast.success(`Captured Organization Type: ${data.organization_type}`);
            }

            setTechDocDetails(prev => ({
              ...prev,
              [documentId]: {
                number: data.registration_number || "",
                name: data.entity_name || "",
                orgType: data.organization_type || "",
                startDate: data.start_date || "",
                endDate: data.end_date || ""
              }
            }));
            toast.success(`Generated details for ${type}: ${data.registration_number || 'No ID'}`);
          }
        }

        // Generic mapping based on type
        if (type.toLowerCase().includes('itr')) setItrText(text);
        if (type.toLowerCase().includes('tds')) setTdsText(text);

        // If scanning a specific document, we can potentially auto-fill some fields
        toast.success(`✅ ${t('draft.aiScanComplete').replace('{{type}}', type)}`, { id: toastId });

        // Toggle the checklist state
        const stateSetters: Record<string, (val: boolean) => void> = {
          'PAN': setHasPan, 'Aadhaar': setHasAadhaar, 'ITR': setHasItr,
          'Labour License': setHasLabourLicenseDoc, 'Firm Registration': setHasRegistrationCert,
          'ISO': setHasIsoCert, 'EMD': setHasEmd, 'Turnover': setHasTurnoverCert,
          'Auth Letter': setHasAuthorizationLetter, 'GST': setHasGstReg,
          'Bank': setHasCancelledCheque, 'ITR File': setHasItr
        };

        Object.entries(stateSetters).forEach(([key, setter]) => {
          if (type.includes(key)) setter(true);
        });

      } else {
        throw new Error(result.error);
      }
    } catch (err: any) {
      toast.error(`${t('draft.scanFailed')}: ${err.message}`, { id: toastId });
    } finally {
      setIsScanning(false);
    }
  };

  // Generate document list based on current state
  const generateDocumentList = useMemo((): DocumentItem[] => {
    const docs: DocumentItem[] = [];

    // Category: Certificates / Identity
    const idDocs = [
      { id: "pan_card", label: "PAN Card", state: hasPan, required: true },
      { id: "aadhaar_card", label: "Aadhaar Card", state: hasAadhaar, required: true },
    ];

    idDocs.forEach(d => {
      docs.push({
        id: d.id,
        label: d.label,
        category: "Certificates / Identity",
        required: d.required,
        uploaded: d.state,
        file: documentFiles[d.id],
        validated: documentValidationStatus[d.id]?.validated || false,
        validationStatus: documentValidationStatus[d.id]?.status || "pending",
        validationMessage: documentValidationStatus[d.id]?.message
      });
    });

    // Category: Financial Documents
    const finDocs = [
      { id: "itr_document", label: "Income Tax Return (ITR)", state: !!itrFile || hasItr, required: true, file: itrFile },
      { id: "emd_receipt", label: "EMD Receipt", state: hasEmd, required: true },
      { id: "turnover_certificate", label: "Turnover Certificate", state: hasTurnoverCert, required: true },
      { id: "cancelled_cheque", label: "Cancelled Cheque", state: hasCancelledCheque, required: true },
      { id: "quotation_bid", label: "Price Quotation / Financial Bid", state: !!quotationFile, required: true, file: quotationFile },
      { id: "tds_cert", label: "TDS Certificate", state: !!tdsFile, required: false, file: tdsFile }
    ];

    finDocs.forEach(d => {
      docs.push({
        id: d.id,
        label: d.label,
        category: "Financial Documents",
        required: d.required,
        uploaded: d.state,
        file: d.file || documentFiles[d.id],
        validated: documentValidationStatus[d.id]?.validated || false,
        validationStatus: documentValidationStatus[d.id]?.status || "pending",
        validationMessage: documentValidationStatus[d.id]?.message
      });
    });

    // Category: Technical Documents
    const techDocsList = [
      { id: "labour_license", label: "Labour License", state: hasLabourLicenseDoc, required: true },
      { id: "firm_registration", label: "Firm Registration", state: hasRegistrationCert, required: true },
      { id: "iso_certification", label: "ISO Certification", state: hasIsoCert, required: true },
      { id: "empanelment_cert", label: "Empanelment Certificate", state: hasEmpanelmentCert, required: false },
    ];

    techDocsList.forEach(d => {
      docs.push({
        id: d.id,
        label: d.label,
        category: "Technical Documents",
        required: d.required,
        uploaded: d.state,
        file: documentFiles[d.id],
        validated: documentValidationStatus[d.id]?.validated || false,
        validationStatus: documentValidationStatus[d.id]?.status || "pending",
        validationMessage: documentValidationStatus[d.id]?.message
      });
    });

    // Category: Technical Forms (Conditional)
    if (selectedTechForms["Form 3A"]) {
      // Form 3B: Consultant / Firm Profile
      docs.push({
        id: "form_3b",
        label: "Form 3B (Experience Details)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3B"],
        file: documentFiles["form_3b"],
        validated: documentValidationStatus["form_3b"]?.validated || false,
        validationStatus: documentValidationStatus["form_3b"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3b"]?.message
      });

      // Form 3C: Experience of the Firm
      docs.push({
        id: "form_3c",
        label: "Form 3C (Experience of the Firm)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3C"],
        file: documentFiles["form_3c"],
        validated: documentValidationStatus["form_3c"]?.validated || false,
        validationStatus: documentValidationStatus["form_3c"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3c"]?.message
      });

      // Form 3D: Details of Similar Project Experience
      docs.push({
        id: "form_3d",
        label: "Form 3D (Similar Project Experience)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3D"],
        file: documentFiles["form_3d"],
        validated: documentValidationStatus["form_3d"]?.validated || false,
        validationStatus: documentValidationStatus["form_3d"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3d"]?.message
      });

      // Form 3E: Approach & Methodology
      docs.push({
        id: "form_3e",
        label: "Form 3E (Approach & Methodology)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3E"],
        file: documentFiles["form_3e"],
        validated: documentValidationStatus["form_3e"]?.validated || false,
        validationStatus: documentValidationStatus["form_3e"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3e"]?.message
      });

      // Form 3F: Work Plan & Time Schedule
      docs.push({
        id: "form_3f",
        label: "Form 3F (Work Plan & Time Schedule)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3F"],
        file: documentFiles["form_3f"],
        validated: documentValidationStatus["form_3f"]?.validated || false,
        validationStatus: documentValidationStatus["form_3f"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3f"]?.message
      });

      // Form 3G: RFP Processing Fee & Bid Security Details
      docs.push({
        id: "form_3g",
        label: "Form 3G (Fee & Bid Security Details)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3G"],
        file: documentFiles["form_3g"],
        validated: documentValidationStatus["form_3g"]?.validated || false,
        validationStatus: documentValidationStatus["form_3g"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3g"]?.message
      });

      // Form 3H: Team Composition & Key Personnel Details
      docs.push({
        id: "form_3h",
        label: "Form 3H (Team Composition)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3H"],
        file: documentFiles["form_3h"],
        validated: documentValidationStatus["form_3h"]?.validated || false,
        validationStatus: documentValidationStatus["form_3h"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3h"]?.message
      });

      // Form 3I: Curriculum Vitae (CV) of Key Personnel
      docs.push({
        id: "form_3i",
        label: "Form 3I (CV of Key Personnel)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3I"],
        file: documentFiles["form_3i"],
        validated: documentValidationStatus["form_3i"]?.validated || false,
        validationStatus: documentValidationStatus["form_3i"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3i"]?.message
      });

      // Form 3J: Staffing Schedule
      docs.push({
        id: "form_3j",
        label: "Form 3J (Staffing Schedule)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3J"],
        file: documentFiles["form_3j"],
        validated: documentValidationStatus["form_3j"]?.validated || false,
        validationStatus: documentValidationStatus["form_3j"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3j"]?.message
      });

      // Form 3K: Man-Month Deployment Statement
      docs.push({
        id: "form_3k",
        label: "Form 3K (Man-Month Deployment)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3K"],
        file: documentFiles["form_3k"],
        validated: documentValidationStatus["form_3k"]?.validated || false,
        validationStatus: documentValidationStatus["form_3k"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3k"]?.message
      });

      // Form 3L: Details of Ongoing Assignments
      docs.push({
        id: "form_3l",
        label: "Form 3L (Ongoing Assignments)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3L"],
        file: documentFiles["form_3l"],
        validated: documentValidationStatus["form_3l"]?.validated || false,
        validationStatus: documentValidationStatus["form_3l"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3l"]?.message
      });

      // Form 3M: Declaration of No Conflict of Interest
      docs.push({
        id: "form_3m",
        label: "Form 3M (No Conflict of Interest)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3M"],
        file: documentFiles["form_3m"],
        validated: documentValidationStatus["form_3m"]?.validated || false,
        validationStatus: documentValidationStatus["form_3m"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3m"]?.message
      });

      // Form 3N: Power of Attorney – Authorized Signatory
      docs.push({
        id: "form_3n",
        label: "Form 3N (Power of Attorney)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3N"],
        file: documentFiles["form_3n"],
        validated: documentValidationStatus["form_3n"]?.validated || false,
        validationStatus: documentValidationStatus["form_3n"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3n"]?.message
      });

      // Form 3O: Power of Attorney – Lead Member (JV/Consortium)
      docs.push({
        id: "form_3o",
        label: "Form 3O (POA Lead Member)",
        category: "Technical Forms",
        required: false, // Usually conditional on JV
        uploaded: selectedTechForms["Form 3O"],
        file: documentFiles["form_3o"],
        validated: documentValidationStatus["form_3o"]?.validated || false,
        validationStatus: documentValidationStatus["form_3o"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3o"]?.message
      });

      // Form 3P: Joint Bidding Agreement (JV/Consortium)
      docs.push({
        id: "form_3p",
        label: "Form 3P (Joint Bidding Agreement)",
        category: "Technical Forms",
        required: false, // Usually conditional on JV
        uploaded: selectedTechForms["Form 3P"],
        file: documentFiles["form_3p"],
        validated: documentValidationStatus["form_3p"]?.validated || false,
        validationStatus: documentValidationStatus["form_3p"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3p"]?.message
      });

      // Form 3Q: Undertaking / Declaration by the Applicant
      docs.push({
        id: "form_3q",
        label: "Form 3Q (Undertaking / Declaration)",
        category: "Technical Forms",
        required: true,
        uploaded: selectedTechForms["Form 3Q"],
        file: documentFiles["form_3q"],
        validated: documentValidationStatus["form_3q"]?.validated || false,
        validationStatus: documentValidationStatus["form_3q"]?.status || "pending",
        validationMessage: documentValidationStatus["form_3q"]?.message
      });
    }

    if (selectedTechForms["Form 3A"]) {
      // Form 4A: Financial Proposal – Summary
      docs.push({
        id: "form_4a",
        label: "Form 4A (Financial Proposal Summary)",
        category: "Financial Forms",
        required: true,
        uploaded: selectedFinForms["Form 4A"],
        file: documentFiles["form_4a"],
        validated: documentValidationStatus["form_4a"]?.validated || false,
        validationStatus: documentValidationStatus["form_4a"]?.status || "pending",
        validationMessage: documentValidationStatus["form_4a"]?.message
      });

      // Form 4B: Financial Proposal – Cost Break-up
      docs.push({
        id: "form_4b",
        label: "Form 4B (Summary of Costs)",
        category: "Financial Forms",
        required: true,
        uploaded: selectedFinForms["Form 4B"],
        file: documentFiles["form_4b"],
        validated: documentValidationStatus["form_4b"]?.validated || false,
        validationStatus: documentValidationStatus["form_4b"]?.status || "pending",
        validationMessage: documentValidationStatus["form_4b"]?.message
      });
    }

    // Category: Authorization
    docs.push({
      id: "authorization_letter",
      label: "Authorization Letter",
      category: "Authorization Letters",
      required: true,
      uploaded: hasAuthorizationLetter,
      file: documentFiles["authorization_letter"],
      validated: documentValidationStatus["authorization_letter"]?.validated || false,
      validationStatus: documentValidationStatus["authorization_letter"]?.status || "pending",
      validationMessage: documentValidationStatus["authorization_letter"]?.message
    });

    return docs;
  }, [
    hasPan, hasAadhaar, hasItr, itrFile, hasEmd, hasTurnoverCert, hasCancelledCheque,
    quotationFile, tdsFile, hasLabourLicenseDoc, hasRegistrationCert, hasIsoCert,
    hasEmpanelmentCert, selectedTechForms, selectedFinForms, hasAuthorizationLetter,
    documentFiles, documentValidationStatus
  ]);



  const handleValidateDocument = async (documentId: string) => {
    try {
      const doc = generateDocumentList.find(d => d.id === documentId);
      if (!doc || !doc.file) {
        toast.error(t('draft.fileNotFound'));
        return { valid: false, message: "File not found" };
      }

      setDocumentValidationStatus(prev => ({
        ...prev,
        [documentId]: { validated: false, status: "pending", message: t('draft.analyzing') }
      }));

      const formData = new FormData();
      formData.append('files', doc.file);

      const response = await fetch('http://localhost:8011/api/analyze-documents', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        const text = result.analyses[0].text;
        let isValid = true;
        let message = "Document verified successfully";

        // Enhanced pattern matching for validation
        const text_upper = text.toUpperCase();

        if (documentId === "pan_card" || documentId.includes("pan")) {
          const panPattern = /[A-Z]{5}[0-9]{4}[A-Z]{1}/;
          isValid = panPattern.test(text_upper);
          const panMatch = text_upper.match(panPattern);
          message = isValid ? `Valid PAN detected: ${panMatch?.[0]}` : "PAN number not found in document";
        } else if (documentId === "aadhaar_card" || documentId.includes("aadhaar")) {
          const aadhaarPattern = /\d{4}\s?\d{4}\s?\d{4}/;
          isValid = aadhaarPattern.test(text);
          const aadhaarMatch = text.match(aadhaarPattern);
          message = isValid ? `Valid Aadhaar detected: ${aadhaarMatch?.[0]}` : "Aadhaar number not found in document";
        } else if (documentId === "itr_document" || documentId.includes("itr")) {
          isValid = text_upper.includes("INCOME TAX") || text_upper.includes("ITR") || text_upper.includes("ACKNOWLEDGEMENT");
          message = isValid ? "ITR verification complete" : "Document doesn't appear to be an ITR acknowledgement";
        } else if (documentId === "gst_certificate" || documentId.includes("gst")) {
          const gstinPattern = /\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}/;
          isValid = gstinPattern.test(text_upper);
          message = isValid ? "Valid GSTIN detected" : "GSTIN not found in document";
        } else if (documentId === "firm_registration") {
          isValid = text_upper.includes("CERTIFICATE OF") || text_upper.includes("REGISTRATION") || text_upper.includes("COMMISSIONER");
          message = isValid ? "Firm registration certificate verified" : "Registration details not clearly detected";
        } else {
          // Generic validation
          isValid = text.length > 50;
          message = isValid ? "Document scanned and verified" : "Document content seems insufficient for validation";
        }

        const newStatus = {
          validated: true,
          status: (isValid ? "valid" : "invalid") as "valid" | "invalid",
          message: message
        };

        setDocumentValidationStatus(prev => ({
          ...prev,
          [documentId]: newStatus
        }));

        return { valid: isValid, message: message };
      } else {
        throw new Error(result.error || "Analysis failed");
      }
    } catch (err: any) {
      console.error(err);
      setDocumentValidationStatus(prev => ({
        ...prev,
        [documentId]: { validated: true, status: "invalid", message: t('draft.aiFailed') }
      }));
      return { valid: false, message: t('draft.validationError') };
    }
  };

  // Validate all documents
  const handleValidateAllDocuments = async () => {
    const docs = generateDocumentList.filter(d => d.required && d.uploaded);

    for (const doc of docs) {
      if (doc.file) {
        await handleValidateDocument(doc.id);
      }
    }
  };

  // Update document file when uploaded
  const handleDocumentFileChange = (documentId: string, file: File | null) => {
    setDocumentFiles(prev => ({
      ...prev,
      [documentId]: file
    }));
  };

  // 9. Payment & Security Details
  const [paymentTerms, setPaymentTerms] = useState("");
  const [paymentSchedule, setPaymentSchedule] = useState("");
  const [emdMode, setEmdMode] = useState("");
  const [gstApplicability, setGstApplicability] = useState("");

  // 10. Evaluation Criteria
  const [qualificationCriteria, setQualificationCriteria] = useState("");
  const [experienceWeightage, setExperienceWeightage] = useState("");
  const [resourceWeightage, setResourceWeightage] = useState("");
  const [financialMethod, setFinancialMethod] = useState<"l1" | "qcbs" | "other" | "">("");

  // 11. Pre-bid & Clarifications
  const [preBidMeeting, setPreBidMeeting] = useState<"yes" | "no" | "">("");
  const [preBidMode, setPreBidMode] = useState<"online" | "offline" | "">("");


  // 12–13. Additional narrative details
  const [textTemplates, setTextTemplates] = useState<Record<string, string>>(formTemplates);
  const [rfpText, setRfpText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  // Control visibility of validation dashboard
  // Removed duplicate declaration
  const [dynamicFormValues, setDynamicFormValues] = useState<Record<string, string>>({});
  // Track expanded forms in Amendment tab
  const [expandedValidationForms, setExpandedValidationForms] = useState<Record<string, boolean>>({});

  // Extract fields from selected forms
  const dynamicFields = useMemo(() => {
    const selectedForms: string[] = [];

    // Collect all selected form IDs
    Object.entries(selectedTechForms).forEach(([id, selected]) => {
      if (selected) selectedForms.push(id);
    });
    Object.entries(selectedFinForms).forEach(([id, selected]) => {
      if (selected) selectedForms.push(id);
    });
    Object.entries(selectedContractForms).forEach(([id, selected]) => {
      if (selected) selectedForms.push(id);
    });

    console.log('🔍 Selected forms:', selectedForms);
    const fields = extractFieldsFromForms(formTemplates, selectedForms);
    console.log(`📝 Extracted ${fields.length} dynamic fields:`, fields.map(f => f.label));

    return fields;
  }, [selectedTechForms, selectedFinForms, selectedContractForms]);

  // Handle dynamic form field changes
  const handleDynamicFieldChange = (fieldKey: string, value: string) => {
    setDynamicFormValues(prev => ({ ...prev, [fieldKey]: value }));
  };

  const draftingContext = useMemo(() => {
    return `
    CURRENT TENDER DRAFT DETAILS:
    - Project Title: ${projectTitle || 'Not set'}
    - Tender Category: ${tenderCategory || 'Not set'}
    - Department: ${department || 'Not set'}
    - State/Location: ${state || 'Not set'}, ${city || 'Not set'}
    - Estimated Cost: ₹${benchmarkValue || '0'}
    - EMD: ₹${emd || '0'}
    - PBG: ${pbg || '0'}
    - Technical Qualification: ${qualificationCriteria || 'Not set'}
    - Years of Experience: ${experienceYears || '0'}
    - GST Applicable: ${gstApplicable || 'No'}
    - Total GST: ${totalGstPercent}%
    
    SCANNED DOCUMENT DATA:
    - ITR Text (OCR): ${itrText ? itrText.slice(0, 500) + '...' : 'No ITR scanned yet'}
    - TDS Text (OCR): ${tdsText ? tdsText.slice(0, 500) + '...' : 'No TDS scanned yet'}
    `;
  }, [projectTitle, tenderCategory, department, state, city, benchmarkValue, emd, pbg, qualificationCriteria, experienceYears, gstApplicable, totalGstPercent, itrText, tdsText]);



  // Track corrected fields for visual feedback
  const [correctedFields, setCorrectedFields] = useState<Set<string>>(new Set());

  // Helper function to get current value for any field


  // Helper function to update field value
  const updateFieldValue = (fieldName: string, value: string) => {
    const field = fieldName.toLowerCase();

    // Check for Forms first
    if (field.includes('form')) {
      const formMatch = fieldName.match(/(Form\s\d[A-Z])/i);
      if (formMatch) {
        const formId = formMatch[1]; // e.g., "Form 3A"
        if (formId.includes("Form 3")) {
          setSelectedTechForms(prev => ({ ...prev, [formId]: true }));
        } else if (formId.includes("Form 4")) {
          setSelectedFinForms(prev => ({ ...prev, [formId]: true }));
        }
        setCorrectedFields(prev => new Set(prev).add(fieldName));
        return;
      }
    }

    // Basic Details
    if (field.includes('name') || field.includes('title') || field.includes('work')) setProjectTitle(value);
    else if (field.includes('category')) setTenderCategory(value as any);
    else if (field.includes('department') || field.includes('organisation')) setDepartment(value);
    else if (field.includes('project type')) setProjectType(value);
    else if (field.includes('bid to ra') || field.includes('reverse auction')) setBidToRaEnabled(value as any);
    else if (field.includes('ra %') || field.includes('ra percentage')) setRaPercentage(value);

    // Bid Details
    else if (field.includes('bid id')) setBidId(value);
    else if (field.includes('start date')) setBidStartDate(value);
    else if (field.includes('end date')) setBidEndDate(value);
    else if (field.includes('pre-bid meeting') || field.includes('prebid meeting')) setPreBidMeeting(value as any);
    else if (field.includes('emd mode')) setEmdMode(value);
    else if (field.includes('pre-bid location') || field.includes('prebid location')) setPreBidMeetingLocation(value);
    else if (field.includes('pre-bid mode') || field.includes('prebid mode')) setPreBidMode(value as any);

    // Location Details
    else if (field.includes('state')) setState(value);
    else if (field.includes('district')) setDistrict(value);
    else if (field.includes('mandal') || field.includes('taluka')) setMandal(value);
    else if (field.includes('city')) setCity(value);

    // Sector & Classification
    else if (field.includes('sector')) setSector(value);
    else if (field.includes('classification')) setClassification(value);
    else if (field.includes('boq')) setBoqDetails(value);

    // Budget Details
    else if (field.includes('benchmark') || field.includes('estimated cost')) setBenchmarkValue(value);
    else if (field.includes('emd') && !field.includes('mode')) setEmd(value);
    else if (field.includes('pbg') || field.includes('performance')) setPbg(value);
    else if (field.includes('contract start')) setContractStartDate(value);
    else if (field.includes('contract end')) setContractEndDate(value);
    else if (field.includes('contract duration')) setContractDuration(value);

    // Beneficiary Details
    else if (field.includes('beneficiary name')) setBeneficiaryName(value);
    else if (field.includes('bank name')) setBankName(value);
    else if (field.includes('account number')) setAccountNumber(value);
    else if (field.includes('ifsc')) setIfscCode(value);
    else if (field.includes('branch')) setBranchName(value);

    // GST Details
    else if (field.includes('gstin') || field.includes('gst number')) setGstin(value);
    else if (field.includes('gst applicable')) setGstApplicable(value as any);
    else if (field.includes('cgst')) setCgst(value);
    else if (field.includes('sgst')) setSgst(value);
    else if (field.includes('igst')) setIgst(value);

    // Technical Requirements
    else if (field.includes('experience') || field.includes('years')) setExperienceYears(value);
    else if (field.includes('similar work') || field.includes('percentage')) setPercentageOption(value as any);
    else if (field.includes('turnover') || field.includes('average')) setAvgAnnualTurnover(value);

    // Vendor Information
    else if (field.includes('vendor type') || field.includes('constitution')) setVendorType(value);

    // Forms (Ensure they are marked as selected when corrected)
    else if (field.includes('form')) {
      const formName = fieldName.split('(')[0].trim(); // e.g. "Form 3B"
      if (formName.includes('3') && !formName.includes('4')) {
        setSelectedTechForms(prev => ({ ...prev, [formName]: true }));
      }
      else if (formName.includes('4')) {
        setSelectedFinForms(prev => ({ ...prev, [formName]: true }));
      }
    }

    // Mark field as corrected
    setCorrectedFields(prev => new Set(prev).add(fieldName));
  };

  const handleAutoFill = async (useProvidedText = false, customText = "") => {
    let textToAnalyze = useProvidedText ? (customText || `Date: 01.01.2025
REQUEST FOR PROPOSAL (RFP)
Tender No: IISc/PE/01/2025-26
Name of the project: Provision of Pest Control and Disinfection services at IISc Main Campus.
Indian Institute of Science (IISc), Bangalore, is a premier institute of higher learning and research in India.
The Institute invites bids from eligible bidders for the provision of Pest Control and Disinfection services.
ESTIMATED COST: Rs. 25,00,000/- (Rupees Twenty Five Lakhs Only) per annum.
EMD: Rs. 50,000/- (Rupees Fifty Thousand Only).
Period of Contract: 1 Year (Extendable by 2 more years).
Last Date for Submission: 21.01.2025 up to 3:30 PM.
Date of Opening: 22.01.2025 at 3:30 PM.
Eligibility:
1. The bidder should have a minimum experience of 5 years.
2. Average Annual Turnover should be at least 30% of the estimated cost.
3. Solvency Certificate: 40% of the estimated cost.`) : rfpText;

    if (!textToAnalyze) {
      toast.error(t('draft.pasteRfp'));
      return;
    }

    setIsAnalyzing(true);
    const loadingToast = toast.loading(t('draft.analyzingRfp'));

    try {
      // For the sake of the demo and the user's provided text, we'll use a more comprehensive mapping
      const result = await analyzeDocument(textToAnalyze, "RFP", 0);
      const data = result.extractedData;

      if (!data || Object.keys(data).length === 0) {
        throw new Error("No data could be extracted from the text");
      }

      // Map extracted data to form fields
      if (data.title || data.projectName || data.workName) {
        setProjectTitle(data.title || data.projectName || data.workName);
      }

      if (data.tenderCategory) {
        const cat = data.tenderCategory.toLowerCase();
        if (cat.includes("work")) setTenderCategory("work");
        else if (cat.includes("service")) setTenderCategory("service");
        else if (cat.includes("product") || cat.includes("good")) setTenderCategory("product");
      } else {
        // Fallback for this specific RFP
        if (textToAnalyze.toLowerCase().includes("pest control")) setTenderCategory("service");
      }

      if (data.department) setDepartment(data.department);
      else if (textToAnalyze.includes("Indian Institute of Science")) setDepartment("Indian Institute of Science (IISc)");

      if (data.tenderType) {
        const type = data.tenderType.toLowerCase();
        if (type.includes("open")) setProjectType("open");
        else if (type.includes("limited")) setProjectType("limited");
        else if (type.includes("single")) setProjectType("single");
      } else {
        setProjectType("open");
      }

      if (data.approximateValue || data.estimatedValue || data.tenderValue) {
        setBenchmarkValue(data.approximateValue || data.estimatedValue || data.tenderValue);
      }

      if (data.emdAmount) setEmd(data.emdAmount);

      if (data.yearsOfExperience) {
        setExperienceYears(data.yearsOfExperience.toString());
      } else if (textToAnalyze.includes("five (5) years")) {
        setExperienceYears("5");
      }

      if (data.qualificationCriteria && Array.isArray(data.qualificationCriteria)) {
        setQualificationCriteria(data.qualificationCriteria.join("\n"));
      } else if (data.eligibilityCriteria) {
        setQualificationCriteria(data.eligibilityCriteria);
      }

      if (data.paymentTerms) setPaymentTerms(data.paymentTerms);
      else setPaymentTerms("Milestone based payments as per IISc norms");

      if (data.state) setState(data.state);
      else if (textToAnalyze.includes("Bangalore")) setState("Karnataka");

      if (data.bidEndDate || data.submissionDeadline) {
        setBidEndDate(data.bidEndDate || data.submissionDeadline);
      }

      if (data.sector) setSector(data.sector);
      else setSector("Services");

      setBidToRaEnabled("no");
      setPercentageOption("40%"); // Default for experience matching

      toast.dismiss(loadingToast);
      toast.success(t('draft.autoFillSuccess'));

      // If filling from provided text, clear the textarea
      if (!useProvidedText) setRfpText("");

    } catch (error: any) {
      console.error("Auto-fill error:", error);
      toast.dismiss(loadingToast);
      toast.error(error.message || t('draft.autoFillError'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getFormContent = (formId: string) => {
    // Verify template exists
    if (!formTemplates[formId]) {
      console.warn(`Template missing for form: ${formId}`);
    }
    let content = formTemplates[formId] || `${formId.toUpperCase()} – [Content to be inserted by Bidder for {{Project_Title}}]`;

    // Dynamic Date Logic
    const now = new Date();
    const y = now.getFullYear();
    const baseYear = now.getMonth() >= 3 ? y : y - 1; // FY adjustment (April start)

    const fy1 = `${baseYear - 3}-${(baseYear - 2).toString().slice(-2)}`;
    const fy2 = `${baseYear - 2}-${(baseYear - 1).toString().slice(-2)}`;
    const fy3 = `${baseYear - 1}-${baseYear.toString().slice(-2)}`;

    // Replacement Logic for {{Template}} variables
    const replacements: Record<string, string> = {
      "{{Project_Title}}": projectTitle || "[Name of Work]",
      "{{Bid_ID}}": bidId || "[RFP Reference Number]",
      "{{Date}}": now.toLocaleDateString(),
      "{{Department}}": department || "[Name of Firm / Authority]",
      "{{State}}": state || "[State]",
      "{{District}}": district || "[District]",
      "{{EMD_Amount}}": emd || "[EMD Amount]",
      "{{Authorized_Signatory}}": "[Name and Title of Signatory]",
      "{{Financial_Year}}": `${baseYear}-${(baseYear + 1).toString().slice(-2)}`,
      "{{FY1}}": fy1,
      "{{FY2}}": fy2,
      "{{FY3}}": fy3,
      "{{Turnover_Val}}": avgAnnualTurnover || "As per norms",
      "{{Experience_Years}}": experienceYears || "As specified",
      "{{Similar_Work}}": similarWorkExperience || "As specified",
    };

    Object.entries(replacements).forEach(([placeholder, value]) => {
      content = content.split(placeholder).join(value);
    });

    // Apply dynamic form field values (fills [Enter ...] placeholders)
    content = fillFormFields(content, dynamicFormValues);

    return content;
  };

  // Helper to construct rich technical + additional context for AI
  const buildTechnicalRequirements = () => {
    const hasOverride = exceptions.experience || exceptions.turnover || exceptions.emd;

    return [
      "1. EXPERIENCE & COST CRITERIA",
      `- Years of experience required: ${experienceYears} Years (Mandatory)`,
      `- Selected Cost Percentage: ${percentageOption} of Estimated Cost`,
      `- Similar work experience description: ${similarWorkExperience || "As defined by department"}`,
      "",
      "2. RESOURCE REQUIREMENTS",
      `- Manpower / technical resources: ${resourceRequirements || "As per scope"} `,
      "",
      "3. FINANCIAL & ELIGIBILITY DETAILS",
      `- Average annual turnover: ${avgAnnualTurnover || "As per tender conditions"}`,
      `- Exemptions Applicable: ${[
        exceptions.experience && "Experience",
        exceptions.turnover && "Turnover",
        exceptions.emd && "EMD",
        exemptionApplicable
      ].filter(Boolean).join(", ") || "None"}`,
      `- Startup / MSME exemption: ${isStartupMsme ? "Yes (exemption rules apply)" : "No"}`,
      `- Statutory Registrations: ${[
        hasEpf && "EPF",
        hasEsi && "ESI"
      ].filter(Boolean).join(", ") || "As per norms"}`,
      "",
      "5. DOCUMENTATION & COMPLIANCE",
      `- Community Category: ${communityCategory || "Not Applicable"}`,
      `- Organization Type: ${organizationType || "Not Specified"}`,
      `- Vendor Constitution: ${vendorType || "General"}`,
      `- Mandatory certificates: As per applicable government norms`,
      (hasPartnershipDeed || hasIncorporationCert || hasJvAgreement) ? `- Constitution Documents: ${[
        hasPartnershipDeed && "Partnership Deed",
        hasIncorporationCert && "Incorporation Certificate",
        hasMoa && "MOA",
        hasAoa && "AOA",
        hasJvAgreement && "JV Agreement"
      ].filter(Boolean).join(", ")}` : "",
      "",
      "6. SELECTED FORMS & DOCUMENTATION CHECKLIST",
      "SECTION 3 – TECHNICAL / RESPONSIVENESS FORMS:",
      ...Object.entries(selectedTechForms).filter(([_, v]) => v).map(([k, _]) => `- ${k}`),
      "",
      "SECTION 4 – FINANCIAL PROPOSAL FORMS:",
      ...Object.entries(selectedFinForms).filter(([_, v]) => v).map(([k, _]) => `- ${k}`),
      "",
      "SECTION 6 – CONTRACT FORMS:",
      ...Object.entries(selectedContractForms).filter(([_, v]) => v).map(([k, _]) => `- ${k}`),
      "",
      "7. SUPPORTING DOCUMENT UPLOAD REQUIREMENTS",
      "- Aadhaar, PAN, EMD proof, GST registration, Labour licence, Registration certificate, ITR, Turnover certificate, any empanelment certificate (if applicable), ISO certificate, cancelled cheque, authorization certificate and any other supporting documents as specified in tender.",
      certificationFiles.length > 0 ? `- Actually Uploaded Certifications: ${certificationFiles.map(f => f.name).join(", ")}` : "",
      uploadedFiles.length > 0 ? `- Actually Uploaded Supporting Docs: ${uploadedFiles.map(f => f.name).join(", ")}` : "",
      "",
      "",
      "8. EVALUATION & QUALIFICATION CRITERIA",
      `- Technical Qualification Criteria: ${qualificationCriteria}`,
      `- Financial Evaluation Method: ${financialMethod.toUpperCase()}`,
      financialMethod === "qcbs" ? `- Weightage: Technical ${experienceWeightage}%, Financial ${resourceWeightage}%` : "",
      "",
      "--- APPENDICES: FULL TEXT OF SELECTED FORMS ---",
      ...Object.entries(selectedTechForms).filter(([_, v]) => v).map(([k, _]) => `\n${getFormContent(k)}\n----------------------------------------`),
      ...Object.entries(selectedFinForms).filter(([_, v]) => v).map(([k, _]) => `\n${getFormContent(k)}\n----------------------------------------`),
      ...Object.entries(selectedContractForms).filter(([_, v]) => v).map(([k, _]) => `\n${getFormContent(k)}\n----------------------------------------`),
    ].join("\n");
  };

  const buildAdditionalDetails = () => {
    const lines: string[] = [];

    lines.push("BID SPECIFIC DETAILS");
    lines.push(`- Bid ID: ${bidId}`);
    lines.push(`- Bid Start Date: ${bidStartDate}`);
    lines.push(`- Bid End Date: ${bidEndDate}`);
    lines.push(`- Pre-bid Meeting Location: ${preBidMeetingLocation}`);
    lines.push(`- Pre-bid Meeting: ${preBidMeeting}`);
    lines.push(`- Pre-bid Meeting Mode: ${preBidMode}`);
    if (beneficiaryName || bankName || accountNumber || ifscCode || branchName) {
      lines.push("- Beneficiary Details:");
      if (beneficiaryName) lines.push(`  • Name: ${beneficiaryName}`);
      if (bankName) lines.push(`  • Bank: ${bankName}`);
      if (accountNumber) lines.push(`  • Account Number: ${accountNumber}`);
      if (ifscCode) lines.push(`  • IFSC Code: ${ifscCode}`);
      if (branchName) lines.push(`  • Branch: ${branchName}`);
    }
    lines.push("");


    lines.push("LOCATION DETAILS");
    lines.push(`- State: ${state}`);
    lines.push(`- District: ${district}`);
    lines.push(`- Mandal: ${mandal}`);
    lines.push(`- City: ${city}`);
    lines.push("");

    lines.push("SECTOR & CLASSIFICATION");
    lines.push(`- Sector: ${sector}`);
    lines.push(`- Classification: ${classification}`);
    lines.push(`- Bid to RA (Reverse Auction) enabled: ${bidToRaEnabled || "No"}`);
    if (bidToRaEnabled === "yes" && raPercentage) {
      lines.push(`- RA Percentage value: ${raPercentage}%`);
    }
    if (bidToRaEnabled === "yes" && quantity) {
      lines.push(`- Quantity for RA bidding: ${quantity}`);
    }
    if (boqDetails) lines.push(`- BOQ details: ${boqDetails}`);
    if (govtNorms) lines.push(`- Applicable norms (GCV/GFR/others): ${govtNorms}`);
    lines.push("");

    lines.push("BUDGET DETAILS");
    lines.push(`- EMD details: ${emd}`);
    lines.push(`- Performance / EPBG details: ${pbg}`);
    lines.push(`- Benchmark value / estimated cost: ${benchmarkValue}`);
    lines.push(`- Contract Start Date: ${contractStartDate}`);
    lines.push(`- Contract End Date: ${contractEndDate}`);
    lines.push(`- Contract Duration: ${contractDuration}`);
    lines.push("");

    lines.push("TECHNICAL SPECIFICATIONS");
    lines.push("As per detailed technical schedule / BOQ.");
    lines.push("");

    lines.push("PAYMENT & SECURITY DETAILS");
    lines.push(`- Payment terms: ${paymentTerms}`);
    if (paymentSchedule) lines.push(`- Payment schedule: ${paymentSchedule}`);
    if (emdMode) lines.push(`- EMD mode: ${emdMode}`);
    if (gstApplicability) lines.push(`- GST applicability: ${gstApplicability}`);
    lines.push("");

    lines.push("FINANCIAL ELIGIBILITY");
    if (financialEligibility.quotation) {
      lines.push("- Quotation Rule: The bidder shall submit a price quotation in the prescribed format. The quoted price should be inclusive of all taxes, duties, and levies. Validity as specified.");
    }
    if (financialEligibility.gst) {
      const parts = [];
      if (financialEligibility.gstReg) parts.push("GST");
      if (financialEligibility.cgst) parts.push("CGST");
      if (financialEligibility.sgst) parts.push("SGST");
      lines.push(`- GST Requirements: ${parts.length > 0 ? parts.join(", ") + " applicable." : "Applicable per norms."}`);
    }
    if (financialEligibility.itr) {
      lines.push("- ITR Requirements: Submit ITR for last 3 financial years in name of bidder/firm. Acknowledgement copies enclosed.");
    }
    if (financialEligibility.tds) {
      lines.push("- TDS Compliance: Comply with TDS provisions. PAN details mandatory. TDS deducted as applicable.");
    }
    lines.push("");

    lines.push("EVALUATION CRITERIA");
    lines.push(`- Technical qualification criteria: ${qualificationCriteria}`);
    if (experienceWeightage) lines.push(`- Experience weightage: ${experienceWeightage}`);
    if (resourceWeightage) lines.push(`- Resource weightage: ${resourceWeightage}`);
    if (financialMethod) lines.push(`- Financial evaluation method: ${financialMethod.toUpperCase()}`);
    lines.push("");

    lines.push("PRE-BID & CLARIFICATIONS");
    lines.push(`- Pre-bid meeting: ${preBidMeeting === "yes" ? "Yes" : preBidMeeting === "no" ? "No" : "As decided"}`);
    if (preBidMode) lines.push(`- Mode: ${preBidMode}`);
    lines.push("");

    lines.push("DOCUMENTS & ANNEXURES");
    lines.push(`- Vendor Constitution / Vendor Type: ${vendorType || "Not Specified"}`);
    lines.push(
      `- Bidder document checklist: Aadhaar=${hasAadhaar ? "Yes" : "No"}, PAN=${hasPan ? "Yes" : "No"}, EMD=${hasEmd ? "Yes" : "No"}, GST Reg=${hasGstReg ? "Yes" : "No"}, Labour Licence=${hasLabourLicenseDoc ? "Yes" : "No"}, Firm Registration=${hasRegistrationCert ? "Yes" : "No"}, ITR=${hasItr ? "Yes" : "No"}, Turnover Cert=${hasTurnoverCert ? "Yes" : "No"}, Empanelment Cert=${hasEmpanelmentCert ? "Yes" : "No"}, ISO Cert=${hasIsoCert ? "Yes" : "No"}, Cancelled Cheque=${hasCancelledCheque ? "Yes" : "No"}, Authorization Letter=${hasAuthorizationLetter ? "Yes" : "No"}, Power of Attorney=${hasPowerOfAttorney ? "Yes" : "No"}, Any Other Tech Doc=${hasAnyOtherTechDoc ? "Yes" : "No"}, Other supporting docs=${hasOtherSupportingDocs ? "Yes" : "No"}, EPF=${hasEpf ? "Yes" : "No"}, ESI=${hasEsi ? "Yes" : "No"}`
    );
    lines.push(
      `- Annexures to generate: Based on Section 3, 4, and 6 selections above.`
    );
    lines.push("");

    lines.push("POST-TENDER & CONTRACT MONITORING");
    lines.push(
      "System should support award of contract, uploading contract copy / work order / LOA, and performance monitoring with full audit trail and compliance flags."
    );

    lines.push("");
    lines.push("SYSTEM RULES");
    lines.push(
      "No field should be skipped; mandatory fields must be enforced; system must flag non-compliance instantly, maintain audit trail, and ensure transparency & fairness throughout the tender lifecycle."
    );

    return lines.join("\n");
  };

  const getValidationErrors = () => {
    const errors: { section: string, field: string }[] = [];

    // 1. Basic Details
    if (!projectTitle) errors.push({ section: "Basic Details", field: "Project Title" });
    if (!tenderCategory) errors.push({ section: "Basic Details", field: "Tender Category" });
    if (!department) errors.push({ section: "Basic Details", field: "Department" });
    if (!projectType) errors.push({ section: "Basic Details", field: "Project Type" });
    if (!benchmarkValue) errors.push({ section: "Basic Details", field: "Benchmark Value" });

    // 2. Bid & Location Details
    if (!bidToRaEnabled) errors.push({ section: "Bid Details", field: "Bid to RA Enabled" });
    if (!bidStartDate) errors.push({ section: "Bid Details", field: "Bid Start Date" });
    if (!bidEndDate) errors.push({ section: "Bid Details", field: "Bid End Date" });
    if (!state) errors.push({ section: "Location Details", field: "State" });
    if (!sector) errors.push({ section: "Sector & Classification", field: "Sector" });

    // 3. Technical Docs (Check Boolean Flags)
    if (!experienceYears) errors.push({ section: "Technical Requirements", field: "Years of Experience" });
    if (!hasLabourLicenseDoc) errors.push({ section: "Technical Documents", field: "Labour License" });
    if (!hasRegistrationCert) errors.push({ section: "Technical Documents", field: "Firm Registration" });
    if (!hasIsoCert) errors.push({ section: "Technical Documents", field: "ISO Certification" });

    // 4. Financial Docs
    if (!hasEmd) errors.push({ section: "Financial Documents", field: "EMD Receipt" });
    if (!hasItr) errors.push({ section: "Financial Documents", field: "ITR Document" });
    if (!hasTurnoverCert) errors.push({ section: "Financial Documents", field: "Turnover Certificate" });
    if (!hasCancelledCheque) errors.push({ section: "Financial Documents", field: "Cancelled Cheque" });

    // 5. Identity Docs
    if (!hasAuthorizationLetter) errors.push({ section: "Authorization", field: "Authorization Letter" });
    if (!hasAadhaar) errors.push({ section: "Identity", field: "Aadhaar Card" });
    if (!hasPan) errors.push({ section: "Identity", field: "PAN Card" });

    // 6. Vendor Type
    if (!vendorType) errors.push({ section: "Document Checklist", field: "Vendor Constitution Type" });

    // 7. ALL Technical Forms (Form 3A through 3Q)
    if (!selectedTechForms['Form 3A']) errors.push({ section: "Technical Forms", field: "Form 3A (Declaration)" });
    if (!selectedTechForms['Form 3B']) errors.push({ section: "Technical Forms", field: "Form 3B (Experience Details)" });
    if (!selectedTechForms['Form 3C']) errors.push({ section: "Technical Forms", field: "Form 3C (Experience of the Firm)" });
    if (!selectedTechForms['Form 3D']) errors.push({ section: "Technical Forms", field: "Form 3D (Similar Project Experience)" });
    if (!selectedTechForms['Form 3E']) errors.push({ section: "Technical Forms", field: "Form 3E (Approach & Methodology)" });
    if (!selectedTechForms['Form 3F']) errors.push({ section: "Technical Forms", field: "Form 3F (Work Plan & Time Schedule)" });
    if (!selectedTechForms['Form 3G']) errors.push({ section: "Technical Forms", field: "Form 3G (Fee & Bid Security Details)" });
    if (!selectedTechForms['Form 3H']) errors.push({ section: "Technical Forms", field: "Form 3H (Team Composition)" });
    if (!selectedTechForms['Form 3I']) errors.push({ section: "Technical Forms", field: "Form 3I (CV of Key Personnel)" });
    if (!selectedTechForms['Form 3J']) errors.push({ section: "Technical Forms", field: "Form 3J (Staffing Schedule)" });
    if (!selectedTechForms['Form 3K']) errors.push({ section: "Technical Forms", field: "Form 3K (Man-Month Deployment)" });
    if (!selectedTechForms['Form 3L']) errors.push({ section: "Technical Forms", field: "Form 3L (Ongoing Assignments)" });
    if (!selectedTechForms['Form 3M']) errors.push({ section: "Technical Forms", field: "Form 3M (No Conflict of Interest)" });
    if (!selectedTechForms['Form 3N']) errors.push({ section: "Technical Forms", field: "Form 3N (Power of Attorney)" });
    if (!selectedTechForms['Form 3O']) errors.push({ section: "Technical Forms", field: "Form 3O (Anti-Collusion Undertaking)" });
    if (!selectedTechForms['Form 3P']) errors.push({ section: "Technical Forms", field: "Form 3P (Statement of Legal Capacity)" });
    if (!selectedTechForms['Form 3Q']) errors.push({ section: "Technical Forms", field: "Form 3Q (Undertaking / Declaration)" });

    // 8. ALL Financial Forms (Form 4A and 4B)
    if (!selectedFinForms['Form 4A']) errors.push({ section: "Financial Forms", field: "Form 4A (Financial Proposal Summary)" });
    if (!selectedFinForms['Form 4B']) errors.push({ section: "Financial Forms", field: "Form 4B (Summary of Costs)" });

    return errors;
  };

  const getCurrentFieldValue = (field: string): string => {
    // Map field labels to state variables
    switch (field) {
      case "Project Title": return projectTitle;
      case "Tender Category": return tenderCategory;
      case "Department": return department;
      case "Project Type": return projectType;
      case "Benchmark Value": return benchmarkValue;
      case "Bid to RA Enabled": return bidToRaEnabled;
      case "Bid Start Date": return bidStartDate;
      case "Bid End Date": return bidEndDate;
      case "State": return state;
      case "Sector": return sector;
      case "Years of Experience": return experienceYears;
      case "Vendor Constitution Type": return vendorType;
      // Documents - return "Uploaded" or empty
      case "Labour License": return hasLabourLicenseDoc ? "Uploaded" : "";
      case "Firm Registration": return hasRegistrationCert ? "Uploaded" : "";
      case "ISO Certification": return hasIsoCert ? "Uploaded" : "";
      case "EMD Receipt": return hasEmd ? "Uploaded" : "";
      case "ITR Document": return hasItr ? "Uploaded" : "";
      case "Turnover Certificate": return hasTurnoverCert ? "Uploaded" : "";
      case "Cancelled Cheque": return hasCancelledCheque ? "Uploaded" : "";
      case "Authorization Letter": return hasAuthorizationLetter ? "Uploaded" : "";
      case "Aadhaar Card": return hasAadhaar ? "Uploaded" : "";
      case "PAN Card": return hasPan ? "Uploaded" : "";
      // ALL Technical Forms (3A-3Q)
      case "Form 3A (Declaration)": return selectedTechForms['Form 3A'] ? "Selected" : "";
      case "Form 3B (Experience Details)": return selectedTechForms['Form 3B'] ? "Selected" : "";
      case "Form 3C (Experience of the Firm)": return selectedTechForms['Form 3C'] ? "Selected" : "";
      case "Form 3D (Similar Project Experience)": return selectedTechForms['Form 3D'] ? "Selected" : "";
      case "Form 3E (Approach & Methodology)": return selectedTechForms['Form 3E'] ? "Selected" : "";
      case "Form 3F (Work Plan & Time Schedule)": return selectedTechForms['Form 3F'] ? "Selected" : "";
      case "Form 3G (Fee & Bid Security Details)": return selectedTechForms['Form 3G'] ? "Selected" : "";
      case "Form 3H (Team Composition)": return selectedTechForms['Form 3H'] ? "Selected" : "";
      case "Form 3I (CV of Key Personnel)": return selectedTechForms['Form 3I'] ? "Selected" : "";
      case "Form 3J (Staffing Schedule)": return selectedTechForms['Form 3J'] ? "Selected" : "";
      case "Form 3K (Man-Month Deployment)": return selectedTechForms['Form 3K'] ? "Selected" : "";
      case "Form 3L (Ongoing Assignments)": return selectedTechForms['Form 3L'] ? "Selected" : "";
      case "Form 3M (No Conflict of Interest)": return selectedTechForms['Form 3M'] ? "Selected" : "";
      case "Form 3N (Power of Attorney)": return selectedTechForms['Form 3N'] ? "Selected" : "";
      case "Form 3O (Anti-Collusion Undertaking)": return selectedTechForms['Form 3O'] ? "Selected" : "";
      case "Form 3P (Statement of Legal Capacity)": return selectedTechForms['Form 3P'] ? "Selected" : "";
      case "Form 3Q (Undertaking / Declaration)": return selectedTechForms['Form 3Q'] ? "Selected" : "";
      // ALL Financial Forms (4A-4B)
      case "Form 4A (Financial Proposal Summary)": return selectedFinForms['Form 4A'] ? "Selected" : "";
      case "Form 4B (Summary of Costs)": return selectedFinForms['Form 4B'] ? "Selected" : "";
      default: return "";
    }
  };

  const handleDraft = async () => {
    // 1. Basic UI Validation
    const missingFields: string[] = [];
    if (!projectTitle) missingFields.push("Name of the Work");
    if (!tenderCategory) missingFields.push("Tender Category");
    if (!department) missingFields.push("Department / Organisation");
    if (!benchmarkValue) missingFields.push("Benchmark Value");

    if (missingFields.length > 0) {
      toast.error(`Please provide basic details: ${missingFields.join(", ")}`);
      return;
    }

    setPdfGenerating(true);
    const isAmendmentRegeneration = activeTab === 'amendment';

    try {
      // 2. STAGE 1: VALIDATION GATE (Mandatory as per request)
      const tenderDataForValidation = {
        nameOfWork: projectTitle,
        tenderCategory,
        department,
        projectType,
        bidToRA: bidToRaEnabled,
        raPercentage: bidToRaEnabled === "yes" ? raPercentage : "",
        bidId,
        bidStartDate,
        bidEndDate,
        preBidMeeting,
        emdMode,
        preBidLocation: preBidMeetingLocation,
        preBidMode,
        state,
        district,
        mandal,
        city,
        sector,
        productClassification: classification,
        boq: boqDetails,
        estimatedCost: benchmarkValue,
        emdAmount: emd,
        pbg,
        contractStartDate,
        contractEndDate,
        contractDuration,
        paymentTerms,
        beneficiaryName,
        bankName,
        accountNumber,
        ifscCode,
        branchName,
        gstin,
        gstApplicable,
        cgst,
        sgst,
        igst,
        yearsOfExperience: experienceYears,
        qualificationCriteria,
        similarWorkCriteria: percentageOption,
        averageTurnover: avgAnnualTurnover,
        exemptions: Object.keys(exceptions).filter(key => exceptions[key as keyof typeof exceptions]),
        vendorType,
        communityCategory,
        organizationType,
        labour_license: hasLabourLicenseDoc || false,
        firm_registration: hasRegistrationCert || false,
        iso_certification: hasIsoCert || false,
        emd: hasEmd || false,
        itr: hasItr || !!itrFile,
        turnover_certificate: hasTurnoverCert || false,
        cancelled_cheque: hasCancelledCheque || false,
        authorization_letter: hasAuthorizationLetter || false,
        aadhaar_card: hasAadhaar || false,
        pan_card: hasPan || false,
        quotation_bid: !!quotationFile,
        // formatted forms for PDF generator
        ...Object.keys(selectedTechForms).reduce((acc, key) => {
          if (selectedTechForms[key]) {
            const formattedKey = key.replace('Form ', 'form_').replace(' ', '');
            acc[formattedKey] = true;
          }
          return acc;
        }, {} as any),
        ...Object.keys(selectedFinForms).reduce((acc, key) => {
          if (selectedFinForms[key]) {
            const formattedKey = key.replace('Form ', 'form_').replace(' ', '');
            acc[formattedKey] = true;
          }
          return acc;
        }, {} as any),
        techDocDetails: techDocDetails
      };

      // Run validation before allowing generation
      const valResponse = await fetch('http://localhost:8011/api/validate-tender', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tenderDataForValidation)
      });

      const valResult = await valResponse.json();

      // If we're not already in amendment mode and there are missing fields, stop and show amendments
      if (!isAmendmentRegeneration && valResult.success && valResult.validation.missing_data.length > 0) {
        toast.warning(`⚠️ Amendment Required: Found ${valResult.validation.missing_data.length} missing/invalid fields. Please fix them first.`);
        setIsValidationActive(true);
        setActiveTab('amendment');
        setPdfGenerating(false);
        return;
      }

      // 3. STAGE 2: PDF GENERATION
      const { data: userData } = await localAuth.getCurrentUser();
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      const userId = userData?.user?.id || (isAdmin ? "admin" : null);

      if (!userId) {
        toast.error('Please sign in to proceed');
        navigate('/');
        return;
      }

      const response = await fetch('http://localhost:8011/api/generate-rfp-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...tenderDataForValidation, user_id: userId })
      });

      const result = await response.json();

      if (result.success) {
        setGeneratedPdfUrl(result.download_url);
        setShowValidationButton(true);

        // Success message and preview
        setDraftedDocument(`✅ Professional 110-Page RFP Document Generated Successfully!

Bid ID: ${bidId}
Project: ${projectTitle || tenderCategory}
Department: ${department}
Estimated Cost: ₹${benchmarkValue}

File: ${result.filename}
Size: ${(result.file_size / 1024).toFixed(2)} KB

${isAmendmentRegeneration
            ? '✅ Your corrected document has been downloaded automatically!'
            : '📥 Click "Download PDF" below to save.\\n✅ Then click "Continue to Validation" to check for final compliance.'}`);

        toast.success(`✅ Document generated successfully`);

        // 4. STAGE 3: HANDLING DOWNLOAD
        if (isAmendmentRegeneration) {
          // Robust auto-download for amendments
          const downloadUrl = `http://localhost:8011${result.download_url}`;
          window.open(downloadUrl, '_blank');
          toast.success(`📥 Updated document download started`);
        } else {
          // Switch to draft tab to show the download button for initial generation
          setActiveTab('draft');
        }

        // Log audit
        try {
          await localDB.logAudit(userId, 'pdf_generated', null, {
            bid_id: bidId,
            project_title: projectTitle || "Untitled Tender",
            filename: result.filename,
            is_amendment: isAmendmentRegeneration
          });
        } catch (e) { }


        // 5. STAGE 4: AUTO-ANALYZE DOCUMENT (NEW!)
        // This ensures the document has extracted data for evaluation
        if (result.document_id) {
          try {
            toast.info("🔍 Analyzing document for evaluation...");

            // Use the analyze-existing endpoint which works with document_id
            const analyzeResponse = await fetch(`http://localhost:8011/api/analyze-existing/${result.document_id}`, {
              method: 'GET'
            });

            const analyzeResult = await analyzeResponse.json();

            if (analyzeResult.success) {
              toast.success("✅ Document analyzed! Ready for evaluation.");
              console.log("Auto-analysis complete:", analyzeResult);
            } else {
              console.warn("Auto-analysis failed:", analyzeResult);
              toast.warning("⚠️ Document generated but analysis failed. You can analyze it manually from Upload page.");
            }
          } catch (analyzeError) {
            console.error("Auto-analysis error:", analyzeError);
            // Don't show error to user - document is still generated successfully
          }
        }


      } else {
        toast.error("Failed to generate PDF document");
      }
    } catch (error: any) {
      console.error('Workflow error:', error);
      toast.error(error.message || 'Workflow process failed');
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleValidation = async (autoTrigger = false) => {
    if (!autoTrigger && !showValidationButton) {
      toast.error("Please generate the document first");
      return;
    }

    try {
      // Prepare complete tender data for validation
      const tenderData = {
        nameOfWork: projectTitle,
        tenderCategory,
        department,
        projectType,
        bidToRA: bidToRaEnabled,
        raPercentage: bidToRaEnabled === "yes" ? raPercentage : "",
        bidId,
        bidStartDate,
        bidEndDate,
        preBidMeeting,
        emdMode,
        preBidLocation: preBidMeetingLocation,
        preBidMode,
        state,
        district,
        mandal,
        city,
        sector,
        productClassification: classification,
        boq: boqDetails,
        estimatedCost: benchmarkValue,
        emdAmount: emd,
        pbg,
        contractStartDate,
        contractEndDate,
        contractDuration,
        paymentTerms,
        beneficiaryName,
        bankName,
        accountNumber,
        ifscCode,
        branchName,
        gstin,
        gstApplicable,
        cgst,
        sgst,
        igst,
        yearsOfExperience: experienceYears,
        qualificationCriteria,
        similarWorkCriteria: percentageOption,
        averageTurnover: avgAnnualTurnover,
        exemptions: Object.keys(exceptions).filter(key => exceptions[key as keyof typeof exceptions]),
        vendorType,
        communityCategory,
        organizationType,
        // Document Checklist (Booleans)
        labour_license: hasLabourLicenseDoc || false,
        firm_registration: hasRegistrationCert || false,
        iso_certification: hasIsoCert || false,
        empanelment_cert: hasEmpanelmentCert || false,
        emd: hasEmd || false,
        itr: hasItr || !!itrFile,
        turnover_certificate: hasTurnoverCert || false,
        cancelled_cheque: hasCancelledCheque || false,
        authorization_letter: hasAuthorizationLetter || false,
        aadhaar_card: hasAadhaar || false,
        pan_card: hasPan || false,
        quotation_bid: !!quotationFile,
        tds_cert: !!tdsFile,
        // Include AI validation status for backend reporting
        documentValidation: documentValidationStatus
      };

      // Call validation API
      const response = await fetch('http://localhost:8011/api/validate-tender', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tenderData)
      });

      const result = await response.json();

      if (result.success && result.validation) {
        // Consolidate backend results with local AI validation results
        const validation = result.validation;
        const finalMissingData = [...validation.missing_data];

        // Inject AI validation failures into missing data for the Amendment page
        generateDocumentList.forEach(doc => {
          if (doc.required && doc.validated && doc.validationStatus === "invalid") {
            // Check if already in missingData (maybe it was marked as not uploaded)
            const alreadyFlagged = finalMissingData.some(m => m.key === doc.id);
            if (!alreadyFlagged) {
              finalMissingData.push({
                category: doc.category,
                key: doc.id,
                label: `${doc.label} (AI Validation Failed)`,
                type: 'text',
                current_value: 'Uploaded but Invalid',
                status: 'Invalid'
              });
            }
          }
        });

        const isComplete = finalMissingData.length === 0 && validation.summary.status === 'Complete';

        // Check if validation is complete
        if (isComplete) {
          toast.success('✅ All data and documents complete! Tender is ready.');
          setIsValidationActive(true);
          setActiveTab('amendment');
        } else {
          // Switch to Amendment tab to show missing/invalid fields
          const missingCount = finalMissingData.length;
          toast.warning(`Found ${missingCount} issue(s) (missing fields or invalid documents). Please review in Amendment tab.`);

          setIsValidationActive(true);
          setActiveTab('amendment');
        }
      }
    } catch (error) {
      console.error('Validation error:', error);
      toast.error('Failed to validate document');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(draftedDocument);
    toast.success('Document copied to clipboard!');
  };

  const handleDownload = () => {
    if (!generatedPdfUrl) {
      toast.error('No PDF document to download');
      return;
    }

    // Download the generated PDF
    window.open(`http://localhost:8011${generatedPdfUrl}`, '_blank');
    toast.success('PDF download started!');
  };

  const handleDownloadText = () => {
    if (!draftedDocument) {
      toast.error('No document to download');
      return;
    }

    // Simple text download (no HTML/PDF conversion)
    const blob = new Blob([draftedDocument], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fileNameBase = projectTitle || `${tenderCategory}_Tender`;
    a.download = `${fileNameBase.replace(/\s+/g, '_')}_Draft.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Document downloaded!');
  };

  const handleDownloadPDF = async () => {
    if (!draftedDocument) {
      toast.error('No document to download');
      return;
    }

    try {
      toast.info('Generating PDF...');

      // Dynamically import html2pdf.js
      const html2pdf = (await import('html2pdf.js')).default;

      // Create a formatted HTML container for the document
      const element = document.createElement('div');
      element.style.padding = '40px';
      element.style.fontFamily = 'Arial, sans-serif';
      element.style.fontSize = '12px';
      element.style.lineHeight = '1.6';
      element.style.color = '#000';
      element.style.backgroundColor = '#fff';

      // Convert plain text to HTML with proper formatting
      const formattedContent = draftedDocument
        .split('\n')
        .map(line => {
          // Handle headers (lines starting with ###)
          if (line.startsWith('###')) {
            return `<h3 style="margin-top: 20px; margin-bottom: 10px; font-size: 16px; font-weight: bold;">${line.replace(/^###\s*/, '')}</h3>`;
          }
          // Handle subheaders (lines starting with ##)
          if (line.startsWith('##')) {
            return `<h2 style="margin-top: 24px; margin-bottom: 12px; font-size: 18px; font-weight: bold;">${line.replace(/^##\s*/, '')}</h2>`;
          }
          // Handle main headers (lines starting with #)
          if (line.startsWith('#')) {
            return `<h1 style="margin-top: 28px; margin-bottom: 14px; font-size: 20px; font-weight: bold;">${line.replace(/^#\s*/, '')}</h1>`;
          }
          // Handle empty lines
          if (line.trim() === '') {
            return '<br/>';
          }
          // Regular paragraphs
          return `<p style="margin: 8px 0;">${line}</p>`;
        })
        .join('');

      element.innerHTML = formattedContent;

      // PDF generation options
      const options = {
        margin: [15, 15, 15, 15] as [number, number, number, number],
        filename: `${(projectTitle || 'Tender').replace(/\s+/g, '_')}_Draft.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
      };

      // Generate and download PDF
      await html2pdf().set(options).from(element).save();

      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF');
    }
  };

  const handleSave = async () => {
    if (!draftedDocument) {
      toast.error('No document to save');
      return;
    }

    try {
      const { data: userData } = await localAuth.getCurrentUser();
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      const userId = userData?.user?.id || (isAdmin ? "admin" : null);

      if (!userId) {
        toast.error('Please sign in to save documents');
        return;
      }

      // Create a text file and upload it via localDB
      const fileNameBase = projectTitle || `${tenderCategory}_Tender`;
      const file = new File([draftedDocument], `${fileNameBase.replace(/\s+/g, '_')}_Draft.txt`, { type: 'text/plain' });

      const uploadResponse = await localDB.uploadDocument(file, userId, projectType || 'draft');

      if (!uploadResponse.success) {
        throw new Error('Upload failed');
      }

      toast.success('Document saved to your documents!');
      navigate('/documents');
    } catch (error: any) {
      console.error('Save error:', error);
      toast.error('Failed to save document');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 bg-background">
        <div className="container px-4 max-w-none">
          <div className="mb-10 flex flex-col items-center text-center">
            <h1 className="text-4xl font-bold mb-3 flex items-center justify-center gap-3">
              <Sparkles className="h-10 w-10 text-primary" />
              AI Drafting Assistant
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl">
              {t('draft.subtitle')}
            </p>
          </div>

          <div className="flex flex-col gap-8">
            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                if (value === "validation" && !showValidationButton) {
                  toast.error("please complete tender document");
                  return;
                }
                setActiveTab(value);
              }}
              className="w-full"
            >
              <div className="flex justify-center mb-8">
                <TabsList className={`grid w-full ${isValidationActive ? 'max-w-md grid-cols-3' : 'max-w-sm grid-cols-2'}`}>
                  <TabsTrigger value="draft">Draft</TabsTrigger>
                  <TabsTrigger value="validation">Validation</TabsTrigger>
                  {isValidationActive && <TabsTrigger value="amendment">Amendments</TabsTrigger>}
                </TabsList>
              </div>

              <TabsContent value="draft" className="space-y-8">
                {/* Top Section - Form */}
                <div className="space-y-6 w-full max-w-7xl mx-auto">

                  <div className="border-2 border-primary/20 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6 shadow-sm bg-muted/5 relative mt-4">
                    <div className="absolute -top-3 left-6 bg-background px-4 text-sm font-bold text-primary border border-primary/20 rounded-full uppercase tracking-widest flex items-center gap-2">
                      <Sparkles className="h-3 w-3" />
                      {t('draft.basicDetails')}
                    </div>

                    {/* 1. BASIC TENDER IDENTIFICATION */}
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle>{t('draft.basicInfo')}</CardTitle>
                        <CardDescription>
                          {t('draft.basicDetailsDesc')}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <Label htmlFor="project-title">{t('draft.workName')} *</Label>
                          <Input
                            id="project-title"
                            placeholder={t('draft.ph_workName')}
                            value={projectTitle}
                            onChange={(e) => setProjectTitle(e.target.value)}
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label>{t('draft.tenderCategory')} *</Label>
                          <Select value={tenderCategory} onValueChange={(v: any) => setTenderCategory(v)}>
                            <SelectTrigger>
                              <SelectValue placeholder={t('draft.ph_tenderCategory')} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="work">{t('draft.opt_work')}</SelectItem>
                              <SelectItem value="service">{t('draft.opt_service')}</SelectItem>
                              <SelectItem value="product">{t('draft.opt_product')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="department">{t('draft.dept')} *</Label>
                          <Select value={department} onValueChange={setDepartment}>
                            <SelectTrigger id="department" name="department">
                              <SelectValue placeholder={t('draft.ph_department')} />
                            </SelectTrigger>
                            <SelectContent>
                              {ANDHRA_PRADESH_DEPARTMENTS.map((dept) => (
                                <SelectItem key={dept} value={dept}>
                                  {dept}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="project-type">{t('draft.projectType')} *</Label>
                          <Select value={projectType} onValueChange={(v: any) => setProjectType(v)}>
                            <SelectTrigger id="project-type" name="project-type">
                              <SelectValue placeholder={t('draft.ph_projectType')} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="open">{t('draft.opt_open')}</SelectItem>
                              <SelectItem value="limited">{t('draft.opt_limited')}</SelectItem>
                              <SelectItem value="eoi">{t('draft.opt_eoi')}</SelectItem>
                              <SelectItem value="rfp">{t('draft.opt_rfp')}</SelectItem>
                              <SelectItem value="rfq">{t('draft.opt_rfq')}</SelectItem>
                              <SelectItem value="tor">{t('draft.opt_tor')}</SelectItem>
                              <SelectItem value="consultancy">{t('draft.opt_consultancy')}</SelectItem>
                              <SelectItem value="consultant">{t('draft.opt_consultant')}</SelectItem>
                              <SelectItem value="turnkey">{t('draft.opt_turnkey')}</SelectItem>
                              <SelectItem value="rate_contract">{t('draft.opt_rateContract')}</SelectItem>
                              <SelectItem value="om_amc">{t('draft.opt_omAmc')}</SelectItem>
                              <SelectItem value="ppp">{t('draft.opt_ppp')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="md:col-span-2">
                          <Label>{t('draft.bidToRa')}</Label>
                          <div className="flex items-center gap-6 mt-2 text-sm">
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="bidToRa"
                                value="yes"
                                checked={bidToRaEnabled === "yes"}
                                onChange={() => setBidToRaEnabled("yes")}
                              />
                              {t('draft.opt_yes')}
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="bidToRa"
                                value="no"
                                checked={bidToRaEnabled === "no"}
                                onChange={() => setBidToRaEnabled("no")}
                              />
                              {t('draft.opt_no')}
                            </label>
                          </div>
                        </div>

                        {bidToRaEnabled === "yes" && (
                          <div className="md:col-span-2 animate-in fade-in slide-in-from-top-2">
                            <Label htmlFor="ra-percentage">{t('draft.enterRaValue')}</Label>
                            <Input
                              id="ra-percentage"
                              placeholder={t('draft.ph_raValue')}
                              value={raPercentage}
                              onChange={(e) => setRaPercentage(e.target.value)}
                              className="max-w-[200px]"
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* NEW: BID DETAILS */}
                    <Card>
                      <CardHeader>
                        <CardTitle>{t('draft.bidDetails')}</CardTitle>
                        <CardDescription>Configure bid identification and key timelines</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label htmlFor="bid-id">{t('draft.generatedBidId')}</Label>
                          <div className="flex items-center gap-2">
                            <Input
                              id="bid-id"
                              value={bidId}
                              readOnly
                              className="bg-muted font-mono"
                            />
                            <Button variant="outline" size="icon" onClick={() => {
                              const year = new Date().getFullYear();
                              const random = Math.floor(Math.random() * 900000) + 100000;
                              setBidId(`BID-${year}-${random}`);
                              toast.info("New Bid ID generated");
                            }}>
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="bid-start">{t('draft.bidStartDate')}</Label>
                            <Input
                              id="bid-start"
                              type="date"
                              value={bidStartDate}
                              onChange={(e) => setBidStartDate(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="bid-end">{t('draft.bidEndDate')}</Label>
                            <Input
                              id="bid-end"
                              type="date"
                              value={bidEndDate}
                              onChange={(e) => setBidEndDate(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label>{t('draft.preBid')}</Label>
                            <Select value={preBidMeeting} onValueChange={(v: any) => setPreBidMeeting(v)}>
                              <SelectTrigger>
                                <SelectValue placeholder={t('draft.ph_select')} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="yes">{t('draft.opt_yes')}</SelectItem>
                                <SelectItem value="no">{t('draft.opt_no')}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>{t('draft.emdMode')}</Label>
                            <Select value={emdMode} onValueChange={setEmdMode}>
                              <SelectTrigger>
                                <SelectValue placeholder={t('draft.ph_onlineOffline')} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="online">{t('draft.opt_online')}</SelectItem>
                                <SelectItem value="offline">{t('draft.opt_offline')}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {preBidMeeting === "yes" && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                            <div>
                              <Label htmlFor="prebid-loc">{t('draft.preBidLocation')}</Label>
                              <Input
                                id="prebid-loc"
                                placeholder={t('draft.ph_preBidLoc')}
                                value={preBidMeetingLocation}
                                onChange={(e) => setPreBidMeetingLocation(e.target.value)}
                              />
                            </div>
                            <div>
                              <Label>{t('draft.preBidMode')}</Label>
                              <Select value={preBidMode} onValueChange={(v: any) => setPreBidMode(v)}>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('draft.ph_selectMode')} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="online">{t('draft.opt_online')}</SelectItem>
                                  <SelectItem value="offline">{t('draft.opt_offline')}</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        )}


                      </CardContent>
                    </Card>

                    {/* 2. LOCATION DETAILS */}
                    <Card>
                      <CardHeader>
                        <CardTitle>{t('draft.locationDetails')}</CardTitle>
                        <CardDescription>{t('draft.locationDetailsDesc')}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label>{t('draft.state')}</Label>
                          <Select value={state} onValueChange={setState}>
                            <SelectTrigger>
                              <SelectValue placeholder={t('draft.ph_selectState')} />
                            </SelectTrigger>
                            <SelectContent>
                              {INDIAN_STATES.map((s) => (
                                <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {state && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                            <div>
                              <Label htmlFor="district">{t('draft.district')}</Label>
                              <Input
                                id="district"
                                placeholder={t('draft.ph_district')}
                                value={district}
                                onChange={(e) => setDistrict(e.target.value)}
                              />
                            </div>

                            <div>
                              <Label htmlFor="mandal">{t('draft.mandal')}</Label>
                              <Input
                                id="mandal"
                                placeholder={t('draft.ph_mandal')}
                                value={mandal}
                                onChange={(e) => setMandal(e.target.value)}
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <Label htmlFor="city">{t('draft.city')}</Label>
                          <Input
                            id="city"
                            name="city"
                            placeholder={t('draft.ph_city')}
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* 3. SECTOR & CLASSIFICATION */}
                    <Card>
                      <CardHeader>
                        <CardTitle>{t('draft.sectorClassification')}</CardTitle>
                        <CardDescription>{t('draft.sectorClassificationDesc')}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label>{t('draft.sector')}</Label>
                          <Select
                            value={selectedSector}
                            onValueChange={(v) => {
                              setSelectedSector(v);
                              if (v !== "Other") setSector(v);
                              else setSector("");
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder={t('draft.ph_sector')} />
                            </SelectTrigger>
                            <SelectContent>
                              {TENDER_SECTORS.map((s) => (
                                <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {selectedSector === "Other" && (
                          <div className="animate-in fade-in slide-in-from-top-2">
                            <Label htmlFor="custom-sector">{t('draft.specifySector')}</Label>
                            <Input
                              id="custom-sector"
                              placeholder={t('draft.ph_specifySector')}
                              value={sector}
                              onChange={(e) => setSector(e.target.value)}
                            />
                          </div>
                        )}

                        {bidToRaEnabled === "yes" && (
                          <div>
                            <Label htmlFor="quantity">{t('draft.quantity')}</Label>
                            <Input
                              id="quantity"
                              name="quantity"
                              placeholder={t('draft.ph_quantity')}
                              value={quantity}
                              onChange={(e) => setQuantity(e.target.value)}
                            />
                          </div>
                        )}

                        <div>
                          <Label htmlFor="classification">{t('draft.classification')}</Label>
                          <Input
                            id="classification"
                            name="classification"
                            placeholder={t('draft.ph_classification')}
                            value={classification}
                            onChange={(e) => setClassification(e.target.value)}
                          />
                        </div>

                        <div>
                          <Label htmlFor="boq">{t('draft.boq')}</Label>
                          <Textarea
                            id="boq"
                            name="boq"
                            placeholder={t('draft.ph_boq')}
                            value={boqDetails}
                            onChange={(e) => setBoqDetails(e.target.value)}
                            className="min-h-[80px]"
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* 4. BUDGET DETAILS */}
                    <Card>
                      <CardHeader>
                        <CardTitle>{t('draft.budgetDetails')}</CardTitle>
                        <CardDescription>{t('draft.budgetDetailsDesc')}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="benchmark">{t('draft.benchmark')}</Label>
                            <Input
                              id="benchmark"
                              placeholder={t('draft.ph_benchmark')}
                              value={benchmarkValue}
                              onChange={(e) => setBenchmarkValue(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="emd">{t('draft.emdDeposit')}</Label>
                            <Input
                              id="emd"
                              placeholder={t('draft.ph_emd')}
                              value={emd}
                              onChange={(e) => setEmd(e.target.value)}
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="pbg">{t('draft.pbg')}</Label>
                          <Input
                            id="pbg"
                            placeholder={t('draft.ph_pbg')}
                            value={pbg}
                            onChange={(e) => setPbg(e.target.value)}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                          <div>
                            <Label htmlFor="contract-start">{t('draft.contractStart')}</Label>
                            <Input
                              id="contract-start"
                              type="date"
                              value={contractStartDate}
                              onChange={(e) => setContractStartDate(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="contract-end">{t('draft.contractEnd')}</Label>
                            <Input
                              id="contract-end"
                              type="date"
                              value={contractEndDate}
                              onChange={(e) => setContractEndDate(e.target.value)}
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="contract-duration">{t('draft.contractDuration')}</Label>
                          <Input
                            id="contract-duration"
                            placeholder={t('draft.ph_contractDuration')}
                            value={contractDuration}
                            onChange={(e) => setContractDuration(e.target.value)}
                          />
                        </div>

                        <div>
                          <Label htmlFor="paymentTerms">{t('draft.paymentTerms')}</Label>
                          <Textarea
                            id="paymentTerms"
                            placeholder={t('draft.ph_paymentTerms')}
                            value={paymentTerms}
                            onChange={(e) => setPaymentTerms(e.target.value)}
                            className="min-h-[80px]"
                          />
                        </div>

                        <div className="space-y-4 border-t pt-4">
                          <Label className="text-base font-semibold">{t('draft.beneficiaryDetails')}</Label>
                          <p className="text-sm text-muted-foreground -mt-3 mb-2">
                            Enter details of the EMD beneficiary.
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                              <Label htmlFor="beneficiaryName">{t('draft.beneficiaryName')}</Label>
                              <Input
                                id="beneficiaryName"
                                placeholder={t('draft.ph_beneficiaryName')}
                                value={beneficiaryName}
                                onChange={(e) => setBeneficiaryName(e.target.value)}
                              />
                            </div>

                            <div>
                              <Label htmlFor="bankName">Bank Name</Label>
                              <Input
                                id="bankName"
                                placeholder="Enter bank name"
                                value={bankName}
                                onChange={(e) => setBankName(e.target.value)}
                              />
                            </div>

                            <div>
                              <Label htmlFor="accountNumber">Account Number</Label>
                              <Input
                                id="accountNumber"
                                placeholder="Enter account number"
                                value={accountNumber}
                                onChange={(e) => setAccountNumber(e.target.value)}
                              />
                            </div>

                            <div>
                              <Label htmlFor="ifscCode">IFSC Code</Label>
                              <Input
                                id="ifscCode"
                                placeholder="Enter IFSC code"
                                value={ifscCode}
                                onChange={(e) => setIfscCode(e.target.value)}
                              />
                            </div>

                            <div>
                              <Label htmlFor="branchName">Branch Name</Label>
                              <Input
                                id="branchName"
                                placeholder="Enter branch name"
                                value={branchName}
                                onChange={(e) => setBranchName(e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>


                  </div>

                  {/* 6. TECHNICAL REQUIREMENTS */}
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('draft.experience')}</CardTitle>
                      <CardDescription>Capture experience, resources, certifications and authorizations</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="expYears">{t('draft.expYears')}</Label>
                          <Select value={experienceYears} onValueChange={setExperienceYears}>
                            <SelectTrigger id="expYears">
                              <SelectValue placeholder={t('draft.ph_years')} />
                            </SelectTrigger>
                            <SelectContent>
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((year) => (
                                <SelectItem key={year} value={year.toString()}>
                                  {year} {year === 1 ? 'Year' : 'Years'}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {experienceYears && (
                        <div className="mt-6 space-y-4 border rounded-lg p-4 bg-muted/30 animate-in fade-in slide-in-from-top-2">
                          <Label className="text-base font-semibold">{t('draft.simWorkCriteria')}</Label>
                          <p className="text-sm text-muted-foreground -mt-2">
                            {t('draft.simWorkDesc')}
                          </p>

                          <div className="space-y-3 mt-3">
                            <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                              <input
                                type="radio"
                                name="percentageCriteria"
                                value="80%"
                                checked={percentageOption === "80%"}
                                onChange={() => setPercentageOption("80%" as "80%")}
                                className="mt-1"
                              />
                              <div className="flex-1">
                                <span className="font-medium">
                                  🔘 80% of Estimated Cost
                                </span>
                              </div>
                            </label>

                            <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                              <input
                                type="radio"
                                name="percentageCriteria"
                                value="60%"
                                checked={percentageOption === "60%"}
                                onChange={() => setPercentageOption("60%" as "60%")}
                                className="mt-1"
                              />
                              <div className="flex-1">
                                <span className="font-medium">
                                  🔘 60% of Estimated Cost
                                </span>
                              </div>
                            </label>

                            <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                              <input
                                type="radio"
                                name="percentageCriteria"
                                value="40%"
                                checked={percentageOption === "40%"}
                                onChange={() => setPercentageOption("40%" as "40%")}
                                className="mt-1"
                              />
                              <div className="flex-1">
                                <span className="font-medium">
                                  🔘 40% of Estimated Cost
                                </span>
                              </div>
                            </label>
                          </div>
                        </div>
                      )}

                      {/* 80% Option - Show ONLY when 80% is selected */}
                      {percentageOption === "80%" && (
                        <div className="mt-6 space-y-6 animate-in fade-in slide-in-from-top-2">
                          <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <p className="text-sm font-medium">
                              📝 <strong>Rule:</strong> {t('draft.rule80')}
                            </p>
                          </div>

                          <div className="text-lg font-semibold">{t('draft.prevSimWork')} (1 {t('draft.workRequired')})</div>

                          <div className="p-4 border rounded-lg bg-muted/20 space-y-4">
                            <h4 className="font-semibold text-sm flex items-center gap-2">
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                                1
                              </span>
                              {t('draft.simWork')} – 1
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="work-0-name">{t('draft.nameOfWork')}</Label>
                                <Input
                                  id="work-0-name"
                                  placeholder={t('draft.ph_workNameRef')}
                                  value={similarWorks[0]?.nameOfWork || ''}
                                  onChange={(e) => updateSimilarWork(0, 'nameOfWork', e.target.value)}
                                />
                              </div>

                              <div>
                                <Label htmlFor="work-0-dept">{t('draft.deptClient')}</Label>
                                <Input
                                  id="work-0-dept"
                                  placeholder={t('draft.ph_deptClient')}
                                  value={similarWorks[0]?.departmentClient || ''}
                                  onChange={(e) => updateSimilarWork(0, 'departmentClient', e.target.value)}
                                />
                              </div>

                              <div>
                                <Label htmlFor="work-0-value">{t('draft.agreeValue')}</Label>
                                <Input
                                  id="work-0-value"
                                  type="number"
                                  placeholder={t('draft.ph_rupees')}
                                  value={similarWorks[0]?.agreementValue || ''}
                                  onChange={(e) => updateSimilarWork(0, 'agreementValue', e.target.value)}
                                />
                              </div>

                              <div>
                                <Label htmlFor="work-0-date">{t('draft.workCompDate')}</Label>
                                <Input
                                  id="work-0-date"
                                  type="date"
                                  value={similarWorks[0]?.completionDate || ''}
                                  onChange={(e) => updateSimilarWork(0, 'completionDate', e.target.value)}
                                />
                              </div>

                              <div className="md:col-span-2">
                                <Label htmlFor="work-0-cert">{t('draft.compCertUpload')}</Label>
                                <Input
                                  id="work-0-cert"
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0] || null;
                                    updateSimilarWork(0, 'certificateFile', file);
                                  }}
                                />
                                {similarWorks[0]?.certificateFile && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    ✅ {similarWorks[0].certificateFile.name}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 60% Option - Show ONLY when 60% is selected */}
                      {percentageOption === "60%" && (
                        <div className="mt-6 space-y-6 animate-in fade-in slide-in-from-top-2">
                          <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <p className="text-sm font-medium">
                              📝 <strong>Rule:</strong> {t('draft.rule60')}
                            </p>
                          </div>

                          <div className="text-lg font-semibold">{t('draft.prevSimWork')} (2 {t('draft.worksRequired')})</div>

                          {[0, 1].map((index) => (
                            <div key={index} className="p-4 border rounded-lg bg-muted/20 space-y-4">
                              <div className="font-semibold text-sm flex items-center gap-2">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                                  {index + 1}
                                </span>
                                Similar Work – {index + 1}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor={`work-${index}-name`}>{t('draft.nameOfWork')}</Label>
                                  <Input
                                    id={`work-${index}-name`}
                                    placeholder={t('draft.ph_workNameRef')}
                                    value={similarWorks[index]?.nameOfWork || ''}
                                    onChange={(e) => updateSimilarWork(index, 'nameOfWork', e.target.value)}
                                  />
                                </div>

                                <div>
                                  <Label htmlFor={`work-${index}-dept`}>{t('draft.deptClient')}</Label>
                                  <Input
                                    id={`work-${index}-dept`}
                                    placeholder={t('draft.ph_deptClient')}
                                    value={similarWorks[index]?.departmentClient || ''}
                                    onChange={(e) => updateSimilarWork(index, 'departmentClient', e.target.value)}
                                  />
                                </div>

                                <div>
                                  <Label htmlFor={`work-${index}-value`}>{t('draft.agreeValue')}</Label>
                                  <Input
                                    id={`work-${index}-value`}
                                    type="number"
                                    placeholder={t('draft.ph_rupees')}
                                    value={similarWorks[index]?.agreementValue || ''}
                                    onChange={(e) => updateSimilarWork(index, 'agreementValue', e.target.value)}
                                  />
                                </div>

                                <div>
                                  <Label htmlFor={`work-${index}-cert`}>Completion Certificate Upload *</Label>
                                  <Input
                                    id={`work-${index}-cert`}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0] || null;
                                      updateSimilarWork(index, 'certificateFile', file);
                                    }}
                                  />
                                  {similarWorks[index]?.certificateFile && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      ✅ {similarWorks[index].certificateFile.name}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 40% Option - Show ONLY when 40% is selected */}
                      {percentageOption === "40%" && (
                        <div className="mt-6 space-y-6 animate-in fade-in-slide-in-from-top-2">
                          <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <p className="text-sm font-medium">
                              📝 <strong>Rule:</strong> {t('draft.rule40')}
                            </p>
                          </div>

                          <div className="text-lg font-semibold">{t('draft.prevSimWork')} (3 {t('draft.worksRequired')})</div>

                          {[0, 1, 2].map((index) => (
                            <div key={index} className="p-4 border rounded-lg bg-muted/20 space-y-4">
                              <div className="font-semibold text-sm flex items-center gap-2">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                                  {index + 1}
                                </span>
                                Similar Work – {index + 1}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor={`work-${index}-name`}>{t('draft.nameOfWork')}</Label>
                                  <Input
                                    id={`work-${index}-name`}
                                    placeholder={t('draft.ph_workNameRef')}
                                    value={similarWorks[index]?.nameOfWork || ''}
                                    onChange={(e) => updateSimilarWork(index, 'nameOfWork', e.target.value)}
                                  />
                                </div>

                                <div>
                                  <Label htmlFor={`work-${index}-dept`}>{t('draft.deptClient')}</Label>
                                  <Input
                                    id={`work-${index}-dept`}
                                    placeholder={t('draft.ph_deptClient')}
                                    value={similarWorks[index]?.departmentClient || ''}
                                    onChange={(e) => updateSimilarWork(index, 'departmentClient', e.target.value)}
                                  />
                                </div>

                                <div>
                                  <Label htmlFor={`work-${index}-value`}>Agreement / Work Value (₹) *</Label>
                                  <Input
                                    id={`work-${index}-value`}
                                    type="number"
                                    placeholder="Enter value in rupees"
                                    value={similarWorks[index]?.agreementValue || ''}
                                    onChange={(e) => updateSimilarWork(index, 'agreementValue', e.target.value)}
                                  />
                                </div>

                                <div>
                                  <Label htmlFor={`work-${index}-cert`}>Completion Certificate Upload *</Label>
                                  <Input
                                    id={`work-${index}-cert`}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0] || null;
                                      updateSimilarWork(index, 'certificateFile', file);
                                    }}
                                  />
                                  {similarWorks[index]?.certificateFile && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      ✅ {similarWorks[index].certificateFile.name}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div>
                        <Label htmlFor="qualificationCriteria">{t('draft.techQualCriteria')}</Label>
                        <Textarea
                          id="qualificationCriteria"
                          name="qualificationCriteria"
                          placeholder={t('draft.ph_techQual')}
                          value={qualificationCriteria}
                          onChange={(e) => setQualificationCriteria(e.target.value)}
                          className="min-h-[80px]"
                        />
                      </div>

                      <div>
                        <Label htmlFor="similarWork">{t('draft.addSimWork')}</Label>
                        <Textarea
                          id="similarWork"
                          name="similarWork"
                          placeholder={t('draft.ph_addSimWork')}
                          value={similarWorkExperience}
                          onChange={(e) => setSimilarWorkExperience(e.target.value)}
                          className="min-h-[80px]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="avgTurnover">{t('draft.avgTurnover')}</Label>
                          <Input
                            id="avgTurnover"
                            name="avgTurnover"
                            type="number"
                            min="0"
                            placeholder={t('draft.ph_turnover')}
                            value={avgAnnualTurnover}
                            onChange={(e) => setAvgAnnualTurnover(e.target.value)}
                          />
                        </div>
                        <div className="space-y-3">
                          <Label>{t('draft.exemptions')}</Label>
                          <div className="flex flex-wrap gap-4">
                            <label className="flex items-center gap-2 text-sm border p-2 rounded cursor-pointer hover:bg-muted">
                              <input type="checkbox" checked={exceptions.experience} onChange={(e) => setExceptions({ ...exceptions, experience: e.target.checked })} className="rounded border-gray-300" />
                              {t('draft.exempExperience')}
                            </label>
                            <label className="flex items-center gap-2 text-sm border p-2 rounded cursor-pointer hover:bg-muted">
                              <input type="checkbox" checked={exceptions.turnover} onChange={(e) => setExceptions({ ...exceptions, turnover: e.target.checked })} className="rounded border-gray-300" />
                              {t('draft.exempTurnover')}
                            </label>
                            <label className="flex items-center gap-2 text-sm border p-2 rounded cursor-pointer hover:bg-muted">
                              <input type="checkbox" checked={exceptions.emd} onChange={(e) => setExceptions({ ...exceptions, emd: e.target.checked })} className="rounded border-gray-300" />
                              {t('draft.exempEmd')}
                            </label>
                          </div>
                          <Input
                            id="exemption"
                            name="exemption"
                            placeholder={t('draft.ph_exemptions')}
                            value={exemptionApplicable}
                            onChange={(e) => setExemptionApplicable(e.target.value)}
                            className="mt-2"
                          />
                        </div>

                        {/* Certifications section removed and moved to Document Checklist */}
                      </div>

                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={isStartupMsme}
                          onChange={(e) => setIsStartupMsme(e.target.checked)}
                        />
                        {t('draft.startupMsme')}
                      </label>

                    </CardContent>
                  </Card>



                  {/* 6. DOCUMENT UPLOAD & VALIDATION (metadata) */}
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('draft.checklist')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6 text-sm">


                      {/* 1. Vendor Type Selection (Mandatory) */}
                      <div className="space-y-3 pb-4 border-b">
                        <Label className="text-base font-semibold">{t('draft.vendorType')}</Label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {['Proprietor', 'Partnership Firm', 'Private Limited Company', 'Joint Vendor', 'Others'].map((type) => (
                            <label key={type} className={`flex flex-col items-center justify-center p-3 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground transition-all ${vendorType === type ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary' : 'text-muted-foreground'}`}>
                              <input
                                type="radio"
                                name="vendorType"
                                className="sr-only"
                                checked={vendorType === type}
                                onChange={() => setVendorType(type)}
                              />
                              <span className="text-xs font-semibold text-center">{type}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* 2. Mandatory Documents (Auto-Based on Vendor Type) */}
                      {vendorType && (
                        <div className="space-y-3 pb-4 border-b animate-in fade-in slide-in-from-top-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-primary" />
                            <Label className="text-sm font-semibold text-primary">{t('draft.mandatoryDocs')} {vendorType}</Label>
                          </div>

                          <div className="bg-muted/40 p-4 rounded-lg border space-y-4">
                            {vendorType === 'Proprietor' && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.propAadhaar')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.propPan')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground pt-2">{t('draft.vendorDescProp')}</p>
                              </div>
                            )}

                            {vendorType === 'Partnership Firm' && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.firmReg')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.partDeed')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.businessPan')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground pt-2">{t('draft.vendorDescPart')}</p>
                              </div>
                            )}

                            {vendorType === 'Private Limited Company' && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.certIncorp')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.moa')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.aoa')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.companyPan')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground pt-2">{t('draft.vendorDescPvt')}</p>
                              </div>
                            )}

                            {vendorType === 'Joint Vendor' && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.jvAgreement')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• {t('draft.leadAuth')}</span>
                                </div>
                                <p className="text-xs text-muted-foreground pt-2">
                                  {t('draft.vendorDescJv')}
                                </p>
                              </div>
                            )}

                            {vendorType === 'Others' && (
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">• Any other relevant registration document</span>
                                </div>
                                <p className="text-xs text-muted-foreground pt-2">
                                  Please upload relevant constitution or registration documents applicable to your entity type.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="space-y-6">
                        {/* 1. Technical Documents */}
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-1">
                          <div className="font-semibold text-sm border-b pb-2 flex items-center gap-2 text-primary">
                            {t('draft.secTechnical')}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-2">
                            {[
                              { label: t('draft.labourLicense'), state: hasLabourLicenseDoc, setter: setHasLabourLicenseDoc, required: true, id: "labour_license" },
                              { label: t('draft.hasFirmReg'), state: hasRegistrationCert, setter: setHasRegistrationCert, required: true, id: "firm_registration" },
                              { label: t('draft.isoCert'), state: hasIsoCert, setter: setHasIsoCert, required: true, id: "iso_certification" },
                              { label: t('draft.empanelment'), state: hasEmpanelmentCert, setter: setHasEmpanelmentCert, required: false, id: "empanelment_cert" },
                              { label: t('draft.otherTech'), state: hasAnyOtherTechDoc, setter: setHasAnyOtherTechDoc, required: false, id: "other_tech_doc" }
                            ].map((doc, idx) => (
                              <div key={idx} className="space-y-2 p-3 border rounded-lg bg-white shadow-sm hover:border-primary/50 transition-colors">
                                <label className="flex items-start gap-2 cursor-pointer">
                                  <input type="checkbox" checked={doc.state} onChange={(e) => doc.setter(e.target.checked)} className="mt-1 accent-primary" />
                                  <span className="font-bold text-sm text-slate-700">{doc.label} {doc.required && <span className="text-red-500">*</span>}</span>
                                </label>
                                <div className="flex items-center gap-2 mt-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                    className="h-8 text-[10px] cursor-pointer"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        toast.success(`${doc.label} selected`);
                                        doc.setter(true);
                                        handleDocumentFileChange(doc.id, file);
                                      }
                                    }}
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-2 bg-blue-50 hover:bg-blue-600 hover:text-white border-blue-200"
                                    onClick={() => {
                                      // Get the file from sibling input if needed, or just toast
                                      toast.info(`AI scanning ${doc.label}...`);
                                    }}
                                  >
                                    <Sparkles className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 2. Financial Documents */}
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                          <div className="font-semibold text-sm border-b pb-2 flex items-center gap-2 text-primary">
                            {t('draft.secFinancial')}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-2">
                            {[
                              { label: t('draft.emdReceipt'), state: hasEmd, setter: setHasEmd, required: true, id: "emd_receipt" },
                              { label: t('draft.itrDoc'), state: hasItr, setter: setHasItr, required: true, id: "itr_document" },
                              { label: t('draft.turnoverCert'), state: hasTurnoverCert, setter: setHasTurnoverCert, required: true, id: "turnover_certificate" },
                              { label: t('draft.cancelledCheque'), state: hasCancelledCheque, setter: setHasCancelledCheque, required: true, id: "cancelled_cheque" }
                            ].map((doc, idx) => (
                              <div key={idx} className="space-y-2 p-3 border rounded-lg bg-white shadow-sm hover:border-primary/50 transition-colors">
                                <label className="flex items-start gap-2 cursor-pointer">
                                  <input type="checkbox" checked={doc.state} onChange={(e) => doc.setter(e.target.checked)} className="mt-1 accent-primary" />
                                  <span className="font-bold text-sm text-slate-700">{doc.label} {doc.required && <span className="text-red-500">*</span>}</span>
                                </label>
                                <div className="flex items-center gap-2 mt-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                    className="h-8 text-[10px] cursor-pointer"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        doc.setter(true);
                                        if (doc.label.includes("ITR")) setItrFile(file);
                                        handleDocumentFileChange(doc.id, file);
                                      }
                                    }}
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-2 bg-emerald-50 hover:bg-emerald-600 hover:text-white border-emerald-200"
                                    onClick={() => {
                                      if (doc.label.includes("ITR")) handleScanDocument(itrFile, "ITR");
                                      else toast.info(`AI scanning ${doc.label}...`);
                                    }}
                                  >
                                    <Sparkles className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3 animate-in fade-in slide-in-from-top-3">
                          <div className="font-semibold text-sm border-b pb-2 flex items-center gap-2 text-primary">
                            {t('draft.secAuth')}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-2">
                            {[
                              { label: t('draft.authLetter'), state: hasAuthorizationLetter, setter: setHasAuthorizationLetter, required: true, id: "authorization_letter" },
                              { label: t('draft.poa'), state: hasPowerOfAttorney, setter: setHasPowerOfAttorney, required: false, id: "power_of_attorney" }
                            ].map((doc, idx) => (
                              <div key={idx} className="space-y-2 p-3 border rounded-lg bg-white shadow-sm hover:border-primary/50 transition-colors">
                                <label className="flex items-start gap-2 cursor-pointer">
                                  <input type="checkbox" checked={doc.state} onChange={(e) => doc.setter(e.target.checked)} className="mt-1 accent-primary" />
                                  <span className="font-bold text-sm text-slate-700">{doc.label} {doc.required && <span className="text-red-500">*</span>}</span>
                                </label>
                                <div className="flex items-center gap-2 mt-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                    className="h-8 text-[10px] cursor-pointer"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        doc.setter(true);
                                        toast.success(`${doc.label} selected`);
                                        handleDocumentFileChange(doc.id, file);
                                      }
                                    }}
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-2 bg-blue-50 hover:bg-blue-600 hover:text-white border-blue-200"
                                    onClick={() => toast.info(`AI scanning ${doc.label}...`)}
                                  >
                                    <Sparkles className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3 animate-in fade-in slide-in-from-top-4">
                          <div className="font-semibold text-sm border-b pb-2 flex items-center gap-2 text-primary">
                            {t('draft.secCerts')}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-2">
                            {[
                              { label: t('draft.aadhaar'), state: hasAadhaar, setter: setHasAadhaar, required: true, id: "aadhaar_card" },
                              { label: t('draft.pan'), state: hasPan, setter: setHasPan, required: true, id: "pan_card" },
                            ].map((doc, idx) => (
                              <div key={idx} className="space-y-2 p-3 border rounded-lg bg-white shadow-sm hover:border-primary/50 transition-colors">
                                <label className="flex items-start gap-2 cursor-pointer">
                                  <input type="checkbox" checked={doc.state} onChange={(e) => doc.setter(e.target.checked)} className="mt-1 accent-primary" />
                                  <span className="font-bold text-sm text-slate-700">{doc.label} {doc.required && <span className="text-red-500">*</span>}</span>
                                </label>
                                <div className="flex items-center gap-2 mt-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                    className="h-8 text-[10px] cursor-pointer"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        doc.setter(true);
                                        handleDocumentFileChange(doc.id, file);
                                      }
                                    }}
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-2 bg-purple-50 hover:bg-purple-600 hover:text-white border-purple-200"
                                    onClick={() => toast.info(`AI scanning ${doc.label}...`)}
                                  >
                                    <Sparkles className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3 animate-in fade-in slide-in-from-top-5">
                          <div className="font-semibold text-sm border-b pb-2 flex items-center gap-2 text-primary">
                            {t('draft.secOthers')}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-2">
                            {[
                              { label: t('draft.otherSupport'), state: hasOtherSupportingDocs, setter: setHasOtherSupportingDocs, required: false }
                            ].map((doc, idx) => (
                              <div key={idx} className="space-y-2 p-3 border rounded-lg bg-white shadow-sm hover:border-primary/50 transition-colors">
                                <label className="flex items-start gap-2 cursor-pointer">
                                  <input type="checkbox" checked={doc.state} onChange={(e) => doc.setter(e.target.checked)} className="mt-1 accent-primary" />
                                  <span className="font-bold text-sm text-slate-700">{doc.label}</span>
                                </label>
                                <div className="flex items-center gap-2 mt-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                    className="h-8 text-[10px] cursor-pointer"
                                    onChange={(e) => {
                                      if (e.target.files?.[0]) doc.setter(true);
                                    }}
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 px-2 bg-slate-50 hover:bg-slate-600 hover:text-white border-slate-200"
                                    onClick={() => toast.info(`AI scanning ${doc.label}...`)}
                                  >
                                    <Sparkles className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* MOVED FIELDS: Community & Organization Type */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 border-t pt-4">
                        <div className="space-y-2">
                          <Label>{t('draft.communityCat')}</Label>
                          <Select value={communityCategory} onValueChange={setCommunityCategory}>
                            <SelectTrigger>
                              <SelectValue placeholder={t('draft.ph_category')} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="General">General (Open Category)</SelectItem>
                              <SelectItem value="SC">SC – Scheduled Caste</SelectItem>
                              <SelectItem value="ST">ST – Scheduled Tribe</SelectItem>
                              <SelectItem value="BC">BC – Backward Class</SelectItem>
                              <SelectItem value="OBC">OBC – Other Backward Class</SelectItem>
                              <SelectItem value="EWS">EWS – Economically Weaker Section</SelectItem>
                              <SelectItem value="Minority">Minority Community</SelectItem>
                              <SelectItem value="NA">Not Applicable</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-[10px] text-muted-foreground">{t('draft.commDesc')}</p>
                        </div>

                        <div className="space-y-2">
                          <Label>{t('draft.orgType')}</Label>
                          <Select value={organizationType} onValueChange={setOrganizationType}>
                            <SelectTrigger>
                              <SelectValue placeholder={t('draft.ph_orgType')} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Government">Government Organization</SelectItem>
                              <SelectItem value="PSU">Public Sector Undertaking (PSU)</SelectItem>
                              <SelectItem value="Private Limited">Private Limited Company</SelectItem>
                              <SelectItem value="Partnership">Partnership Firm</SelectItem>
                              <SelectItem value="Proprietorship">Proprietorship</SelectItem>
                              <SelectItem value="NGO">Non-Governmental Organization (NGO)</SelectItem>
                              <SelectItem value="NPO">Non-Profit Organization</SelectItem>
                              <SelectItem value="Trust">Trust / Society</SelectItem>
                              <SelectItem value="Cooperative">Cooperative Society</SelectItem>
                              <SelectItem value="Startup">Startup (DPIIT Registered)</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* DOCUMENT VALIDATION DASHBOARD - ONLY SHOW AFTER VALIDATION STARTS */}
                  {isValidationActive && (
                    <DocumentValidation
                      documents={generateDocumentList}
                      onValidate={handleValidateDocument}
                      onValidateAll={handleValidateAllDocuments}
                    />
                  )}

                  {/* 7 & 8. TECHNICAL FORMS, ANNEXURES & SPECIFICATIONS */}
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('draft.technicalFormsTitle')}</CardTitle>
                      <CardDescription>{t('draft.technicalFormsDesc')}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-8 text-sm">
                        {/* SECTION 3 */}
                        <div>
                          <div className="text-sm font-bold text-blue-600 mb-3 border-b pb-1 flex items-center gap-2">
                            <h4 className="font-bold text-blue-900 mb-2">{t('draft.sectionTechnical')}</h4>
                          </div>
                          <div className="border rounded-md overflow-hidden">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-muted">
                                <tr>
                                  <th className="p-2 border-r font-medium w-10 text-center">Sel.</th>
                                  <th className="p-2 border-r font-medium w-24">Form No.</th>
                                  <th className="p-2 font-medium">Form Title / Purpose</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {[
                                  { id: "Form 3A", title: "Letter of Technical Proposal (Covering Letter)" },
                                  { id: "Form 3B", title: "Consultant / Firm Profile" },
                                  { id: "Form 3C", title: "Experience of the Firm" },
                                  { id: "Form 3D", title: "Details of Similar Project Experience" },
                                  { id: "Form 3E", title: "Approach & Methodology for the Assignment" },
                                  { id: "Form 3F", title: "Work Plan & Time Schedule" },
                                  { id: "Form 3G", title: "RFP Processing Fee & Bid Security Details" },
                                  { id: "Form 3H", title: "Team Composition & Key Personnel Details" },
                                  { id: "Form 3I", title: "Curriculum Vitae (CV) of Key Personnel" },
                                  { id: "Form 3J", title: "Staffing Schedule" },
                                  { id: "Form 3K", title: "Man-Month Deployment Statement" },
                                  { id: "Form 3L", title: "Details of Ongoing Assignments" },
                                  { id: "Form 3M", title: "Declaration of No Conflict of Interest" },
                                  { id: "Form 3N", title: "Power of Attorney – Authorized Signatory" },
                                  { id: "Form 3O", title: "Power of Attorney – Lead Member (JV/Consortium)" },
                                  { id: "Form 3P", title: "Joint Bidding Agreement (JV/Consortium)" },
                                  { id: "Form 3Q", title: "Undertaking / Declaration by the Applicant" }
                                ].map((row) => (

                                  <React.Fragment key={row.id}>
                                    <tr className={`hover:bg-muted/50 ${selectedTechForms[row.id] ? 'bg-blue-50/10' : ''}`}>
                                      <td className="p-2 border-r text-center align-top">
                                        <input
                                          type="checkbox"
                                          checked={selectedTechForms[row.id] || false}
                                          onChange={(e) => { e.stopPropagation(); toggleTechForm(row.id); }}
                                          className="cursor-pointer mt-1"
                                        />
                                      </td>
                                      <td className="p-2 border-r font-mono text-muted-foreground align-top">{row.id}</td>
                                      <td className="p-2 align-top font-medium">{row.title}</td>
                                    </tr>
                                    {selectedTechForms[row.id] && (
                                      <tr className="animate-in fade-in slide-in-from-top-2">
                                        <td colSpan={3} className="p-0 border-b relative">
                                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
                                          <div className="p-4 bg-gradient-to-r from-blue-50/50 to-slate-50/50 pl-6">
                                            <div className="text-xs font-bold text-blue-700 mb-3 flex items-center gap-2 border-b border-blue-100 pb-2">
                                              <FilePenLine className="h-4 w-4" />
                                              Form Details: {row.id}
                                              <span className="ml-auto text-[10px] text-slate-400 font-normal">Dynamic Inputs</span>
                                            </div>
                                            {(() => {
                                              const template = formTemplates[row.id];
                                              if (!template) return <p className="text-xs text-muted-foreground italic">No specific fields configured for this form.</p>;

                                              const fields = extractFormFields(template);
                                              if (fields.length === 0) return <p className="text-xs text-muted-foreground italic bg-white p-2 rounded border border-slate-100">No dynamic inputs required for this form.</p>;

                                              return (
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                  {fields.map((field) => (
                                                    <div key={field.fieldKey} className="space-y-1.5 bg-white p-2.5 rounded-md border border-slate-100 shadow-sm focus-within:border-blue-300 focus-within:ring-1 focus-within:ring-blue-100 transition-all">
                                                      <Label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex justify-between">
                                                        {field.label}
                                                        {field.fieldType === 'date' && <span className="text-slate-300">DATE</span>}
                                                      </Label>
                                                      {field.fieldType === 'textarea' ? (
                                                        <Textarea
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="min-h-[60px] text-xs bg-transparent border-0 p-0 focus-visible:ring-0 resize-none placeholder:text-slate-300"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      ) : (
                                                        <Input
                                                          type={field.fieldType}
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="h-6 text-xs bg-transparent border-0 p-0 focus-visible:ring-0 placeholder:text-slate-300"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      )}
                                                    </div>
                                                  ))}
                                                </div>
                                              );
                                            })()}
                                          </div>
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-4 p-2 bg-slate-50 border rounded text-right text-xs font-semibold text-slate-600">
                            {t('draft.techFormsSelected').replace('{{count}}', Object.values(selectedTechForms).filter(Boolean).length.toString())}
                          </div>
                        </div>

                        {/* SECTION 4 */}
                        <div>
                          <div className="text-sm font-bold text-amber-600 mb-3 border-b pb-1 flex items-center gap-2">
                            <h4 className="font-bold text-amber-900 mb-2">{t('draft.sectionFinancial')}</h4>
                          </div>
                          <div className="border rounded-md overflow-hidden">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-muted">
                                <tr>
                                  <th className="p-2 border-r font-medium w-10 text-center">Sel.</th>
                                  <th className="p-2 border-r font-medium w-24">Form No.</th>
                                  <th className="p-2 font-medium">Form Title / Purpose</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {[
                                  { id: "Form 4A", title: "Financial Proposal – Summary" },
                                  { id: "Form 4B", title: "Financial Proposal – Cost Break-up" }
                                ].map((row) => (
                                  <React.Fragment key={row.id}>
                                    <tr className={`hover:bg-muted/50 ${selectedFinForms[row.id] ? 'bg-amber-50/10' : ''}`}>
                                      <td className="p-2 border-r text-center align-top">
                                        <input
                                          type="checkbox"
                                          checked={selectedFinForms[row.id] || false}
                                          onChange={(e) => { e.stopPropagation(); toggleFinForm(row.id); }}
                                          className="cursor-pointer mt-1"
                                        />
                                      </td>
                                      <td className="p-2 border-r font-mono text-muted-foreground align-top">{row.id}</td>
                                      <td className="p-2 align-top font-medium">{row.title}</td>
                                    </tr>
                                    {selectedFinForms[row.id] && (
                                      <tr className="animate-in fade-in slide-in-from-top-2">
                                        <td colSpan={3} className="p-0 border-b relative">
                                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500"></div>
                                          <div className="p-4 bg-gradient-to-r from-amber-50/50 to-slate-50/50 pl-6">
                                            <div className="text-xs font-bold text-amber-700 mb-3 flex items-center gap-2 border-b border-amber-100 pb-2">
                                              <FilePenLine className="h-4 w-4" />
                                              Form Details: {row.id}
                                              <span className="ml-auto text-[10px] text-slate-400 font-normal">Dynamic Inputs</span>
                                            </div>
                                            {(() => {
                                              const template = formTemplates[row.id];
                                              if (!template) return <p className="text-xs text-muted-foreground italic">No specific fields configured for this form.</p>;

                                              const fields = extractFormFields(template);
                                              if (fields.length === 0) return <p className="text-xs text-muted-foreground italic bg-white p-2 rounded border border-slate-100">No dynamic inputs required for this form.</p>;

                                              return (
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                  {fields.map((field) => (
                                                    <div key={field.fieldKey} className="space-y-1.5 bg-white p-2.5 rounded-md border border-slate-100 shadow-sm focus-within:border-amber-300 focus-within:ring-1 focus-within:ring-amber-100 transition-all">
                                                      <Label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex justify-between">
                                                        {field.label}
                                                        {field.fieldType === 'date' && <span className="text-slate-300">DATE</span>}
                                                      </Label>
                                                      {field.fieldType === 'textarea' ? (
                                                        <Textarea
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="min-h-[60px] text-xs bg-transparent border-0 p-0 focus-visible:ring-0 resize-none placeholder:text-slate-300"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      ) : (
                                                        <Input
                                                          type={field.fieldType}
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="h-6 text-xs bg-transparent border-0 p-0 focus-visible:ring-0 placeholder:text-slate-300"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      )}
                                                    </div>
                                                  ))}
                                                </div>
                                              );
                                            })()}
                                          </div>
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-4 p-2 bg-slate-50 border rounded text-right text-xs font-semibold text-slate-600">
                            {t('draft.finFormsSelected').replace('{{count}}', Object.values(selectedFinForms).filter(Boolean).length.toString())}
                          </div>
                        </div>

                        {/* SECTION 6 */}
                        <div>
                          <div className="text-sm font-bold text-green-600 mb-3 border-b pb-1 flex items-center gap-2">
                            <h4 className="font-bold text-green-900 mb-2">{t('draft.sectionContract')}</h4>
                          </div>
                          <div className="border rounded-md overflow-hidden">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-muted">
                                <tr>
                                  <th className="p-2 border-r font-medium w-10 text-center">
                                    <input
                                      type="checkbox"
                                      checked={Object.values(selectedContractForms).every(Boolean) && Object.values(selectedContractForms).length > 0}
                                      onChange={(e) => toggleAllContractForms(e.target.checked)}
                                      className="cursor-pointer"
                                      title="Select/Deselect All"
                                    />
                                  </th>
                                  <th className="p-2 border-r font-medium w-1/3">Document</th>
                                  <th className="p-2 font-medium">Purpose</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {[
                                  { doc: "Form of Contract", purpose: "Main Agreement" },
                                  { doc: "General Conditions of Contract (GCC)", purpose: "Standard Contract Terms" },
                                  { doc: "Special Conditions of Contract (SCC)", purpose: "Project-Specific Conditions" },
                                  { doc: "Performance Bank Guarantee Format", purpose: "5% Performance Security" }
                                ].map((row) => (
                                  <React.Fragment key={row.doc}>
                                    <tr className={`hover:bg-muted/50 ${selectedContractForms[row.doc] ? 'bg-green-50/10' : ''}`}>
                                      <td className="p-2 border-r text-center align-top">
                                        <input
                                          type="checkbox"
                                          checked={selectedContractForms[row.doc] || false}
                                          onChange={(e) => { e.stopPropagation(); toggleContractForm(row.doc); }}
                                          className="cursor-pointer mt-1"
                                        />
                                      </td>
                                      <td className="p-2 border-r font-medium align-top">{row.doc}</td>
                                      <td className="p-2 align-top text-muted-foreground">{row.purpose}</td>
                                    </tr>
                                    {selectedContractForms[row.doc] && (
                                      <tr className="animate-in fade-in slide-in-from-top-2">
                                        <td colSpan={3} className="p-0 border-b relative">
                                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500"></div>
                                          <div className="p-4 bg-gradient-to-r from-green-50/50 to-slate-50/50 pl-6">
                                            <div className="text-xs font-bold text-green-700 mb-3 flex items-center gap-2 border-b border-green-100 pb-2">
                                              <FilePenLine className="h-4 w-4" />
                                              Form Details: {row.doc}
                                              <span className="ml-auto text-[10px] text-slate-400 font-normal">Dynamic Inputs</span>
                                            </div>
                                            {(() => {
                                              const template = formTemplates[row.doc];
                                              if (!template) return <p className="text-xs text-muted-foreground italic">No specific fields configured for this form.</p>;

                                              const fields = extractFormFields(template);
                                              if (fields.length === 0) return <p className="text-xs text-muted-foreground italic bg-white p-2 rounded border border-slate-100">No dynamic inputs required for this form.</p>;

                                              return (
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                  {fields.map((field) => (
                                                    <div key={field.fieldKey} className="space-y-1.5 bg-white p-2.5 rounded-md border border-slate-100 shadow-sm focus-within:border-green-300 focus-within:ring-1 focus-within:ring-green-100 transition-all">
                                                      <Label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex justify-between">
                                                        {field.label}
                                                        {field.fieldType === 'date' && <span className="text-slate-300">DATE</span>}
                                                      </Label>
                                                      {field.fieldType === 'textarea' ? (
                                                        <Textarea
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="min-h-[60px] text-xs bg-transparent border-0 p-0 focus-visible:ring-0 resize-none placeholder:text-slate-300"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      ) : (
                                                        <Input
                                                          type={field.fieldType}
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="h-6 text-xs bg-transparent border-0 p-0 focus-visible:ring-0 placeholder:text-slate-300"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      )}
                                                    </div>
                                                  ))}
                                                </div>
                                              );
                                            })()}
                                          </div>
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-4 p-2 bg-slate-50 border rounded text-right text-xs font-semibold text-slate-600">
                            {t('draft.contractFormsSelected').replace('{{count}}', Object.values(selectedContractForms).filter(Boolean).length.toString())}
                          </div>
                        </div>

                      </div>
                    </CardContent>
                  </Card>

                  {/* Dynamic Form Fields removed from Draft tab as per user request to only show in Amendments */}

                  {/* 9. FINANCIAL ELIGIBILITY */}
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('draft.financial')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Item 1 */}
                        <div className="border rounded-lg p-3 space-y-2">
                          <label className="flex items-center gap-2 font-semibold cursor-pointer">
                            <input type="checkbox" checked={financialEligibility.quotation} onChange={(e) => setFinancialEligibility({ ...financialEligibility, quotation: e.target.checked })} className="scale-110 accent-primary" />
                            1. Quotation / Financial Bid
                          </label>
                          {financialEligibility.quotation && (
                            <div className="space-y-4 pl-6 pt-2">
                              <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                                <ul className="list-disc pl-4 space-y-1">
                                  <li>The bidder shall submit a price quotation in the prescribed format.</li>
                                </ul>
                              </div>

                              <div className="space-y-2">
                                <Label className="text-xs font-semibold">Upload Price Quotation / Financial Bid *</Label>
                                <div className="flex flex-col gap-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.csv,.jpg,.jpeg,.png"
                                    onChange={handleQuotationUpload}
                                    className="cursor-pointer text-xs h-9"
                                  />
                                  {quotationFile && (
                                    <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 rounded border border-primary/10 text-xs">
                                      <FileText className="h-4 w-4 text-primary" />
                                      <span className="font-medium truncate">{quotationFile.name}</span>
                                      <span className="text-[10px] text-muted-foreground ml-auto">({(quotationFile.size / 1024).toFixed(1)} KB)</span>
                                    </div>
                                  )}
                                </div>
                                <p className="text-[10px] text-muted-foreground italic">Target: Single file upload (PDF, DOC, Excel, or Image)</p>
                              </div>
                            </div>
                          )}
                        </div>
                        {/* Item 2 */}
                        <div className="border rounded-lg p-3 space-y-2">
                          <label className="flex items-center gap-2 font-semibold cursor-pointer">
                            <input type="checkbox" checked={financialEligibility.gst} onChange={(e) => setFinancialEligibility({ ...financialEligibility, gst: e.target.checked })} className="scale-110 accent-primary" />
                            2. GST Details
                          </label>
                          {financialEligibility.gst && (
                            <div className="pl-6 pt-2 space-y-4">
                              {/* 1. GST Registration */}
                              <div className="space-y-1.5">
                                <Label className="text-[11px] font-bold text-muted-foreground uppercase">GST Registration Number (GSTIN) *</Label>
                                <Input
                                  placeholder="Enter 15-digit GSTIN"
                                  value={gstin}
                                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                                  maxLength={15}
                                  className="text-xs h-8 max-w-[250px]"
                                />
                                <p className="text-[10px] text-muted-foreground">Example: 37ABCDE1234F1Z5</p>
                              </div>

                              {/* 1.5 GST Applicable Dropdown */}
                              <div className="space-y-1.5 border-t pt-2">
                                <Label className="text-[11px] font-bold text-muted-foreground uppercase">GST Applicable *</Label>
                                <Select value={gstApplicable} onValueChange={(v: any) => setGstApplicable(v)}>
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="yes">Yes</SelectItem>
                                    <SelectItem value="no">No</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              {/* 2. Supply Type Toggle */}
                              <div className="flex items-center gap-4 border-t pt-2">
                                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-muted-foreground">
                                  <input
                                    type="checkbox"
                                    checked={isInterState}
                                    onChange={(e) => setIsInterState(e.target.checked)}
                                    className="scale-100 accent-primary"
                                  />
                                  Is this an Inter-State Supply?
                                </label>
                              </div>

                              {/* 3. Tax Components */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {!isInterState ? (
                                  <>
                                    <div className="space-y-1.5">
                                      <Label className="text-[11px] font-medium">CGST (%)</Label>
                                      <Input
                                        type="number"
                                        placeholder="e.g., 9"
                                        value={cgst}
                                        onChange={(e) => setCgst(e.target.value)}
                                        className="text-xs h-8"
                                        disabled={gstApplicable !== "yes"}
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <Label className="text-[11px] font-medium">SGST (%)</Label>
                                      <Input
                                        type="number"
                                        placeholder="e.g., 9"
                                        value={sgst}
                                        onChange={(e) => setSgst(e.target.value)}
                                        className="text-xs h-8"
                                        disabled={gstApplicable !== "yes"}
                                      />
                                    </div>
                                  </>
                                ) : (
                                  <div className="space-y-1.5 sm:col-span-2">
                                    <Label className="text-[11px] font-medium">IGST (%)</Label>
                                    <Input
                                      type="number"
                                      placeholder="e.g., 18"
                                      value={igst}
                                      onChange={(e) => setIgst(e.target.value)}
                                      className="text-xs h-8 max-w-[150px]"
                                      disabled={gstApplicable !== "yes"}
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Item 3 */}
                        <div className="border rounded-lg p-3 space-y-2">
                          <label className="flex items-center gap-2 font-semibold cursor-pointer">
                            <input type="checkbox" checked={financialEligibility.itr} onChange={(e) => setFinancialEligibility({ ...financialEligibility, itr: e.target.checked })} className="scale-110 accent-primary" />
                            3. Income Tax Return (ITR)
                          </label>
                          {financialEligibility.itr && (
                            <div className="pl-6 pt-2 space-y-2 animate-in fade-in slide-in-from-top-1">
                              <div className="space-y-2">
                                <Label className="text-xs font-semibold text-muted-foreground uppercase">Upload ITR (PDF/DOC) *</Label>
                                <div className="flex flex-col gap-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={handleItrUpload}
                                    className="cursor-pointer text-xs h-9"
                                  />
                                  {itrFile && (
                                    <div className="flex flex-col gap-2">
                                      <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 rounded border border-primary/10 text-xs shadow-sm">
                                        <FileText className="h-4 w-4 text-primary" />
                                        <span className="font-medium truncate">{itrFile.name}</span>
                                        <span className="text-[10px] text-muted-foreground ml-auto">({(itrFile.size / 1024).toFixed(1)} KB)</span>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-[10px] gap-2 bg-amber-50 border-amber-200 hover:bg-amber-100"
                                        onClick={() => handleScanDocument(itrFile, 'itr')}
                                        disabled={isScanning}
                                      >
                                        {isScanning ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3 text-amber-600" />}
                                        Scan & Analyze with AI
                                      </Button>
                                      {itrText && (
                                        <div className="p-2 bg-green-50 rounded border border-green-100 text-[10px] text-green-800 animate-in zoom-in-95">
                                          ✨ Analysis Ready: ITR data extracted and linked to draft.
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Item 4 */}
                        <div className="border rounded-lg p-3 space-y-2">
                          <label className="flex items-center gap-2 font-semibold cursor-pointer">
                            <input type="checkbox" checked={financialEligibility.tds} onChange={(e) => setFinancialEligibility({ ...financialEligibility, tds: e.target.checked })} className="scale-110 accent-primary" />
                            4. TDS (Tax Deducted at Source)
                          </label>
                          {financialEligibility.tds && (
                            <div className="pl-6 pt-2 space-y-2 animate-in fade-in slide-in-from-top-1">
                              <div className="space-y-2">
                                <Label className="text-xs font-semibold text-muted-foreground uppercase">Upload TDS Certificate (PDF/DOC) *</Label>
                                <div className="flex flex-col gap-2">
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={handleTdsUpload}
                                    className="cursor-pointer text-xs h-9"
                                  />
                                  {tdsFile && (
                                    <div className="flex flex-col gap-2">
                                      <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 rounded border border-primary/10 text-xs shadow-sm">
                                        <FileText className="h-4 w-4 text-primary" />
                                        <span className="font-medium truncate">{tdsFile.name}</span>
                                        <span className="text-[10px] text-muted-foreground ml-auto">({(tdsFile.size / 1024).toFixed(1)} KB)</span>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-[10px] gap-2 bg-amber-50 border-amber-200 hover:bg-amber-100"
                                        onClick={() => handleScanDocument(tdsFile, 'tds')}
                                        disabled={isScanning}
                                      >
                                        {isScanning ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3 text-amber-600" />}
                                        Scan & Analyze with AI
                                      </Button>
                                      {tdsText && (
                                        <div className="p-2 bg-green-50 rounded border border-green-100 text-[10px] text-green-800 animate-in zoom-in-95">
                                          ✨ Analysis Ready: TDS data extracted and linked to draft.
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  {/* 11–13. PRE-BID & POST-TENDER */}
                  <Card>
                    <CardContent className="space-y-4">
                      <Button
                        onClick={handleDraft}
                        disabled={drafting}
                        className="w-full"
                        size="lg"
                      >
                        {drafting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Drafting Document with AI...
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-2 h-4 w-4" />
                            {t('draft.generate')}
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>

                  <Alert>
                    <Sparkles className="h-4 w-4" />
                    <AlertDescription>
                      The AI drafting assistant follows Government of India (GFR 2017) and
                      Andhra Pradesh State procurement guidelines to ensure compliance and completeness.
                    </AlertDescription>
                  </Alert>
                </div >

                {/* Bottom Section - Output (Visible only when form is valid or doc is drafted) */}
                <div className="space-y-6 w-full max-w-7xl mx-auto border-t pt-8">
                  {(draftedDocument || (
                    tenderCategory &&
                    projectTitle &&
                    department &&
                    projectType &&
                    bidToRaEnabled &&
                    state &&
                    sector &&
                    benchmarkValue &&
                    qualificationCriteria &&
                    paymentTerms
                  )) ? (
                    <>
                      {draftedDocument ? (
                        <>
                          <Card className="border-success shadow-lg animate-in fade-in slide-in-from-bottom-4">
                            <CardHeader className="bg-success/5">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="h-5 w-5 text-success" />
                                  <CardTitle>Generated Tender Document</CardTitle>
                                </div>
                                <Badge className="bg-green-100 text-green-800">
                                  AI Generated
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                              <Textarea
                                value={draftedDocument}
                                onChange={(e) => setDraftedDocument(e.target.value)}
                                className="min-h-[600px] font-mono text-sm leading-relaxed p-6"
                                readOnly
                              />
                            </CardContent>
                          </Card>

                          <div className="flex flex-wrap gap-4">
                            <Button onClick={handleSave} size="lg" className="flex-1 shadow-md">
                              <Download className="mr-2 h-4 w-4" />
                              Save to Library
                            </Button>

                            {/* Show PDF Download button if PDF was generated */}
                            {generatedPdfUrl ? (
                              <Button onClick={handleDownload} variant="default" size="lg" className="flex-1 bg-green-600 hover:bg-green-700">
                                <FileText className="mr-2 h-4 w-4" />
                                Download PDF
                              </Button>
                            ) : (
                              <Button onClick={handleDownloadText} variant="outline" size="lg" className="flex-1">
                                <Download className="mr-2 h-4 w-4" />
                                Download Text
                              </Button>
                            )}

                            <Button onClick={handleCopy} variant="outline" size="lg" className="flex-1">
                              <Copy className="mr-2 h-4 w-4" />
                              Copy
                            </Button>
                          </div>

                          {/* Continue to Validation Button - Only show after PDF generation */}
                          {showValidationButton && (
                            <Button
                              onClick={() => handleValidation()}
                              size="lg"
                              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold shadow-lg hover:shadow-xl transition-all mt-4"
                            >
                              <CheckCircle className="mr-2 h-5 w-5" />
                              Continue to Validation
                            </Button>
                          )}

                          {/* Old Proceed to Validation Button - Keep for backward compatibility but hide if new workflow is active */}
                          {!showValidationButton && (
                            <Button
                              onClick={() => {
                                // Store draft data and validation errors for Amendment page
                                const draftData = {
                                  projectTitle,
                                  tenderCategory,
                                  department,
                                  projectType,
                                  bidToRaEnabled,
                                  raPercentage,
                                  bidStartDate,
                                  bidEndDate,
                                  state,
                                  district,
                                  mandal,
                                  city,
                                  sector,
                                  classification,
                                  boqDetails,
                                  benchmarkValue,
                                  emd,
                                  pbg,
                                  contractStartDate,
                                  contractEndDate,
                                  contractDuration,
                                  beneficiaryName,
                                  bankName,
                                  accountNumber,
                                  ifscCode,
                                  branchName,
                                  experienceYears,
                                  percentageOption,
                                  similarWorkExperience,
                                  avgAnnualTurnover,
                                  vendorType,
                                  draftedDocument,
                                  bidId
                                };

                                const validationErrors = getValidationErrors();
                                setAmendmentIssues(validationErrors); // Snapshot errors

                                localStorage.setItem('pendingDraftData', JSON.stringify(draftData));
                                localStorage.setItem('validationErrors', JSON.stringify(validationErrors));

                                // Switch to amendments tab to show results
                                setActiveTab('amendment');
                                setIsValidationActive(true);

                                toast.success(`Validation complete: ${validationErrors.length === 0 ? 'All fields complete!' : `${validationErrors.length} fields need attention`}`);
                              }}
                              size="lg"
                              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold shadow-lg hover:shadow-xl transition-all"
                            >
                              <CheckCircle className="mr-2 h-5 w-5" />
                              Proceed to Validation
                            </Button>
                          )}

                          <Alert className="bg-blue-50 border-blue-200">
                            <FileText className="h-4 w-4 text-blue-600" />
                            <AlertDescription className="text-blue-800">
                              <strong>Professional Review Recommended:</strong> This AI-generated document provides a comprehensive framework compliant with GFR 2017. Please ensure final review by your procurement authority.
                            </AlertDescription>
                          </Alert>
                        </>
                      ) : (
                        <Card className="border-primary/50 shadow-xl border-dashed animate-in zoom-in-95 duration-300">
                          <CardContent className="py-24 text-center">
                            <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                              <Sparkles className="h-10 w-10 text-primary" />
                            </div>
                            <Button
                              onClick={handleDraft}
                              size="lg"
                              className="mt-8 px-10 h-14 text-lg rounded-full shadow-lg hover:shadow-primary/20 transition-all"
                              disabled={drafting}
                            >
                              {drafting ? (
                                <>
                                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                  Drafting with AI...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="mr-2 h-5 w-5" />
                                  Generate Document Now
                                </>
                              )}
                            </Button>
                          </CardContent>
                        </Card>
                      )}
                    </>
                  ) : null}
                </div >
              </TabsContent>

              <TabsContent value="validation">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {isValidationActive ? <AlertTriangle className="h-5 w-5 text-warning" /> : <Sparkles className="h-5 w-5 text-primary" />}
                      {isValidationActive ? "Validation Report" : "Document Validation"}
                    </CardTitle>
                    <CardDescription>
                      {isValidationActive
                        ? "The following fields are missing or incomplete based on your data. Please review to ensure compliance."
                        : "Upload or paste your existing Tender/RFP document text to automatically extract details and validate for missing mandatory fields."
                      }
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {!isValidationActive ? (
                      <div className="space-y-4">
                        <div className="p-4 border-2 border-dashed rounded-xl bg-muted/10 text-center space-y-4 hover:bg-muted/20 transition-colors">
                          <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                            <Upload className="h-8 w-8 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">Upload Tender Document</h3>
                            <p className="text-sm text-muted-foreground">Select a file or paste text below to begin validation</p>
                          </div>
                          <Input
                            type="file"
                            accept=".pdf,.doc,.docx,.txt"
                            className="max-w-xs mx-auto cursor-pointer"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                toast.info(`Processing ${file.name}...`);
                                // For now, prompt user to paste text content
                                // In production, you'd integrate PDF/DOC parsing here
                                toast.info("Please paste the document text in the textarea below for validation");
                              }
                            }}
                          />
                          <p className="text-xs text-muted-foreground">Supported formats: PDF, DOC, DOCX, TXT</p>
                        </div>

                        <div className="space-y-2">
                          <Label>Paste RFP / Tender Text</Label>
                          <Textarea
                            placeholder="Paste the full content of your tender document here..."
                            className="min-h-[200px] font-mono text-xs"
                            value={validationRfpText}
                            onChange={(e) => setValidationRfpText(e.target.value)}
                          />
                        </div>

                        <Button
                          className="w-full"
                          size="lg"
                          onClick={async () => {
                            if (!validationRfpText) {
                              toast.error("Please paste text to analyze");
                              return;
                            }
                            setIsAnalyzing(true);
                            await handleAutoFill(true, validationRfpText);
                            setIsValidationActive(true); // SHOW DASHBOARD NOW
                            setIsAnalyzing(false);
                          }}
                          disabled={isAnalyzing}
                        >
                          {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                          Analyze & Validate
                        </Button>
                      </div>
                    ) : (
                      getValidationErrors().length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-green-600">
                          <CheckCircle className="h-16 w-16 mb-4" />
                          <p className="text-xl font-semibold">All Mandatory Fields Filled!</p>
                          <p className="text-muted-foreground mt-2">You are ready to generate the document.</p>
                          <Button variant="outline" className="mt-6" onClick={() => setActiveTab("draft")}>Go to Draft</Button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="space-y-4">
                            {getValidationErrors().map((err, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 border rounded-lg bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900">
                                <div className="flex items-center gap-3">
                                  <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">{idx + 1}</span>
                                  <div>
                                    <p className="font-semibold text-red-900 dark:text-red-200">{err.field}</p>
                                    <p className="text-xs text-red-600 dark:text-red-400">{err.section}</p>
                                  </div>
                                </div>
                                {/* Link to Amendment tab but we'll specific focus later if needed */}
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-end pt-4 border-t">
                            <Button
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => setActiveTab("amendment")}
                            >
                              Check Amendments <Plus className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="amendment">
                <Card className="border-primary/20 shadow-xl overflow-hidden bg-white">
                  <CardHeader className="bg-gradient-to-r from-primary/5 to-blue-50/50 border-b py-4 sm:py-8 text-left">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <CardTitle className="text-xl sm:text-3xl font-extrabold flex items-center gap-2 sm:gap-3 text-primary text-left">
                          <Plus className="h-5 w-5 sm:h-8 sm:h-8" />
                          <span className="leading-tight">Tender Amendment & Correction Table</span>
                        </CardTitle>
                        <CardDescription className="text-primary/70 text-sm sm:text-lg text-left leading-relaxed">
                          Correct the missing values below to update the generated document.
                        </CardDescription>
                      </div>
                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                        <Badge variant="outline" className="px-2 py-0.5 sm:px-3 sm:py-1 border-primary text-primary font-bold animate-pulse bg-white text-[10px] sm:text-xs">
                          REVISION MODE
                        </Badge>
                        <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">Draft ID: {bidId}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto w-full">
                      <table className="w-full border-collapse min-w-[600px] sm:min-w-full">
                        <thead>
                          <tr className="bg-slate-50 border-b">
                            <th className="px-3 sm:px-6 py-3 sm:py-5 text-left font-bold text-xs sm:text-sm text-slate-600 w-16 sm:w-24 uppercase tracking-wider text-left">S.No</th>
                            <th className="px-3 sm:px-6 py-3 sm:py-5 text-left font-bold text-xs sm:text-sm text-slate-600 uppercase tracking-wider text-left">Description</th>
                            <th className="px-3 sm:px-6 py-3 sm:py-5 text-left font-bold text-xs sm:text-sm text-slate-600 uppercase tracking-wider text-left">For (Missing/Invalid)</th>
                            <th className="px-3 sm:px-6 py-3 sm:py-5 text-left font-bold text-xs sm:text-sm text-slate-600 uppercase tracking-wider min-w-[200px] sm:min-w-[350px] text-left">Read (Corrected Value)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(amendmentIssues.length > 0 ? amendmentIssues : getValidationErrors()).length > 0 ? (
                            (amendmentIssues.length > 0 ? amendmentIssues : getValidationErrors()).map((err, idx) => {
                              const currentValue = getCurrentFieldValue(err.field);
                              const isStillMissing = getValidationErrors().some(e => e.field === err.field);
                              const isCorrected = correctedFields.has(err.field) || currentValue !== '' || !isStillMissing;
                              const isDocumentField = err.field.toLowerCase().includes('card') ||
                                err.field.toLowerCase().includes('itr') ||
                                err.field.toLowerCase().includes('quotation');
                              const isFormField = err.field.includes("Form");

                              return (
                                <React.Fragment key={idx}>
                                  <tr className={`hover:bg-blue-50/30 transition-all duration-200 ${isCorrected ? 'bg-green-50/30' : ''}`}>
                                    <td className="px-3 sm:px-6 py-4 sm:py-6 text-xs sm:text-sm font-bold text-slate-400">
                                      {isCorrected ? (
                                        <div className="flex items-center justify-center">
                                          <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                                        </div>
                                      ) : (
                                        idx + 1
                                      )}
                                    </td>
                                    <td className="px-3 sm:px-6 py-4 sm:py-6">
                                      <div className="flex flex-col">
                                        <span className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-2">{err.field}</span>
                                        <span className="text-[10px] sm:text-xs text-primary font-medium">{err.section}</span>
                                      </div>
                                    </td>
                                    <td className="px-3 sm:px-6 py-4 sm:py-6 text-left">
                                      {isCorrected ? (
                                        <div className="inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-green-50 text-green-600 text-[10px] sm:text-xs font-bold border border-green-100 uppercase">
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                          Completed
                                        </div>
                                      ) : (
                                        <div className="inline-flex items-center px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-red-50 text-red-600 text-[10px] sm:text-xs font-bold border border-red-100 uppercase">
                                          <AlertTriangle className="h-3 w-3 mr-1" />
                                          Missing
                                        </div>
                                      )}
                                    </td>

                                    <td className="px-3 sm:px-6 py-4 sm:py-6 text-left">
                                      <div className="flex items-center gap-2 sm:gap-3 group">
                                        <div className="relative flex-1">
                                          {isDocumentField ? (
                                            <div className="flex items-center gap-2">
                                              <Input
                                                type="file"
                                                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                                className="h-10 sm:h-12 border-slate-200 focus:border-primary bg-white shadow-sm text-xs sm:text-sm"
                                                onChange={(e) => {
                                                  const file = e.target.files?.[0];
                                                  if (file) {
                                                    const field = err.field.toLowerCase();
                                                    if (field.includes('pan')) {
                                                      setHasPan(true);
                                                      toast.success('PAN Card uploaded');
                                                    } else if (field.includes('aadhaar')) {
                                                      setHasAadhaar(true);
                                                      toast.success('Aadhaar Card uploaded');
                                                    } else if (field.includes('itr')) {
                                                      setItrFile(file);
                                                      setHasItr(true);
                                                      toast.success('ITR document uploaded');
                                                    } else if (field.includes('quotation')) {
                                                      setQuotationFile(file);
                                                      toast.success('Quotation uploaded');
                                                    }
                                                    setCorrectedFields(prev => new Set(prev).add(err.field));
                                                  }
                                                }}
                                              />
                                              {currentValue && (
                                                <span className="text-[10px] sm:text-xs text-green-600 font-medium whitespace-nowrap">
                                                  ✓ {currentValue}
                                                </span>
                                              )}
                                            </div>
                                          ) : isFormField ? (
                                            <div className="p-2 border rounded bg-slate-50 text-[10px] sm:text-sm text-slate-500 italic">
                                              {isCorrected ? "✅ Form Selected & Active" : "Click 'Add Form' to select & fill"}
                                            </div>
                                          ) : (
                                            <Input
                                              placeholder={`Enter corrected ${err.field}...`}
                                              value={currentValue}
                                              className={`h-10 sm:h-12 border-slate-200 focus:border-primary bg-white shadow-sm pr-10 text-xs sm:text-sm ${isCorrected ? 'border-green-300 bg-green-50/50' : ''}`}
                                              onChange={(e) => {
                                                const val = e.target.value;
                                                updateFieldValue(err.field, val);
                                                if (val) {
                                                  toast.success(`${err.field} updated`, { duration: 1000 });
                                                }
                                              }}
                                            />
                                          )}
                                          {!isDocumentField && !isFormField && isCorrected && (
                                            <div className="absolute right-3 top-2.5 sm:top-3.5 text-green-600">
                                              <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                                            </div>
                                          )}
                                          {!isDocumentField && !isFormField && !isCorrected && (
                                            <div className="absolute right-3 top-2.5 sm:top-3.5 text-slate-400 group-hover:text-primary transition-colors">
                                              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                                            </div>
                                          )}
                                        </div>
                                        {isFormField && (
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className={`whitespace-nowrap font-bold transition-all shadow-sm text-[10px] sm:text-xs px-2 sm:px-4 ${expandedValidationForms[err.field] ? 'bg-amber-100 text-amber-800 border-amber-300' : (isCorrected ? 'bg-green-50 text-green-700 border-green-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-600 hover:text-white')}`}

                                            onClick={() => {
                                              // Toggle Expansion ONLY
                                              setExpandedValidationForms(prev => ({ ...prev, [err.field]: !prev[err.field] }));
                                            }}
                                          >
                                            {expandedValidationForms[err.field] ? 'Hide Fields' : (isCorrected ? 'Edit Fields' : 'Add Form')}
                                          </Button>
                                        )}
                                        {isDocumentField && (
                                          <Button
                                            size="lg"
                                            variant="outline"
                                            className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white font-bold transition-all whitespace-nowrap"
                                            onClick={() => {
                                              const field = err.field.toLowerCase();
                                              if (field.includes("pan")) setHasPan(true);
                                              if (field.includes("aadhaar")) setHasAadhaar(true);
                                              if (field.includes("itr")) setHasItr(true);
                                              setCorrectedFields(prev => new Set(prev).add(err.field));
                                              toast.success(`Confirmed availability of ${err.field}`);
                                            }}
                                          >
                                            <FileCheck className="h-4 w-4 mr-2" /> Mark Available
                                          </Button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                  {isFormField && expandedValidationForms[err.field] && (
                                    <tr>
                                      <td colSpan={4} className="px-6 py-6 bg-slate-50/80">
                                        <div className="rounded-lg border border-indigo-100 bg-white p-4 shadow-sm">
                                          <div className="mb-4 flex items-center gap-2 border-b pb-2">
                                            <FileText className="h-4 w-4 text-indigo-600" />
                                            <h4 className="font-bold text-sm text-indigo-900">Form Details: {err.field}</h4>
                                          </div>
                                          {(() => {
                                            // Robust ID extraction matching onClick logic
                                            let formId: string | null = null;
                                            const formMatch = err.field.match(/(Form\s\d[A-Z])/i);

                                            if (formMatch) {
                                              const parts = formMatch[1].split(/\s+/);
                                              formId = `Form ${parts[1].toUpperCase()}`;
                                            } else {
                                              if (err.field.includes("3A")) formId = "Form 3A";
                                              else if (err.field.includes("3B")) formId = "Form 3B";
                                              else if (err.field.includes("3C")) formId = "Form 3C";
                                              else if (err.field.includes("3D")) formId = "Form 3D";
                                              else if (err.field.includes("3E")) formId = "Form 3E";
                                              else if (err.field.includes("3F")) formId = "Form 3F";
                                              else if (err.field.includes("3G")) formId = "Form 3G";
                                              else if (err.field.includes("3H")) formId = "Form 3H";
                                              else if (err.field.includes("3I")) formId = "Form 3I";
                                              else if (err.field.includes("3J")) formId = "Form 3J";
                                              else if (err.field.includes("3K")) formId = "Form 3K";
                                              else if (err.field.includes("3L")) formId = "Form 3L";
                                              else if (err.field.includes("3M")) formId = "Form 3M";
                                              else if (err.field.includes("3N")) formId = "Form 3N";
                                              else if (err.field.includes("3O")) formId = "Form 3O";
                                              else if (err.field.includes("3P")) formId = "Form 3P";
                                              else if (err.field.includes("3Q")) formId = "Form 3Q";
                                              else if (err.field.includes("4A")) formId = "Form 4A";
                                              else if (err.field.includes("4B")) formId = "Form 4B";
                                            }

                                            if (!formId) return <div className="text-sm text-red-500">Could not identify form ID from "{err.field}".</div>;

                                            const template = formTemplates[formId];
                                            if (!template) {
                                              console.warn(`Template not found for formId: ${formId}`);
                                              return <div className="text-sm text-red-500">Template not found for {formId}</div>;
                                            }

                                            const fields = extractFormFields(template);
                                            console.log(`Draft.tsx: Extracted ${fields.length} fields for ${formId}`);

                                            if (fields.length === 0) return <div className="text-sm text-slate-500 italic">No specific fields to fill for this form template.</div>;

                                            return (
                                              <>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                  {fields.map((field) => (
                                                    <div key={field.fieldKey} className="space-y-1">
                                                      <Label className="text-xs font-semibold text-slate-600">{field.label}</Label>
                                                      {field.fieldType === 'textarea' ? (
                                                        <Textarea
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="min-h-[60px] text-xs"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      ) : (
                                                        <Input
                                                          type={field.fieldType}
                                                          value={dynamicFormValues[field.fieldKey] || ''}
                                                          onChange={(e) => handleDynamicFieldChange(field.fieldKey, e.target.value)}
                                                          className="h-8 text-xs"
                                                          placeholder={`Enter ${field.label}...`}
                                                        />
                                                      )}
                                                    </div>
                                                  ))}
                                                </div>

                                                <div className="mt-6 pt-4 border-t flex justify-end">
                                                  <Button
                                                    className="bg-green-600 hover:bg-green-700 text-white font-bold flex items-center gap-2 px-6"
                                                    onClick={() => {
                                                      // 1. Mark as corrected in checklist
                                                      if (formId.includes("3") && !formId.includes("4")) {
                                                        setSelectedTechForms(prev => ({ ...prev, [formId!]: true }));
                                                      } else if (formId.includes("4")) {
                                                        setSelectedFinForms(prev => ({ ...prev, [formId!]: true }));
                                                      }

                                                      // 2. Mark as corrected for status logic
                                                      setCorrectedFields(prev => new Set(prev).add(err.field));

                                                      // 3. Close the form
                                                      setExpandedValidationForms(prev => ({ ...prev, [err.field]: false }));

                                                      // 4. Feedback
                                                      toast.success(`✅ ${formId} pushed to form successfully!`);
                                                    }}
                                                  >
                                                    <CheckCircle className="h-4 w-4" />
                                                    Push on Form
                                                  </Button>
                                                </div>
                                              </>
                                            );
                                          })()}
                                        </div>
                                      </td>
                                    </tr>
                                  )
                                  }
                                </React.Fragment>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan={4} className="px-6 py-24 text-center">
                                <div className="flex flex-col items-center justify-center space-y-4">
                                  <div className="bg-green-100 p-6 rounded-full">
                                    <CheckCircle className="h-12 w-12 text-green-600" />
                                  </div>
                                  <div>
                                    <h3 className="text-xl font-bold text-slate-800">Everything looks great!</h3>
                                    <p className="text-slate-500">No missing amendments found. Your document is ready.</p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-8 bg-slate-50/80 border-t flex flex-col lg:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex-1">
                        <div className="p-3 bg-amber-50 rounded-lg">
                          <Sparkles className="h-6 w-6 text-amber-500" />
                        </div>
                        <div className="text-left flex-1">
                          {(() => {
                            const errors = getValidationErrors();
                            const fixedCount = errors.filter(err => getCurrentFieldValue(err.field) !== '' || correctedFields.has(err.field)).length;
                            const total = errors.length;
                            const percentage = Math.round((fixedCount / total) * 100) || 0;

                            return (
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <p className="text-sm font-black text-slate-800 uppercase tracking-wider text-left">Correction Progress</p>
                                  <span className="text-xs font-bold text-slate-600">{fixedCount}/{total} Fixed</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-amber-400 to-green-500 transition-all duration-500 ease-out"
                                    style={{ width: `${percentage}%` }}
                                  />
                                </div>
                                <p className="text-sm text-slate-500 mb-4">{t('draft.beneficiaryDetailsDesc')}</p>
                                <p className="text-[10px] text-slate-500 font-medium italic text-left">
                                  {fixedCount === total
                                    ? "All issues resolved! Ready to generate."
                                    : "Fix missing values to update the document."}
                                </p>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 w-full lg:w-auto">
                        <Button
                          variant="ghost"
                          className="h-14 px-8 text-slate-600 font-bold hover:bg-slate-200"
                          onClick={() => setActiveTab('draft')}
                        >
                          Cancel Changes
                        </Button>
                        <Button
                          className="flex-1 lg:flex-none bg-gradient-to-br from-primary to-indigo-700 hover:from-primary/90 hover:to-indigo-800 shadow-[0_10px_20px_-10px_rgba(29,78,216,0.5)] px-12 py-7 h-auto text-xl font-black rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
                          onClick={handleDraft}
                          disabled={drafting}
                        >
                          {drafting ? (
                            <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Updating Document...</>
                          ) : (
                            <><FileCheck className="mr-3 h-6 w-6" /> Generate New Tender Document</>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div >
      </main >

      <Footer />
      <ChatBot context={draftingContext} />
    </div >
  );
};

export default Draft;
