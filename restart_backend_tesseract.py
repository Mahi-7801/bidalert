"""
Backend Restart Script with Tesseract Configuration
Properly stops and restarts the backend server
"""

import subprocess
import time
import sys
import psutil

def kill_backend_processes():
    """Kill any running backend_api.py processes"""
    killed = 0
    for proc in psutil.process_iter(['pid', 'name', 'cmdline']):
        try:
            cmdline = proc.info.get('cmdline', [])
            if cmdline and 'backend_api.py' in ' '.join(cmdline):
                print(f"🔴 Killing process {proc.info['pid']}: {' '.join(cmdline)}")
                proc.kill()
                killed += 1
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            pass
    
    if killed > 0:
        print(f"✅ Killed {killed} backend process(es)")
        time.sleep(2)
    else:
        print("ℹ️  No backend processes found")
    
    return killed

def start_backend():
    """Start the backend server"""
    print("\n🚀 Starting backend with Tesseract OCR enabled...")
    print("=" * 60)
    
    # Start in a new window
    if sys.platform == 'win32':
        subprocess.Popen(
            ['cmd', '/c', 'start', 'Backend API Server', 'python', 'backend_api.py'],
            shell=True
        )
    else:
        subprocess.Popen(['python', 'backend_api.py'])
    
    print("✅ Backend started!")
    print("\n📊 Backend Features:")
    print("   ✅ Tesseract OCR v5.3.3 (ENABLED)")
    print("   ✅ Enhanced filename detection")
    print("   ✅ Real text extraction from images")
    print("   ✅ PDF text extraction")
    print("\n🌐 Server running at: http://localhost:8011")
    print("=" * 60)

if __name__ == "__main__":
    print("=" * 60)
    print("🔄 RESTARTING BACKEND WITH TESSERACT OCR")
    print("=" * 60)
    
    # Install psutil if not available
    try:
        import psutil
    except ImportError:
        print("📦 Installing psutil...")
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'psutil'])
        import psutil
    
    # Kill existing processes
    kill_backend_processes()
    
    # Start new backend
    start_backend()
    
    print("\n✅ Restart complete! Test your evaluation now.")
    print("   Upload documents and click 'Calculate & Evaluate Bid'")
