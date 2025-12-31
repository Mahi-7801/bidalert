# Quick Reference: Approval Workflow

## 🎯 Three-Tier Approval System

```
Officer → Admin → User
```

---

## 👮 Officer Actions

### Step 1: Upload/Review Document
- Navigate to Upload page
- Upload document (e.g., software_Draft.txt)
- Document appears in Audit Trail

### Step 2: Submit for Admin Approval
1. Go to **Audit** page
2. Find the document entry
3. Click **"Submit for Admin Approval"** (Blue button)
4. Enter user's email address
5. Enter user's name
6. Confirm submission

**Result:** ✅ Document submitted to Admin for review

---

## 👔 Admin Actions

### Step 1: View Pending Approvals
- Navigate to **Audit** page
- See all pending submissions from officers
- Review document details

### Step 2: Approve & Notify User
1. Find the pending submission
2. Click **"Approve & Notify User"** (Green button)
3. System automatically:
   - Updates approval status
   - Sends email to user
   - Provides download link

**Result:** ✅ User receives approval email

---

## 👤 User Experience

### What User Receives:
📧 **Professional Email** containing:
- ✅ Approval confirmation
- 📄 Document details (name, type, size)
- 📅 Approval date and time
- 👤 Approved by (Admin name)
- 🔗 Direct download link
- 💼 Support contact info

### User Actions:
1. Check email inbox
2. Click download link
3. Or login to dashboard to view document

---

## 🎨 Visual Indicators

### Officer Dashboard:
```
┌─────────────────────────────────────┐
│ 📤 Document Upload                  │
│ Status: Pending Admin Approval      │
│                                     │
│ [Submit for Admin Approval] 🔵      │
└─────────────────────────────────────┘
```

### Admin Dashboard:
```
┌─────────────────────────────────────┐
│ 📤 Document Upload                  │
│ Status: Pending Admin Approval      │
│ Submitted by: Officer Name          │
│                                     │
│ [Approve & Notify User] 🟢          │
└─────────────────────────────────────┘
```

---

## 📊 Status Flow

```
1. Upload
   ↓
2. Pending Admin Approval (Officer submits)
   ↓
3. Approved (Admin approves)
   ↓
4. User Notified (Email sent)
```

---

## 🔑 Key Points

✅ **Officers** cannot directly notify users  
✅ **Admins** must approve before user notification  
✅ **Users** only get notified after admin approval  
✅ **All actions** are logged in audit trail  
✅ **Email** includes document download link  

---

## 🚨 Common Scenarios

### Scenario 1: New Document Upload
1. Officer uploads `software_Draft.txt`
2. Officer submits for approval
3. Admin reviews and approves
4. User receives email with download link

### Scenario 2: Multiple Documents
1. Officer submits 5 documents
2. Admin sees 5 pending approvals
3. Admin approves each individually
4. 5 users receive their respective emails

### Scenario 3: Urgent Approval
1. Officer marks as urgent (future feature)
2. Admin receives priority notification
3. Admin fast-tracks approval
4. User gets immediate notification

---

## 📝 Quick Checklist

### For Officers:
- [ ] Document uploaded successfully
- [ ] User email address confirmed
- [ ] User name entered correctly
- [ ] Submission confirmed
- [ ] Wait for admin approval

### For Admins:
- [ ] Review document details
- [ ] Verify user information
- [ ] Check audit trail
- [ ] Approve submission
- [ ] Confirm email sent

### For Users:
- [ ] Check email inbox
- [ ] Verify approval details
- [ ] Download document
- [ ] Contact support if issues

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Button not visible | Check user role in localStorage |
| Email not received | Verify SMTP settings in .env |
| Approval not found | Ensure officer submitted first |
| Download link broken | Check file_key in database |

---

## 📞 Support

For technical issues:
- Check `APPROVAL_WORKFLOW.md` for detailed documentation
- Review backend logs in terminal
- Verify database records in `approvals` table
- Contact system administrator

---

**Last Updated:** December 28, 2025  
**Version:** 1.0  
**Status:** ✅ Production Ready
