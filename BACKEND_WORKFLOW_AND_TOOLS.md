# Backend Workflow and Tools Documentation

## Overview
This document outlines the backend architecture, tools, and workflows for the TenderEase application. The backend is built using Python with FastAPI, ensuring high performance for PDF processing and data handling.

## Technology Stack & Tools

### Core Frameworks
- **Language**: Python 3.x
- **Web Framework**: [FastAPI](https://fastapi.tiangolo.com/) - High-performance web framework for building APIs.
- **Server**: Uvicorn - ASGI web server implementation.

### Database
- **System**: MySQL (Local Instance)
- **Library**: `pymysql`
- **Schema**: Tables for `users`, `documents`, `tender_drafts`, `comparisons`, `evaluations`, `audit_logs`, `approvals`, `bid_evaluation_flows`.

### PDF Processing
- **Parsing/Extraction**:
  - `PyPDF2`: Basic text extraction and page counting.
  - `pdfplumber`: Advanced text extraction, useful for tables.
  - `pdf2image` + `pytesseract`: Optical Character Recognition (OCR) for scanned documents.
  - `OpenCV` (`cv2`) + `numpy`: Image pre-processing (denoising, thresholding) to improve OCR accuracy.
- **Generation**:
  - `FPDF2`: Programmatic PDF generation for Reports and RFPs.

### AI & Logic
- **AI Service**: OpenRouter API (accessing models like Google Gemini or OpenAI GPT).
- **Logic**: Hybrid approach combining Rule-Based Regex (for deterministic validation of GST, PAN, etc.) and LLM-based evaluation for subjective analysis.

### Utilities
- **Environment**: `python-dotenv` for managing configuration.
- **Email**: `smtplib` for sending notifications via SMTP.
- **CORS**: `fastapi.middleware.cors` for handling cross-origin requests from the React frontend.

---

## Workflow Diagrams

### 1. Vendor Document Comparison Flow
**Endpoint**: `/api/compare-vendors`

This workflow handles the bulk upload of vendor documents, intelligently sorts them, extracts content (using OCR if needed), validates them against mandatory criteria, and scores them to pick a winner.

```mermaid
graph TD
    A[Frontend Upload] -->|Vendor Files| B(FastAPI Backend)
    B --> C{Group Files by Vendor}
    
    subgraph Extraction Phase
    C -->|Vendor 1| D[Extract Text]
    C -->|Vendor 2| D
    D --> E{Is Text Sparse?}
    E -- Yes --> F[Run OCR\nTesseract + OpenCV]
    E -- No --> G[Use PyPDF2/Plumber]
    end
    
    subgraph Analysis Phase
    F --> H[Identify Document Types]
    G --> H
    H -->|Regex Patterns| I[Extract Key Data\nGST, PAN, MSME]
    I --> J[Validate Mandatory Docs]
    end
    
    subgraph Scoring
    J --> K[Calculate Scores]
    K --> L[Eligibility 30pts]
    K --> M[Quantity 40pts]
    K --> N[Variety 20pts]
    K --> O[Quality 10pts]
    end
    
    O --> P{Compare Scores}
    P --> Q[Select BEST VENDOR]
    Q --> R[Log to Audit Trail]
    R --> S[Return JSON Result]
```

### 2. Tender Document Generation Flow
**Endpoint**: `/api/generate-rfp-pdf`

This workflow generates a professional Request for Proposal (RFP) PDF based on user inputs and templates.

```mermaid
sequenceDiagram
    participant User as Frontend User
    participant API as FastAPI Server
    participant Templater as Template Engine
    participant PDF as FPDF Generator
    
    User->>API: POST /generate-rfp-pdf (Form Data)
    API->>Templater: Load .txt Templates
    Templater->>Templater: Replace Placeholders\n[Name], [Date], [Cost]
    
    API->>PDF: Initialize PDF Builder
    
    loop Content Generation
        API->>PDF: Check "Selected Forms" (3A, 3B...)
        alt Form Selected
            PDF->>PDF: Render Form Section
        else Form Not Selected
            PDF->>PDF: Skip Section
        end
    end
    
    PDF->>PDF: Generate Dynamic Table of Contents
    PDF->>PDF: Render "Notice Inviting RFP"
    PDF->>PDF: Finalize & Save File
    
    PDF-->>API: File Path
    API-->>User: Download PDF Stream
```

### 3. Bid Evaluation & Approval Architecture
**Endpoints**: `/api/bid-evaluation-flows`, `/api/evaluations/*`

This shows how Officer evaluations flow through the system to Admin approval.

```mermaid
graph LR
    subgraph Officer Actions
    Officer[Officer User] -->|Input Data| EvalUI[Evaluation Form]
    EvalUI -->|POST| API[Backend API]
    end
    
    subgraph Backend Processing
    API -->|Insert| DB[(MySQL Database)]
    DB -->|Trigger| Status[Status: 'Pending']
    end
    
    subgraph Admin Actions
    Admin[Admin User] -->|View| Dash[Dashboard]
    Dash -->|Fetch Pending| API
    Admin -->|Approve/Reject| ApprovalAPI[Approval Endpoint]
    ApprovalAPI -->|Update| DB
    end
    
    subgraph Notifications
    ApprovalAPI -->|Send| SMTP[SMTP Email Server]
    SMTP -->|Notify| Officer
    end
```

---

## Backend Workflow Details

### 1. Vendor Document Comparison Flow details
1.  **Upload**: Frontend sends multiple PDF files (e.g., `vendor1_gst.pdf`, `vendor2_msme.pdf`).
2.  **Grouping**: Backend groups files by vendor name based on filename patterns.
3.  **Extraction**:
    *   Attempts `PyPDF2` (Fast).
    *   Falls back to `pdfplumber` (Better for layout).
    *   Falls back to `OCR` (Tesseract + OpenCV) if text is sparse (scanned docs).
4.  **Evaluation (Per Vendor)**:
    *   **Identification**: Regex patterns identify document types (GST, PAN, MSME, Experience, etc.).
    *   **Data Extraction**: Regex extracts key IDs (GSTIN, PAN numbers).
    *   **Validation**: Checks if mandatory documents (e.g., GST) are present and valid.
5.  **Scoring**:
    *   **Eligibility (30pts)**: Pass/Fail based on mandatory docs.
    *   **Quantity (40pts)**: Rewards submission of more relevant documents.
    *   **Variety (20pts)**: Rewards diverse document types.
    *   **Quality (10pts)**: Rewards readability and content quality.
6.  **Selection**: The highest-scoring vendor is marked "SELECTED".
7.  **Audit**: Results are logged to `audit_trail.json` (and likely DB).
8.  **Response**: JSON result returned to frontend for visualization.

### 2. Tender Document Generation Flow Details
1.  **Input**: Frontend sends a JSON object with form data (Work Name, Cost, Dates, Selected Forms).
2.  **Template Processing**:
    *   Loads raw text templates from `src/data/txt`.
    *   Replaces placeholders (e.g., `[Name of Work]`, `[Date]`) with form data.
3.  **Structure Generation**:
    *   Dynamic Table of Contents (TOC) based on active sections.
    *   Conditionally includes sections (e.g., only specific Forms 3A, 3B if selected).
    *   Adds "NOTICE INVITING RFP" and "DATA SHEET" sections.
4.  **PDF Rendering**: `FPDF` draws the content, tables, headers, and footers page by page.
5.  **Output**: Returns the generated PDF file to the user.

### 3. Bid Evaluation Flow Details
1.  **Creation**: Officers input bidder details and offer amounts. Matches are saved to `bid_evaluation_flows`.
2.  **Approvals**:
    *   Evaluations can be submitted for approval (`submit_for_approval`).
    *   Admins review pending approvals (`get_pending_approvals`).
    *   Admins Approve/Reject, triggering email notifications via SMTP.

## Directory Structure (Backend)
```
backend_api.py              # Main FastAPI application entry point
mysql_service.py            # Database service class for MySQL operations
pdf_generator_analyzer.py   # Logic for generating RFPs and analyzing PDFs
requirements.txt            # Python dependencies
uploads/                    # Temporary storage for uploaded files
src/data/txt/               # Text templates for PDF generation
audit_trail.json            # Local file-based audit log (backup/legacy)
```

## Running the Backend
1.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```
2.  **Start Server**:
    ```bash
    uvicorn backend_api:app --reload
    ```
    *   Runs on `http://127.0.0.1:8000`.
    *   Swagger UI available at `http://127.0.0.1:8000/docs`.
