// Stage 1 Validation Functions for L1 Evaluation
import { toast } from 'sonner';

export interface ValidationResult {
    qualified: boolean;
    score: number;
    reason?: string;
    details?: string;
    option?: string;
}

export interface Stage1Result {
    qualified: boolean;
    totalScore: number;
    results: {
        documentVerification: ValidationResult;
        similarWork: ValidationResult;
        turnover: ValidationResult;
        bidCapacity: ValidationResult;
        equipmentManpower: ValidationResult;
    };
    rejectionReasons: string[];
    status: string;
    timestamp: string;
}

export const validateMandatoryDocuments = (documentChecklist: Record<string, boolean>): ValidationResult => {
    // Scoring as per 100-mark rubric:
    // Section 3: Tender Fee & EMD (3 Marks total)
    // Section 4: Statutory (17 Marks total)
    // Total Document Verification: 20 Marks (adjusted from 22 to make total = 100)

    let score = 0;
    const missing: string[] = [];

    // Section 3 (3 Marks) - Reduced from 4 to 3
    if (documentChecklist.tenderFee) score += 1.5; else missing.push('Tender Fee Receipt');
    if (documentChecklist.emd) score += 1.5; else missing.push('EMD Receipt');

    // Section 4 (17 Marks) - Reduced from 18 to 17
    // Firm(4), PAN(4), GST(4), EPF(2.5), PoA(2.5) = 17
    if (documentChecklist.firmRegistration) score += 4; else missing.push('Firm Registration');
    if (documentChecklist.panCard) score += 4; else missing.push('PAN Card');
    if (documentChecklist.gstCertificate) score += 4; else missing.push('GST Certificate');
    if (documentChecklist.epfEsi) score += 2.5; else missing.push('EPF & ESI');
    if (documentChecklist.powerOfAttorney) score += 2.5; else missing.push('Power of Attorney');

    const qualified = missing.length === 0;

    return {
        qualified,
        score,
        reason: missing.length > 0 ? `Incomplete Documentation: ${missing.join(', ')}` : undefined,
        details: `Documentation Score: ${score}/20`
    };
};

export const validateSimilarWork = (
    similarWorks: Array<{ value: number; percentage: number; description: string }>,
    estimatedCost: number
): ValidationResult => {
    if (estimatedCost === 0) {
        return { qualified: false, score: 0, reason: 'Estimated cost not provided' };
    }

    const work1Pct = similarWorks[0] ? (similarWorks[0].value / estimatedCost) * 100 : 0;
    const work2Pct = similarWorks[1] ? (similarWorks[1].value / estimatedCost) * 100 : 0;
    const work3Pct = similarWorks[2] ? (similarWorks[2].value / estimatedCost) * 100 : 0;

    // Eligibility: 1x80% OR 2x60% OR 3x40%
    const meetsCriteria = work1Pct >= 80 || (work1Pct >= 60 && work2Pct >= 60) || (work1Pct >= 40 && work2Pct >= 40 && work3Pct >= 40);

    if (meetsCriteria) {
        return {
            qualified: true,
            score: 30, // Fixed 30 marks
            details: `Experience criteria met. Highest work: ${work1Pct.toFixed(1)}%`
        };
    }

    return {
        qualified: false,
        score: 0,
        reason: `Does not satisfy similar work criteria (Required: 1x80% OR 2x60% OR 3x40%)`
    };
};

export const validateTurnover = (
    turnoverData: { fy1: number; fy2: number; fy3: number; fy4: number; fy5: number; average: number; required: number },
    estimatedCost: number
): ValidationResult => {
    const years = [turnoverData.fy1, turnoverData.fy2, turnoverData.fy3, turnoverData.fy4, turnoverData.fy5].filter(v => v > 0);
    const average = years.length > 0 ? years.reduce((a, b) => a + b, 0) / years.length : 0;

    // Use user-defined requirement if available, else default to 30% of Estimated Cost
    // (Common standard is 30% of Estimated Cost for Average Annual Turnover)
    const threshold = turnoverData.required > 0 ? turnoverData.required : (estimatedCost * 0.30);

    if (average === 0) {
        return { qualified: false, score: 0, reason: 'Turnover data not provided' };
    }

    const meetsRequirement = average >= threshold;

    if (meetsRequirement) {
        return {
            qualified: true,
            score: 20, // Full 20 marks
            details: `Average turnover (₹${average.toFixed(2)} Cr) exceeds requirement (₹${threshold.toFixed(2)} Cr)`
        };
    } else {
        // PARTIAL SCORING: Award proportional marks based on percentage achieved
        // If turnover is 50% of requirement, award 10 marks (50% of 20)
        // Minimum threshold: Must have at least 50% to get any marks
        const percentageAchieved = (average / threshold) * 100;

        if (percentageAchieved >= 50) {
            // Award proportional marks: 50% = 10 marks, 75% = 15 marks, 99% = 19.8 marks
            const partialScore = Math.floor((percentageAchieved / 100) * 20);
            return {
                qualified: false,
                score: partialScore,
                reason: `Average turnover (₹${average.toFixed(2)} Cr) is ${percentageAchieved.toFixed(1)}% of requirement (₹${threshold.toFixed(2)} Cr) - Partial marks awarded`,
                details: `Achieved ${percentageAchieved.toFixed(1)}% of required turnover`
            };
        } else {
            return {
                qualified: false,
                score: 0,
                reason: `Average turnover (₹${average.toFixed(2)} Cr) is only ${percentageAchieved.toFixed(1)}% of requirement (₹${threshold.toFixed(2)} Cr) - Below 50% minimum threshold`
            };
        }
    }
};

