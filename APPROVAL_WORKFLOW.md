# Updated Approval Workflow Documentation

## Overview
This document describes the updated approval workflow that implements a proper three-tier system: **Officer → Admin → User**.

## Workflow Summary

### 1️⃣ Officer Dashboard
**Role:** Officer uploads/reviews documents and submits them for admin approval.

**Actions:**
- Upload documents
- Review audit trail
- Click **"Submit for Admin Approval"** button

**What Happens:**
- Evaluation details are saved in the database
- A new approval record is created with status = "Pending"
- Notification is sent only to Admin (no email to user at this stage)
- Officer provides user email and name for future notification

**Database Changes:**
- New record inserted into `approvals` table
- `approval_status` = 'pending'
- `submitted_by` = Officer's user ID
- `user_email` and `user_name` stored for later notification

---

### 2️⃣ Admin Dashboard
**Role:** Admin receives submissions from officers and can approve or reject them.

**Actions:**
- View pending approvals in the Audit page
- Review document details and audit trail
- Click **"Approve & Notify User"** button

**What Happens:**
- Approval status updated to "Approved"
- Approval record saved with admin details
- Professional HTML email sent to the end user
- User receives notification with document details and download link

**Database Changes:**
- `approvals` table updated:
  - `approval_status` = 'approved'
  - `approved_by` = Admin's user ID
  - `approved_by_name` = Admin's name
  - `approved_at` = Current timestamp

---

### 3️⃣ User Notification
**Role:** End user receives notification only after admin approval.

**What User Receives:**
- Professional HTML email with:
  - Approval confirmation
  - Document details (filename, type, size, timestamp)
  - Direct download link
  - Approved by information

**User Actions:**
- Login to dashboard
- View approved document/status
- Download document via email link

---

## Database Schema

### New `approvals` Table
```sql
CREATE TABLE approvals (
    id VARCHAR(36) PRIMARY KEY,
    document_id VARCHAR(36),
    audit_log_id VARCHAR(36) NULL,
    submitted_by VARCHAR(255) NOT NULL,
    submitted_by_name VARCHAR(255) NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approval_status VARCHAR(50) DEFAULT 'pending',
    approved_by VARCHAR(255) NULL,
    approved_by_name VARCHAR(255) NULL,
    approved_at TIMESTAMP NULL,
    rejection_reason TEXT NULL,
    user_email VARCHAR(255) NULL,
    user_name VARCHAR(255) NULL,
    action_type VARCHAR(100) NULL,
    details JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Updated `documents` Table
Added columns:
- `approval_status` VARCHAR(50) DEFAULT 'pending'
- `submitted_by` VARCHAR(255) NULL
- `submitted_at` TIMESTAMP NULL
- `approved_by` VARCHAR(255) NULL
- `approved_at` TIMESTAMP NULL
- `rejection_reason` TEXT NULL

### Updated `audit_logs` Table
Added columns:
- `approval_status` VARCHAR(50) DEFAULT 'pending'
- `submitted_by` VARCHAR(255) NULL
- `approved_by` VARCHAR(255) NULL

---

## API Endpoints

### 1. Submit for Approval (Officer)
**Endpoint:** `POST /api/submit-for-approval`

**Request Body:**
```json
{
  "document_id": "uuid",
  "audit_log_id": "uuid",
  "submitted_by": "officer_user_id",
  "submitted_by_name": "Officer Name",
  "user_email": "user@example.com",
  "user_name": "User Name",
  "action_type": "Document Upload",
  "details": {
    "filename": "document.pdf",
    "document_type": "RFQ",
    "file_size": 372,
    "timestamp": "2025-12-24T19:50:00Z"
  }
}
```

**Response:**
```json
{
  "success": true,
  "approval_id": "uuid",
  "message": "Submitted for admin approval successfully"
}
```

---

### 2. Get Pending Approvals (Admin)
**Endpoint:** `GET /api/pending-approvals`

**Response:**
```json
{
  "success": true,
  "approvals": [
    {
      "id": "uuid",
      "document_id": "uuid",
      "submitted_by": "officer_id",
      "submitted_by_name": "Officer Name",
      "user_email": "user@example.com",
      "user_name": "User Name",
      "action_type": "Document Upload",
      "approval_status": "pending",
      "submitted_at": "2025-12-24T19:50:00Z",
      "details": { ... }
    }
  ]
}
```

---

### 3. Approve and Notify (Admin)
**Endpoint:** `POST /api/approve-and-notify`

**Request Body:**
```json
{
  "approval_id": "uuid",
  "approved_by": "admin_user_id",
  "approved_by_name": "Admin Name"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Approved and user notified successfully"
}
```

**Side Effects:**
- Updates approval status to 'approved'
- Sends professional HTML email to user
- Includes document download link

---

## Frontend Changes

### Audit.tsx Component

#### New Functions:
1. **`handleSubmitForApproval(log)`** - Officer function
   - Prompts for user email and name
   - Submits to `/api/submit-for-approval`
   - Shows success toast

2. **`handleApproveAndNotify(log)`** - Admin function
   - Fetches pending approvals
   - Finds matching approval by audit_log_id or document_id
   - Calls `/api/approve-and-notify`
   - Reloads audit logs on success

#### Role-Based Button Rendering:
```tsx
{localStorage.getItem("userRole") === 'officer' ? (
  <Button onClick={() => handleSubmitForApproval(log)}>
    Submit for Admin Approval
  </Button>
) : localStorage.getItem("isAdmin") === "true" ? (
  <Button onClick={() => handleApproveAndNotify(log)}>
    Approve & Notify User
  </Button>
) : null}
```

---

## Activity Log Example

### Officer View:
```
Activity Log
Showing 6 of 6 total entries

