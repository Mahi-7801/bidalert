# L1 Tender Evaluation Workflow (Two-Stage Process)

## 🎯 Overview

This document outlines the complete **L1 (Lowest Cost Based Selection)** tender evaluation workflow for a **Two-Stage** tender process commonly used in government works/supply contracts.

---

## 📊 Workflow Diagram

```mermaid
flowchart TD
    START([START]) --> S0[Stage 0: Identify Tender Type<br/>Two-Stage | L1 | Works/Supply]
    
    S0 --> S1[STAGE 1: Technical Qualification]
    
    S1 --> C1{Basic Eligibility &<br/>Documents Check<br/>PAN, GST, Registration,<br/>EMD, Fees, etc.}
    C1 -->|Missing| R1[❌ REJECT BID]
    C1 -->|✅ Complete| C2{Similar Work Experience<br/>1x80% OR 2x60% OR 3x40%}
    
    C2 -->|Not Satisfied| R2[❌ REJECT BID]
    C2 -->|✅ Satisfied| C3{Average Annual Turnover<br/>Last 3-5 Years}
    
    C3 -->|Less than Required| R3[❌ REJECT BID]
    C3 -->|✅ Meets Requirement| C4{Bid Capacity Calculation<br/>A × N × 2 − B}
    
    C4 -->|Capacity < Bid Value| R4[❌ REJECT BID]
    C4 -->|✅ Capacity ≥ Bid Value| C5{Equipment &<br/>Manpower Check}
    
    C5 -->|Inadequate| R5[❌ REJECT BID]
    C5 -->|✅ Adequate| TQ[✅ TECHNICALLY QUALIFIED<br/>Financial Bid Eligible]
    
    TQ --> S2[STAGE 2: Financial Evaluation]
    
    S2 --> F1[Open Financial Bids<br/>Only for Qualified Bidders]
    F1 --> F2[Price Comparison Statement]
    F2 --> F3[Identify L1<br/>Lowest Quote]
    F3 --> F4{Arithmetic Check}
    
    F4 -->|Not Accepted| R6[❌ REJECT BID]
    F4 -->|✅ Accepted| S3[STAGE 3: Post-L1 Verification]
    
    S3 --> V1{Original Documents &<br/>BG Verification}
    V1 -->|Mismatch| R7[❌ REJECT BID]
    V1 -->|✅ Verified| V2[Approval by Authorities]
    
    V2 --> V3[Issue Letter of Acceptance LoA]
    V3 --> V4[Submit PBG & Sign Agreement]
    V4 --> WO[📋 WORK ORDER ISSUED]
    WO --> END([✅ L1 Becomes Successful Bidder])
    
    style START fill:#e1f5e1
    style END fill:#e1f5e1
    style R1 fill:#ffe1e1
    style R2 fill:#ffe1e1
    style R3 fill:#ffe1e1
    style R4 fill:#ffe1e1
    style R5 fill:#ffe1e1
    style R6 fill:#ffe1e1
    style R7 fill:#ffe1e1
    style TQ fill:#e1f0ff
    style WO fill:#fff4e1
    style S1 fill:#f0e1ff
    style S2 fill:#f0e1ff
    style S3 fill:#f0e1ff
```

---

## 🔍 Detailed Stage Breakdown

### **STAGE 0: Tender Type Identification**

Before evaluation begins, the department identifies:
- **Tender Structure**: Single-stage or Two-stage
- **Contract Type**: Works / Supply / EPC
- **Selection Method**: QCBS or L1

> 📌 This workflow covers: **Two-Stage, L1 (Works/Supply)**

---

### **STAGE 1: Technical Qualification (Pre-Qualification)**

**Purpose**: Gatekeeping stage — PASS or FAIL  
**Outcome**: Only technically qualified bidders move to financial evaluation

#### 1️⃣ **Basic Eligibility & Documents Check**
**Status**: Mandatory — Any miss = Direct Rejection

Required Documents:
- ✔ Firm Registration
- ✔ PAN Card
- ✔ GST Certificate
- ✔ EPF / ESI / Labour License
- ✔ Power of Attorney / Authorization
- ✔ Tender Fee Payment Receipt
- ✔ EMD (Earnest Money Deposit) Submitted

**Decision Rule**:
```
IF any_document_missing THEN
    REJECT_BID
ELSE
    PROCEED_TO_NEXT_CHECK
END IF
```

---

#### 2️⃣ **Similar Work Experience (Past Performance)**

Bidder must satisfy **ANY ONE** condition:

| Condition | Requirement |
|-----------|-------------|
| Option A  | 1 work ≥ 80% of estimated cost |
| Option B  | 2 works ≥ 60% each of estimated cost |
| Option C  | 3 works ≥ 40% each of estimated cost |

**Verification**: Using Completion Certificates

**Decision Rule**:
```
IF (work1 >= 0.8 * estimated_cost) OR
   (work1 >= 0.6 * estimated_cost AND work2 >= 0.6 * estimated_cost) OR
   (work1 >= 0.4 * estimated_cost AND work2 >= 0.4 * estimated_cost AND work3 >= 0.4 * estimated_cost) THEN
    PASS
ELSE
    REJECT_BID
END IF
```

