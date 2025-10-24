// frontend/src/components/auth/ProfileWizard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Card, ProgressBar, Alert, Container, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import './ProfileWizard.css';

const ProfileWizard = () => {
  const [step, setStep] = useState(1);
  const [profileData, setProfileData] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        phone: user.phone || '',
        location: user.location || {},
        skills: user.skills || [],
        experienceYears: user.experience_years || 0,
        education: user.education || {},
        portfolioLinks: user.portfolio_links || [],
        salaryRange: user.salary_range || {},
        companyName: user.company_name || '',
        companyDescription: user.company_description || '',
        companyWebsite: user.company_website || '',
        companySize: user.company_size || '',
        industry: user.industry || ''
      });
    }
  }, [user]);

  const totalSteps = user?.role === 'employer' ? 3 : 4;
  const progressPercentage = (step / totalSteps) * 100;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLocationChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value
      }
    }));
  };

  const handleSkillsChange = (e) => {
    const skills = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill);
    setProfileData(prev => ({
      ...prev,
      skills
    }));
  };

  const handleEducationChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      education: {
        ...prev.education,
        [field]: value
      }
    }));
  };

  const handleSalaryRangeChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      salaryRange: {
        ...prev.salaryRange,
        [field]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < totalSteps) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    setError('');

    const result = await updateProfile(profileData);
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="wizard-step">
            <h4>Basic Information</h4>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={profileData.firstName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={profileData.lastName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control
                type="tel"
                name="phone"
                value={profileData.phone}
                onChange={handleChange}
              />
            </Form.Group>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    value={profileData.location?.city || ''}
                    onChange={(e) => handleLocationChange('city', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    value={profileData.location?.state || ''}
                    onChange={(e) => handleLocationChange('state', e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Country</Form.Label>
                  <Form.Control
                    type="text"
                    value={profileData.location?.country || ''}
                    onChange={(e) => handleLocationChange('country', e.target.value)}
                  />
                </Form.Group>
              </Col>
            </Row>
          </div>
        );

      case 2:
        if (user?.role === 'employer') {
          return (
            <div className="wizard-step">
              <h4>Company Information</h4>
              <Form.Group className="mb-3">
                <Form.Label>Company Name</Form.Label>
                <Form.Control
                  type="text"
                  name="companyName"
                  value={profileData.companyName}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Company Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="companyDescription"
                  value={profileData.companyDescription}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Company Website</Form.Label>
                <Form.Control
                  type="url"
                  name="companyWebsite"
                  value={profileData.companyWebsite}
                  onChange={handleChange}
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Company Size</Form.Label>
                    <Form.Select
                      name="companySize"
                      value={profileData.companySize}
                      onChange={handleChange}
                    >
                      <option value="">Select size</option>
                      <option value="1-10">1-10</option>
                      <option value="11-50">11-50</option>
                      <option value="51-200">51-200</option>
                      <option value="201-500">201-500</option>
                      <option value="500+">500+</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Industry</Form.Label>
                    <Form.Control
                      type="text"
                      name="industry"
                      value={profileData.industry}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </div>
          );
        } else {
          return (
            <div className="wizard-step">
              <h4>Skills & Experience</h4>
              <Form.Group className="mb-3">
                <Form.Label>Skills (comma-separated)</Form.Label>
                <Form.Control
                  type="text"
                  value={profileData.skills.join(', ')}
                  onChange={handleSkillsChange}
                  placeholder="e.g., JavaScript, React, Python"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Years of Experience</Form.Label>
                <Form.Control
                  type="number"
                  name="experienceYears"
                  value={profileData.experienceYears}
                  onChange={handleChange}
                  min="0"
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Highest Education</Form.Label>
                    <Form.Select
                      value={profileData.education?.level || ''}
                      onChange={(e) => handleEducationChange('level', e.target.value)}
                    >
                      <option value="">Select education</option>
                      <option value="high_school">High School</option>
                      <option value="associate">Associate Degree</option>
                      <option value="bachelor">Bachelor's Degree</option>
                      <option value="master">Master's Degree</option>
                      <option value="phd">PhD</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Field of Study</Form.Label>
                    <Form.Control
                      type="text"
                      value={profileData.education?.field || ''}
                      onChange={(e) => handleEducationChange('field', e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </div>
          );
        }

      case 3:
        if (user?.role === 'employer') {
          return (
            <div className="wizard-step">
              <h4>Review & Complete</h4>
              <div className="review-section">
                <h5>Company Profile</h5>
                <p><strong>Name:</strong> {profileData.companyName}</p>
                <p><strong>Description:</strong> {profileData.companyDescription}</p>
                <p><strong>Website:</strong> {profileData.companyWebsite}</p>
                <p><strong>Size:</strong> {profileData.companySize}</p>
                <p><strong>Industry:</strong> {profileData.industry}</p>
              </div>
            </div>
          );
        } else {
          return (
            <div className="wizard-step">
              <h4>Additional Information</h4>
              <Form.Group className="mb-3">
                <Form.Label>Portfolio Links (one per line)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={profileData.portfolioLinks.join('\n')}
                  onChange={(e) => setProfileData(prev => ({
                    ...prev,
                    portfolioLinks: e.target.value.split('\n').filter(link => link.trim())
                  }))}
                  placeholder="https://github.com/username&#10;https://linkedin.com/in/username"
                />
              </Form.Group>

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Min Salary</Form.Label>
                    <Form.Control
                      type="number"
                      value={profileData.salaryRange?.min || ''}
                      onChange={(e) => handleSalaryRangeChange('min', e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Max Salary</Form.Label>
                    <Form.Control
                      type="number"
                      value={profileData.salaryRange?.max || ''}
                      onChange={(e) => handleSalaryRangeChange('max', e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Currency</Form.Label>
                    <Form.Select
                      value={profileData.salaryRange?.currency || 'USD'}
                      onChange={(e) => handleSalaryRangeChange('currency', e.target.value)}
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
            </div>
          );
        }

      case 4:
        return (
          <div className="wizard-step">
            <h4>Review & Complete</h4>
            <div className="review-section">
              <h5>Personal Information</h5>
              <p><strong>Name:</strong> {profileData.firstName} {profileData.lastName}</p>
              <p><strong>Phone:</strong> {profileData.phone}</p>
              <p><strong>Location:</strong> {profileData.location?.city}, {profileData.location?.state}</p>
              
              <h5>Professional Information</h5>
              <p><strong>Skills:</strong> {profileData.skills.join(', ')}</p>
              <p><strong>Experience:</strong> {profileData.experienceYears} years</p>
              <p><strong>Education:</strong> {profileData.education?.level} in {profileData.education?.field}</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="profile-wizard">
            <Card.Body>
              <div className="wizard-header">
                <h3>Complete Your Profile</h3>
                <p className="text-muted">Step {step} of {totalSteps}</p>
                <ProgressBar now={progressPercentage} className="mb-4" />
              </div>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                {renderStep()}

                <div className="wizard-actions">
                  {step > 1 && (
                    <Button
                      variant="outline-secondary"
                      onClick={() => setStep(step - 1)}
                      disabled={loading}
                    >
                      Previous
                    </Button>
                  )}
                  
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={loading}
                    className="ms-auto"
                  >
                    {loading ? 'Saving...' : step === totalSteps ? 'Complete Profile' : 'Next'}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ProfileWizard;