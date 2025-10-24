# backend/app/services/local_storage_service.py
import os
import uuid
from werkzeug.utils import secure_filename
from PIL import Image
import magic
from config import Config

class LocalStorageService:
    def __init__(self):
        self.upload_folder = Config.UPLOAD_FOLDER
        self.allowed_extensions = {
            'resume': {'pdf', 'doc', 'docx'},
            'image': {'png', 'jpg', 'jpeg', 'gif', 'webp'},
            'document': {'pdf', 'txt', 'doc', 'docx', 'xls', 'xlsx'}
        }
        
        # Create upload folders
        self.create_upload_folders()
    
    def create_upload_folders(self):
        """Create necessary upload folders"""
        folders = [
            'resumes',
            'logos',
            'profiles',
            'chat_attachments',
            'temp'
        ]
        
        for folder in folders:
            folder_path = os.path.join(self.upload_folder, folder)
            os.makedirs(folder_path, exist_ok=True)
    
    def is_allowed_file(self, filename, file_type='document'):
        """Check if file extension is allowed"""
        if '.' not in filename:
            return False
        
        ext = filename.rsplit('.', 1)[1].lower()
        return ext in self.allowed_extensions.get(file_type, set())
    
    def get_file_type(self, filename):
        """Determine file type from extension"""
        if '.' not in filename:
            return 'unknown'
        
        ext = filename.rsplit('.', 1)[1].lower()
        
        if ext in self.allowed_extensions['resume']:
            return 'resume'
        elif ext in self.allowed_extensions['image']:
            return 'image'
        elif ext in self.allowed_extensions['document']:
            return 'document'
        else:
            return 'unknown'
    
    def generate_unique_filename(self, filename, prefix=''):
        """Generate unique filename"""
        ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
        unique_id = str(uuid.uuid4())[:8]
        
        if prefix:
            return f"{prefix}_{unique_id}.{ext}"
        else:
            return f"{unique_id}.{ext}"
    
    def upload_file(self, file, folder='uploads', file_type='document', max_size=16*1024*1024):
        """Upload file locally with validation"""
        try:
            # Validate file
            if not file or file.filename == '':
                return None, "No file provided"
            
            # Check file size
            file.seek(0, os.SEEK_END)
            file_size = file.tell()
            file.seek(0)
            
            if file_size > max_size:
                return None, f"File too large. Max size: {max_size//(1024*1024)}MB"
            
            # Validate file type
            if not self.is_allowed_file(file.filename, file_type):
                return None, f"File type not allowed for {file_type}"
            
            # Generate unique filename
            filename = secure_filename(file.filename)
            unique_filename = self.generate_unique_filename(filename, folder)
            
            # Create folder path
            folder_path = os.path.join(self.upload_folder, folder)
            os.makedirs(folder_path, exist_ok=True)
            
            # Save file
            file_path = os.path.join(folder_path, unique_filename)
            file.save(file_path)
            
            # Process image if needed
            if file_type == 'image':
                self.process_image(file_path)
            
            # Return URL
            url = f"/uploads/{folder}/{unique_filename}"
            return url, None
            
        except Exception as e:
            print(f"Upload error: {e}")
            return None, f"Upload failed: {str(e)}"
    
    def process_image(self, file_path):
        """Process uploaded images (resize, optimize)"""
        try:
            with Image.open(file_path) as img:
                # Convert to RGB if necessary
                if img.mode in ('RGBA', 'P'):
                    img = img.convert('RGB')
                
                # Resize large images
                max_size = (1200, 1200)
                img.thumbnail(max_size, Image.Resampling.LANCZOS)
                
                # Save optimized image
                img.save(file_path, 'JPEG', quality=85, optimize=True)
                
        except Exception as e:
            print(f"Image processing error: {e}")
    
    def delete_file(self, url):
        """Delete local file"""
        try:
            if "/uploads/" in url:
                file_path = url.split("/uploads/")[-1]
                full_path = os.path.join(self.upload_folder, file_path)
                
                if os.path.exists(full_path):
                    os.remove(full_path)
                    return True
            return False
        except Exception as e:
            print(f"Delete error: {e}")
            return False
    
    def get_file_info(self, url):
        """Get file information"""
        try:
            if "/uploads/" in url:
                file_path = url.split("/uploads/")[-1]
                full_path = os.path.join(self.upload_folder, file_path)
                
                if os.path.exists(full_path):
                    stat = os.stat(full_path)
                    mime_type = magic.from_file(full_path, mime=True)
                    
                    return {
                        'size': stat.st_size,
                        'type': mime_type,
                        'modified': stat.st_mtime,
                        'name': os.path.basename(full_path)
                    }
            return None
        except Exception as e:
            print(f"File info error: {e}")
            return None
    
    def cleanup_temp_files(self, max_age_hours=24):
        """Clean up temporary files older than specified hours"""
        try:
            temp_folder = os.path.join(self.upload_folder, 'temp')
            current_time = os.time()
            
            for filename in os.listdir(temp_folder):
                file_path = os.path.join(temp_folder, filename)
                file_age = current_time - os.path.getmtime(file_path)
                
                if file_age > max_age_hours * 3600:
                    os.remove(file_path)
                    print(f"Cleaned up temp file: {filename}")
                    
        except Exception as e:
            print(f"Cleanup error: {e}")