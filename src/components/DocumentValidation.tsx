import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    FileCheck,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Loader2,
    Sparkles,
    FileText,
    AlertCircle
} from "lucide-react";
import { toast } from "sonner";

export interface DocumentItem {
    id: string;
    label: string;
    category: string;
    required: boolean;
    uploaded: boolean;
    file?: File | null;
    validated?: boolean;
    validationStatus?: "pending" | "valid" | "invalid" | "missing";
    validationMessage?: string;
}

interface DocumentValidationProps {
    documents: DocumentItem[];
    onValidate: (documentId: string) => Promise<{ valid: boolean; message: string }>;
    onValidateAll: () => Promise<void>;
}

export const DocumentValidation = ({ documents, onValidate, onValidateAll }: DocumentValidationProps) => {
    const [validating, setValidating] = useState(false);
    const [validatingId, setValidatingId] = useState<string | null>(null);

    // Calculate statistics
    const totalRequired = documents.filter(d => d.required).length;
    const totalUploaded = documents.filter(d => d.uploaded).length;
    const totalMissing = documents.filter(d => d.required && !d.uploaded).length;
    const totalValidated = documents.filter(d => d.validated).length;

    // Group documents by category
    const groupedDocs = documents.reduce((acc, doc) => {
        if (!acc[doc.category]) {
            acc[doc.category] = [];
        }
        acc[doc.category].push(doc);
        return acc;
    }, {} as Record<string, DocumentItem[]>);

    const handleValidateSingle = async (doc: DocumentItem) => {
        if (!doc.uploaded || !doc.file) {
            toast.error(`Please upload ${doc.label} first`);
            return;
        }

        setValidatingId(doc.id);
        try {
            const result = await onValidate(doc.id);
            if (result.valid) {
                toast.success(`✅ ${doc.label} validated successfully`);
            } else {
                toast.error(`❌ ${doc.label}: ${result.message}`);
            }
        } catch (error) {
            toast.error(`Failed to validate ${doc.label}`);
        } finally {
            setValidatingId(null);
        }
    };

    const handleValidateAll = async () => {
        if (totalMissing > 0) {
            toast.error(`Please upload all ${totalMissing} missing required documents first`);
            return;
        }

        setValidating(true);
        try {
            await onValidateAll();
            toast.success("✅ All documents validated successfully!");
        } catch (error) {
            toast.error("Validation failed. Please check individual documents.");
        } finally {
            setValidating(false);
        }
    };

    const getStatusIcon = (doc: DocumentItem) => {
        if (!doc.uploaded) {
            return <XCircle className="h-4 w-4 text-red-500" />;
        }
        if (doc.validationStatus === "valid") {
            return <CheckCircle2 className="h-4 w-4 text-green-500" />;
        }
        if (doc.validationStatus === "invalid") {
            return <AlertCircle className="h-4 w-4 text-red-500" />;
        }
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    };

    const getStatusBadge = (doc: DocumentItem) => {
        if (!doc.uploaded) {
            return <Badge variant="destructive" className="text-xs">Not Uploaded</Badge>;
        }
        if (doc.validationStatus === "valid") {
            return <Badge variant="default" className="text-xs bg-green-600">Valid</Badge>;
        }
        if (doc.validationStatus === "invalid") {
            return <Badge variant="destructive" className="text-xs">Invalid</Badge>;
        }
        return <Badge variant="secondary" className="text-xs">Pending Validation</Badge>;
    };

    return (
        <Card className="border-2">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <FileCheck className="h-5 w-5" />
                            Document Validation Dashboard
                        </CardTitle>
                        <CardDescription>
                            AI-powered document validation and completeness check
                        </CardDescription>
                    </div>
                    <Button
                        onClick={handleValidateAll}
                        disabled={validating || totalMissing > 0}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                        {validating ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Validating...
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-4 w-4 mr-2" />
                                Validate All Documents
                            </>
                        )}
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Statistics Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-950">
                        <div className="text-2xl font-bold text-blue-600">{totalRequired}</div>
                        <div className="text-xs text-muted-foreground">Required Documents</div>
                    </div>
                    <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-950">
                        <div className="text-2xl font-bold text-green-600">{totalUploaded}</div>
                        <div className="text-xs text-muted-foreground">Uploaded</div>
                    </div>
                    <div className="p-4 border rounded-lg bg-red-50 dark:bg-red-950">
                        <div className="text-2xl font-bold text-red-600">{totalMissing}</div>
                        <div className="text-xs text-muted-foreground">Missing</div>
                    </div>
                    <div className="p-4 border rounded-lg bg-purple-50 dark:bg-purple-950">
                        <div className="text-2xl font-bold text-purple-600">{totalValidated}</div>
                        <div className="text-xs text-muted-foreground">Validated</div>
                    </div>
                </div>

                {/* Missing Documents Alert */}
                {totalMissing > 0 && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                            <strong>{totalMissing} required document(s) missing:</strong>
                            <ul className="list-disc list-inside mt-2 space-y-1">
                                {documents
                                    .filter(d => d.required && !d.uploaded)
                                    .map(d => (
                                        <li key={d.id} className="text-sm">{d.label}</li>
                                    ))}
                            </ul>
                        </AlertDescription>
                    </Alert>
                )}

                {/* Document Categories */}
                {Object.entries(groupedDocs).map(([category, docs]) => (
                    <div key={category} className="space-y-3">
                        <h3 className="font-semibold text-sm border-b pb-2 flex items-center gap-2 text-primary">
                            <FileText className="h-4 w-4" />
                            {category}
                        </h3>
                        <div className="space-y-2">
                            {docs.map((doc) => (
                                <div
                                    key={doc.id}
                                    className={`p-3 border rounded-lg transition-all ${doc.uploaded
                                            ? "bg-white dark:bg-slate-900 border-green-200 dark:border-green-800"
                                            : "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 flex-1">
                                            {getStatusIcon(doc)}
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-sm">
                                                        {doc.label}
                                                        {doc.required && <span className="text-red-500 ml-1">*</span>}
                                                    </span>
                                                    {getStatusBadge(doc)}
                                                </div>
                                                {doc.file && (
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        📎 {doc.file.name} ({(doc.file.size / 1024).toFixed(2)} KB)
                                                    </p>
                                                )}
                                                {doc.validationMessage && (
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {doc.validationMessage}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {doc.uploaded && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleValidateSingle(doc)}
                                                disabled={validatingId === doc.id}
                                                className="ml-2"
                                            >
                                                {validatingId === doc.id ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : (
                                                    <Sparkles className="h-3 w-3" />
                                                )}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Completion Status */}
                {totalMissing === 0 && totalUploaded > 0 && (
                    <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-700 dark:text-green-400">
                            <strong>All required documents uploaded!</strong> Click "Validate All Documents" to run AI validation.
                        </AlertDescription>
                    </Alert>
                )}
            </CardContent>
        </Card>
    );
};
