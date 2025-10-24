// frontend/src/components/jobs/JobList.jsx
import React, { useState, useEffect } from 'react';
import { Row, Col, Spinner, Alert, Button } from 'react-bootstrap';
import JobCard from './JobCard';
import { getMatches } from '../../services/api';

const JobList = ({ userRole }) => {
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, [page]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await getMatches(page);
      
      if (page === 1) {
        setJobs(response.data.matches);
      } else {
        setJobs(prev => [...prev, ...response.data.matches]);
      }
      
      // Create matches lookup
      const matchesLookup = {};
      response.data.matches.forEach(item => {
        matchesLookup[item.job.id] = item.match;
      });
      setMatches(prev => ({ ...prev, ...matchesLookup }));
      
      setHasMore(response.data.matches.length === response.data.per_page);
      setError(null);
    } catch (err) {
      setError('Failed to load jobs. Please try again.');
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (job) => {
    // Navigate to job detail
    window.location.href = `/jobs/${job.id}`;
  };

  const handleApply = (job) => {
    // Open apply modal
    window.location.href = `/jobs/${job.id}/apply`;
  };

  const handleSave = (job) => {
    // Save job logic
    console.log('Saving job:', job.id);
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  if (loading && page === 1) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        {error}
      </Alert>
    );
  }

  return (
    <div className="job-list">
      <Row>
        {jobs.map((jobItem) => (
          <Col key={jobItem.job.id} md={6} lg={4} className="mb-4">
            <JobCard
              job={jobItem.job}
              match={matches[jobItem.job.id]}
              onViewDetail={handleViewDetail}
              onApply={handleApply}
              onSave={handleSave}
            />
          </Col>
        ))}
      </Row>
      
      {hasMore && (
        <div className="text-center mt-4">
          <Button
            variant="outline-primary"
            onClick={loadMore}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Load More Jobs'}
          </Button>
        </div>
      )}
      
      {!hasMore && jobs.length > 0 && (
        <div className="text-center mt-4 text-muted">
          You've reached the end of the list
        </div>
      )}
    </div>
  );
};

export default JobList;