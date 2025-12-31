---
description: Perform L1 (Lowest Cost Based Selection) Stage-1 Evaluation
---

# L1 Evaluation Workflow - Stage 1: Technical Qualification

This workflow guides you through the **Stage 1 Technical Qualification** process for L1 tenders.

## Prerequisites
- Tender document uploaded and analyzed
- Evaluation method set to "L1"
- All bidder documents available

## Stage 1: Technical Qualification (100-Mark System)

### Step 1: Basic Eligibility Check (Mandatory)
Verify all mandatory documents are present:
- [ ] Firm Registration Certificate
- [ ] PAN Card
- [ ] GST Certificate
- [ ] EPF / ESI / Labour License
- [ ] Power of Attorney
- [ ] Tender Fee Receipt
- [ ] EMD (Earnest Money Deposit) Receipt

**Decision**: If ANY document is missing → **REJECT BID** immediately

---

### Step 2: Similar Work Experience (30 Marks)
Bidder must satisfy **ANY ONE** condition:

**Option A**: 1 work ≥ 80% of estimated cost → **30 marks**  
**Option B**: 2 works ≥ 60% each → **25 marks**  
**Option C**: 3 works ≥ 40% each → **20 marks**  
**None satisfied**: → **0 marks** → **REJECT BID**

**Verification**: Check completion certificates for:
- Work value
- Completion date
- Client details
- Work nature (similar to current tender)

**Pass Threshold**: ≥ 20 marks

---

### Step 3: Document Verification (20 Marks)
Score based on document completeness and authenticity:

| Document Category | Marks |
|-------------------|-------|
| Registration & Legal | 5 |
| Financial (PAN, GST, Audit) | 5 |
| Statutory (EPF, ESI) | 5 |
| Technical (Licenses, Certificates) | 5 |

**Pass Threshold**: ≥ 15 marks

---

### Step 4: Average Annual Turnover (15 Marks)
Calculate average turnover over last 3-5 years:

```
Average_Turnover = (FY1 + FY2 + FY3 + FY4 + FY5) / 5
Required_Turnover = Estimated_Cost × Threshold_% (usually 30-40%)
```

**Scoring**:
- Turnover ≥ 150% of required → **15 marks**
- Turnover ≥ 100% of required → **12 marks**
- Turnover ≥ 75% of required → **10 marks**
- Turnover < 75% of required → **0 marks** → **REJECT BID**

**Pass Threshold**: ≥ 10 marks

---

### Step 5: Bid Capacity Calculation (25 Marks)

**Formula**:
```
Available_Bid_Capacity = A × N × 2 − B
```

Where:
- **A** = Average annual turnover (last 3-5 years)
- **N** = Contract period (years)
- **B** = Value of ongoing commitments

**Example**:
```
A = ₹50 Crores
N = 2 years
B = ₹30 Crores
Bid_Value = ₹60 Crores

Capacity = 50 × 2 × 2 − 30 = 170 Crores
```

**Scoring**:
- Capacity ≥ 150% of Bid Value → **25 marks**
- Capacity ≥ 120% of Bid Value → **22 marks**
- Capacity ≥ 100% of Bid Value → **20 marks**
- Capacity < 100% of Bid Value → **0 marks** → **REJECT BID**

**Pass Threshold**: ≥ 20 marks

---

### Step 6: Equipment & Manpower (10 Marks)

**Equipment Check** (5 marks):
- All required equipment listed → 5 marks
- Ownership/lease documents provided → +2 marks (bonus)
- Missing critical equipment → 0 marks

**Manpower Check** (5 marks):
- Key personnel qualifications verified → 5 marks
- Experience certificates provided → +2 marks (bonus)
- Insufficient staff → 0 marks

**Pass Threshold**: ≥ 7 marks

---

### Step 7: Calculate Total Score

```
Total_Score = Document_Verification + Similar_Work + Turnover + Bid_Capacity + Equipment_Manpower
```

**Final Decision**:
```
IF Total_Score >= 70 AND All_Mandatory_Documents_Present THEN
    STATUS = "TECHNICALLY QUALIFIED"
    PROCEED_TO_STAGE_2 = TRUE
ELSE
    STATUS = "TECHNICALLY REJECTED"
    REJECTION_REASONS = [list of failed criteria]
    FINANCIAL_BID_NOT_OPENED = TRUE
END IF
```

---

## Stage 1 Output

### If QUALIFIED:
- ✅ Technical qualification certificate generated
- ✅ Bidder eligible for Stage 2 (Financial Evaluation)
- ✅ Financial bid will be opened
- ✅ Audit trail logged

### If REJECTED:
- ❌ Rejection notice with reasons
- ❌ Financial bid NOT opened
- ❌ EMD may be forfeited (if documents fake)
- ❌ Audit trail logged

---

## Common Rejection Reasons

1. **Missing Documents** (40% of rejections)
   - GST certificate expired
   - PAN not submitted
   - EMD receipt missing

2. **Insufficient Similar Work** (30% of rejections)
   - No work ≥ 40% of estimated cost
   - Completion certificates not valid
   - Work nature not similar

3. **Low Bid Capacity** (20% of rejections)
   - High ongoing commitments
   - Low average turnover
   - Short contract period

4. **Equipment/Manpower Issues** (10% of rejections)
   - Critical equipment not available
   - Key personnel not qualified
   - No ownership proofs

---

## Next Steps

After Stage 1 completion:
1. Generate Technical Qualification Report
2. Notify all bidders of Stage 1 results
3. For qualified bidders → Proceed to Stage 2 (Financial Evaluation)
4. For rejected bidders → Issue rejection notice with reasons
5. Update audit trail and send to admin for approval

---

## Automation in TenderEase

The application automates:
- ✅ Document checklist verification
- ✅ Similar work calculation (1x80%, 2x60%, 3x40%)
- ✅ Turnover averaging (3-5 years)
- ✅ Bid capacity formula (A×N×2−B)
- ✅ Auto-scoring (100-mark system)
- ✅ Pass/Fail determination (≥70 threshold)
- ✅ Rejection reason generation
- ✅ Audit trail logging
- ✅ Report generation (PDF)

---

**Workflow Version**: 1.0  
**Applicable To**: Two-Stage L1 Tenders (Works/Supply)  
**Compliance**: GFR, CVC Guidelines, Model Tender Documents
