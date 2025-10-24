// frontend/src/components/chat/ChatsList.jsx
import React, { useState, useEffect } from 'react';
import { Card, ListGroup, Badge, Button } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { messagesAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import './ChatsList.css';

const ChatsList = () => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const response = await messagesAPI.getChats();
      setChats(response.data.chats);
    } catch (error) {
      console.error('Failed to fetch chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChatClick = (chat) => {
    // Navigate to chat or open chat modal
    navigate(`/messages/${chat.chat_id}`);
  };

  const formatLastMessage = (message) => {
    if (message.text.length > 30) {
      return message.text.substring(0, 30) + '...';
    }
    return message.text;
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 86400000) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  if (loading) {
    return <div className="text-center py-5">Loading chats...</div>;
  }

  return (
    <div className="chats-list">
      <Card>
        <Card.Header className="chats-header">
          <h4>Messages</h4>
          <Button variant="primary" size="sm">
            New Message
          </Button>
        </Card.Header>
        
        <ListGroup className="chats-list-group">
          {chats.length > 0 ? (
            chats.map((chat) => (
              <ListGroup.Item
                key={chat.chat_id}
                className="chat-item"
                onClick={() => handleChatClick(chat)}
                action
              >
                <div className="chat-item-content">
                  <div className="chat-avatar">
                    <img
                      src={chat.other_user.profile_image || '/default-avatar.png'}
                      alt={chat.other_user.full_name}
                      className="avatar-img"
                    />
                  </div>
                  
                  <div className="chat-info">
                    <div className="chat-header">
                      <span className="chat-name">
                        {chat.other_user.full_name}
                      </span>
                      <span className="chat-time">
                        {formatTime(chat.last_message.timestamp)}
                      </span>
                    </div>
                    
                    <div className="chat-preview">
                      <span className="last-message">
                        {formatLastMessage(chat.last_message)}
                      </span>
                      {chat.unread_count > 0 && (
                        <Badge pill bg="danger" className="unread-badge">
                          {chat.unread_count}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </ListGroup.Item>
            ))
          ) : (
            <div className="no-chats">
              <p className="text-muted text-center py-4">
                No conversations yet
              </p>
            </div>
          )}
        </ListGroup>
      </Card>
    </div>
  );
};

export default ChatsList;