📤 Upload – Document Upload
   Filename: software_Draft.txt
   Document Type: RFQ
   Uploaded On: 24 December 2025 at 07:50 PM
   File Size: 372 B
   Status: Pending Admin Approval
   Submitted By: Officer

   [Submit for Admin Approval] ← Blue button
```

### Admin View:
```
Activity Log
Showing 6 of 6 total entries

📤 Upload – Document Upload
   Filename: software_Draft.txt
   Document Type: RFQ
   Uploaded On: 24 December 2025 at 07:50 PM
   File Size: 372 B
   Status: Pending Admin Approval
   Submitted By: Officer

   [Approve & Notify User] ← Green button
```

---

## Email Template

The admin approval triggers a professional HTML email to the user:

**Subject:** Action Approved: Document Upload

**Body:**
- Approval Confirmation header
- Personalized greeting
- Approval Summary (Action, Status, Approved By)
- Document Details (Filename, Type, Size, Date)
- Download Link (if available)
- Support contact information

---

## Migration Steps

1. **Run Database Migration:**
   ```bash
   Get-Content setup_approval_workflow.sql | mysql -u root -p"password" tender_ease
   ```

2. **Update Backend:**
   - `mysql_service.py` - Added approval workflow methods
   - `backend_api.py` - Added new API endpoints

3. **Update Frontend:**
   - `Audit.tsx` - Updated with role-based approval logic

4. **Test Workflow:**
   - Login as Officer → Upload document → Submit for approval
   - Login as Admin → View pending → Approve & notify
   - Check user email for notification

---

## Security Considerations

1. **Role Validation:** Both frontend and backend validate user roles
2. **Approval Tracking:** All approvals logged with timestamps and user IDs
3. **Email Validation:** User email required before submission
4. **Audit Trail:** Complete history maintained in database

---

## Future Enhancements

1. **Rejection Workflow:** Add ability for admin to reject with reason
2. **Notification Dashboard:** Real-time notifications for admins
3. **Bulk Approvals:** Approve multiple submissions at once
4. **Email Templates:** Customizable email templates
5. **Approval Hierarchy:** Multi-level approval chains

---

## Troubleshooting

### Issue: "No pending approval found"
**Solution:** Ensure officer submitted the document for approval first

### Issue: Email not sent
**Solution:** Check SMTP credentials in `.env` file

### Issue: Button not showing
**Solution:** Verify `userRole` or `isAdmin` in localStorage

---

## Summary of Changes

✅ **Database:** Added `approvals` table and updated existing tables  
✅ **Backend:** Added 3 new API endpoints for approval workflow  
✅ **Frontend:** Updated Audit.tsx with role-based buttons and handlers  
✅ **Email:** Professional HTML email template for user notifications  
✅ **Documentation:** Complete workflow documentation

**Result:** Officers submit → Admins approve → Users get notified ✨
