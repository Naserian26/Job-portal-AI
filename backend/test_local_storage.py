# backend/test_local_storage.py
from app.services.local_storage_service import LocalStorageService
from werkzeug.datastructures import FileStorage
from io import BytesIO
import os

def test_local_storage():
    print("🧪 Testing Local Storage Service...")
    
    storage = LocalStorageService()
    
    # Test 1: Create a test file
    test_content = b"This is a test resume file"
    test_file = FileStorage(
        stream=BytesIO(test_content),
        filename="test_resume.pdf",
        content_type="application/pdf"
    )
    
    # Test upload
    url, error = storage.upload_file(test_file, folder='resumes', file_type='resume')
    
    if url:
        print(f"✅ Upload successful: {url}")
        
        # Test file info
        info = storage.get_file_info(url)
        if info:
            print(f"📄 File info: {info}")
        
        # Test delete
        if storage.delete_file(url):
            print("✅ Delete successful")
        else:
            print("❌ Delete failed")
    else:
        print(f"❌ Upload failed: {error}")
    
    # Test 2: Test image processing
    try:
        from PIL import Image
        
        # Create a test image
        img = Image.new('RGB', (100, 100), color='red')
        img_bytes = BytesIO()
        img.save(img_bytes, format='JPEG')
        img_bytes.seek(0)
        
        test_image = FileStorage(
            stream=img_bytes,
            filename="test_image.jpg",
            content_type="image/jpeg"
        )
        
        img_url, img_error = storage.upload_file(test_image, folder='profiles', file_type='image')
        
        if img_url:
            print(f"✅ Image upload successful: {img_url}")
            storage.delete_file(img_url)
        else:
            print(f"❌ Image upload failed: {img_error}")
            
    except ImportError:
        print("⚠️  PIL not installed - skipping image test")
    
    print("🎉 Local storage test complete!")

if __name__ == "__main__":
    test_local_storage()