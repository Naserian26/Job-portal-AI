// frontend/src/components/admin/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Button, Badge } from 'react-bootstrap';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { adminAPI } from '../../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchUsers();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await adminAPI.getDashboard();
      setDashboardData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getUsers({ limit: 10 });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = async (userId) => {
    try {
      await adminAPI.approveUser(userId);
      fetchUsers();
    } catch (error) {
      console.error('Failed to approve user:', error);
    }
  };

  const handleSuspendUser = async (userId) => {
    try {
      await adminAPI.suspendUser(userId);
      fetchUsers();
    } catch (error) {
      console.error('Failed to suspend user:', error);
    }
  };

  if (loading) {
    return <div className="text-center py-5">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <h2 className="dashboard-title">Admin Dashboard</h2>
      
      {/* Stats Cards */}
      <Row className="stats-row">
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon users">
                <i className="bi bi-people"></i>
              </div>
              <div className="stat-info">
                <h3>{dashboardData?.totalUsers || 0}</h3>
                <p>Total Users</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon jobs">
                <i className="bi bi-briefcase"></i>
              </div>
              <div className="stat-info">
                <h3>{dashboardData?.totalJobs || 0}</h3>
                <p>Total Jobs</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon applications">
                <i className="bi bi-file-text"></i>
              </div>
              <div className="stat-info">
                <h3>{dashboardData?.totalApplications || 0}</h3>
                <p>Applications</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon matches">
                <i className="bi bi-heart"></i>
              </div>
              <div className="stat-info">
                <h3>{dashboardData?.totalMatches || 0}</h3>
                <p>Matches Made</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row className="charts-row">
        <Col md={8}>
          <Card className="chart-card">
            <Card.Body>
              <h4>User Registration Trend</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboardData?.userTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#007bff" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card className="chart-card">
            <Card.Body>
              <h4>User Distribution</h4>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dashboardData?.userDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="role" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#28a745" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Users */}
      <Card className="users-card">
        <Card.Body>
          <h4>Recent Users</h4>
          <Table striped hover responsive>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.first_name} {user.last_name}</td>
                  <td>{user.email}</td>
                  <td>
                    <Badge bg={user.role === 'admin' ? 'danger' : user.role === 'employer' ? 'warning' : 'info'}>
                      {user.role}
                    </Badge>
                  </td>
                  <td>
                    <Badge bg={user.email_verified ? 'success' : 'secondary'}>
                      {user.email_verified ? 'Verified' : 'Pending'}
                    </Badge>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      {user.role === 'employer' && !user.verified && (
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => handleApproveUser(user.id)}
                        >
                          Approve
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => handleSuspendUser(user.id)}
                      >
                        Suspend
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;