"""
Auto-Integration Script for Normal Evaluation Backend
Automatically replaces mock data with real AI backend integration
"""

import re
import os

def integrate_backend():
    """Replace mock data generation with real backend API integration"""
    
    file_path = r'src\pages\Evaluation.tsx'
    
    if not os.path.exists(file_path):
        print(f"❌ Error: File not found at {file_path}")
        return False
    
    print(f"📖 Reading {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find the start of the mock data block
    start_marker = "// 3. AI Document Verification Logic (Step 4)"
    end_marker = "setCurrentDocResults(mockDocResults);"
    
    # New code to insert
    new_code = """      // 3. Map Backend AI Results to Frontend Structure
      const mockDocResults: ExtractedDocDetails[] = backendResult.evaluationTable.map((item: any) => {
        const isVerified = item.status === '✔';
        return {
          docName: item.document,
          fileName: 'uploaded_document.pdf',
          extracted: isVerified,
          verified: isVerified,
          remarks: isVerified ? 'AI Verified' : (item.extractedData || 'Verification Failed'),
          details: isVerified ? {
            'Extracted Information': item.extractedData,
            'Verification Status': 'Valid & Authentic'
          } : undefined
        };
      });

      setCurrentDocResults(mockDocResults);"""
    
    # Find the positions
    start_pos = content.find(start_marker)
    if start_pos == -1:
        print(f"❌ Error: Could not find start marker: {start_marker}")
        return False
    
    # Find the end position (including the setCurrentDocResults line)
    end_pos = content.find(end_marker, start_pos)
    if end_pos == -1:
        print(f"❌ Error: Could not find end marker: {end_marker}")
        return False
    
    # Include the full line
    end_pos = end_pos + len(end_marker)
    
    # Extract the section to be replaced
    old_section = content[start_pos:end_pos]
    print(f"\n📊 Found mock data block:")
    print(f"   Start: Line ~{content[:start_pos].count(chr(10)) + 1}")
    print(f"   End: Line ~{content[:end_pos].count(chr(10)) + 1}")
    print(f"   Size: {len(old_section)} characters")
    
    # Replace the section
    new_content = content[:start_pos] + new_code + content[end_pos:]
    
    # Backup original file
    backup_path = file_path + '.backup'
    print(f"\n💾 Creating backup at {backup_path}...")
    with open(backup_path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    # Write new content
    print(f"✍️  Writing updated content to {file_path}...")
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    
    print(f"\n✅ SUCCESS! Backend integration completed!")
    print(f"\n📝 Changes made:")
    print(f"   - Removed {len(old_section)} characters of mock data")
    print(f"   - Added {len(new_code)} characters of real backend integration")
    print(f"   - Net change: {len(new_code) - len(old_section):+d} characters")
    
    print(f"\n🔄 Next steps:")
    print(f"   1. Start backend: python backend_api.py")
    print(f"   2. Start frontend: npm run dev")
    print(f"   3. Test Normal Evaluation with real documents")
    
    return True

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 NORMAL EVALUATION - BACKEND AUTO-INTEGRATION")
    print("=" * 60)
    print()
    
    success = integrate_backend()
    
    if success:
        print("\n" + "=" * 60)
        print("✅ INTEGRATION COMPLETE!")
        print("=" * 60)
    else:
        print("\n" + "=" * 60)
        print("❌ INTEGRATION FAILED - Check errors above")
        print("=" * 60)
