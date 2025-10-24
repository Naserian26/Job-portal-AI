// frontend/src/components/notifications/NotificationCenter.jsx
import React, { useState } from 'react';
import { Modal, ListGroup, Badge, Button, Alert } from 'react-bootstrap';
import { useNotifications } from '../../context/NotificationContext';
import './NotificationCenter.css';

const NotificationCenter = ({ show, onHide }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState('all');

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.read;
    return notification.type === filter;
  });

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    // Handle navigation based on notification type
    switch (notification.type) {
      case 'new_message':
        // Navigate to chat
        break;
      case 'new_application':
        // Navigate to applications
        break;
      case 'application_update':
        // Navigate to application status
        break;
      case 'new_match':
        // Navigate to job
        break;
      default:
        break;
    }
    
    onHide();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new_message':
        return '💬';
      case 'new_application':
        return '📄';
      case 'application_update':
        return '📊';
      case 'new_match':
        return '❤️';
      case 'interview_scheduled':
        return '📅';
      case 'welcome':
        return '👋';
      default:
        return '🔔';
    }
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
    <Modal 
      show={show} 
      onHide={onHide} 
      size="lg"
      centered
      className="notification-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          Notifications
          {unreadCount > 0 && (
            <Badge pill bg="danger" className="ms-2">
              {unreadCount}
            </Badge>
          )}
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body className="notification-body">
        <div className="notification-filters">
          <Button
            variant={filter === 'all' ? 'primary' : 'outline-secondary'}
            size="sm"
            onClick={() => setFilter('all')}
            className="me-2"
          >
            All
          </Button>
          <Button
            variant={filter === 'unread' ? 'primary' : 'outline-secondary'}
            size="sm"
            onClick={() => setFilter('unread')}
            className="me-2"
          >
            Unread
          </Button>
          {unreadCount > 0 && (
            <Button
              variant="link"
              size="sm"
              onClick={markAllAsRead}
            >
              Mark all as read
            </Button>
          )}
        </div>

        {filteredNotifications.length > 0 ? (
          <ListGroup className="notification-list">
            {filteredNotifications.map((notification) => (
              <ListGroup.Item
                key={notification.id}
                className={`notification-item ${!notification.read ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notification)}
                action
              >
                <div className="notification-content">
                  <div className="notification-header">
                    <span className="notification-icon">
                      {getNotificationIcon(notification.type)}
                    </span>
                    <div className="notification-info">
                      <div className="notification-title">
                        {notification.title}
                      </div>
                      <div className="notification-time">
                        {formatNotificationTime(notification.created_at)}
                      </div>
                    </div>
                    {!notification.read && (
                      <div className="notification-indicator"></div>
                    )}
                  </div>
                  <div className="notification-message">
                    {notification.message}
                  </div>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        ) : (
          <Alert variant="info" className="text-center">
            No notifications found
          </Alert>
        )}
      </Modal.Body>
      
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default NotificationCenter;