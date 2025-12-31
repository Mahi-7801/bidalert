import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText, Loader2, GitCompare, AlertTriangle, CheckCircle,
  TrendingUp, Shield, Users, X, Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { insforge, insforgeAdmin } from "@/lib/insforge";
import localDB from "@/services/localDB";
import { evaluateVendorDocuments, VendorEvaluationResult as BaseVendorEvaluationResult } from "@/services/vendorEvaluationService";
import { readFileAsText } from "@/utils/pdfExtractor";
import { toast } from "sonner";

// Extended interface to include vendorName
// Extended interface to include vendorName and scoring details
interface VendorEvaluationResult extends BaseVendorEvaluationResult {
  vendorName: string;
  compliance_score?: number;
  admin_score?: number;
  technical_score?: number;
  financial_score?: number;
  final_status?: string;
  submitted_documents?: string[];
}

interface Document {
  id: string;
  filename: string;
  document_type: string;
  file_key: string;
}

interface BidSelection {
  id: string;
  vendorName: string;
  files: Array<{
    id: string;
    filename: string;
    file_key: string;
    content?: string;
  }>;
}

interface FileUploadInput {
  id: string;
  file: File | null;
}

const Compare = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedBids, setSelectedBids] = useState<BidSelection[]>([]);
  const [comparing, setComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<VendorEvaluationResult[] | null>(null);
  const [vendorInput, setVendorInput] = useState("");
  const [addingBid, setAddingBid] = useState(false);
  const [addingBidProgress, setAddingBidProgress] = useState("");

  // New state for multiple file uploads
  const [fileInputs, setFileInputs] = useState<FileUploadInput[]>([
    { id: `upload-${Date.now()}`, file: null }
  ]);

  useEffect(() => {
    const checkAuth = async () => {
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      if (isAdmin) return; // Allow admin access

      try {
        const { data, error } = await insforge.auth.getCurrentUser();
        if (error || !data?.user?.id) {
          toast.error('Please sign in to access the Comparison Tool');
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
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      const { data: userData, error: authError } = await insforge.auth.getCurrentUser();

      if (!isAdmin && (authError || !userData?.user?.id)) {
        toast.error('Please sign in to compare documents');
        navigate('/');
        return;
      }

      const client = isAdmin ? insforgeAdmin : insforge;
      let query = client.database
        .from('documents')
        .select('id, filename, document_type, file_key')
        .order('created_at', { ascending: false });

      // If not admin, filter by user_id
      if (!isAdmin && userData?.user?.id) {
        query = query.eq('user_id', userData.user.id);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      setDocuments(data || []);
    } catch (error: any) {
      console.error('Error loading documents:', error);
      toast.error('Failed to load documents');
    }
  };

  // Handler to add a new file input
  const handleAddFileInput = () => {
    setFileInputs(prev => [...prev, { id: `upload-${Date.now()}-${Math.random()}`, file: null }]);
  };

  // Handler to update file for a specific input
  const handleFileChange = (inputId: string, file: File | null) => {
    setFileInputs(prev =>
      prev.map(input =>
        input.id === inputId ? { ...input, file } : input
      )
    );
  };

  // Handler to remove a file input
  const handleRemoveFileInput = (inputId: string) => {
    if (fileInputs.length > 1) {
      setFileInputs(prev => prev.filter(input => input.id !== inputId));
    }
  };

  const handleAddBid = async () => {
    // Get all files from fileInputs
    const filesToUpload = fileInputs.filter(input => input.file !== null);

    if (filesToUpload.length === 0 || !vendorInput) {
      toast.error('Please upload at least one document and enter vendor name');
      return;
    }

    try {
      setAddingBid(true);
      setAddingBidProgress(`Uploading ${filesToUpload.length} document(s)...`);

      const { data: userData } = await insforge.auth.getCurrentUser();
      if (!userData?.user?.id) {
        toast.error('Please sign in');
        return;
      }

      const uploadedFiles = [];

      // Upload all files
      for (let i = 0; i < filesToUpload.length; i++) {
        const fileInput = filesToUpload[i];
        const file = fileInput.file!;

        setAddingBidProgress(`Uploading file ${i + 1}/${filesToUpload.length}...`);

        // Upload file to storage
        const fileName = `${Date.now()}_${file.name}`;
        const { data: storageData, error: storageError } = await insforge.storage
          .from('bid-documents')
          .upload(fileName, file);

        if (storageError) throw storageError;

        const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        uploadedFiles.push({
          id: fileId,
          filename: file.name,
          file_key: storageData.key
        });
      }

      // Check if this vendor is already added
      const existingVendorIndex = selectedBids.findIndex(b => b.vendorName.toLowerCase() === vendorInput.toLowerCase());

      if (existingVendorIndex >= 0) {
        // Append files to existing vendor
        const updatedBids = [...selectedBids];
        updatedBids[existingVendorIndex].files.push(...uploadedFiles);
        setSelectedBids(updatedBids);
        toast.success(`Added ${uploadedFiles.length} document(s) to vendor "${vendorInput}"`);
      } else {
        // Create new vendor entry
        const vendorId = `vendor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setSelectedBids(prev => [...prev, {
          id: vendorId,
          vendorName: vendorInput,
          files: uploadedFiles
        }]);
        toast.success(`Vendor "${vendorInput}" added with ${uploadedFiles.length} document(s)`);
      }

      // Reset file inputs to single empty input
      setFileInputs([{ id: `upload-${Date.now()}`, file: null }]);

    } catch (error: any) {
      console.error('Error adding bid:', error);
      toast.error(`Failed to add bid: ${error.message || 'Unknown error'}`);
    } finally {
      setAddingBid(false);
      setAddingBidProgress("");
    }
  };

  const handleRemoveBid = (id: string) => {
    setSelectedBids(prev => prev.filter(b => b.id !== id));
  };

  const handleCompare = async () => {
    if (selectedBids.length < 1) {
      toast.error('Please select at least 1 vendor to evaluate');
      return;
    }

    try {
      setComparing(true);
      setAddingBidProgress('Connecting to Python backend...');

      const { data: userData } = await insforge.auth.getCurrentUser();
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      const userId = userData?.user?.id || (isAdmin ? "admin" : null);

      if (!userId) {
        toast.error('Please sign in');
        return;
      }

      // Check if Python backend is running
      console.log('🚀 Using Python backend for PDF comparison...');
      const backendCheck = await fetch('http://localhost:8011/').catch(() => null);
      if (!backendCheck || !backendCheck.ok) {
        toast.error('Python backend is not running. Please start it with: python backend_api.py');
        return;
      }

      // Collect all files from all vendors
      setAddingBidProgress('Preparing documents...');
      const formData = new FormData();
      let totalFiles = 0;

      for (const vendor of selectedBids) {
        console.log(`📁 Processing vendor: ${vendor.vendorName}`);
        setAddingBidProgress(`Processing ${vendor.vendorName}...`);

        for (const file of vendor.files) {
          try {
            // Download file from storage
            const { data: blob, error } = await insforge.storage
              .from('bid-documents')
              .download(file.file_key);

            if (error) {
              console.error(`Error downloading ${file.filename}:`, error);
              continue;
            }

            // Create File object with vendor name prefix
            const fileObj = new File(
              [blob],
              `${vendor.vendorName}_${file.filename}`,
              { type: blob.type || 'application/pdf' }
            );

            formData.append('files', fileObj);
            totalFiles++;
            console.log(`  ✅ Added: ${vendor.vendorName}_${file.filename}`);

          } catch (err: any) {
            console.error(`Error processing ${file.filename}:`, err);
          }
        }
      }

      if (totalFiles === 0) {
        toast.error('No files could be processed');
        return;
      }

      console.log(`📤 Sending ${totalFiles} files to Python backend...`);
      setAddingBidProgress(`Evaluating ${totalFiles} documents with AI...`);

      // Call Python backend
      const response = await fetch('http://localhost:8011/api/compare-vendors', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(errorData.detail || `Backend error: ${response.status}`);
      }

      const data = await response.json();

      console.log('✅ Received comparison results:', data);

      // Set results - Map the new structure to expected state format
      // Storing the entire vendor list from the new API structure
      setComparisonResult(data.vendors.map((v: any) => ({
        ...v.details, // Include original details for backward compatibility in rendering if needed
        vendorName: v.vendor_name,
        compliance_score: v.compliance_score,
        admin_score: v.admin_score,
        technical_score: v.technical_score,
        financial_score: v.financial_score,
        final_status: v.final_status,
        submitted_documents: v.documents_submitted
      })));

      // Initialize admin scores status
      const initialScores: Record<string, any> = {};
      data.vendors.forEach((v: any) => {
        initialScores[v.vendor_name] = {
          admin: v.admin_score,
          technical: v.technical_score,
          financial: v.financial_score,
          isSelected: v.final_status === 'SELECTED'
        };
      });
      setAdminScores(initialScores);

      toast.success('Evaluation completed successfully!');

      // Save comparison result to database
      try {
        await localDB.saveComparison(
          userId,
          `Comparison of ${selectedBids.length} Vendors`,
          data.vendors
        );
        console.log('✅ Comparison result saved to database');
      } catch (saveError) {
        console.error('Error saving comparison:', saveError);
        // Non-critical
      }

    } catch (error: any) {
      console.error('Evaluation error:', error);
      toast.error(error.message || 'Failed to evaluate documents');
    } finally {
      setComparing(false);
      setAddingBidProgress("");
    }
  };

  const [adminScores, setAdminScores] = useState<Record<string, { admin: number, technical: number, financial: number, isSelected: boolean }>>({});

  const handleScoreChange = (vendorName: string, field: 'admin' | 'technical' | 'financial', value: string) => {
    setAdminScores(prev => ({
      ...prev,
      [vendorName]: {
        ...prev[vendorName],
        [field]: Number(value) || 0
      }
    }));
  };

  const toggleSelection = (vendorName: string) => {
    setAdminScores(prev => {
      // If selecting this vendor, deselect others
      const newState = { ...prev };
      Object.keys(newState).forEach(key => {
        newState[key].isSelected = (key === vendorName);
      });
      return newState;
    });
  };

  const handleFinalizeSelection = async () => {
    const selectedVendor = Object.entries(adminScores).find(([_, data]) => data.isSelected);

    if (!selectedVendor) {
      toast.error("Please select a winning vendor first.");
      return;
    }

    const [vendorName, scoreData] = selectedVendor;

    // Construct final payload
    const finalPayload = {
      tender_id: "TDR-2025-AP-1023",
      selected_vendor: {
        vendor_name: vendorName,
        final_score: scoreData.admin,
        technical_score: scoreData.technical,
        financial_score: scoreData.financial,
        status: "Selected"
      },
      other_vendors: comparisonResult?.filter(v => v.vendorName !== vendorName).map(v => ({
        vendor_name: v.vendorName,
        status: "Not Selected",
        final_score: adminScores[v.vendorName]?.admin || v.compliance_score
      }))
    };

    console.log("Finalizing Selection:", finalPayload);

    try {
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      const client = isAdmin ? insforgeAdmin : insforge;
      const { data: userData } = await insforge.auth.getCurrentUser();

      // 1. Save to Audit Log
      await client.database.from('audit_logs').insert([{
        user_id: userData?.user?.id || (isAdmin ? "admin" : null),
        action_type: 'final_vendor_selection',
        details: finalPayload
      }]);

      // 2. Here you would update the 'bids' table in a real scenario
      // await client.database.from('bids').update({ status: 'SELECTED' }).eq('vendor_name', vendorName);

      toast.success(`Vendor ${vendorName} officially selected!`);

      // Optional: Send notifications logic here

    } catch (error) {
      console.error("Error finalizing:", error);
      toast.error("Failed to save selection.");
    }
  };

  // Render comparison table
  const renderComparisonTable = () => {
    if (!comparisonResult || !Array.isArray(comparisonResult)) return null;

    const selectedCount = Object.values(adminScores).filter(s => s.isSelected).length;

    return (
      <div className="space-y-8">
        {/* Summary Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">{comparisonResult.length}</div>
                <p className="text-sm text-muted-foreground">Total Vendors</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold text-green-600">{selectedCount}</div>
                <p className="text-sm text-muted-foreground">Selected Winner</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Button onClick={handleFinalizeSelection} className="w-full h-full" variant={selectedCount > 0 ? "default" : "secondary"}>
                  {selectedCount > 0 ? "Confirm Selection" : "Select a Winner"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Individual Vendor Reports */}
        {comparisonResult.map((result: any, idx: number) => {
          const scores = adminScores[result.vendorName] || { admin: 0, technical: 0, financial: 0, isSelected: false };

          return (
            <div key={idx} className={`border rounded-lg overflow-hidden ${scores.isSelected ? 'ring-2 ring-green-500' : ''}`}>
              <div className="bg-muted p-4 border-b flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-lg">{result.vendorName}</h3>
                  {scores.isSelected && <Badge className="bg-green-600">Selected Winner</Badge>}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={scores.isSelected ? "default" : "outline"}
                    className={scores.isSelected ? "bg-green-600 hover:bg-green-700" : ""}
                    onClick={() => toggleSelection(result.vendorName)}
                  >
                    {scores.isSelected ? "Selected" : "Mark as Winner"}
                  </Button>
                </div>
              </div>

              <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Scores & Admin Inputs */}
                <div className="lg:col-span-1 space-y-4 border-r pr-4">
                  <h4 className="font-semibold text-sm uppercase text-muted-foreground mb-2">Scoring</h4>

                  <div className="space-y-4">
                    <div>
                      <Label>Compliance Score (AI)</Label>
                      <div className="text-2xl font-bold text-slate-700">{result.compliance_score || 0}/100</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label>Tech Score</Label>
                        <Input
                          type="number"
                          value={scores.technical}
                          onChange={(e) => handleScoreChange(result.vendorName, 'technical', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Fin Score</Label>
                        <Input
                          type="number"
                          value={scores.financial}
                          onChange={(e) => handleScoreChange(result.vendorName, 'financial', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <Label className="text-primary font-bold">Data Admin Score</Label>
                      <Input
                        type="number"
                        className="font-bold text-lg"
                        value={scores.admin}
                        onChange={(e) => handleScoreChange(result.vendorName, 'admin', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Documents & Remarks */}
                <div className="lg:col-span-2">
                  <h4 className="font-semibold text-sm uppercase text-muted-foreground mb-3">Submission Details</h4>

                  <div className="mb-4">
                    <p className="text-sm font-medium mb-1">Submitted Documents:</p>
                    <div className="flex flex-wrap gap-2">
                      {result.submitted_documents?.map((doc: string, i: number) => (
                        <Badge key={i} variant="secondary">{doc}</Badge>
                      ))}
                    </div>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[30%]">Document / Criteria</TableHead>
                        <TableHead className="w-[50%]">Extracted Key Data</TableHead>
                        <TableHead className="w-[20%]">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.evaluationTable?.map((row: any, rIdx: number) => (
                        <TableRow key={rIdx}>
                          <TableCell className="font-medium">{row.document}</TableCell>
                          <TableCell className="truncate max-w-[200px]" title={row.extractedData}>{row.extractedData}</TableCell>
                          <TableCell>
                            {row.status === '✔' ? <CheckCircle className="h-5 w-5 text-green-500" /> :
                              row.status === 'X' ? <X className="h-5 w-5 text-red-500" /> :
                                <span className="text-muted-foreground">-</span>}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="mt-4 bg-slate-50 p-3 rounded text-sm">
                    <span className="font-semibold">AI Remarks: </span>
                    {result.remarks}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    );
  };



  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 bg-background">
        <div className="container px-4 max-w-7xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <GitCompare className="h-10 w-10 text-primary" />
              Document Comparison
            </h1>
            <p className="text-muted-foreground">
              Compare multiple bid submissions to identify similarities, red flags, and best value
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Bid Selection */}
            <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
              <Card>
                <CardHeader>
                  <CardTitle>Select Bids</CardTitle>
                  <CardDescription>
                    Upload unlimited upload documents
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Dynamic File Uploads */}
                  <div className="space-y-3">
                    <Label>Upload Documents</Label>
                    {fileInputs.map((input, index) => (
                      <div key={input.id} className="flex items-center gap-2">
                        <div className="flex-1">
                          <Input
                            id={input.id}
                            type="file"
                            accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg,.zip"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleFileChange(input.id, file);
                              }
                            }}
                            className="cursor-pointer"
                          />
                          {input.file && (
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              {input.file.name}
                            </p>
                          )}
                        </div>

                        {/* Show + button if this is the last input and has a file */}
                        {index === fileInputs.length - 1 && input.file && (
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={handleAddFileInput}
                            className="flex-shrink-0"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        )}

                        {/* Show X button if there's more than one input */}
                        {fileInputs.length > 1 && (
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => handleRemoveFileInput(input.id)}
                            className="flex-shrink-0"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <Label htmlFor="vendor">Vendor Name</Label>
                    <Input
                      id="vendor"
                      name="vendor"
                      placeholder="Enter vendor/bidder name"
                      value={vendorInput}
                      onChange={(e) => setVendorInput(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={handleAddBid}
                    className="w-full"
                    variant="outline"
                    disabled={addingBid}
                  >
                    {addingBid ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {addingBidProgress || 'Processing...'}
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Bid
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Selected Bids List */}
              {selectedBids.length > 0 && (
                <Card className="sticky top-4 z-10">
                  <CardHeader>
                    <CardTitle>Selected Bids ({selectedBids.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {selectedBids.map((bid) => (
                        <div
                          key={bid.id}
                          className="flex items-center justify-between p-3 rounded-lg border"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <Users className="h-4 w-4 text-primary flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm truncate">{bid.vendorName}</p>
                              <p className="text-xs text-muted-foreground truncate">
                                {bid.files.length} document(s)
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveBid(bid.id)}
                            className="flex-shrink-0 ml-2"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <Button
                      onClick={handleCompare}
                      disabled={selectedBids.length < 1 || comparing}
                      className="w-full mt-4 sticky bottom-0"
                      size="lg"
                    >
                      {comparing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          <span className="truncate">{addingBidProgress || 'Comparing...'}</span>
                        </>
                      ) : (
                        <>
                          <GitCompare className="mr-2 h-4 w-4" />
                          <span>Compare Bids ({selectedBids.length})</span>
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - Results */}
            <div className="lg:col-span-2 space-y-6 order-1 lg:order-2">
              {comparisonResult ? (
                <>
                  <Card className="border-primary">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        <CardTitle>Vendor Evaluation Report</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {renderComparisonTable()}
                    </CardContent>
                  </Card>

                  <div className="flex gap-2">
                    <Button onClick={() => {
                      setComparisonResult(null);
                      setSelectedBids([]);
                    }} variant="outline" className="flex-1">
                      New Comparison
                    </Button>
                    <Button onClick={() => navigate('/audit')} variant="outline" className="flex-1">
                      View Audit Trail
                    </Button>
                  </div>
                </>
              ) : selectedBids.length === 0 ? (
                <Card>
                  <CardContent className="py-20 text-center">
                    <GitCompare className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-30" />
                    <h3 className="text-lg font-medium mb-2">Ready to Compare</h3>
                    <p className="text-muted-foreground">
                      Add at least 2 bids from the left panel to start comparison
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-20 text-center">
                    <GitCompare className="h-16 w-16 mx-auto mb-4 text-primary opacity-30" />
                    <h3 className="text-lg font-medium mb-2">Ready to Compare</h3>
                    <p className="text-muted-foreground">
                      Click "Compare Bids" to analyze similarities and red flags
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Compare;

