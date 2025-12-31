import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
    AlertCircle,
    CheckCircle2,
    Loader2,
    Download,
    FileText,
    RefreshCw,
    ArrowLeft,
    Edit3
} from "lucide-react";
import { toast } from "sonner";
import { formTemplates } from "@/data/formTemplates";
import { extractFormFields, fillFormFields } from "@/utils/formFieldExtractor";

interface MissingField {
    category: string;
    key: string;
    label: string;
    type: string;
    current_value: string;
    status: string;
}

interface ValidationData {
    summary: {
        status: string;
        completion: string;
        filled: number;
        total: number;
        missing: number;
    };
    missing_data: MissingField[];
}

interface ValidationReport {
    status: 'valid' | 'warning' | 'error';
    missing: string[];
    unexpected: string[];
    correct: string[];
    total_selected: number;
    total_found: number;
}

const Amendment = () => {
    const { t } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();

    const { missingData, tenderData, validationResult } = location.state || {};

    const [amendedData, setAmendedData] = useState(tenderData || {});
    const [generating, setGenerating] = useState(false);
    const [generatedPdfUrl, setGeneratedPdfUrl] = useState("");
    const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);

    // State for form template handling
    const [formFieldValues, setFormFieldValues] = useState<Record<string, Record<string, string>>>({});
    const [expandedForms, setExpandedForms] = useState<Record<string, boolean>>({});

    // Helper function to extract placeholders from form templates
    // REPLACED BY SHARED UTILITY: using extractFormFields instead
    // const extractPlaceholders = (template: string): string[] => { ... }

    // Helper function to check if a field is a form template
    const isFormTemplate = (fieldKey: string): boolean => {
        // Direct match
        if (fieldKey in formTemplates) return true;

        // Try to extract form name from label-like keys
        const formMatch = fieldKey.match(/^(Form \d[A-Z])/i);
        if (formMatch && formMatch[1] in formTemplates) return true;

        // Try without parentheses content
        const cleanKey = fieldKey.replace(/\s*\([^)]*\)\s*/g, '').trim();
        if (cleanKey in formTemplates) return true;

        return false;
    };

    // Helper function to get form template content
    const getFormTemplate = (fieldKey: string): string => {
        // Direct match
        if (fieldKey in formTemplates) return formTemplates[fieldKey];

        // Try to extract form name from label-like keys
        const formMatch = fieldKey.match(/^(Form \d[A-Z])/i);
        if (formMatch && formMatch[1] in formTemplates) {
            return formTemplates[formMatch[1]];
        }

        // Try without parentheses content
        const cleanKey = fieldKey.replace(/\s*\([^)]*\)\s*/g, '').trim();
        if (cleanKey in formTemplates) return formTemplates[cleanKey];

        return "";
    };

    // Effect for handling missing data redirect
    useEffect(() => {
        if (!missingData || missingData.length === 0) {
            toast.error(t('amendment.fillAllFields'));
            navigate('/draft', { replace: true });
        }
    }, [missingData, navigate, t]);

    // Fast return if no data
    if (!missingData || missingData.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                    <p className="text-slate-600 font-medium">{t('amendment.redirecting')}</p>
                </div>
            </div>
        );
    }

    const handleFieldChange = (fieldKey: string, value: string) => {
        setAmendedData({
            ...amendedData,
            [fieldKey]: value
        });
    };

    const handleFormFieldChange = (formKey: string, fieldKey: string, value: string) => {
        setFormFieldValues(prev => ({
            ...prev,
            [formKey]: {
                ...(prev[formKey] || {}),
                [fieldKey]: value
            }
        }));
    };

    // Removed duplicate handleFormFieldChange

    const toggleFormExpansion = (formKey: string) => {
        setExpandedForms(prev => ({
            ...prev,
            [formKey]: !prev[formKey]
        }));
    };

    const fillFormTemplate = (formKey: string): string => {
        const template = getFormTemplate(formKey);
        const fieldValues = formFieldValues[formKey] || {};
        return fillFormFields(template, fieldValues);
    };

    const handleRegenerateDocument = async () => {
        // Check if all regular (non-form) fields are filled
        const stillMissing = missingData?.filter((field: MissingField) => {
            // Skip form templates in this check
            if (isFormTemplate(field.key) || isFormTemplate(field.label)) return false;
            return !amendedData[field.key] || amendedData[field.key].trim() === '';
        });

        if (stillMissing && stillMissing.length > 0) {
            toast.error(t('amendment.fillAllFields'));
            return;
        }

        // Check if all form template placeholders are filled
        const formFields = missingData?.filter((field: MissingField) =>
            isFormTemplate(field.key) || isFormTemplate(field.label)
        );

        for (const field of formFields || []) {
            const formKey = isFormTemplate(field.key) ? field.key : field.label;
            const template = getFormTemplate(formKey);
            const fields = extractFormFields(template);

            const missingPlaceholders = fields.filter(
                f => !formFieldValues[formKey]?.[f.fieldKey]
            );

            if (missingPlaceholders.length > 0) {
                toast.error(`Please fill all fields in ${field.label}: ${missingPlaceholders.map(f => f.label).join(', ')}`);
                return;
            }
        }

        setGenerating(true);
        setValidationReport(null);

        try {
            // Prepare data to send
            const dataToSend = { ...amendedData };

            // Fill form templates with user-entered values
            formFields?.forEach((field: MissingField) => {
                const formKey = isFormTemplate(field.key) ? field.key : field.label;
                dataToSend[field.key] = fillFormTemplate(formKey);
            });

            const response = await fetch('http://localhost:8011/api/generate-rfp-pdf', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dataToSend)
            });

            if (!response.ok) {
                throw new Error('Failed to generate document');
            }

            const result = await response.json();

            if (result.success) {
                toast.success(t('amendment.documentGenerated'));
                setGeneratedPdfUrl(result.download_url);

                // Auto-download the PDF
                const link = document.createElement('a');
                link.href = `http://localhost:8011${result.download_url}`;
                link.download = result.filename || 'tender_document.pdf';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                if (result.validation_report) {
                    setValidationReport(result.validation_report);
                }
            }
        } catch (error) {
            console.error('Error generating document:', error);
            toast.error(t('amendment.generationFailed'));
        } finally {
            setGenerating(false);
        }
    };

    // Group fields by category
    const groupedFields = missingData?.reduce((acc: any, field: MissingField) => {
        if (!acc[field.category]) {
            acc[field.category] = [];
        }
        acc[field.category].push(field);
        return acc;
    }, {}) || {};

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
                        {t('common.backToDraft')}
                    </Button>

                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-2 flex items-center gap-3">
                                <AlertCircle className="h-10 w-10 text-amber-500" />
                                {t('amendment.title')}
                            </h1>
                            <p className="text-lg text-slate-600">
                                {t('amendment.subtitle')}
                            </p>
                        </div>

                        {validationResult && (
                            <Card className="border-2 border-amber-200 bg-amber-50">
                                <CardContent className="p-4">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-amber-700 mb-1">
                                            {validationResult.summary.completion}
                                        </div>
                                        <div className="text-xs text-amber-600 font-medium">
                                            Completion Rate
                                        </div>
                                        <div className="text-xs text-slate-500 mt-2">
                                            {validationResult.summary.filled} of {validationResult.summary.total} fields
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Missing Fields Summary */}
                <Card className="mb-8 border-2 border-red-200 bg-red-50/50">
                    <CardHeader>
                        <CardTitle className="text-red-800 flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />
                            {missingData?.length || 0} {t('amendment.missingFields')}
                        </CardTitle>
                        <CardDescription className="text-red-600">
                            {t('amendment.fillAllFields')}
                        </CardDescription>
                    </CardHeader>
                </Card>

                {/* Missing Fields Table by Category */}
                <div className="space-y-6">
                    {Object.entries(groupedFields).map(([category, fields]: [string, any]) => (
                        <Card key={category} className="border-2 border-slate-200 shadow-lg">
                            <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b-2 border-slate-200">
                                <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                    <FileText className="h-6 w-6 text-blue-600" />
                                    {category}
                                    <Badge variant="secondary" className="ml-auto bg-blue-100 text-blue-700">
                                        {fields.length} {fields.length === 1 ? 'field' : 'fields'}
                                    </Badge>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 border-b-2 border-slate-200">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-12">
                                                    {t('common.sNo')}
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-1/3">
                                                    {t('amendment.fieldName')}
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-1/4">
                                                    {t('amendment.currentValue')}
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-600 w-1/3">
                                                    {t('amendment.enterValue')} *
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {fields.map((field: MissingField, index: number) => {
                                                // Check both key and label for form template matching
                                                const isFormByKey = isFormTemplate(field.key);
                                                const isFormByLabel = isFormTemplate(field.label);
                                                const isForm = isFormByKey || isFormByLabel;

                                                // Use whichever matched (key or label) to get the template
                                                const formKey = isFormByKey ? field.key : field.label;
                                                const formTemplate = isForm ? getFormTemplate(formKey) : "";
                                                // Use shared logic!
                                                const placeholders = isForm ? extractFormFields(formTemplate) : [];
                                                const isExpanded = expandedForms[formKey] || false;

                                                return (
                                                    <React.Fragment key={field.key}>
                                                        <tr className="hover:bg-blue-50/50 transition-colors">
                                                            <td className="px-6 py-4">
                                                                <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-sm text-slate-600">
                                                                    {index + 1}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                <div className="font-semibold text-slate-900 flex items-center gap-2">
                                                                    {field.label}
                                                                    {isForm && (
                                                                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                                                                            Form Template
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                                <div className="text-xs text-slate-500 mt-1">
                                                                    Type: {field.type}
                                                                    {isForm && ` • ${placeholders.length} fields to fill`}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                {field.status === 'Missing' ? (
                                                                    <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
                                                                        ⚠️ Click 'Add Form' to select
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge variant="outline" className="bg-slate-50 text-slate-400 border-slate-200">
                                                                        {field.current_value || '—'}
                                                                    </Badge>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                {isForm ? (
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        onClick={() => toggleFormExpansion(formKey)}
                                                                        className="w-full border-2 border-blue-300 hover:bg-blue-50 text-blue-700 font-semibold"
                                                                    >
                                                                        <Edit3 className="mr-2 h-4 w-4" />
                                                                        {isExpanded
                                                                            ? 'Hide Form Fields'
                                                                            : field.status === 'Missing'
                                                                                ? 'Add Form'
                                                                                : `Fill ${placeholders.length} Fields`
                                                                        }
                                                                    </Button>
                                                                ) : (
                                                                    <Input
                                                                        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                                                                        value={amendedData[field.key] || ''}
                                                                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                                                        placeholder={`${t('amendment.enterValue')} ${field.label}`}
                                                                        className="border-2 border-amber-200 focus:border-amber-400 focus:ring-amber-200 bg-amber-50/30"
                                                                    />
                                                                )}
                                                            </td>
                                                        </tr>

                                                        {/* Expandable Form Fields Section */}
                                                        {isForm && isExpanded && placeholders.length > 0 && (
                                                            <tr>
                                                                <td colSpan={4} className="px-6 py-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500">
                                                                    <div className="space-y-4">
                                                                        <div className="flex items-center gap-2 mb-4">
                                                                            <FileText className="h-5 w-5 text-blue-600" />
                                                                            <h4 className="font-bold text-lg text-blue-900">
                                                                                Fill Form Fields for {field.label}
                                                                            </h4>
                                                                        </div>

                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                            {placeholders.map((fieldObj: any, pIndex: number) => (
                                                                                <div key={pIndex} className="space-y-2">
                                                                                    <label className="block text-sm font-semibold text-slate-700">
                                                                                        {fieldObj.label}
                                                                                        <span className="text-red-500 ml-1">*</span>
                                                                                    </label>
                                                                                    {fieldObj.fieldType === 'textarea' ? (
                                                                                        <Textarea
                                                                                            value={formFieldValues[formKey]?.[fieldObj.fieldKey] || ''}
                                                                                            onChange={(e) => handleFormFieldChange(formKey, fieldObj.fieldKey, e.target.value)}
                                                                                            placeholder={`Enter ${fieldObj.label}`}
                                                                                            className="min-h-[80px] border-blue-200 focus:border-blue-400 bg-white"
                                                                                        />
                                                                                    ) : (
                                                                                        <Input
                                                                                            type={fieldObj.fieldType === 'date' ? 'date' : fieldObj.fieldType === 'number' ? 'number' : 'text'}
                                                                                            value={formFieldValues[formKey]?.[fieldObj.fieldKey] || ''}
                                                                                            onChange={(e) => handleFormFieldChange(formKey, fieldObj.fieldKey, e.target.value)}
                                                                                            placeholder={`Enter ${fieldObj.label}`}
                                                                                            className="border-blue-200 focus:border-blue-400 bg-white"
                                                                                        />
                                                                                    )}
                                                                                </div>
                                                                            ))}
                                                                        </div>

                                                                        <div className="mt-4 p-3 bg-blue-100 rounded-lg border border-blue-200">
                                                                            <p className="text-xs text-blue-800">
                                                                                <strong>Note:</strong> All fields marked with * are required.
                                                                                These values will be used to fill the form template when generating the document.
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex gap-4 justify-end">
                    <Button
                        variant="outline"
                        onClick={() => navigate('/draft')}
                        className="border-2 border-slate-300"
                    >
                        Cancel Changes
                    </Button>
                    <Button
                        onClick={handleRegenerateDocument}
                        disabled={generating}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-8"
                    >
                        {generating ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Download className="mr-2 h-4 w-4" />
                                Generate New Tender Document
                            </>
                        )}
                    </Button>
                </div>

                {/* Validation Report */}
                {validationReport && (
                    <Card className="mt-8 border-2 border-blue-200">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                Validation Report
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <p className="font-semibold">Status: {validationReport.status}</p>
                                    <p>Total Selected: {validationReport.total_selected}</p>
                                    <p>Total Found: {validationReport.total_found}</p>
                                </div>
                                {validationReport.correct.length > 0 && (
                                    <div>
                                        <p className="font-semibold text-green-600">Correct Forms:</p>
                                        <ul className="list-disc list-inside">
                                            {validationReport.correct.map((form, idx) => (
                                                <li key={idx}>{form}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {validationReport.missing.length > 0 && (
                                    <div>
                                        <p className="font-semibold text-red-600">Missing Forms:</p>
                                        <ul className="list-disc list-inside">
                                            {validationReport.missing.map((form, idx) => (
                                                <li key={idx}>{form}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default Amendment;