---

#### 3️⃣ **Minimum Average Annual Turnover**

**Requirement**: Must be ≥ X% of Estimated Cost  
**Calculation Period**: Last 3–5 years

**Formula**:
```
Average_Turnover = (Year1 + Year2 + Year3 + Year4 + Year5) / 5
Required_Turnover = Estimated_Cost * Threshold_Percentage
```

**Decision Rule**:
```
IF Average_Turnover >= Required_Turnover THEN
    PASS
ELSE
    REJECT_BID
END IF
```

---

#### 4️⃣ **Bid Capacity Evaluation**

**Formula**:
```
Available_Bid_Capacity = A × N × 2 − B
```

Where:
- **A** = Average annual turnover (last 3-5 years)
- **N** = Contract period (in years)
- **B** = Value of ongoing commitments

**Decision Rule**:
```
IF Available_Bid_Capacity >= Bid_Value THEN
    PASS
ELSE
    REJECT_BID
END IF
```

**Example**:
```
A = ₹50 Crores
N = 2 years
B = ₹30 Crores
Bid_Value = ₹60 Crores

Available_Bid_Capacity = 50 × 2 × 2 − 30 = 200 − 30 = ₹170 Crores

Since ₹170 Crores >= ₹60 Crores → PASS ✅
```

---

#### 5️⃣ **Equipment & Manpower Availability**

**Requirements**:
- Machinery list with ownership/lease proofs
- Key technical staff qualifications
- Affidavits confirming availability

**Decision Rule**:
```
IF equipment_adequate AND manpower_adequate THEN
    PASS
ELSE
    REJECT_BID
END IF
```

---

### **✅ Stage 1 Result**

**Outcome**:
- Only **Technically Qualified Bidders** remain
- Technical bid is approved
- Financial bids of rejected bidders are **NOT opened**

---

### **STAGE 2: Financial Evaluation (L1 Determination)**

**Eligibility**: Only technically qualified bidders from Stage 1

#### 6️⃣ **Opening of Financial Bids**

- Rates are opened publicly / online
- Comparison statement prepared
- All financial bids opened simultaneously

---

#### 7️⃣ **Identification of L1**

**Ranking Logic**:
```
L1 = Lowest quoted amount
L2 = Second lowest
L3 = Third lowest
...
```

**Important**: No negotiation (except exceptional government cases)

**Example**:
| Bidder | Quoted Amount | Rank |
|--------|---------------|------|
| Bidder A | ₹55 Crores | L2 |
| Bidder B | ₹52 Crores | **L1** ✅ |
| Bidder C | ₹58 Crores | L3 |

---

#### 8️⃣ **Arithmetic Check**

- BOQ (Bill of Quantities) checked for calculation errors
- Corrections made as per tender conditions

**Decision Rule**:
```
IF bidder_accepts_corrections THEN
    PROCEED
ELSE
    REJECT_BID
    AWARD_TO_L2
END IF
```

---

### **STAGE 3: Post-L1 Verification**

**Critical**: L1 bidder can still lose at this stage!

#### 9️⃣ **Document Re-Verification**

- Original documents physically checked
- Bank guarantees verified
- EMD validity confirmed
- Cross-verification with submitted copies

**Decision Rule**:
```
IF documents_match AND guarantees_valid THEN
    PROCEED
ELSE
    REJECT_L1
    AWARD_TO_L2
END IF
```

---

#### 🔟 **Approval & Award**

**Approval Hierarchy**:
1. Tender Evaluation Committee (TEC) approval
2. Competent Authority approval
3. Financial approval (if required)

**Final Step**: ✔ Letter of Acceptance (LoA) issued

---

#### 1️⃣1️⃣ **Contract Finalization**

**Requirements**:
- Performance Bank Guarantee (PBG) submitted (usually 5-10% of contract value)
- Agreement signed on stamp paper
- Work Order issued

**Result**: 🎯 **L1 becomes Successful Bidder**

---

## ⚠️ Key L1 Reality Checks

### **Common Rejection Scenarios**

| Stage | Rejection Reason | Impact |
|-------|------------------|--------|
| Stage 1 | Missing PAN/GST | Immediate disqualification |
| Stage 1 | Insufficient similar work | Cannot proceed to financial |
| Stage 1 | Low bid capacity | Technical rejection |
| Stage 2 | Arithmetic errors not accepted | L2 becomes L1 |
| Stage 3 | Fake documents discovered | Criminal case + blacklisting |
| Stage 3 | PBG not submitted in time | LoA cancelled, L2 awarded |

---

## 🧮 Scoring System (100-Mark System for L1 Stage-1)

| Criterion | Max Marks | Pass Threshold |
|-----------|-----------|----------------|
| Document Verification | 20 | 15 |
| Similar Work Experience | 30 | 20 |
| Average Annual Turnover | 15 | 10 |
| Available Bid Capacity | 25 | 20 |
| Equipment & Manpower | 10 | 7 |
| **TOTAL** | **100** | **≥ 70** |

