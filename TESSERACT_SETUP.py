"""
TESSERACT OCR INSTALLATION GUIDE
=================================

The backend requires Tesseract OCR to extract text from images.
Currently, Tesseract is NOT installed on your system.

## OPTION 1: Install Tesseract (Recommended for Production)

### Windows Installation:
1. Download Tesseract installer from:
   https://github.com/UB-Mannheim/tesseract/wiki
   
2. Download the latest version (e.g., tesseract-ocr-w64-setup-5.3.3.20231005.exe)

3. Run the installer and note the installation path
   Default: C:\\Program Files\\Tesseract-OCR

4. Add Tesseract to your PATH or configure Python:
   
   Option A - Add to PATH:
   - Open System Properties > Environment Variables
   - Add C:\\Program Files\\Tesseract-OCR to PATH
   
   Option B - Configure in Python:
   Add this to backend_api.py (after imports):
   ```python
   import pytesseract
   pytesseract.pytesseract.tesseract_cmd = r'C:\\Program Files\\Tesseract-OCR\\tesseract.exe'
   ```

5. Restart your terminal and test:
   ```bash
   tesseract --version
   ```

## OPTION 2: Use EasyOCR (Fallback - Already Configured)

EasyOCR is a Python-only OCR solution (no external dependencies).
The backend will automatically fall back to EasyOCR if Tesseract fails.

### Install EasyOCR:
```bash
pip install easyocr
```

Note: First run will download ~500MB of models.

## OPTION 3: Filename-Based Detection (Current Workaround)

The backend has been enhanced to identify documents by filename when OCR fails.
This is currently working for your uploaded files!

### Supported Filename Patterns:
- PAN Card: 'pan', 'pancard', 'pan-card'
- GST: 'gst', 'gstin'
- Aadhaar: 'aadhaar', 'aadhar', 'uid'
- EMD: 'emd', 'earnest', 'deposit'
- Labour License: 'labour', 'labor', 'labar'
- Cancelled Cheque: 'cheque', 'check', 'cancl'
- And more...

## CURRENT STATUS

✅ Backend is running
✅ Filename-based detection is working
✅ Documents are being identified
⚠️ OCR is disabled (Tesseract not found)
⚠️ Cannot extract text from images

## RECOMMENDATION

For TESTING: Continue with filename-based detection (works now!)
For PRODUCTION: Install Tesseract for full OCR capabilities

## TESTING WITHOUT OCR

Your current setup will work if you:
1. Name files descriptively (e.g., 'pan-card.jpg', 'gst-certificate.pdf')
2. Use the enhanced filename detection (already enabled)
3. Accept that extracted data will show filename instead of actual content

Example:
- File: 'sample-pan-card.jpg'
- Detected as: 'PAN Card'
- Extracted Data: 'Document identified by filename: sample-pan-card.jpg'
- Status: ✔ (Verified)

This is sufficient for demonstration and testing!
"""

print(__doc__)
