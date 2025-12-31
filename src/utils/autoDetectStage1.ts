// Auto Document Detection and Data Extraction for L1 Stage 1
// This utility automatically detects uploaded documents and extracts relevant data

export interface DocumentDetectionResult {
    mandatoryDocuments: {
        firmRegistration: boolean;
        panCard: boolean;
        gstCertificate: boolean;
        epfEsi: boolean;
        powerOfAttorney: boolean;
        tenderFee: boolean;
        emd: boolean;
    };
    extractedData: {
        estimatedCost: number;
        similarWorks: Array<{
            value: number;
            percentage: number;
            description: string;
        }>;
        turnoverData: {
            fy1: number;
            fy2: number;
            fy3: number;
            fy4: number;
            fy5: number;
            average: number;
            required: number;
        };
        bidCapacity: {
            A: number; // Average annual turnover
            N: number; // Contract period
            B: number; // Ongoing commitments
        };
        equipmentManpower: {
            available: boolean;
            score: number;
        };
        quotedAmount: number;
    };
    detectionConfidence: number;
    missingDocuments: string[];
}

/**
 * Detects mandatory documents from uploaded files
 * Checks file names and content for document type identification
 */
export const detectMandatoryDocuments = (uploadedFiles: any[]): {
    firmRegistration: boolean;
    panCard: boolean;
    gstCertificate: boolean;
    epfEsi: boolean;
    powerOfAttorney: boolean;
    tenderFee: boolean;
    emd: boolean;
} => {
    const documentChecklist = {
        firmRegistration: false,
        panCard: false,
        gstCertificate: false,
        epfEsi: false,
        powerOfAttorney: false,
        tenderFee: false,
        emd: false
    };

    if (!uploadedFiles || uploadedFiles.length === 0) {
        return documentChecklist;
    }

    uploadedFiles.forEach(file => {
        const fileName = file.filename?.toLowerCase() || '';
        const fileContent = file.content?.toLowerCase() || '';

        // Firm Registration detection
        if (fileName.includes('registration') ||
            fileName.includes('incorporation') ||
            fileContent.includes('certificate of incorporation') ||
            fileContent.includes('firm registration')) {
            documentChecklist.firmRegistration = true;
        }

        // PAN Card detection
        if (fileName.includes('pan') ||
            fileContent.includes('permanent account number') ||
            fileContent.includes('income tax department')) {
            documentChecklist.panCard = true;
        }

        // GST Certificate detection
        if (fileName.includes('gst') ||
            fileName.includes('gstin') ||
            fileContent.includes('goods and services tax') ||
            fileContent.includes('gstin')) {
            documentChecklist.gstCertificate = true;
        }

        // EPF/ESI detection
        if (fileName.includes('epf') ||
            fileName.includes('esi') ||
            fileName.includes('pf') ||
            fileContent.includes('employees provident fund') ||
            fileContent.includes('employee state insurance')) {
            documentChecklist.epfEsi = true;
        }

        // Power of Attorney detection
        if (fileName.includes('poa') ||
            fileName.includes('power of attorney') ||
            fileName.includes('authorization') ||
            fileContent.includes('power of attorney')) {
            documentChecklist.powerOfAttorney = true;
        }

        // Tender Fee detection
        if (fileName.includes('tender fee') ||
            fileName.includes('fee receipt') ||
            fileContent.includes('tender fee') ||
            fileContent.includes('tender document fee')) {
            documentChecklist.tenderFee = true;
        }

        // EMD detection
        if (fileName.includes('emd') ||
            fileName.includes('earnest money') ||
            fileName.includes('bid security') ||
            fileContent.includes('earnest money deposit') ||
            fileContent.includes('emd')) {
            documentChecklist.emd = true;
        }
    });

    return documentChecklist;
};

/**
 * Extracts similar work data from uploaded documents
 * Looks for completion certificates and work order details
 */
export const extractSimilarWorkData = (extractedData: any): Array<{ value: number; percentage: number; description: string }> => {
    const similarWorks = [
        { value: 0, percentage: 0, description: '' },
        { value: 0, percentage: 0, description: '' },
        { value: 0, percentage: 0, description: '' }
    ];

    if (!extractedData) return similarWorks;

    // Try to extract from various fields
    const workFields = [
        'similarWork1', 'similarWork2', 'similarWork3',
        'work1Value', 'work2Value', 'work3Value',
        'completedWork1', 'completedWork2', 'completedWork3',
        'pastProject1', 'pastProject2', 'pastProject3'
    ];

    let workIndex = 0;
    workFields.forEach(field => {
        if (extractedData[field] && workIndex < 3) {
            const value = parseFloat(extractedData[field]) || 0;
            if (value > 0) {
                similarWorks[workIndex].value = value;
                similarWorks[workIndex].description = extractedData[`${field}Description`] || `Work ${workIndex + 1}`;
                workIndex++;
            }
        }
    });

    // Try to extract from arrays
    if (Array.isArray(extractedData.similarWorks)) {
        extractedData.similarWorks.forEach((work: any, idx: number) => {
            if (idx < 3) {
                similarWorks[idx].value = parseFloat(work.value || work.amount || work.cost || 0);
                similarWorks[idx].description = work.description || work.name || `Work ${idx + 1}`;
            }
        });
    }

    return similarWorks;
};

