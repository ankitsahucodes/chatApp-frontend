import React from "react";

const MessageList = ({ messages, user }) => {
  return (
    <div className="message-list">
      {messages.map((msg, index) => (
        <div
          key={msg._id || index}
          className={`message ${
            msg.sender === user.username ? "sent" : "received"
          }`}
        >
          <strong>{msg.sender}: </strong>
          {msg.message}
          {msg.sender === user.username && (
            <span>
              {msg.status === "sent" && "✓"}
              {msg.status === "delivered" && "✔️"}
              {msg.status === "seen" && " ✔️✔️"}
            </span>
          )}
          <div>
            {msg.createdAt && (
              <small>
                {new Date(msg.createdAt).toLocaleDateString([], {
                  day: "2-digit",
                  month: "short",
                })}{" "}
                {new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </small>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MessageList;
