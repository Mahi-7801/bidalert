# Approval Workflow Visual Diagram

## 📊 Workflow Flow Chart

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        APPROVAL WORKFLOW SYSTEM                          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────┐
│   👮 OFFICER        │
│   (Role: Officer)   │
└──────────┬──────────┘
           │
           │ 1. Upload Document
           │    (software_Draft.txt)
           ↓
┌─────────────────────┐
│  📄 Document        │
│  Status: Uploaded   │
└──────────┬──────────┘
           │
           │ 2. Click "Submit for Admin Approval"
           │    - Enter user email
           │    - Enter user name
           ↓
┌─────────────────────────────────┐
│  📤 Approval Request            │
│  Status: Pending Admin Approval │
│  Submitted by: Officer Name     │
└──────────┬──────────────────────┘
           │
           │ 3. Notification sent to Admin
           │
           ↓
┌─────────────────────┐
│   👔 ADMIN          │
│   (Role: Admin)     │
└──────────┬──────────┘
           │
           │ 4. Review Submission
           │    - Check document details
           │    - Verify user information
           ↓
┌─────────────────────┐
│  🔍 Review Process  │
│  - Filename         │
│  - Document Type    │
│  - File Size        │
│  - Timestamp        │
└──────────┬──────────┘
           │
           │ 5. Click "Approve & Notify User"
           │
           ↓
┌─────────────────────────────┐
│  ✅ Approval Granted        │
│  Status: Approved           │
│  Approved by: Admin Name    │
│  Timestamp: Current Time    │
└──────────┬──────────────────┘
           │
           │ 6. Send Email Notification
           │
           ↓
┌─────────────────────┐
│   👤 USER           │
│   (End User)        │
└──────────┬──────────┘
           │
           │ 7. Receive Email
           │
           ↓
┌──────────────────────────────────┐
│  📧 Email Notification           │
│  ┌────────────────────────────┐  │
│  │ Subject: Action Approved   │  │
│  │                            │  │
│  │ Dear User,                 │  │
│  │                            │  │
│  │ Your request has been      │  │
│  │ approved by Admin.         │  │
│  │                            │  │
│  │ Document: software_Draft   │  │
│  │ Type: RFQ                  │  │
│  │ Size: 372 B                │  │
│  │                            │  │
│  │ [Download Document] 🔗     │  │
│  └────────────────────────────┘  │
└──────────────────────────────────┘
           │
           │ 8. Click Download Link
           │
           ↓
┌─────────────────────┐
│  ✅ Document        │
│  Downloaded         │
└─────────────────────┘
```

---

## 🔄 Status Transitions

```
┌──────────┐     Submit      ┌──────────────────┐     Approve     ┌──────────┐
│ Uploaded │ ─────────────→  │ Pending Approval │ ─────────────→  │ Approved │
└──────────┘                 └──────────────────┘                 └──────────┘
    ↑                                                                   │
    │                                                                   │
    └───────────────────────── Resubmit (Future) ──────────────────────┘
```

---

## 👥 Role Interactions

```
┌─────────────────────────────────────────────────────────────────┐
│                         SYSTEM ROLES                             │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│   OFFICER    │          │    ADMIN     │          │     USER     │
│              │          │              │          │              │
│ Permissions: │          │ Permissions: │          │ Permissions: │
│ ✓ Upload     │          │ ✓ Review     │          │ ✓ Receive    │
│ ✓ Submit     │          │ ✓ Approve    │          │ ✓ Download   │
│ ✗ Approve    │          │ ✓ Reject     │          │ ✗ Approve    │
│ ✗ Notify     │          │ ✓ Notify     │          │ ✗ Submit     │
└──────┬───────┘          └──────┬───────┘          └──────┬───────┘
       │                         │                         │
       │    Submits for          │    Approves and         │
       │    Approval             │    Notifies             │
       └────────────────────────→│←────────────────────────┘
                                 │
                          Manages Workflow
```

---

## 📊 Database Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE OPERATIONS                         │
└─────────────────────────────────────────────────────────────────┘

Officer Action:
┌──────────────┐     INSERT      ┌──────────────┐
│  documents   │ ─────────────→  │ audit_logs   │
└──────────────┘                 └──────────────┘
       │
       │ document_id
       ↓
┌──────────────┐
│  approvals   │ ← INSERT (status: pending)
└──────────────┘
       │
       │ approval_id
       ↓

Admin Action:
┌──────────────┐     UPDATE      ┌──────────────┐
│  approvals   │ ─────────────→  │ status:      │
│              │                 │ approved     │
└──────────────┘                 └──────────────┘
       │
       │ Trigger Email
       ↓
┌──────────────┐
│ Email System │
└──────────────┘
```

---

## 🎨 UI Components

