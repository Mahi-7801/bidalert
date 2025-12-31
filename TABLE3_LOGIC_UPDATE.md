# Table-3 (Bidder Evaluation Summary) Logic Update

## Overview
Based on the requirement to simulate a multi-bidder evaluation process before proceeding to the financial stage, the logic for the "Proceed" button in Table-3 has been updated.

## Changes Implemented

### 1. Minimum Bidder Requirement
- **Before:** Button was enabled after just **1** bidder was evaluated (`length < 1`).
- **After:** Button is now enabled only after **2 or more** bidders have been evaluated (`length < 2`).
- **Reason:** To enforce comparison between at least two parties before financial opening.

### 2. Navigation Target
- **Before:** Button click only showed a toast message ("Proceeding to Bid Comparison Stage") with no actual navigation.
- **After:** Button click now navigates to the **Financial Evaluation** page (`/financial-evaluation`) after a brief success toast.
- **Reason:** To connect the workflow from Technical Evaluation to Financial Evaluation.

### 3. Button Label
- **Before:** "Proceed to Comparison"
- **After:** "Proceed to Financial Evaluation"
- **Reason:** To align with the user's terminology ("finalcal evalutions") and the actual destination.

## Logic snippet
```typescript
onClick={() => {
  toast.success("All bidders evaluated", {
    description: "Proceeding to Financial Evaluation Stage..."
  });
  setTimeout(() => navigate('/financial-evaluation'), 1500);
}}
disabled={normalEvaluationResults.length < 2}
```

## How to Test
1.  Complete evaluation for **Bidder 1**.
2.  Observe that the "Proceed to Financial Evaluation" button remains **disabled**.
3.  Click "Add Another Bidder" and complete evaluation for **Bidder 2**.
4.  Observe that the "Proceed to Financial Evaluation" button becomes **enabled**.
5.  Click the button and verify redirection to `/financial-evaluation`.
