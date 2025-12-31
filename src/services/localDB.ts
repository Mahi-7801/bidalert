/**
 * Local Database Service for Frontend
 * Replaces InsForge API calls with local MySQL backend calls
 */

const API_BASE_URL = 'http://localhost:8011';

export const localDB = {
    // Upload document to local storage
    async uploadDocument(file: File, userId: string, documentType: string) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('user_id', userId);
        formData.append('document_type', documentType);

        const response = await fetch(`${API_BASE_URL}/api/upload-document`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            throw new Error('Failed to upload document');
        }

        return response.json();
    },

    // Save analysis results
    async saveAnalysis(
        documentId: string,
        userId: string,
        summary: string,
        keyPoints: string[],
        extractedData: any,
        complianceScore: number
    ) {
        const formData = new FormData();
        formData.append('document_id', documentId);
        formData.append('user_id', userId);
        formData.append('summary', summary);
        formData.append('key_points', JSON.stringify(keyPoints));
        formData.append('extracted_data', JSON.stringify(extractedData));
        formData.append('compliance_score', complianceScore.toString());

        const response = await fetch(`${API_BASE_URL}/api/save-analysis`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            throw new Error('Failed to save analysis');
        }

        return response.json();
    },

    // Save evaluation results
    async saveEvaluation(
        documentId: string,
        evaluatorId: string,
        criteria: any,
        scores: any,
        overallScore: number,
        strengths: string[],
        weaknesses: string[],
        recommendations: string,
        aiConfidence: number,
        action: string = "bid_evaluation"
    ) {
        const response = await fetch(`${API_BASE_URL}/api/save-evaluation`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                document_id: documentId,
                evaluator_id: evaluatorId,
                criteria: criteria,
                scores: scores,
                overall_score: overallScore,
                strengths: strengths,
                weaknesses: weaknesses,
                recommendations: recommendations,
                ai_confidence: aiConfidence,
                action: action
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to save evaluation: ${errorText}`);
        }

        return response.json();
    },

    // Get all drafts for a user
    // Get all drafts data
    async getDrafts(userId?: string) {
        const url = userId
            ? `${API_BASE_URL}/api/drafts?user_id=${userId}`
            : `${API_BASE_URL}/api/drafts`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch drafts');
        }

        const data = await response.json();
        return data.drafts || [];
    },

    // Save comparison result
    async saveComparison(userId: string, title: string, vendorsData: any[]) {
        const response = await fetch(`${API_BASE_URL}/api/save-comparison`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: userId,
                title: title,
                vendors_data: vendorsData
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to save comparison');
        }

        return response.json();
    },

    // Get all comparisons for a user
    async getAnalysisByDocument(documentId: string) {
        const response = await fetch(`${API_BASE_URL}/api/analysis/${documentId}`);

        if (!response.ok) {
            if (response.status === 404) return null;
            throw new Error('Failed to fetch analysis');
        }

        const data = await response.json();
        return data.analysis;
    },

    async getComparisons(userId: string) {

        const response = await fetch(`${API_BASE_URL}/api/comparisons?user_id=${userId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch comparisons');
        }

        const data = await response.json();
        return data.comparisons || [];
    },

    // Get all analyses
    async getAnalyses(userId?: string) {
        const url = userId
            ? `${API_BASE_URL}/api/analyses?user_id=${userId}`
            : `${API_BASE_URL}/api/analyses`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch analyses');
        }

        const data = await response.json();
        return data.analyses || [];
    },

    // Get all evaluations
    async getEvaluations(userId?: string) {
        const url = userId
            ? `${API_BASE_URL}/api/evaluations?user_id=${userId}`
            : `${API_BASE_URL}/api/evaluations`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch evaluations');
        }

        const data = await response.json();
        return data.evaluations || [];
    },

    // Delete a document
    async deleteDocument(docId: string) {
        const response = await fetch(`${API_BASE_URL}/api/delete-document/${docId}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            throw new Error('Failed to delete document');
        }

        return response.json();
    },




    // Get all documents
    async getDocuments(userId?: string) {
        const url = userId
            ? `${API_BASE_URL}/api/documents?user_id=${userId}`
            : `${API_BASE_URL}/api/documents`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch documents');
        }

        const data = await response.json();
        return data.documents || [];
    },

    // Get audit logs
    async getAuditLogs(userId?: string, limit: number = 100) {
        const url = userId
            ? `${API_BASE_URL}/api/audit-logs?user_id=${userId}&limit=${limit}`
            : `${API_BASE_URL}/api/audit-logs?limit=${limit}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch audit logs');
        }

        const data = await response.json();
        return data.logs || [];
    },

    // Log audit entry
    async logAudit(userId: string, actionType: string, documentId: string | null, details: any) {
        // This will be handled by the backend automatically when uploading/saving
        // But we can add a dedicated endpoint if needed
        console.log('Audit logged:', { userId, actionType, documentId, details });
    },

    // Download a document
    async downloadDocument(fileKey: string) {
        const response = await fetch(`${API_BASE_URL}/api/download/${fileKey}`);

        if (!response.ok) {
            throw new Error('Failed to download document');
        }

        return response.blob();
    },

    // Get all users
    async getUsers() {
        const response = await fetch(`${API_BASE_URL}/api/users`);

        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }

        const data = await response.json();
        return data.users || [];
    },
};

export default localDB;