```
┌─────────────────────────────────────────────────────────────────┐
│                    AUDIT PAGE - OFFICER VIEW                     │
└─────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────┐
│ Activity Log                                                   │
├───────────────────────────────────────────────────────────────┤
│                                                                │
│ 📤 Upload – Document Upload                                   │
│                                                                │
│ Filename: software_Draft.txt                                  │
│ Document Type: RFQ                                            │
│ Uploaded On: 24 December 2025 at 07:50 PM                    │
│ File Size: 372 B                                              │
│ Status: Uploaded                                              │
│                                                                │
│                    ┌──────────────────────────────────┐       │
│                    │ Submit for Admin Approval  🔵    │       │
│                    └──────────────────────────────────┘       │
│                                                                │
└───────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                    AUDIT PAGE - ADMIN VIEW                       │
└─────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────┐
│ Activity Log                                                   │
├───────────────────────────────────────────────────────────────┤
│                                                                │
│ 📤 Upload – Document Upload                                   │
│                                                                │
│ Filename: software_Draft.txt                                  │
│ Document Type: RFQ                                            │
│ Uploaded On: 24 December 2025 at 07:50 PM                    │
│ File Size: 372 B                                              │
│ Status: Pending Admin Approval                                │
│ Submitted By: Officer Name                                    │
│                                                                │
│                    ┌──────────────────────────────────┐       │
│                    │ Approve & Notify User  🟢        │       │
│                    └──────────────────────────────────┘       │
│                                                                │
└───────────────────────────────────────────────────────────────┘
```

---

## 📧 Email Template Preview

```
┌─────────────────────────────────────────────────────────────────┐
│                      EMAIL NOTIFICATION                          │
└─────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────┐
│                                                                │
│                   ✅ Approval Confirmation                     │
│                                                                │
│ Dear Valued User,                                             │
│                                                                │
│ We are pleased to inform you that your recent request has     │
│ been successfully approved by the Administrator.              │
│                                                                │
│ ─────────────────────────────────────────────────────────────│
│ Approval Summary:                                             │
│ ─────────────────────────────────────────────────────────────│
│                                                                │
│ • Action: Document Upload                                     │
│ • Status: ✅ Approved                                         │
│ • Approved By: Admin Name                                     │
│                                                                │
│ ─────────────────────────────────────────────────────────────│
│ Document Details:                                             │
│ ─────────────────────────────────────────────────────────────│
│                                                                │
│ • File Name: software_Draft.txt                               │
│ • Document Type: RFQ                                          │
│ • File Size: 372 B                                            │
│ • Approved On: 24 December 2025 at 07:50 PM                  │
│                                                                │
│ ┌───────────────────────────────────────────────────────────┐│
│ │ 👉 View / Download Document:                              ││
│ │                                                            ││
│ │ http://localhost:8011/api/download/abc123.pdf             ││
│ └───────────────────────────────────────────────────────────┘│
│                                                                │
│ Alternatively, you may log in to your dashboard to manage     │
│ or review the document.                                       │
│                                                                │
│ If you have any questions or require further assistance,      │
│ please feel free to contact our support team.                │
│                                                                │
│ ─────────────────────────────────────────────────────────────│
│                                                                │
│ Thank you for using our platform.                             │
│                                                                │
│ Warm regards,                                                 │
│ TenderEase Admin Team                                         │
│ Support | Compliance | Document Management                    │
│                                                                │
└───────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY VALIDATION                         │
└─────────────────────────────────────────────────────────────────┘

Request Received
       │
       ↓
┌──────────────┐
│ Check Role   │ ← localStorage.getItem("userRole")
└──────┬───────┘
       │
       ├─→ Officer? → Allow Submit
       │
       ├─→ Admin? → Allow Approve
       │
       └─→ User? → Deny Action
              │
              ↓
       ┌──────────────┐
       │ Validate JWT │ (Future Enhancement)
       └──────┬───────┘
              │
              ↓
       ┌──────────────┐
       │ Check Perms  │
       └──────┬───────┘
              │
              ↓
       ┌──────────────┐
       │ Log Action   │ → audit_logs table
       └──────┬───────┘
              │
              ↓
       ┌──────────────┐
       │ Execute      │
       └──────────────┘
```

---

## 📈 Performance Metrics

```
┌─────────────────────────────────────────────────────────────────┐
│                    EXPECTED PERFORMANCE                          │
└─────────────────────────────────────────────────────────────────┘

Operation                    Time        Database Queries
─────────────────────────────────────────────────────────────────
Submit for Approval          < 500ms     1 INSERT
Get Pending Approvals        < 200ms     1 SELECT
Approve & Notify             < 2s        1 UPDATE + 1 SELECT
Send Email                   < 3s        SMTP Connection
Load Audit Logs              < 300ms     1 SELECT (LIMIT 100)

Total Workflow Time: ~6 seconds (including email)
```

---

## 🎯 Success Indicators

```
✅ Officer can submit documents
✅ Admin receives notifications
✅ Admin can approve submissions
✅ User receives email
✅ Email contains download link
✅ All actions logged in audit trail
✅ Role-based access control working
✅ Database integrity maintained
✅ Error handling implemented
✅ Documentation complete
```

---

**Diagram Version:** 1.0  
**Last Updated:** December 28, 2025  
**Created By:** Antigravity AI Assistant
