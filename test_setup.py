#!/usr/bin/env python3
"""
Test script to verify the classroom detector setup
"""

import sys
import importlib

def test_import(module_name, package_name=None):
    """Test if a module can be imported"""
    try:
        importlib.import_module(module_name)
        print(f"✅ {package_name or module_name}")
        return True
    except ImportError as e:
        print(f"❌ {package_name or module_name}: {e}")
        return False

def main():
    print("🧪 Testing Classroom Detector Setup")
    print("=" * 40)
    
    # Test Python version
    python_version = sys.version_info
    if python_version.major >= 3 and python_version.minor >= 8:
        print(f"✅ Python {python_version.major}.{python_version.minor}.{python_version.micro}")
    else:
        print(f"❌ Python {python_version.major}.{python_version.minor}.{python_version.micro} (requires 3.8+)")
        return False
    
    print("\n📦 Testing Python Dependencies:")
    print("-" * 30)
    
    dependencies = [
        ("flask", "Flask"),
        ("flask_cors", "Flask-CORS"),
        ("flask_socketio", "Flask-SocketIO"),
        ("cv2", "OpenCV"),
        ("ultralytics", "Ultralytics (YOLO)"),
        ("numpy", "NumPy"),
        ("PIL", "Pillow"),
        ("sqlite3", "SQLite3"),
    ]
    
    all_good = True
    for module, name in dependencies:
        if not test_import(module, name):
            all_good = False
    
    print("\n🔧 Testing System Components:")
    print("-" * 30)
    
    # Test camera access
    try:
        import cv2
        cap = cv2.VideoCapture(0)
        if cap.isOpened():
            print("✅ Camera access available")
            cap.release()
        else:
            print("⚠️  Camera not accessible (this is normal if no camera is connected)")
    except Exception as e:
        print(f"⚠️  Camera test failed: {e}")
    
    # Test YOLO model download
    try:
        from ultralytics import YOLO
        model = YOLO('yolov8n.pt')
        print("✅ YOLO model loaded successfully")
    except Exception as e:
        print(f"⚠️  YOLO model test: {e}")
        print("   (Model will be downloaded automatically on first run)")
    
    print("\n" + "=" * 40)
    if all_good:
        print("🎉 Setup test completed successfully!")
        print("You can now run the application with: ./start.sh")
    else:
        print("❌ Some dependencies are missing.")
        print("Please run: pip install -r requirements.txt")
    
    return all_good

if __name__ == "__main__":
    main()
