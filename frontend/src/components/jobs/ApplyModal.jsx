// frontend/src/components/jobs/ApplyModal.jsx
import React, { useState } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import { jobsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ApplyModal = ({ show, onHide, job, onSuccess }) => {
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const applicationData = {
        cover_letter: coverLetter,
        resume_snapshot: user.resume_url
      };

      await jobsAPI.applyJob(job.id, applicationData);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Apply for {job.title}</Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Cover Letter</Form.Label>
            <Form.Control
              as="textarea"
              rows={6}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Tell us why you're interested in this position..."
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Resume</Form.Label>
            {user.resume_url ? (
              <div className="current-resume">
                <p>Current resume: <a href={user.resume_url} target="_blank" rel="noopener noreferrer">View Resume</a></p>
                <small className="text-muted">Upload a new resume to replace the current one</small>
              </div>
            ) : (
              <p className="text-warning">No resume uploaded. Please upload your resume.</p>
            )}
            
            <Form.Control
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="mt-2"
            />
          </Form.Group>

          <div className="application-summary">
            <h5>Application Summary</h5>
            <p><strong>Position:</strong> {job.title}</p>
            <p><strong>Company:</strong> {job.company_name}</p>
            <p><strong>Applicant:</strong> {user?.first_name} {user?.last_name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
          </div>
        </Form>
      </Modal.Body>
      
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={loading || (!user.resume_url && !resumeFile)}
        >
          {loading ? 'Submitting...' : 'Submit Application'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ApplyModal;