export const validateBidCapacityCheck = (
    capacity: number,
    estimatedCost: number
): ValidationResult => {
    const bidValue = estimatedCost;

    if (capacity === 0 || bidValue === 0) {
        return { qualified: false, score: 0, reason: 'Bid capacity parameters not provided' };
    }

    const meetsRequirement = capacity >= bidValue;

    if (meetsRequirement) {
        return {
            qualified: true,
            score: 20, // Full 20 marks
            details: `Available Capacity (₹${capacity.toFixed(2)} Cr) meets/exceeds Bid Value (₹${bidValue.toFixed(2)} Cr)`
        };
    } else {
        // PARTIAL SCORING: Award proportional marks based on percentage achieved
        // If capacity is 60% of bid value, award 12 marks (60% of 20)
        // Minimum threshold: Must have at least 50% to get any marks
        const percentageAchieved = (capacity / bidValue) * 100;

        if (percentageAchieved >= 50) {
            // Award proportional marks: 50% = 10 marks, 75% = 15 marks, 99% = 19.8 marks
            const partialScore = Math.floor((percentageAchieved / 100) * 20);
            return {
                qualified: false,
                score: partialScore,
                reason: `Available Capacity (₹${capacity.toFixed(2)} Cr) is ${percentageAchieved.toFixed(1)}% of Bid Value (₹${bidValue.toFixed(2)} Cr) - Partial marks awarded`,
                details: `Achieved ${percentageAchieved.toFixed(1)}% of required capacity`
            };
        } else {
            return {
                qualified: false,
                score: 0,
                reason: `Available Capacity (₹${capacity.toFixed(2)} Cr) is only ${percentageAchieved.toFixed(1)}% of Bid Value (₹${bidValue.toFixed(2)} Cr) - Below 50% minimum threshold`
            };
        }
    }
};

export const evaluateStage1 = (
    documentChecklist: Record<string, boolean>,
    similarWorks: Array<{ value: number; percentage: number; description: string }>,
    turnoverData: { fy1: number; fy2: number; fy3: number; fy4: number; fy5: number; average: number; required: number },
    estimatedCost: number,
    bidCapacity: number,
    equipmentScore: number,
    bidValue: number = 0
): Stage1Result => {
    const finalBidValue = bidValue > 0 ? bidValue : estimatedCost;

    const results = {
        documentVerification: validateMandatoryDocuments(documentChecklist),
        similarWork: validateSimilarWork(similarWorks, estimatedCost),
        turnover: validateTurnover(turnoverData, estimatedCost),
        bidCapacity: validateBidCapacityCheck(bidCapacity, finalBidValue),
        equipmentManpower: {
            qualified: equipmentScore >= 5,
            score: equipmentScore >= 10 ? 10 : (equipmentScore > 0 ? equipmentScore : 0),
            details: equipmentScore >= 10 ? 'Equipment & Manpower available (10 Marks)' : (equipmentScore >= 5 ? 'Partial Equipment & Manpower available (5 Marks)' : 'No Equipment/Manpower documented')
        } as ValidationResult
    };

    const rejectionReasons: string[] = [];

    if (!results.documentVerification.qualified) rejectionReasons.push("Missing mandatory documents");
    if (!results.similarWork.qualified) rejectionReasons.push("Inadequate similar work experience");
    if (!results.turnover.qualified) rejectionReasons.push("Inadequate average annual turnover (Min 20% of estimated cost)");
    if (!results.bidCapacity.qualified) rejectionReasons.push("Assessed bid capacity less than bid value");
    if (!results.equipmentManpower.qualified) rejectionReasons.push("Inadequate equipment or manpower");

    // Calculate total score and cap at 100
    let totalScore =
        results.documentVerification.score +
        results.similarWork.score +
        results.turnover.score +
        results.bidCapacity.score +
        results.equipmentManpower.score;

    if (totalScore > 100) totalScore = 100;

    const qualified = totalScore >= 70 && rejectionReasons.length === 0;

    const result: Stage1Result = {
        qualified,
        totalScore,
        results,
        rejectionReasons,
        status: qualified ? 'TECHNICALLY QUALIFIED' : 'TECHNICALLY DISQUALIFIED',
        timestamp: new Date().toISOString()
    };


    return result;
};
