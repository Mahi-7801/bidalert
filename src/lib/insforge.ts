/**
 * Local Database and Auth Configuration
 * Replaces InsForge/Supabase with local MySQL backend
 */

import { API_BASE_URL } from '@/config';
import localDB from '@/services/localDB';
import { localAuth } from '@/services/localAuth';

// Helper to make query objects awaitable (thenable)
const makeThenable = (executeFunc: () => Promise<any>) => {
  const obj: any = {
    execute: executeFunc,
    then: (resolve: any, reject: any) => executeFunc().then(resolve, reject),
    catch: (reject: any) => executeFunc().catch(reject)
  };
  return obj;
};

// Create query builder with full chain support
const createQueryBuilder = (table: string, userId?: string, limit?: number) => {
  const executeQuery = async () => {
    if (table === 'documents') {
      const docs = await localDB.getDocuments(userId);
      return { data: docs, error: null };
    }
    if (table === 'audit_logs') {
      const logs = await localDB.getAuditLogs(userId, limit);
      return { data: logs, error: null };
    }
    return { data: [], error: null };
  };

  return {
    ...makeThenable(executeQuery),
    eq: (column: string, value: any) => createQueryBuilder(table, value, limit),
    order: (column: string, options?: any) => createQueryBuilder(table, userId, limit),
    limit: (count: number) => createQueryBuilder(table, userId, count),
    single: () => ({
      ...makeThenable(async () => {
        const result = await executeQuery();
        return { data: result.data?.[0] || null, error: result.error };
      })
    })
  };
};

interface InsforgeClient {
  auth: any;
  database: any;
  storage: any;
  ai: {
    chat: {
      completions: {
        create: (body: any) => Promise<any>;
      };
    };
  };
}

// Mock client structure to maintain compatibility with existing code
export const insforge: InsforgeClient = {
  auth: {
    getCurrentUser: localAuth.getCurrentUser.bind(localAuth),
    signIn: localAuth.signIn.bind(localAuth),
    signOut: localAuth.signOut.bind(localAuth),
    signInWithOAuth: async (options: any) => {
      console.log('OAuth sign-in not implemented in local mode');
      return { data: null, error: { message: 'OAuth not available in local mode' } };
    }
  },
  database: {
    from: (table: string) => ({
      select: (columns: string = '*') => createQueryBuilder(table),
      insert: (data: any[]) => ({
        ...makeThenable(async () => {
          console.log(`Insert to ${table}:`, data);
          return { data, error: null };
        }),
        select: (columns: string = '*') => ({
          ...makeThenable(async () => {
            console.log(`Insert to ${table}:`, data);
            return { data, error: null };
          }),
          single: () => ({
            ...makeThenable(async () => {
              console.log(`Insert to ${table}:`, data);
              return { data: data[0], error: null };
            })
          })
        })
      }),
      update: (updateData: any) => ({
        eq: (column: string, value: any) => ({
          ...makeThenable(async () => {
            console.log(`Update ${table} where ${column}=${value}:`, updateData);
            return { data: updateData, error: null };
          })
        })
      }),
      delete: () => ({
        eq: (column: string, value: any) => ({
          ...makeThenable(async () => {
            console.log(`Delete from ${table} where ${column}=${value}`);
            return { data: null, error: null };
          })
        })
      })
    })
  },
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: File | Blob) => {
        console.warn('Storage.upload called - use localDB.uploadDocument instead');
        return { data: null, error: { message: 'Use localDB.uploadDocument instead' } };
      },
      uploadAuto: async (file: File) => {
        console.warn('Storage.uploadAuto called - use localDB.uploadDocument instead');
        return { data: null, error: { message: 'Use localDB.uploadDocument instead' } };
      },
      download: async (path: string) => {
        console.warn('Storage.download called - files are in ./uploads/ folder');
        return { data: null, error: { message: 'Files stored locally in ./uploads/' } };
      }
    })
  },
  ai: {
    chat: {
      completions: {
        create: async (body: any) => {
          try {
            // const API_BASE_URL = 'http://localhost:8011'; // Removed, using global config
            const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(body),
            });

            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.detail || 'AI request failed');
            }

            return await response.json();
          } catch (error: any) {
            console.error('Local AI proxy error:', error);
            // Return a minimal valid response structure if it fails
            return {
              choices: [{
                message: {
                  role: 'assistant',
                  content: 'Error: Local AI proxy failed to respond.'
                }
              }]
            };
          }
        }
      }
    }
  }
};



// Admin client (same as regular for local setup)
export const insforgeAdmin = insforge;

// Export configuration for backward compatibility
export const INSFORGE_API_KEY = '';
export const INSFORGE_BASE_URL = API_BASE_URL;
export const INSFORGE_ANON_KEY = '';

// AI and OCR configuration (keep these as they're used by AI services)
export const AI_AVAILABLE = true;
export const OCR_ENABLED = true;
export const USE_DIRECT_OCR_API = true;

// API Keys for AI services (from environment or defaults)
const env = import.meta.env;

export const GROQ_API_KEYS = (env.VITE_GROQ_API_KEYS as string || '')
  .split(',')
  .map((k) => k.trim())
  .filter((k) => k.length > 0);

export const GROQ_API_KEY = GROQ_API_KEYS[0];
export const MISTRAL_API_KEY = (env.VITE_MISTRAL_API_KEY as string) || '';

export const OPENROUTER_API_KEYS = (env.VITE_OPENROUTER_API_KEYS as string || '')
  .split(',')
  .map((k) => k.trim())
  .filter((k) => k.length > 0);

export const OPENROUTER_API_KEY = OPENROUTER_API_KEYS[0];

export const OPENROUTER_MODELS = [
  { id: 'minimax/minimax-m2', name: 'MiniMax M2 (free)', keyIndex: 0, dedicatedKey: true },
  { id: 'google/gemini-2.5-flash-image-preview', name: 'Gemini 2.5 Flash Image Preview', keyIndex: 4 },
  { id: 'google/gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash Exp', keyIndex: 4 },
  { id: 'openai/gpt-4o', name: 'GPT-4o', keyIndex: 4 },
];
