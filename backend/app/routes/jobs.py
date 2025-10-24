# backend/app/routes/jobs.py (updated)
from app.services.local_storage_service import LocalStorageService

@jobs_bp.route('/upload-company-logo', methods=['POST'])
@jwt_required()
def upload_company_logo():
    user_id = get_jwt_identity()
    user = User.objects(id=user_id).first()
    
    if not user or user.role != 'employer':
        return jsonify({'error': 'Only employers can upload logos'}), 403
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # Upload to local storage
    storage = LocalStorageService()
    logo_url, error = storage.upload_file(
        file, 
        folder='logos', 
        file_type='image',
        max_size=2*1024*1024  # 2MB for logos
    )
    
    if error:
        return jsonify({'error': error}), 400
    
    if logo_url:
        # Update user's company logo
        user.company_logo = logo_url
        user.save()
        
        return jsonify({
            'message': 'Company logo uploaded successfully',
            'company_logo': logo_url
        })
    else:
        return jsonify({'error': 'Failed to upload logo'}), 500