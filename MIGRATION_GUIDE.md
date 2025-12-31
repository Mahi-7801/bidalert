# Migration Guide: InsForge to Local MySQL Database

## Overview
This guide shows how to migrate from InsForge/Supabase to local MySQL database storage.

## ✅ Completed Setup

### Backend (Port 8000)
- ✅ MySQL database `tender_ease` created with 5 tables
- ✅ `backend_api.py` updated with local storage endpoints:
  - `POST /api/upload-document` - Upload files locally
  - `POST /api/save-analysis` - Save analysis to MySQL
  - `GET /api/documents` - Get documents from MySQL
  - `GET /api/audit-logs` - Get audit logs from MySQL
- ✅ Files stored in `./uploads/` folder
- ✅ `mysql_service.py` handles all database operations

### Frontend Service
- ✅ Created `src/services/localDB.ts` - Local database API wrapper

## 🔄 Required Frontend Changes

### 1. Upload Page (`src/pages/Upload.tsx`)

**Current (InsForge):**
```typescript
// Line 111-113
const { data, error: storageError } = await client.storage
  .from('bid-documents')
  .uploadAuto(file);

// Line 304-308
const { data: docData, error: docError } = await client.database
  .from('documents')
  .insert([docInsert])
```

**Change to (Local):**
```typescript
import localDB from '@/services/localDB';

// Upload file
const uploadResult = await localDB.uploadDocument(file, userId, documentType);

// Save analysis
await localDB.saveAnalysis(
  uploadResult.document_id,
  userId,
  analysisResult.summary,
  analysisResult.keyPoints,
  analysisResult.extractedData,
  analysisResult.complianceScore
);
```

### 2. Documents Page (`src/pages/Documents.tsx`)

**Change:**
```typescript
import localDB from '@/services/localDB';

// Replace InsForge database calls
const documents = await localDB.getDocuments(userId);
```

### 3. Audit Page (`src/pages/Audit.tsx`)

**Change:**
```typescript
import localDB from '@/services/localDB';

// Replace InsForge audit log calls
const logs = await localDB.getAuditLogs(userId, 100);
```

### 4. Evaluation & Compare Pages

These pages primarily use the backend API endpoints which are already updated.
No frontend changes needed if they're calling `backend_api.py`.

## 📝 Step-by-Step Migration

### Option 1: Gradual Migration (Recommended)
1. Keep InsForge as fallback
2. Add local storage as primary
3. Test thoroughly
4. Remove InsForge dependency

### Option 2: Complete Switch
1. Update all pages to use `localDB` service
2. Remove `insforge` imports
3. Test all functionality
4. Remove InsForge configuration

## 🧪 Testing Checklist

- [ ] Upload document → Check `./uploads/` folder
- [ ] Upload document → Verify in MySQL `documents` table
- [ ] View documents → Data loads from MySQL
- [ ] AI Analysis → Saves to MySQL `document_analyses` table
- [ ] Audit logs → Displays from MySQL `audit_logs` table
- [ ] Compare vendors → Works with local files
- [ ] Email notifications → Still functional

## 🔧 Configuration

Ensure `.env` file has MySQL credentials:
```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=scraper-dashboard12@#!
MYSQL_DATABASE=tender_ease
```

## 🚀 Running the System

1. **Start MySQL** (XAMPP/WAMP)
2. **Start Backend:**
   ```bash
   python backend_api.py
   ```
3. **Start Frontend:**
   ```bash
   npm run dev
   ```

## ⚠️ Important Notes

- **File Storage**: Files are stored in `./uploads/` - ensure this folder has write permissions
- **Database**: MySQL must be running before starting backend
- **Port**: Backend runs on port 8000 (not 8001 anymore)
- **Authentication**: Currently using simple user_id - enhance security as needed

## 📊 Database Schema

### documents
- id, user_id, filename, document_type, file_key, file_size, status, created_at, updated_at

### document_analyses
- id, document_id, user_id, extracted_data (JSON), key_points (JSON), summary, compliance_score, ai_model, created_at, updated_at

### evaluations
- id, document_id, evaluator_id, criteria (JSON), scores (JSON), overall_score, strengths (JSON), weaknesses (JSON), recommendations, ai_confidence, created_at, updated_at

### audit_logs
- id, user_id, action_type, document_id, details (JSON), ip_address, user_agent, created_at

### users
- id, email, password_hash, full_name, role, is_active, created_at, updated_at, last_login
