// frontend/src/components/employer/CandidatePipeline.jsx
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Badge, Modal, Button } from 'react-bootstrap';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { jobsAPI } from '../../services/api';
import './CandidatePipeline.css';

const CandidatePipeline = ({ jobId }) => {
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const pipelineStages = [
    { id: 'applied', title: 'Applied', color: '#6c757d' },
    { id: 'under_review', title: 'Under Review', color: '#17a2b8' },
    { id: 'interview_scheduled', title: 'Interview', color: '#ffc107' },
    { id: 'hired', title: 'Hired', color: '#28a745' },
    { id: 'rejected', title: 'Rejected', color: '#dc3545' }
  ];

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const response = await jobsAPI.getJobApplications(jobId);
      setApplications(response?.data?.applications || []);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) {
      const newStatus = destination.droppableId;

      // optimistic update
      const prevApplications = applications;
      setApplications(prev =>
        prev.map(app =>
          (String(app.id || app._id) === String(draggableId))
            ? { ...app, status: newStatus }
            : app
        )
      );

      try {
        await jobsAPI.updateApplicationStatus(draggableId, { status: newStatus });
      } catch (error) {
        console.error('Failed to update application status:', error);
        // revert on error
        setApplications(prevApplications);
      }
    }
  };

  const handleViewDetails = (application) => {
    setSelectedApplication(application);
    setShowDetailsModal(true);
  };

  const getApplicationsByStage = (stageId) => {
    return applications.filter(a => a.status === stageId);
  };

  if (loading) {
    return <div className="text-center py-5">Loading pipeline...</div>;
  }

  return (
    <div className="candidate-pipeline">
      <div className="pipeline-header d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Candidate Pipeline</h3>
        <div className="pipeline-stats d-flex gap-2">
          {pipelineStages.map(stage => {
            const count = getApplicationsByStage(stage.id).length;
            return (
              <Badge key={stage.id} bg="secondary" className="me-1">
                {stage.title}: {count}
              </Badge>
            );
          })}
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Row className="pipeline-stages">
          {pipelineStages.map(stage => (
            <Col key={stage.id} md={12} lg={2} className="pipeline-stage">
              <div
                className="stage-header p-2 d-flex justify-content-between align-items-center"
                style={{ backgroundColor: stage.color, color: '#fff', borderRadius: 4 }}
              >
                <h6 className="mb-0">{stage.title}</h6>
                <Badge bg="light" text="dark">
                  {getApplicationsByStage(stage.id).length}
                </Badge>
              </div>

              <Droppable droppableId={stage.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`stage-content p-2 ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                    style={{ minHeight: 120 }}
                  >
                    {getApplicationsByStage(stage.id).map((application, index) => {
                      const appId = String(application.id || application._id || index);
                      return (
                        <Draggable
                          key={appId}
                          draggableId={appId}
                          index={index}
                        >
                          {(providedDraggable, snapshotDraggable) => (
                            <Card
                              ref={providedDraggable.innerRef}
                              {...providedDraggable.draggableProps}
                              {...providedDraggable.dragHandleProps}
                              className={`candidate-card mb-2 ${snapshotDraggable.isDragging ? 'dragging' : ''}`}
                              onClick={() => handleViewDetails(application)}
                              role="button"
                            >
                              <Card.Body>
                                <div className="candidate-info">
                                  <h6 className="mb-1">{application.applicant_name || application.name || 'Unnamed'}</h6>
                                  <p className="candidate-email mb-1">{application.applicant_email || application.email || ''}</p>
                                  <div className="candidate-skills mb-2">
                                    {(application.skills || []).slice(0, 3).map((skill, idx) => (
                                      <Badge key={idx} bg="light" text="dark" className="me-1">
                                        {skill}
                                      </Badge>
                                    ))}
                                  </div>
                                  <div className="candidate-match small text-muted">
                                    Match: {application.match_score ?? application.score ?? 0}%
                                  </div>
                                </div>
                              </Card.Body>
                            </Card>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </Col>
          ))}
        </Row>
      </DragDropContext>

      {/* Application Details Modal */}
      <Modal
        show={showDetailsModal}
        onHide={() => setShowDetailsModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Application Details</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {selectedApplication ? (
            <div className="application-details">
              <Row>
                <Col md={6}>
                  <h5>Applicant Information</h5>
                  <p><strong>Name:</strong> {selectedApplication.applicant_name || selectedApplication.name || '—'}</p>
                  <p><strong>Email:</strong> {selectedApplication.applicant_email || selectedApplication.email || '—'}</p>
                  <p><strong>Phone:</strong> {selectedApplication.applicant_phone || '—'}</p>
                  <p><strong>Location:</strong> {selectedApplication.applicant_location || selectedApplication.location || '—'}</p>
                </Col>

                <Col md={6}>
                  <h5>Application Details</h5>
                  <p>
                    <strong>Applied:</strong>{' '}
                    {selectedApplication.applied_at ? new Date(selectedApplication.applied_at).toLocaleString() : '—'}
                  </p>
                  <p>
                    <strong>Status:</strong>{' '}
                    <Badge bg="info">
                      {(selectedApplication.status || '').replace('_', ' ')}
                    </Badge>
                  </p>
                  <p><strong>Match Score:</strong> {selectedApplication.match_score ?? selectedApplication.score ?? 0}%</p>
                </Col>
              </Row>

              <Row className="mt-3">
                <Col md={12}>
                  <h5>Cover Letter</h5>
                  <div className="cover-letter">
                    {selectedApplication.cover_letter || selectedApplication.coverLetter || 'No cover letter provided.'}
                  </div>
                </Col>
              </Row>

              <Row className="mt-3">
                <Col md={12}>
                  <h5>Skills</h5>
                  <div className="skills-list">
                    {(selectedApplication.skills || []).map((skill, index) => (
                      <Badge key={index} bg="primary" className="me-2 mb-2">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </Col>
              </Row>
            </div>
          ) : (
            <div>No application selected.</div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => {
            // placeholder action: contact candidate
            // implement contacting logic (open mailto, start chat, etc.)
            setShowDetailsModal(false);
          }}>
            Contact Candidate
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CandidatePipeline;