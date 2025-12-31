import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    AlertCircle,
    CheckCircle2,
    Loader2,
    Download,
    FileText,
    RefreshCw,
    ArrowLeft
} from "lucide-react";
import { toast } from "sonner";

// Mock data for demonstration
const mockMissingData = [
    {
        category: "Basic Tender Identification",
        key: "nameOfWork",
        label: "Name of the Work",
        type: "text",
        current_value: "",
        status: "Missing"
    },
    {
        category: "Basic Tender Identification",
        key: "department",
        label: "Department / Organisation",
        type: "text",
        current_value: "",
        status: "Missing"
    },
    {
        category: "Bid Details",
        key: "bidStartDate",
        label: "Bid Start Date",
        type: "date",
        current_value: "",
        status: "Missing"
    },
    {
        category: "Bid Details",
        key: "bidEndDate",
        label: "Bid End Date",
        type: "date",
        current_value: "",
        status: "Missing"
    },
    {
        category: "Location Details",
        key: "state",
        label: "State",
        type: "text",
        current_value: "",
        status: "Missing"
    },
    {
        category: "Location Details",
        key: "district",
        label: "District",
        type: "text",
        current_value: "",
        status: "Missing"
    },
    {
        category: "Beneficiary Details",
        key: "beneficiaryName",
        label: "Beneficiary Name",
        type: "text",
        current_value: "",
        status: "Missing"
    },
    {
        category: "Beneficiary Details",
        key: "bankName",
        label: "Bank Name",
        type: "text",
        current_value: "",
        status: "Missing"
    }
];

const mockValidationResult = {
    summary: {
        status: "Incomplete",
        completion: "80.5%",
        filled: 33,
        total: 41,
        missing: 8
    }
};

const AmendmentDemo = () => {
    const navigate = useNavigate();

    const [amendedData, setAmendedData] = useState<any>({});
    const [generating, setGenerating] = useState(false);
    const [generatedPdfUrl, setGeneratedPdfUrl] = useState("");

    const handleFieldChange = (fieldKey: string, value: string) => {
        setAmendedData({
            ...amendedData,
            [fieldKey]: value
        });
    };

    const handleRegenerateDocument = async () => {
        // Check if all fields are filled
        const stillMissing = mockMissingData.filter(field =>
            !amendedData[field.key] || amendedData[field.key].trim() === ''
        );

        if (stillMissing.length > 0) {
            toast.error(`Please fill in all ${stillMissing.length} missing field(s)`);
            return;
        }

        setGenerating(true);

        // Simulate API call
        setTimeout(() => {
            setGeneratedPdfUrl("/api/download-pdf/RFP_demo_document.pdf");
            toast.success("✅ Document regenerated successfully!");
            setGenerating(false);
        }, 2000);
    };

    // Group missing fields by category
    const groupedFields = mockMissingData.reduce((acc: any, field) => {
        if (!acc[field.category]) {
            acc[field.category] = [];
        }
        acc[field.category].push(field);
        return acc;
    }, {});

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
            <Header />

            <main className="flex-1 container py-8 px-4 max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="mb-8">
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/draft')}
                        className="mb-4 text-slate-600 hover:text-slate-900"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Draft
                    </Button>

                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-2 flex items-center gap-3">
                                <AlertCircle className="h-10 w-10 text-amber-500" />
                                Complete Missing Data
                            </h1>
                            <p className="text-lg text-slate-600">
                                Fill in the missing fields below to generate your complete tender document
                            </p>
                        </div>

                        <Card className="border-2 border-amber-200 bg-amber-50">
                            <CardContent className="p-4">
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-amber-700 mb-1">
                                        {mockValidationResult.summary.completion}
                                    </div>
                                    <div className="text-xs text-amber-600 font-medium">
                                        Completion Rate
                                    </div>
                                    <div className="text-xs text-slate-500 mt-2">
                                        {mockValidationResult.summary.filled} of {mockValidationResult.summary.total} fields
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Missing Fields Summary */}
                <Card className="mb-8 border-2 border-red-200 bg-red-50/50">
                    <CardHeader>
                        <CardTitle className="text-red-800 flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />
                            {mockMissingData.length} Required Fields Missing
                        </CardTitle>
                        <CardDescription className="text-red-600">
                            Please complete all fields below to proceed with document generation
                        </CardDescription>
                    </CardHeader>
                </Card>

                {/* Missing Fields Table by Category */}
                <div className="space-y-6">
                    {Object.entries(groupedFields).map(([category, fields]: [string, any]) => (
                        <Card key={category} className="border-0 shadow-xl bg-white overflow-hidden">
                            <CardHeader className="bg-gradient-to-r from-slate-900 to-slate-800 text-white">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    {category}
                                </CardTitle>
                                <CardDescription className="text-slate-300">
                                    {fields.length} field{fields.length > 1 ? 's' : ''} required
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 border-b-2 border-slate-200">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-12">
                                                    S.No
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-1/3">
                                                    Field Name
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-1/4">
                                                    Current Value
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-1/3">
                                                    Enter Value *
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {fields.map((field: any, index: number) => (
                                                <tr
                                                    key={field.key}
                                                    className="hover:bg-blue-50/50 transition-colors"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-sm text-slate-600">
                                                            {index + 1}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-900">
                                                            {field.label}
                                                        </div>
                                                        <div className="text-xs text-slate-500 mt-1">
                                                            Type: {field.type}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <Badge variant="outline" className="bg-slate-50 text-slate-400 border-slate-200">
                                                            {field.current_value || '—'}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <Input
                                                            type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                                                            value={amendedData[field.key] || ''}
                                                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                                            placeholder={`Enter ${field.label}`}
                                                            className="border-2 border-amber-200 focus:border-amber-400 focus:ring-amber-200 bg-amber-50/30"
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Action Buttons */}
                <Card className="mt-8 border-0 shadow-2xl bg-gradient-to-r from-slate-900 to-slate-800">
                    <CardContent className="p-8">
                        <div className="flex items-center justify-between">
                            <div className="text-white">
                                <h3 className="text-xl font-bold mb-1">Ready to Generate?</h3>
                                <p className="text-slate-300 text-sm">
                                    Complete all fields above and click the button to generate your 110-page RFP document
                                </p>
                            </div>

                            <div className="flex gap-4">
                                <Button
                                    variant="outline"
                                    onClick={() => navigate('/draft')}
                                    className="h-14 px-8 rounded-xl border-2 border-white/20 text-white hover:bg-white/10 font-bold"
                                >
                                    Cancel
                                </Button>

                                <Button
                                    onClick={handleRegenerateDocument}
                                    disabled={generating}
                                    className="h-14 px-12 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold shadow-lg shadow-green-500/30 transition-all flex items-center justify-center min-w-[280px]"
                                >
                                    {generating ? (
                                        <>
                                            <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                                            Generating 110-Page PDF...
                                        </>
                                    ) : (
                                        <>
                                            <RefreshCw className="mr-3 h-5 w-5" />
                                            Regenerate Complete Document
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>

                        {generatedPdfUrl && (
                            <div className="mt-6 p-4 bg-green-900/20 border-2 border-green-500/30 rounded-xl">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-green-300">
                                        <CheckCircle2 className="h-6 w-6" />
                                        <span className="font-bold">Document Generated Successfully!</span>
                                    </div>
                                    <Button
                                        onClick={() => toast.success("PDF download started!")}
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                    >
                                        <Download className="mr-2 h-4 w-4" />
                                        Download PDF
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>

            <Footer />
        </div>
    );
};

export default AmendmentDemo;
