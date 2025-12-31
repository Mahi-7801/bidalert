// Frontend service to call Python FastAPI backend for PDF comparison

import { API_BASE_URL } from '@/config';

const BACKEND_URL = API_BASE_URL;

export interface VendorEvaluationResult {
    evaluationTable: Array<{
        document: string;
        extractedData: string;
        status: "✔" | "X" | "–";
    }>;
    finalStatus: "SELECTED" | "NOT SELECTED";
    remarks: string;
    report: {
        selected?: {
            vendorName: string;
            justification: string;
            strengths?: string[];
        };
        notSelected?: {
            vendorName: string;
            rejectionReason: string;
            missingDocuments?: string[];
            invalidDocuments?: Array<{ document: string; issue: string }>;
            complianceIssues?: string[];
        };
    };
}

export interface ComparisonResponse {
    success: boolean;
    summary: {
        total: number;
        selected: number;
        notSelected: number;
    };
    results: VendorEvaluationResult[];
}

/**
 * Compare vendor documents using Python backend
 * @param files - Array of File objects with naming convention: vendorname_documentname.pdf
 * @returns Comparison results
 */
export async function compareVendorsWithPython(files: File[]): Promise<ComparisonResponse> {
    try {
        console.log(`🚀 Sending ${files.length} files to Python backend...`);

        // Create FormData to send files
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        // Call Python backend
        const response = await fetch(`${BACKEND_URL}/api/compare-vendors`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Backend request failed');
        }

        const data: ComparisonResponse = await response.json();

        console.log(`✅ Received comparison results:`, data);
        return data;

    } catch (error: any) {
        console.error('❌ Error calling Python backend:', error);
        throw new Error(`Backend error: ${error.message}`);
    }
}

/**
 * Evaluate a single vendor using Python backend
 * @param vendorName - Name of the vendor
 * @param files - Array of PDF files for this vendor
 * @returns Evaluation result
 */
export async function evaluateSingleVendor(
    vendorName: string,
    files: File[]
): Promise<VendorEvaluationResult> {
    try {
        console.log(`🚀 Evaluating vendor "${vendorName}" with ${files.length} files...`);

        // Create FormData
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        // Call Python backend
        const response = await fetch(
            `${BACKEND_URL}/api/evaluate-vendor?vendor_name=${encodeURIComponent(vendorName)}`,
            {
                method: 'POST',
                body: formData,
            }
        );

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Backend request failed');
        }

        const data = await response.json();

        console.log(`✅ Received evaluation for ${vendorName}:`, data.result);
        return data.result;

    } catch (error: any) {
        console.error('❌ Error calling Python backend:', error);
        throw new Error(`Backend error: ${error.message}`);
    }
}

/**
 * Check if Python backend is running
 * @returns true if backend is available
 */
export async function checkBackendHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${BACKEND_URL}/`);
        const data = await response.json();
        return data.status === 'ok';
    } catch (error) {
        console.warn('⚠️ Python backend not available');
        return false;
    }
}
