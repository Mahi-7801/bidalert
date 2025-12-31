# L1 Evaluation Implementation Plan

## 🎯 Objective
Implement a complete **Two-Stage L1 Tender Evaluation System** with proper workflow separation, scoring, and approval mechanisms.

---

## 📋 Current State Analysis

### ✅ What's Already Working
1. **Basic document upload and analysis**
2. **Bid capacity calculator** (A×N×2−B formula)
3. **Evaluation method selection** (L1, QCBS, Non-Agency)
4. **Scoring display** (100-mark system)
5. **Approval workflow** (Officer → Admin)
6. **PDF report generation**
7. **Audit trail logging**

### ❌ What's Missing
1. **Stage separation** - No clear Stage 1 vs Stage 2 distinction
2. **Financial evaluation** - Stage 2 (L1 determination) not implemented
3. **Post-L1 verification** - Stage 3 missing entirely
4. **Similar work validation** - 1x80%, 2x60%, 3x40% logic not implemented
5. **Mandatory document checklist** - No hard gates for missing documents
6. **Rejection reasons** - Not comprehensive enough
7. **Financial bid opening** - No UI for price comparison
8. **L1/L2/L3 ranking** - Not displayed

---

## 🚀 Implementation Phases

### **Phase 1: Fix Stage 1 (Technical Qualification)** ⏱️ 2-3 hours

#### 1.1 Add Mandatory Document Checklist
**File**: `src/pages/Evaluation.tsx`

**Changes**:
```tsx
// Add state for document checklist
const [documentChecklist, setDocumentChecklist] = useState({
  firmRegistration: false,
  panCard: false,
  gstCertificate: false,
  epfEsi: false,
  powerOfAttorney: false,
  tenderFee: false,
  emd: false
});

// Add validation function
const validateMandatoryDocuments = () => {
  const missing = Object.entries(documentChecklist)
    .filter(([key, value]) => !value)
    .map(([key]) => key);
  
  if (missing.length > 0) {
    return {
      qualified: false,
      reason: `Missing mandatory documents: ${missing.join(', ')}`
    };
  }
  return { qualified: true };
};
```

**UI Component**:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Mandatory Documents (Stage 1)</CardTitle>
    <CardDescription>All documents must be present to proceed</CardDescription>
  </CardHeader>
  <CardContent>
    <div className="space-y-2">
      {Object.entries(documentChecklist).map(([key, checked]) => (
        <div key={key} className="flex items-center gap-2">
          <Checkbox
            checked={checked}
            onCheckedChange={(val) => 
              setDocumentChecklist(prev => ({ ...prev, [key]: val }))
            }
          />
          <Label>{formatDocumentName(key)}</Label>
        </div>
      ))}
    </div>
  </CardContent>
</Card>
```

---

#### 1.2 Implement Similar Work Validation
**File**: `src/pages/Evaluation.tsx`

**Add State**:
```tsx
const [similarWorks, setSimilarWorks] = useState([
  { value: 0, percentage: 0 },
  { value: 0, percentage: 0 },
  { value: 0, percentage: 0 }
]);