/**
 * Extracts turnover data from financial documents
 * Looks for annual turnover figures for last 5 years
 */
export const extractTurnoverData = (extractedData: any) => {
    const turnoverData = {
        fy1: 0,
        fy2: 0,
        fy3: 0,
        fy4: 0,
        fy5: 0,
        average: 0,
        required: 0
    };

    if (!extractedData) return turnoverData;

    // Try to extract from various field names
    const fyFields = [
        ['turnover2018_19', 'turnoverFY18_19', 'fy2018_19', 'turnover1', 'annualTurnover2018_19', 'turnover_18_19'],
        ['turnover2017_18', 'turnoverFY17_18', 'fy2017_18', 'turnover2', 'annualTurnover2017_18', 'turnover_17_18'],
        ['turnover2016_17', 'turnoverFY16_17', 'fy2016_17', 'turnover3', 'annualTurnover2016_17', 'turnover_16_17'],
        ['turnover2015_16', 'turnoverFY15_16', 'fy2015_16', 'turnover4', 'annualTurnover2015_16', 'turnover_15_16'],
        ['turnover2014_15', 'turnoverFY14_15', 'fy2014_15', 'turnover5', 'annualTurnover2014_15', 'turnover_14_15']
    ];

    fyFields.forEach((fieldOptions, idx) => {
        for (const field of fieldOptions) {
            if (extractedData[field]) {
                const value = parseFloat(extractedData[field]) || 0;
                if (value > 0) {
                    switch (idx) {
                        case 0: turnoverData.fy1 = value; break;
                        case 1: turnoverData.fy2 = value; break;
                        case 2: turnoverData.fy3 = value; break;
                        case 3: turnoverData.fy4 = value; break;
                        case 4: turnoverData.fy5 = value; break;
                    }
                    break;
                }
            }
        }
    });

    // Calculate average
    turnoverData.average = (turnoverData.fy1 + turnoverData.fy2 + turnoverData.fy3 + turnoverData.fy4 + turnoverData.fy5) / 5;

    return turnoverData;
};

/**
 * Extracts estimated cost from tender document
 */
export const extractEstimatedCost = (extractedData: any): number => {
    if (!extractedData) return 0;

    const costFields = [
        'estimatedCost', 'projectCost', 'tenderValue', 'estimatedValue',
        'contractValue', 'bidValue', 'projectValue'
    ];

    for (const field of costFields) {
        if (extractedData[field]) {
            const value = parseFloat(extractedData[field]) || 0;
            if (value > 0) return value;
        }
    }

    return 0;
};

/**
 * Extracts bid capacity parameters
 */
export const extractBidCapacityParams = (extractedData: any) => {
    const params = {
        A: 0, // Average annual turnover
        N: 0, // Contract period
        B: 0  // Ongoing commitments
    };

    if (!extractedData) return params;

    // Extract A (Average annual turnover)
    params.A = parseFloat(extractedData.averageTurnover || extractedData.avgTurnover || 0);

    // Extract N (Contract period)
    params.N = parseFloat(extractedData.contractPeriod || extractedData.projectDuration || 2); // Default 2 years

    // Extract B (Ongoing commitments)
    params.B = parseFloat(extractedData.ongoingCommitments || extractedData.currentProjects || 0);

    return params;
};

/**
 * Main function to auto-detect and extract all Stage 1 data
 */
export const autoDetectStage1Data = (
    uploadedFiles: any[],
    extractedData: any
): DocumentDetectionResult => {
    // Detect mandatory documents
    const mandatoryDocuments = detectMandatoryDocuments(uploadedFiles);

    // Extract data
    const estimatedCost = extractEstimatedCost(extractedData);
    const similarWorks = extractSimilarWorkData(extractedData);
    const turnoverData = extractTurnoverData(extractedData);
    const bidCapacity = extractBidCapacityParams(extractedData);

    // If bid capacity A is not found, use maximum turnover from the last 5 years
    if (bidCapacity.A === 0) {
        const years = [turnoverData.fy1, turnoverData.fy2, turnoverData.fy3, turnoverData.fy4, turnoverData.fy5];
        bidCapacity.A = Math.max(...years);
    }

    // Calculate percentages for similar works
    if (estimatedCost > 0) {
        similarWorks.forEach(work => {
            work.percentage = (work.value / estimatedCost) * 100;
        });
    }

    // Set required turnover (20% of estimated cost as per new L1 rule)
    turnoverData.required = estimatedCost * 0.2; // 20% minimum

    const isAvailable = !!(extractedData?.equipment || extractedData?.manpower || extractedData?.machinery || extractedData?.equipmentAvailable === 'Yes');
    const equipmentManpower = {
        available: isAvailable,
        score: isAvailable ? 10 : 0
    };

    // Calculate detection confidence
    const documentsDetected = Object.values(mandatoryDocuments).filter(v => v).length;
    const dataFieldsExtracted = [
        estimatedCost > 0,
        similarWorks.some(w => w.value > 0),
        turnoverData.fy1 > 0,
        bidCapacity.A > 0
    ].filter(v => v).length;

    const detectionConfidence = ((documentsDetected / 7) * 50 + (dataFieldsExtracted / 4) * 50);

    // List missing documents
    const missingDocuments = Object.entries(mandatoryDocuments)
        .filter(([key, value]) => !value)
        .map(([key]) => key.replace(/([A-Z])/g, ' $1').trim());

    return {
        mandatoryDocuments,
        extractedData: {
            estimatedCost,
            similarWorks,
            turnoverData,
            bidCapacity,
            equipmentManpower,
            quotedAmount: parseFloat(extractedData?.quotedAmount) || 0
        },
        detectionConfidence,
        missingDocuments
    };
};

