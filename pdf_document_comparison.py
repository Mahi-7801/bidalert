"""
PDF Document Comparison using Google Gemini API
Extracts text from PDFs and compares vendor documents
"""

import os
import sys
import json
from pathlib import Path
from google import genai
from google.genai import types
from PyPDF2 import PdfReader
from typing import List, Dict, Any

# Configure Gemini API
GEMINI_API_KEY = "AIzaSyA8VosohBZXZNPAc4hOmJN-iUWgUfeWZuw"
client = genai.Client(api_key=GEMINI_API_KEY)

def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract text from PDF file"""
    try:
        reader = PdfReader(pdf_path)
        text = ""
        
        print(f"📄 Reading PDF: {os.path.basename(pdf_path)}")
        print(f"   Pages: {len(reader.pages)}")
        
        for page_num, page in enumerate(reader.pages, 1):
            page_text = page.extract_text()
            if page_text:
                text += f"\n--- Page {page_num} ---\n{page_text}"
        
        print(f"   ✅ Extracted {len(text)} characters")
        return text
    except Exception as e:
        print(f"   ❌ Error reading PDF: {e}")
        return ""

def compare_vendor_documents(vendor_name: str, documents: List[Dict[str, str]]) -> Dict[str, Any]:
    """
    Compare vendor documents using Gemini API
    
    Args:
        vendor_name: Name of the vendor
        documents: List of dicts with 'filename' and 'content' keys
    
    Returns:
        Evaluation result as dict
    """
    
    # Combine all document content
    combined_content = "\n\n".join([
        f"FILENAME: {doc['filename']}\nCONTENT:\n{doc['content']}\n-------------------"
        for doc in documents
    ])
    
    # System prompt for vendor evaluation
    system_prompt = """You are an AI-based Vendor Document Evaluation & Bid Qualification Engine.

Analyze the vendor documents and generate a detailed evaluation report.

For each document:
1. Identify the document type (MSME Certificate, GST Certificate, PAN Card, etc.)
2. Extract key data (registration numbers, dates, company names, etc.)
3. Validate if the document is valid/invalid/missing

Generate a JSON response with this structure:
{
  "evaluationTable": [
    {"document": "MSME Certificate", "extractedData": "UDYAM12345", "status": "✔"},
    {"document": "GST Certificate", "extractedData": "29XXXXX", "status": "✔"},
    ...
  ],
  "finalStatus": "SELECTED" or "NOT SELECTED",
  "remarks": "Detailed remarks explaining the decision",
  "report": {
    "selected": {
      "vendorName": "...",
      "justification": "...",
      "strengths": ["...", "..."]
    }
    OR
    "notSelected": {
      "vendorName": "...",
      "rejectionReason": "...",
      "missingDocuments": ["...", "..."],
      "invalidDocuments": [{"document": "...", "issue": "..."}],
      "complianceIssues": ["...", "..."]
    }
  }
}

Be specific and detailed in your evaluation."""
    
    user_prompt = f"Vendor Name: {vendor_name}\n\nDocuments:\n{combined_content}"
    
    print(f"\n🤖 Evaluating vendor: {vendor_name}")
    print(f"   Documents: {len(documents)}")
    print(f"   Content length: {len(combined_content)} characters")
    
    try:
        # Use Gemini 2.0 Flash for fast processing
        response = client.models.generate_content(
            model='gemini-2.0-flash-exp',
            contents=[system_prompt, user_prompt]
        )
        
        # Extract JSON from response
        response_text = response.text
        
        # Clean markdown code blocks if present
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
        
        result = json.loads(response_text)
        
        print(f"   ✅ Evaluation completed")
        print(f"   Status: {result.get('finalStatus', 'UNKNOWN')}")
        
        return result
        
    except Exception as e:
        print(f"   ❌ Evaluation failed: {e}")
        return {
            "evaluationTable": [],
            "finalStatus": "ERROR",
            "remarks": f"Evaluation failed: {str(e)}",
            "report": {}
        }

def process_vendor_folder(vendor_folder: str) -> Dict[str, Any]:
    """
    Process all PDFs in a vendor folder
    
    Args:
        vendor_folder: Path to folder containing vendor PDFs
    
    Returns:
        Evaluation result
    """
    vendor_name = os.path.basename(vendor_folder)
    documents = []
    
    print(f"\n{'='*60}")
    print(f"📁 Processing Vendor: {vendor_name}")
    print(f"{'='*60}")
    
    # Find all PDF files in the folder
    pdf_files = list(Path(vendor_folder).glob("*.pdf"))
    
    if not pdf_files:
        print(f"⚠️  No PDF files found in {vendor_folder}")
        return None
    
    # Extract text from each PDF
    for pdf_file in pdf_files:
        content = extract_text_from_pdf(str(pdf_file))
        if content:
            documents.append({
                "filename": pdf_file.name,
                "content": content
            })
    
    if not documents:
        print(f"⚠️  No text extracted from PDFs")
        return None
    
    # Evaluate vendor documents
    result = compare_vendor_documents(vendor_name, documents)
    
    return result

def main():
    """Main function"""
    print("=" * 60)
    print("PDF Document Comparison - Gemini API")
    print("=" * 60)
    
    # Check if vendor folders are provided as arguments
    if len(sys.argv) < 2:
        print("\nUsage: python pdf_document_comparison.py <vendor_folder1> [vendor_folder2] ...")
        print("\nExample:")
        print("  python pdf_document_comparison.py ./vendors/mahi ./vendors/bujji")
        sys.exit(1)
    
    vendor_folders = sys.argv[1:]
    results = []
    
    # Process each vendor folder
    for vendor_folder in vendor_folders:
        if not os.path.isdir(vendor_folder):
            print(f"\n⚠️  Folder not found: {vendor_folder}")
            continue
        
        result = process_vendor_folder(vendor_folder)
        if result:
            results.append(result)
    
    # Print summary
    print(f"\n{'='*60}")
    print("📊 COMPARISON SUMMARY")
    print(f"{'='*60}")
    
    selected_count = sum(1 for r in results if r.get('finalStatus') == 'SELECTED')
    rejected_count = sum(1 for r in results if r.get('finalStatus') == 'NOT SELECTED')
    
    print(f"\nTotal Vendors: {len(results)}")
    print(f"✅ Selected: {selected_count}")
    print(f"❌ Not Selected: {rejected_count}")
    
    # Print detailed results
    for i, result in enumerate(results, 1):
        print(f"\n{'-'*60}")
        print(f"Vendor {i}: {result.get('report', {}).get('selected', {}).get('vendorName') or result.get('report', {}).get('notSelected', {}).get('vendorName', 'Unknown')}")
        print(f"Status: {result.get('finalStatus')}")
        print(f"Remarks: {result.get('remarks', 'N/A')[:200]}...")
    
    # Save results to JSON file
    output_file = "vendor_comparison_results.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    
    print(f"\n💾 Results saved to: {output_file}")
    print(f"\n{'='*60}")

if __name__ == "__main__":
    main()