**Pass Criteria**:
```
IF total_score >= 70 AND all_mandatory_documents_present THEN
    TECHNICALLY_QUALIFIED
ELSE
    REJECTED
END IF
```

---

## 🚨 Real-World L1 Failure Cases

### **Case 1: The Missing GST Certificate**
- **Bidder**: L1 with ₹45 Cr quote
- **Issue**: GST certificate expired 2 days before bid submission
- **Outcome**: Rejected in Stage 1, L2 (₹48 Cr) awarded

### **Case 2: Fake Completion Certificate**
- **Bidder**: L1 with ₹60 Cr quote
- **Issue**: Similar work certificate was forged
- **Outcome**: Discovered in Stage 3, blacklisted for 3 years, criminal case filed

### **Case 3: Bid Capacity Shortfall**
- **Bidder**: L1 with ₹80 Cr quote
- **Issue**: Ongoing commitments (B) were ₹120 Cr, capacity only ₹70 Cr
- **Outcome**: Rejected in Stage 1 technical evaluation

### **Case 4: PBG Not Submitted**
- **Bidder**: L1 with ₹55 Cr quote
- **Issue**: Failed to submit Performance Bank Guarantee within 15 days of LoA
- **Outcome**: LoA cancelled, EMD forfeited, L2 awarded

---

## 🔄 Workflow State Machine

```
States:
- SUBMITTED
- UNDER_TECHNICAL_EVALUATION
- TECHNICALLY_QUALIFIED
- TECHNICALLY_REJECTED
- UNDER_FINANCIAL_EVALUATION
- L1_IDENTIFIED
- UNDER_POST_L1_VERIFICATION
- LOA_ISSUED
- CONTRACT_SIGNED
- WORK_ORDER_ISSUED
- REJECTED_AT_STAGE_3

Transitions:
SUBMITTED → UNDER_TECHNICAL_EVALUATION (auto)
UNDER_TECHNICAL_EVALUATION → TECHNICALLY_QUALIFIED (if pass all checks)
UNDER_TECHNICAL_EVALUATION → TECHNICALLY_REJECTED (if fail any check)
TECHNICALLY_QUALIFIED → UNDER_FINANCIAL_EVALUATION (when all bids qualified)
UNDER_FINANCIAL_EVALUATION → L1_IDENTIFIED (lowest bidder)
L1_IDENTIFIED → UNDER_POST_L1_VERIFICATION (auto)
UNDER_POST_L1_VERIFICATION → LOA_ISSUED (if verified)
UNDER_POST_L1_VERIFICATION → REJECTED_AT_STAGE_3 (if mismatch)
LOA_ISSUED → CONTRACT_SIGNED (when PBG submitted)
CONTRACT_SIGNED → WORK_ORDER_ISSUED (final)
```

---

## 📋 Implementation Checklist

### **Frontend (UI)**
- [ ] Stage 1: Technical Qualification Form
  - [ ] Document checklist with upload
  - [ ] Similar work entry (1x80%, 2x60%, 3x40%)
  - [ ] Turnover calculator (3-5 years)
  - [ ] Bid capacity calculator (A×N×2−B)
  - [ ] Equipment & manpower form
  - [ ] Auto-scoring (100-mark system)
  - [ ] Pass/Fail indicator (≥70 threshold)

- [ ] Stage 2: Financial Evaluation
  - [ ] Financial bid entry form
  - [ ] Price comparison table
  - [ ] L1/L2/L3 ranking display
  - [ ] Arithmetic checker

- [ ] Stage 3: Post-L1 Verification
  - [ ] Document verification checklist
  - [ ] BG verification form
  - [ ] Approval workflow (Officer → Admin)
  - [ ] LoA generation
  - [ ] PBG tracking

### **Backend (API)**
- [ ] `/api/evaluate-technical` - Stage 1 evaluation
- [ ] `/api/evaluate-financial` - Stage 2 L1 identification
- [ ] `/api/verify-post-l1` - Stage 3 verification
- [ ] `/api/generate-loa` - Letter of Acceptance
- [ ] `/api/audit-trail` - Complete workflow logging

### **Database Schema**
- [ ] `bid_evaluations` table
  - `stage` (1, 2, 3)
  - `status` (qualified, rejected, pending)
  - `scores` (JSON: document, similar_work, turnover, capacity, equipment)
  - `total_score`
  - `rejection_reasons` (array)
  - `l1_rank`
  - `financial_quote`

---

## 🎯 Success Metrics

- **Stage 1 Pass Rate**: ~60-70% (typical)
- **Stage 2 L1 Acceptance**: ~90% (if no arithmetic issues)
- **Stage 3 Verification Success**: ~95% (if documents genuine)
- **Overall Success Rate**: ~50-60% of submitted bids reach Work Order

---

## 📞 Support & References

- **Government Tender Manual**: [Link to official manual]
- **GFR (General Financial Rules)**: [Link]
- **CVC Guidelines**: [Link]
- **Model Tender Documents**: [Link]

---

**Document Version**: 1.0  
**Last Updated**: 2025-12-29  
**Maintained By**: TenderEase Development Team
