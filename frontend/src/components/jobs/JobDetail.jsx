// frontend/src/components/jobs/JobDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Badge, Row, Col, Alert, Modal } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { jobsAPI, matchesAPI } from '../../services/api';
import MatchBreakdown from '../matches/MatchBreakdown';
import ApplyModal from './ApplyModal';
import './JobDetail.css';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [job, setJob] = useState(null);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    fetchJobDetail();
  }, [id]);

  const fetchJobDetail = async () => {
    try {
      const [jobResponse, matchResponse] = await Promise.all([
        jobsAPI.getJob(id),
        user?.role === 'jobseeker' ? matchesAPI.getMatchDetail(id) : Promise.resolve({ data: null })
      ]);
      
      setJob(jobResponse.data.job);
      setMatch(matchResponse.data?.match);
    } catch (err) {
      setError('Failed to load job details');
      console.error('Error fetching job detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowApplyModal(true);
  };

  const handleApplicationSuccess = () => {
    setApplied(true);
    setShowApplyModal(false);
  };

  const formatSalary = (salaryRange) => {
    if (!salaryRange || !salaryRange.min) return 'Competitive';
    const { min, max, currency } = salaryRange;
    return `${currency} ${min.toLocaleString()}${max ? ` - ${max.toLocaleString()}` : '+'}`;
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <Alert variant="danger">
        {error || 'Job not found'}
      </Alert>
    );
  }

  return (
    <div className="job-detail">
      <Row>
        <Col lg={8}>
          <Card className="job-main-card">
            <Card.Body>
              <div className="job-header">
                <div className="job-title-section">
                  <h1>{job.title}</h1>
                  <h3 className="company-name">{job.company_name}</h3>
                  <div className="job-meta">
                    <Badge bg="info" className="me-2">{job.employment_type}</Badge>
                    {job.remote && <Badge bg="success" className="me-2">Remote</Badge>}
                    <span className="location">
                      📍 {job.location.city}, {job.location.state}
                    </span>
                  </div>
                </div>
                
                {match && (
                  <div className="match-score-large">
                    <div className="score-circle">
                      <span className="score-value">{match.overall_score}%</span>
                    </div>
                    <span className="score-label">Match Score</span>
                  </div>
                )}
              </div>

              <div className="job-details">
                <div className="detail-section">
                  <h4>Job Description</h4>
                  <div className="description-content" dangerouslySetInnerHTML={{ __html: job.description.replace(/\n/g, '<br>') }} />
                </div>

                <div className="detail-section">
                  <h4>Requirements</h4>
                  <div className="requirements">
                    <div className="requirement-group">
                      <h5>Required Skills</h5>
                      <div className="skills-list">
                        {job.required_skills.map((skill, index) => (
                          <Badge key={index} bg="primary" className="me-2 mb-2">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {job.preferred_skills.length > 0 && (
                      <div className="requirement-group">
                        <h5>Preferred Skills</h5>
                        <div className="skills-list">
                          {job.preferred_skills.map((skill, index) => (
                            <Badge key={index} bg="secondary" className="me-2 mb-2">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {job.required_experience > 0 && (
                      <div className="requirement-group">
                        <h5>Experience</h5>
                        <p>{job.required_experience}+ years required</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Salary & Benefits</h4>
                  <p className="salary">{formatSalary(job.salary_range)}</p>
                </div>
              </div>

              <div className="job-actions">
                {user?.role === 'jobseeker' && (
                  <>
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleApply}
                      disabled={applied}
                    >
                      {applied ? 'Applied' : 'Apply Now'}
                    </Button>
                    <Button variant="outline-secondary" size="lg" className="ms-2">
                      Save Job
                    </Button>
                  </>
                )}
                
                {user?.role === 'employer' && job.employer_id === user.id && (
                  <Button
                    variant="outline-primary"
                    onClick={() => navigate(`/jobs/${id}/edit`)}
                  >
                    Edit Job
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          {match && (
            <Card className="match-breakdown-card">
              <Card.Body>
                <MatchBreakdown match={match} explanations={match.explanations} />
              </Card.Body>
            </Card>
          )}
          
          <Card className="company-info-card">
            <Card.Body>
              <h4>About {job.company_name}</h4>
              <p>{job.company_description}</p>
              {job.company_website && (
                <Button variant="link" href={job.company_website} target="_blank">
                  Visit Website
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ApplyModal
        show={showApplyModal}
        onHide={() => setShowApplyModal(false)}
        job={job}
        onSuccess={handleApplicationSuccess}
      />
    </div>
  );
};

export default JobDetail;