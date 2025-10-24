// frontend/src/components/common/Navbar.jsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Navbar as BSNavbar, 
  Nav, 
  Container, 
  NavDropdown, 
  Badge,
  Button,
  Dropdown
} from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    // Navigate based on notification type
    if (notification.type === 'new_message') {
      navigate('/chat');
    } else if (notification.type === 'application_update') {
      navigate('/applications');
    }
    
    setShowNotifications(false);
  };

  const formatNotificationTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  return (
    <BSNavbar bg="white" expand="lg" className="main-navbar sticky-top">
      <Container>
        <BSNavbar.Brand as={Link} to="/" className="brand-logo">
          <span className="logo-text">SmartMatch</span>
        </BSNavbar.Brand>

        <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
        
        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {user && (
              <>
                <Nav.Link 
                  as={Link} 
                  to="/jobs"
                  className={location.pathname === '/jobs' ? 'active' : ''}
                >
                  Jobs
                </Nav.Link>
                
                {user.role === 'jobseeker' && (
                  <>
                    <Nav.Link as={Link} to="/applications">Applications</Nav.Link>
                    <Nav.Link as={Link} to="/saved-jobs">Saved Jobs</Nav.Link>
                  </>
                )}
                
                {user.role === 'employer' && (
                  <>
                    <Nav.Link as={Link} to="/my-jobs">My Jobs</Nav.Link>
                    <Nav.Link as={Link} to="/candidates">Candidates</Nav.Link>
                  </>
                )}
                
                {user.role === 'admin' && (
                  <Nav.Link as={Link} to="/admin">Dashboard</Nav.Link>
                )}
              </>
            )}
          </Nav>

          <Nav>
            {user ? (
              <>
                {/* Notifications Dropdown */}
                <Dropdown as={Nav.Item} show={showNotifications} onToggle={setShowNotifications}>
                  <Dropdown.Toggle as={Nav.Link} className="notification-toggle">
                    <i className="bi bi-bell"></i>
                    {unreadCount > 0 && (
                      <Badge pill bg="danger" className="notification-badge">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </Badge>
                    )}
                  </Dropdown.Toggle>
                  
                  <Dropdown.Menu align="end" className="notification-dropdown">
                    <div className="notification-header">
                      <h6>Notifications</h6>
                      {unreadCount > 0 && (
                        <Button variant="link" size="sm" onClick={markAllAsRead}>
                          Mark all as read
                        </Button>
                      )}
                    </div>
                    
                    <div className="notification-list">
                      {notifications.length > 0 ? (
                        notifications.slice(0, 5).map((notification) => (
                          <Dropdown.Item
                            key={notification.id}
                            className={`notification-item ${!notification.read ? 'unread' : ''}`}
                            onClick={() => handleNotificationClick(notification)}
                          >
                            <div className="notification-content">
                              <div className="notification-title">{notification.title}</div>
                              <div className="notification-message">{notification.message}</div>
                              <div className="notification-time">
                                {formatNotificationTime(notification.created_at)}
                              </div>
                            </div>
                            {!notification.read && (
                              <div className="notification-indicator"></div>
                            )}
                          </Dropdown.Item>
                        ))
                      ) : (
                        <div className="no-notifications">
                          <p className="text-muted text-center">No notifications</p>
                        </div>
                      )}
                    </div>
                    
                    {notifications.length > 5 && (
                      <Dropdown.Item as={Link} to="/notifications" className="view-all">
                        View all notifications
                      </Dropdown.Item>
                    )}
                  </Dropdown.Menu>
                </Dropdown>

                {/* User Menu */}
                <NavDropdown title={`${user.first_name} ${user.last_name}`} align="end">
                  <NavDropdown.Item as={Link} to="/profile">
                    <i className="bi bi-person me-2"></i>
                    Profile
                  </NavDropdown.Item>
                  
                  <NavDropdown.Item as={Link} to="/settings">
                    <i className="bi bi-gear me-2"></i>
                    Settings
                  </NavDropdown.Item>
                  
                  <NavDropdown.Divider />
                  
                  <NavDropdown.Item onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="me-2">
                  Login
                </Nav.Link>
                <Button as={Link} to="/register" variant="primary">
                  Sign Up
                </Button>
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};

export default Navbar;