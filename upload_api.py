"""
Local File Upload Handler
Stores files locally and saves metadata to MySQL database
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
import uuid
from pathlib import Path
from mysql_service import db
from datetime import datetime

app = FastAPI(title="Local File Upload API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@app.post("/api/upload-document")
async def upload_document(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    document_type: str = Form(...)
):
    """
    Upload document to local storage and save metadata to MySQL
    """
    try:
        # Generate unique filename
        file_extension = Path(file.filename).suffix
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = UPLOAD_DIR / unique_filename
        
        # Save file locally
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        # Get file size
        file_size = len(content)
        
        # Save to MySQL database
        doc_id = db.insert_document(
            user_id=user_id,
            filename=file.filename,
            document_type=document_type,
            file_key=unique_filename,  # Store the unique filename as key
            file_size=file_size
        )
        
        # Log audit trail
        db.insert_audit_log(
            user_id=user_id,
            action_type='document_upload',
            document_id=doc_id,
            details={
                'filename': file.filename,
                'document_type': document_type,
                'file_size': file_size,
                'timestamp': datetime.now().isoformat()
            }
        )
        
        return JSONResponse(content={
            "success": True,
            "document_id": doc_id,
            "filename": file.filename,
            "file_key": unique_filename,
            "file_size": file_size,
            "message": "Document uploaded successfully"
        })
        
    except Exception as e:
        print(f"❌ Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/save-analysis")
async def save_analysis(
    document_id: str = Form(...),
    user_id: str = Form(...),
    summary: str = Form(...),
    key_points: str = Form(...),  # JSON string
    extracted_data: str = Form(...),  # JSON string
    compliance_score: int = Form(...)
):
    """
    Save document analysis to MySQL
    """
    try:
        import json
        
        analysis_id = db.insert_analysis(
            document_id=document_id,
            user_id=user_id,
            extracted_data=json.loads(extracted_data),
            key_points=json.loads(key_points),
            summary=summary,
            compliance_score=compliance_score
        )
        
        return JSONResponse(content={
            "success": True,
            "analysis_id": analysis_id,
            "message": "Analysis saved successfully"
        })
        
    except Exception as e:
        print(f"❌ Analysis save error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/documents")
async def get_documents(user_id: str = None):
    """
    Get all documents, optionally filtered by user
    """
    try:
        documents = db.get_documents(user_id)
        return JSONResponse(content={
            "success": True,
            "documents": documents
        })
    except Exception as e:
        print(f"❌ Get documents error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/audit-logs")
async def get_audit_logs(user_id: str = None, limit: int = 100):
    """
    Get audit logs
    """
    try:
        logs = db.get_audit_logs(user_id, limit)
        return JSONResponse(content={
            "success": True,
            "logs": logs
        })
    except Exception as e:
        print(f"❌ Get audit logs error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*60)
    print("🚀 Starting Local File Upload API")
    print("="*60)
    print("📍 Server: http://localhost:8001")
    print("📖 Docs: http://localhost:8001/docs")
    print("📁 Upload directory: ./uploads")
    print("="*60 + "\n")
    
    uvicorn.run(app, host="127.0.0.1", port=8001)