/**
 * Auto-fills Stage 1 form data based on detection results
 */
export const autoFillStage1Forms = (
    detectionResult: DocumentDetectionResult,
    setDocumentChecklist: (data: any) => void,
    setEstimatedCost: (value: number) => void,
    setSimilarWorks: (works: any[]) => void,
    setTurnoverData: (data: any) => void,
    setFormulaValues: (values: any) => void,
    setL1Scores: (scores: any) => void,
    setQuotedAmount?: (value: number) => void
) => {
    console.log('🔧 Auto-filling Stage 1 forms with:', detectionResult);

    // Auto-fill document checklist
    setDocumentChecklist({
        firmRegistration: detectionResult.mandatoryDocuments.firmRegistration,
        panCard: detectionResult.mandatoryDocuments.panCard,
        gstCertificate: detectionResult.mandatoryDocuments.gstCertificate,
        epfEsi: detectionResult.mandatoryDocuments.epfEsi,
        powerOfAttorney: detectionResult.mandatoryDocuments.powerOfAttorney,
        tenderFee: detectionResult.mandatoryDocuments.tenderFee,
        emd: detectionResult.mandatoryDocuments.emd
    });
    console.log('✅ Document checklist updated');

    // Auto-fill estimated cost
    if (detectionResult.extractedData.estimatedCost > 0) {
        setEstimatedCost(detectionResult.extractedData.estimatedCost);
        console.log('✅ Estimated cost updated:', detectionResult.extractedData.estimatedCost);
    }

    // Auto-fill similar works - ensure proper structure
    const similarWorksData = detectionResult.extractedData.similarWorks.map((work, idx) => ({
        value: work.value || 0,
        percentage: work.percentage || 0,
        description: work.description || `Work ${idx + 1}`
    }));

    if (similarWorksData.some(w => w.value > 0)) {
        setSimilarWorks(similarWorksData);
        console.log('✅ Similar works updated:', similarWorksData);
    }

    // Auto-fill turnover data - ensure proper structure
    const turnoverDataObj = {
        fy1: detectionResult.extractedData.turnoverData.fy1 || 0,
        fy2: detectionResult.extractedData.turnoverData.fy2 || 0,
        fy3: detectionResult.extractedData.turnoverData.fy3 || 0,
        fy4: detectionResult.extractedData.turnoverData.fy4 || 0,
        fy5: detectionResult.extractedData.turnoverData.fy5 || 0,
        average: detectionResult.extractedData.turnoverData.average || 0,
        required: detectionResult.extractedData.turnoverData.required || 0
    };

    if (turnoverDataObj.fy1 > 0) {
        setTurnoverData(turnoverDataObj);
        console.log('✅ Turnover data updated:', turnoverDataObj);
    }

    // Auto-fill bid capacity parameters - ensure proper structure
    const bidCapacityData = {
        A: detectionResult.extractedData.bidCapacity.A || 0,
        N: detectionResult.extractedData.bidCapacity.N || 0,
        B: detectionResult.extractedData.bidCapacity.B || 0
    };

    if (bidCapacityData.A > 0) {
        setFormulaValues(bidCapacityData);
        console.log('✅ Bid capacity updated:', bidCapacityData);
    }

    // Auto-fill L1 Scores (Equipment & Manpower)
    if (detectionResult.extractedData.equipmentManpower.score > 0) {
        setL1Scores((prev: any) => ({
            ...prev,
            equipmentManpower: detectionResult.extractedData.equipmentManpower.score
        }));
        console.log('✅ Equipment & manpower score updated:', detectionResult.extractedData.equipmentManpower.score);
    }

    // Auto-fill quoted amount (Financial Bid)
    if (setQuotedAmount && detectionResult.extractedData.quotedAmount > 0) {
        setQuotedAmount(detectionResult.extractedData.quotedAmount);
        console.log('✅ Quoted amount updated:', detectionResult.extractedData.quotedAmount);
    }

    console.log('🎉 All Stage 1 forms auto-filled successfully!');
};
