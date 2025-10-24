// frontend/src/components/messages/MessagesPage.jsx
import React, { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import ChatsList from '../chat/ChatsList';
import Chat from '../chat/Chat';
import { messagesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './MessagesPage.css';

const MessagesPage = () => {
  const { chatId } = useParams();
  const [selectedChat, setSelectedChat] = useState(null);
  const [recipient, setRecipient] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (chatId) {
      fetchChatDetails();
    }
  }, [chatId]);

  const fetchChatDetails = async () => {
    try {
      // Get chat messages to determine recipient
      const response = await messagesAPI.getChatMessages(chatId);
      const messages = response.data.messages;
      
      if (messages.length > 0) {
        const firstMessage = messages[0];
        const recipientId = firstMessage.from_user === user.id 
          ? firstMessage.to_user 
          : firstMessage.from_user;
        
        // Get recipient details (you might need an endpoint for this)
        // For now, we'll use a placeholder
        setRecipient({
          id: recipientId,
          name: 'User' // This should be fetched from API
        });
      }
    } catch (error) {
      console.error('Failed to fetch chat details:', error);
    }
  };

  return (
    <div className="messages-page">
      <Row className="h-100">
        <Col md={4} className="chats-sidebar">
          <ChatsList />
        </Col>
        
        <Col md={8} className="chat-main">
          {chatId && recipient ? (
            <Chat
              chatId={chatId}
              recipientId={recipient.id}
              recipientName={recipient.name}
            />
          ) : (
            <Card className="welcome-card h-100">
              <Card.Body className="d-flex align-items-center justify-content-center">
                <div className="text-center">
                  <h3>Welcome to Messages</h3>
                  <p className="text-muted">
                    Select a conversation to start messaging
                  </p>
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default MessagesPage;