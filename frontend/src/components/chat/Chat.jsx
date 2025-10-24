// frontend/src/components/chat/Chat.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, InputGroup, Badge } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { io } from 'socket.io-client';
import MessageList from './MessageList';
import './Chat.css';

const Chat = ({ chatId, recipientId, recipientName }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [typing, setTyping] = useState(false);
  const [recipientTyping, setRecipientTyping] = useState(false);
  const [socket, setSocket] = useState(null);
  const [online, setOnline] = useState(false);
  
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token: localStorage.getItem('access_token')
      }
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat server');
      setSocket(newSocket);
      
      // Join chat room
      if (chatId) {
        newSocket.emit('join_chat', { chat_id: chatId });
      }
    });

    newSocket.on('new_message', (message) => {
      setMessages(prev => [...prev, message]);
      scrollToBottom();
      
      // Add notification if message is from recipient
      if (message.from_user !== user.id) {
        addNotification({
          type: 'new_message',
          title: `New message from ${recipientName}`,
          message: message.text,
          payload: { chatId, message }
        });
      }
    });

    newSocket.on('user_typing', (data) => {
      if (data.user_id === recipientId) {
        setRecipientTyping(true);
      }
    });

    newSocket.on('user_stopped_typing', (data) => {
      if (data.user_id === recipientId) {
        setRecipientTyping(false);
      }
    });

    return () => {
      newSocket.close();
    };
  }, [chatId, recipientId, recipientName, user.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (newMessage.trim() && socket) {
      const messageData = {
        chat_id: chatId,
        to_user: recipientId,
        message: newMessage.trim()
      };

      socket.emit('send_message', messageData);
      setNewMessage('');
      setTyping(false);
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!typing && socket) {
      setTyping(true);
      socket.emit('typing', { chat_id: chatId });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout
    typingTimeoutRef.current = setTimeout(() => {
      setTyping(false);
      if (socket) {
        socket.emit('stop_typing', { chat_id: chatId });
      }
    }, 1000);
  };

  return (
    <div className="chat-container">
      <Card className="chat-card">
        <Card.Header className="chat-header">
          <div className="chat-header-info">
            <h5>{recipientName}</h5>
            <div className="chat-status">
              <Badge bg={online ? 'success' : 'secondary'} className="status-badge">
                {online ? 'Online' : 'Offline'}
              </Badge>
              {recipientTyping && (
                <span className="typing-indicator">typing...</span>
              )}
            </div>
          </div>
        </Card.Header>
        
        <Card.Body className="chat-body">
          <MessageList 
            messages={messages} 
            currentUserId={user.id}
            messagesEndRef={messagesEndRef}
          />
        </Card.Body>
        
        <Card.Footer className="chat-footer">
          <Form onSubmit={handleSendMessage}>
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={handleTyping}
                disabled={!socket}
              />
              <Button 
                type="submit" 
                variant="primary"
                disabled={!socket || !newMessage.trim()}
              >
                Send
              </Button>
            </InputGroup>
          </Form>
        </Card.Footer>
      </Card>
    </div>
  );
};

export default Chat;