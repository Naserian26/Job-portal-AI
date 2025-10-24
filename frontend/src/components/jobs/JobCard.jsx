import React, { useState } from 'react';
import { Card, Badge, Button, ProgressBar } from 'react-bootstrap';
import MatchRadarChart from '../matches/MatchRadarChart';
import './JobCard.css';

const JobCard = ({ job, match, onViewDetail, onApply, onSave }) => {
  const [showChart, setShowChart] = useState(false);
  
  // Format salary range
  const formatSalary = (salaryRange) => {
    if (!salaryRange || salaryRange.min == null || salaryRange.max == null) return 'Competitive';
    const { min, max, currency = '' } = salaryRange;
    return `${currency} ${Number(min).toLocaleString()} - ${Number(max).toLocaleString()}`;
  };

  // Get match score color
  const getMatchScoreColor = (score) => {
    if (score >= 80) return '#28a745';
    if (score >= 60) return '#ffc107';
    return '#dc3545';
  };

  // Get match score label
  const getMatchScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Potential Match';
  };

  const skills = Array.isArray(job.required_skills) ? job.required_skills : [];
  const city = job.location?.city || '—';
  const state = job.location?.state || '';

  return (
    <Card className="job-card">
      <Card.Body>
        <div className="job-header">
          <div className="job-title-section">
            <Card.Title as="h5">{job.title}</Card.Title>
            <Card.Subtitle className="text-muted mb-2">
              {job.company_name} • {city}{state ? `, ${state}` : ''}
            </Card.Subtitle>
          </div>
          
          {match && (
            <div className="match-score-section">
              <div 
                className="match-score-circle"
                style={{ borderColor: getMatchScoreColor(match.overall_score) }}
              >
                <span 
                  className="match-score-value"
                  style={{ color: getMatchScoreColor(match.overall_score) }}
                >
                  {match.overall_score}%
                </span>
              </div>
              <span className="match-score-label">
                {getMatchScoreLabel(match.overall_score)}
              </span>
            </div>
          )}
        </div>

        <div className="job-details">
          <div className="job-meta">
            {job.remote && (
              <Badge bg="info" className="me-2">Remote</Badge>
            )}
            <Badge bg="secondary" className="me-2">
              {job.employment_type}
            </Badge>
            <span className="salary-text">
              {formatSalary(job.salary_range)}
            </span>
          </div>

          <div className="job-skills">
            {skills.slice(0, 5).map((skill, index) => (
              <Badge key={index} bg="light" text="dark" className="me-1">
                {skill}
              </Badge>
            ))}
            {skills.length > 5 && (
              <Badge bg="light" text="dark">
                +{skills.length - 5} more
              </Badge>
            )}
          </div>

          <Card.Text className="job-description">
            {String(job.description || '').substring(0, 150)}...
          </Card.Text>
        </div>

        {/* Match Breakdown Mini Chart */}
        {match && (
          <div className="match-breakdown-mini">
            <Button
              variant="link"
              className="chart-toggle-btn"
              onClick={() => setShowChart(!showChart)}
            >
              {showChart ? 'Hide' : 'Show'} Match Details
            </Button>
            
            {showChart && (
              <div className="mini-chart-container">
                <MatchRadarChart 
                  breakdown={match.breakdown} 
                  overallScore={match.overall_score}
                />
                
                {/* Quick breakdown bars */}
                <div className="quick-breakdown">
                  {Object.entries(match.breakdown || {}).slice(0, 3).map(([key, value]) => (
                    <div key={key} className="quick-breakdown-item">
                      <span className="breakdown-label">{key}</span>
                      <ProgressBar
                        now={value}
                        variant={value >= 80 ? 'success' : value >= 60 ? 'warning' : 'danger'}
                        className="quick-progress"
                      />
                      <span className="breakdown-value">{value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="job-actions">
          <Button
            variant="primary"
            size="sm"
            onClick={() => onViewDetail(job)}
            className="me-2"
          >
            View Details
          </Button>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => onApply(job)}
            className="me-2"
          >
            Apply Now
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => onSave(job)}
          >
            Save
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default JobCard;