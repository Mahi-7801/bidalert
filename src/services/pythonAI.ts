/**
 * Python AI Bridge Service
 * Move all AI logic to the Python backend as requested
 */

import { API_BASE_URL } from '@/config';

export const pythonAI = {
    async analyzeText(text: string, documentType: string) {
        const response = await fetch(`${API_BASE_URL}/api/ai/analyze-text`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text, documentType }),
        });

        if (!response.ok) throw new Error('Backend analysis failed');
        const data = await response.json();
        return data.choices?.[0]?.message?.content || "";
    },

    async evaluateText(text: string, criteria: any) {
        const response = await fetch(`${API_BASE_URL}/api/ai/evaluate-text`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text, criteria }),
        });

        if (!response.ok) throw new Error('Backend evaluation failed');
        const data = await response.json();
        return data.choices?.[0]?.message?.content || "";
    },

    async compareText(bids: Array<{ vendorName: string; content: string }>) {
        const response = await fetch(`${API_BASE_URL}/api/ai/compare-text`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ bids }),
        });

        if (!response.ok) throw new Error('Backend comparison failed');
        const data = await response.json();
        return data.choices?.[0]?.message?.content || "";
    },

    async chatText(question: string, context: string, history: any[] = []) {
        const response = await fetch(`${API_BASE_URL}/api/ai/chat-text`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ question, context, history }),
        });

        if (!response.ok) throw new Error('Backend chat failed');
        const data = await response.json();
        return data.choices?.[0]?.message?.content || "";
    },

    async chat(body: any) {
        const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorText = await response.text();
            let detail = 'AI backend error';
            try {
                const errorData = JSON.parse(errorText);
                detail = errorData.detail || detail;
            } catch (e) {
                detail = errorText || detail;
            }
            throw new Error(detail);
        }
        return response.json();
    }
}
    ;

export default pythonAI;