const [estimatedCost, setEstimatedCost] = useState(0);
```

**Validation Logic**:
```tsx
const validateSimilarWork = () => {
  const work1Pct = (similarWorks[0].value / estimatedCost) * 100;
  const work2Pct = (similarWorks[1].value / estimatedCost) * 100;
  const work3Pct = (similarWorks[2].value / estimatedCost) * 100;
  
  // Option A: 1 work >= 80%
  if (work1Pct >= 80) {
    return { qualified: true, score: 30, option: 'A' };
  }
  
  // Option B: 2 works >= 60% each
  if (work1Pct >= 60 && work2Pct >= 60) {
    return { qualified: true, score: 25, option: 'B' };
  }
  
  // Option C: 3 works >= 40% each
  if (work1Pct >= 40 && work2Pct >= 40 && work3Pct >= 40) {
    return { qualified: true, score: 20, option: 'C' };
  }
  
  return { 
    qualified: false, 
    score: 0, 
    reason: 'Does not satisfy any similar work criteria (1x80%, 2x60%, or 3x40%)'
  };
};
```

---

#### 1.3 Enhanced Scoring with Pass/Fail Gates
**File**: `src/pages/Evaluation.tsx`

```tsx
const evaluateStage1 = () => {
  const results = {
    documentVerification: { score: 0, maxScore: 20, threshold: 15 },
    similarWork: { score: 0, maxScore: 30, threshold: 20 },
    turnover: { score: 0, maxScore: 15, threshold: 10 },
    bidCapacity: { score: 0, maxScore: 25, threshold: 20 },
    equipmentManpower: { score: 0, maxScore: 10, threshold: 7 }
  };
  
  const rejectionReasons = [];
  
  // 1. Mandatory documents
  const docCheck = validateMandatoryDocuments();
  if (!docCheck.qualified) {
    rejectionReasons.push(docCheck.reason);
    return { qualified: false, rejectionReasons, totalScore: 0 };
  }
  results.documentVerification.score = 20; // All present
  
  // 2. Similar work
  const workCheck = validateSimilarWork();
  if (!workCheck.qualified) {
    rejectionReasons.push(workCheck.reason);
  }
  results.similarWork.score = workCheck.score;
  
  // 3. Turnover
  const turnoverCheck = validateTurnover();
  if (!turnoverCheck.qualified) {
    rejectionReasons.push(turnoverCheck.reason);
  }
  results.turnover.score = turnoverCheck.score;
  
  // 4. Bid capacity
  const capacityCheck = validateBidCapacity();
  if (!capacityCheck.qualified) {
    rejectionReasons.push(capacityCheck.reason);
  }
  results.bidCapacity.score = capacityCheck.score;
  
  // 5. Equipment & Manpower
  results.equipmentManpower.score = l1Scores.equipmentManpower;
  
  // Calculate total
  const totalScore = Object.values(results).reduce((sum, r) => sum + r.score, 0);
  
  // Final decision
  const qualified = totalScore >= 70 && rejectionReasons.length === 0;
  
  return {
    qualified,
    totalScore,
    results,
    rejectionReasons,
    status: qualified ? 'TECHNICALLY QUALIFIED' : 'TECHNICALLY REJECTED'
  };
};
```

---

### **Phase 2: Implement Stage 2 (Financial Evaluation)** ⏱️ 3-4 hours

#### 2.1 Add Financial Bid Entry UI
**File**: `src/pages/Evaluation.tsx`

**New State**:
```tsx
const [currentStage, setCurrentStage] = useState<1 | 2 | 3>(1);
const [financialBids, setFinancialBids] = useState<{
  bidder: string;
  quotedAmount: number;
  rank?: number;
}[]>([]);
```

**UI Component**:
```tsx
{currentStage === 2 && evaluation && evaluation.stage1Qualified && (
  <Card>
    <CardHeader>
      <CardTitle>Stage 2: Financial Evaluation</CardTitle>
      <CardDescription>
        Enter financial bids for technically qualified bidders only
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-4">
        {qualifiedBidders.map((bidder, idx) => (
          <div key={idx} className="flex items-center gap-4">
            <Label className="w-1/3">{bidder.name}</Label>
            <Input
              type="number"
              placeholder="Quoted Amount (₹)"
              value={financialBids[idx]?.quotedAmount || ''}
              onChange={(e) => handleFinancialBidEntry(idx, e.target.value)}
            />
          </div>
        ))}
        
        <Button onClick={calculateL1Ranking}>
          Calculate L1/L2/L3 Ranking
        </Button>
      </div>
    </CardContent>
  </Card>
)}
```

---

#### 2.2 L1 Ranking Logic
```tsx
const calculateL1Ranking = () => {
  // Sort by quoted amount (ascending)
  const sorted = [...financialBids].sort((a, b) => a.quotedAmount - b.quotedAmount);
  
  // Assign ranks
  const ranked = sorted.map((bid, idx) => ({
    ...bid,
    rank: idx + 1,
    label: idx === 0 ? 'L1' : idx === 1 ? 'L2' : idx === 2 ? 'L3' : `L${idx + 1}`
  }));
  
  setFinancialBids(ranked);
  setCurrentStage(3); // Move to Stage 3
  
  toast.success(`L1 identified: ${ranked[0].bidder} with ₹${ranked[0].quotedAmount.toLocaleString('en-IN')}`);
};
```

---

#### 2.3 Price Comparison Table
```tsx
<Card>
  <CardHeader>
    <CardTitle>Price Comparison Statement</CardTitle>
  </CardHeader>
  <CardContent>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Rank</TableHead>
          <TableHead>Bidder Name</TableHead>
          <TableHead>Quoted Amount (₹)</TableHead>
          <TableHead>Difference from L1</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {financialBids.map((bid, idx) => (
          <TableRow key={idx} className={bid.rank === 1 ? 'bg-green-50' : ''}>
            <TableCell>
              <Badge variant={bid.rank === 1 ? 'default' : 'outline'}>
                {bid.label}
              </Badge>
            </TableCell>
            <TableCell>{bid.bidder}</TableCell>
            <TableCell className="font-mono">
              ₹{bid.quotedAmount.toLocaleString('en-IN')}
            </TableCell>
            <TableCell>
              {bid.rank === 1 ? '-' : `+₹${(bid.quotedAmount - financialBids[0].quotedAmount).toLocaleString('en-IN')}`}
            </TableCell>
            <TableCell>
              {bid.rank === 1 ? (
                <Badge variant="default">Lowest (L1)</Badge>
              ) : (
                <Badge variant="outline">Not Selected</Badge>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </CardContent>
</Card>
```

---

### **Phase 3: Implement Stage 3 (Post-L1 Verification)** ⏱️ 2-3 hours

#### 3.1 Document Verification Checklist
```tsx
{currentStage === 3 && (
  <Card>
    <CardHeader>
      <CardTitle>Stage 3: Post-L1 Verification</CardTitle>
      <CardDescription>
        Verify L1 bidder's original documents and bank guarantees
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            L1 Bidder: <strong>{financialBids[0]?.bidder}</strong> with quote of <strong>₹{financialBids[0]?.quotedAmount.toLocaleString('en-IN')}</strong>
          </AlertDescription>
        </Alert>
        
        <div className="space-y-2">
          <h4 className="font-semibold">Document Verification</h4>
          {verificationChecklist.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <Checkbox
                checked={item.verified}
                onCheckedChange={(val) => handleVerificationCheck(item.id, val)}
              />
              <Label>{item.label}</Label>
            </div>
          ))}
        </div>
        
        <div className="space-y-2">
          <Label>Verification Remarks</Label>
          <Textarea
            value={verificationRemarks}
            onChange={(e) => setVerificationRemarks(e.target.value)}
            placeholder="Enter any discrepancies or notes..."
          />
        </div>
        
        <div className="flex gap-2">
          <Button variant="destructive" onClick={handleRejectL1}>
            Reject L1 (Award to L2)
          </Button>
          <Button onClick={handleIssueLoA}>
            Issue Letter of Acceptance (LoA)
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
)}
```

---

### **Phase 4: Backend API Updates** ⏱️ 2-3 hours

#### 4.1 New Endpoints
**File**: `backend_api.py`

```python
@app.route('/api/evaluate-stage1', methods=['POST'])
def evaluate_stage1():
    """Stage 1: Technical Qualification"""
    data = request.json
    
    # Validate mandatory documents
    mandatory_docs = ['firmRegistration', 'panCard', 'gstCertificate', 'epfEsi', 'powerOfAttorney', 'tenderFee', 'emd']
    missing_docs = [doc for doc in mandatory_docs if not data.get('documents', {}).get(doc)]
    
    if missing_docs:
        return jsonify({
            'qualified': False,
            'stage': 1,
            'rejectionReasons': [f'Missing mandatory documents: {", ".join(missing_docs)}']
        })
    
    # Validate similar work
    similar_work_result = validate_similar_work(data.get('similarWorks'), data.get('estimatedCost'))
    
    # Validate turnover
    turnover_result = validate_turnover(data.get('turnover'), data.get('requiredTurnover'))
    
    # Validate bid capacity
    capacity_result = validate_bid_capacity(data.get('bidCapacity'), data.get('bidValue'))
    
    # Calculate total score
    total_score = (
        similar_work_result['score'] +
        turnover_result['score'] +
        capacity_result['score'] +
        data.get('documentScore', 20) +
        data.get('equipmentScore', 10)
    )
    
    qualified = total_score >= 70 and len(missing_docs) == 0
    
    # Save to database
    save_stage1_evaluation(data['document_id'], {
        'qualified': qualified,
        'totalScore': total_score,
        'rejectionReasons': [r for r in [similar_work_result.get('reason'), turnover_result.get('reason'), capacity_result.get('reason')] if r],
        'timestamp': datetime.now()
    })
    
    return jsonify({
        'qualified': qualified,
        'stage': 1,
        'totalScore': total_score,
        'results': {
            'similarWork': similar_work_result,
            'turnover': turnover_result,
            'bidCapacity': capacity_result
        }
    })

@app.route('/api/evaluate-stage2', methods=['POST'])
def evaluate_stage2():
    """Stage 2: Financial Evaluation & L1 Determination"""
    data = request.json
    
    # Only process if Stage 1 qualified
    stage1_result = get_stage1_result(data['document_id'])
    if not stage1_result.get('qualified'):
        return jsonify({'error': 'Bidder not technically qualified'}), 400
    
    # Rank financial bids
    bids = data.get('financialBids', [])
    ranked = sorted(bids, key=lambda x: x['quotedAmount'])
    
    for idx, bid in enumerate(ranked):
        bid['rank'] = idx + 1
        bid['label'] = f'L{idx + 1}'
    
    # Save to database
    save_stage2_evaluation(data['document_id'], {
        'l1Bidder': ranked[0]['bidder'],
        'l1Amount': ranked[0]['quotedAmount'],
        'allBids': ranked,
        'timestamp': datetime.now()
    })
    
    return jsonify({
        'stage': 2,
        'l1': ranked[0],
        'allBids': ranked
    })

@app.route('/api/issue-loa', methods=['POST'])
def issue_loa():
    """Stage 3: Issue Letter of Acceptance"""
    data = request.json
    
    # Generate LoA PDF
    loa_pdf = generate_loa_pdf(data)
    
    # Save to database
    save_loa(data['document_id'], {
        'loaNumber': generate_loa_number(),
        'issuedDate': datetime.now(),
        'bidder': data['bidder'],
        'amount': data['amount'],
        'pdfPath': loa_pdf
    })
    
    # Send email notification
    send_loa_email(data['bidderEmail'], loa_pdf)
    
    return jsonify({
        'success': True,
        'loaNumber': generate_loa_number(),
        'pdfUrl': f'/api/download-loa/{data["document_id"]}'
    })
```

---

### **Phase 5: Database Schema Updates** ⏱️ 1 hour

```sql
-- Add stage tracking to bid_evaluations table
ALTER TABLE bid_evaluations ADD COLUMN stage INT DEFAULT 1;
ALTER TABLE bid_evaluations ADD COLUMN stage1_qualified BOOLEAN DEFAULT FALSE;
ALTER TABLE bid_evaluations ADD COLUMN stage1_score INT DEFAULT 0;
ALTER TABLE bid_evaluations ADD COLUMN stage1_rejection_reasons TEXT;
ALTER TABLE bid_evaluations ADD COLUMN stage2_l1_rank INT;
ALTER TABLE bid_evaluations ADD COLUMN stage2_quoted_amount DECIMAL(15,2);
ALTER TABLE bid_evaluations ADD COLUMN stage3_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE bid_evaluations ADD COLUMN loa_number VARCHAR(50);
ALTER TABLE bid_evaluations ADD COLUMN loa_issued_date TIMESTAMP;

-- Create financial_bids table
CREATE TABLE financial_bids (
    id INT AUTO_INCREMENT PRIMARY KEY,
    document_id VARCHAR(255),
    bidder_name VARCHAR(255),
    quoted_amount DECIMAL(15,2),
    rank INT,
    label VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create loa_records table
CREATE TABLE loa_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    document_id VARCHAR(255),
    loa_number VARCHAR(50) UNIQUE,
    bidder_name VARCHAR(255),
    awarded_amount DECIMAL(15,2),
    issued_date TIMESTAMP,
    pbg_submitted BOOLEAN DEFAULT FALSE,
    contract_signed BOOLEAN DEFAULT FALSE,
    work_order_issued BOOLEAN DEFAULT FALSE,
    pdf_path VARCHAR(500)
);
```

---

## 📊 Testing Checklist

### Stage 1 Tests
- [ ] Reject bid with missing PAN
- [ ] Reject bid with no similar work
- [ ] Reject bid with low turnover
- [ ] Reject bid with insufficient bid capacity
- [ ] Accept bid with all criteria met (score ≥ 70)
- [ ] Verify rejection reasons are logged

### Stage 2 Tests
- [ ] Only qualified bidders can enter financial bids
- [ ] L1/L2/L3 ranking is correct
- [ ] Price comparison table displays correctly
- [ ] Arithmetic check catches errors

### Stage 3 Tests
- [ ] L1 verification checklist works
- [ ] Rejection moves to L2
- [ ] LoA generation works
- [ ] Email notification sent

---

## 🎯 Success Criteria

1. ✅ Clear 3-stage workflow separation
2. ✅ Mandatory document gates prevent unqualified bids
3. ✅ Similar work validation (1x80%, 2x60%, 3x40%)
4. ✅ Automatic L1 ranking
5. ✅ Post-L1 verification with rejection capability
6. ✅ LoA generation and email
7. ✅ Complete audit trail
8. ✅ PDF reports for each stage

---

## 📅 Timeline

- **Phase 1**: 2-3 hours
- **Phase 2**: 3-4 hours
- **Phase 3**: 2-3 hours
- **Phase 4**: 2-3 hours
- **Phase 5**: 1 hour
- **Testing**: 2-3 hours

**Total**: ~15-20 hours (2-3 days)

---

**Next Steps**: Start with Phase 1 (Stage 1 fixes) and test thoroughly before moving to Phase 2.
