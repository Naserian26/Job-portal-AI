// frontend/src/components/chat/MessageList.jsx
import React from 'react';
import './MessageList.css';

const MessageList = ({ messages, currentUserId, messagesEndRef }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const groupMessagesByDate = (messages) => {
    const groups = {};
    
    messages.forEach(message => {
      const date = new Date(message.timestamp).toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    
    return groups;
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="message-list">
      {Object.entries(messageGroups).map(([date, dateMessages]) => (
        <div key={date} className="message-group">
          <div className="date-divider">
            <span>{formatDate(dateMessages[0].timestamp)}</span>
          </div>
          
          {dateMessages.map((message, index) => (
            <div
              key={message.id || index}
              className={`message ${message.from_user === currentUserId ? 'message-sent' : 'message-received'}`}
            >
              <div className="message-content">
                {message.attachments && message.attachments.length > 0 && (
                  <div className="message-attachments">
                    {message.attachments.map((attachment, idx) => (
                      <div key={idx} className="attachment">
                        {attachment.type === 'image' ? (
                          <img 
                            src={attachment.url} 
                            alt={attachment.name}
                            className="attachment-image"
                          />
                        ) : (
                          <a 
                            href={attachment.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="attachment-link"
                          >
                            📎 {attachment.name}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                
                {message.text && (
                  <div className="message-text">
                    {message.text}
                  </div>
                )}
                
                <div className="message-time">
                  {formatTime(message.timestamp)}
                  {message.from_user === currentUserId && (
                    <span className="message-status">
                      {message.read ? '✓✓' : '✓'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
      
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;