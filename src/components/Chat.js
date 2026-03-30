import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import MessageList from "./MessageList";
import EmojiPicker from "emoji-picker-react";
import "./chat.css";

const socket = io("https://chatapp-backend-bk4h.onrender.com");

export const Chat = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    // Fetch all users excluding the current user
    const fetchUsers = async () => {
      try {
        const { data } = await axios.get("https://chatapp-backend-bk4h.onrender.com/users", {
          params: { currentUser: user.username },
        });
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users", error);
      }
    };

    fetchUsers();

    // Listen for incoming messages
    socket.on("receive_message", (data) => {
      if (data.sender === currentChat || data.receiver === currentChat) {
        setMessages((prev) => [...prev, { ...data, status: "delivered" }]);
      }
    });

    socket.on("typing", (data) => {
      if (data.sender === currentChat) {
        setIsTyping(true);

        setTimeout(() => {
          setIsTyping(false);
        }, 2000);
      }
    });

    socket.on("message_seen", (data) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.sender === data.sender && msg.receiver === data.receiver
            ? { ...msg, status: "seen" }
            : msg,
        ),
      );
    });

    return () => {
      socket.off("receive_message");
      socket.off("typing");
      socket.off("message_seen");
    };
  }, [currentChat]);

  const fetchMessages = async (receiver) => {
    try {
      const { data } = await axios.get("https://chatapp-backend-bk4h.onrender.com/messages", {
        params: { sender: user.username, receiver },
      });
      setMessages(data);
      setCurrentChat(receiver);

      socket.emit("seen", {
        sender: receiver, // person whose messages you are seeing
        receiver: user.username, // you
      });
    } catch (error) {
      console.error("Error fetching messages", error);
    }
  };

  const handleEmojiClick = (emojiData) => {
    setCurrentMessage((prev) => prev + emojiData.emoji);
  };

  const sendMessage = () => {
    const messageData = {
      _id: Date.now(),
      sender: user.username,
      receiver: currentChat,
      message: currentMessage,
      status: "sent",
    };
    socket.emit("send_message", messageData);
    setMessages((prev) => [...prev, messageData]);
    setCurrentMessage("");
  };

  return (
    <div className="chat-container">
      <h2>Welcome, {user.username}</h2>
      <div className="chat-list">
        <h3>Chats</h3>
        {users.map((u) => (
          <div
            key={u._id}
            className={`chat-user ${
              currentChat === u.username ? "active" : ""
            }`}
            onClick={() => fetchMessages(u.username)}
          >
            {u.username}
          </div>
        ))}
      </div>
      {currentChat && (
        <div className="chat-window">
          <h5>You are chatting with {currentChat}</h5>
          <MessageList messages={messages} user={user} />
          <div className="message-field">
              {isTyping && <p>{currentChat} is typing...</p>}
            <button onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
              😊
            </button>
          
            <input
              type="text"
              placeholder="Type a message..."
              value={currentMessage}
              style={{ minWidth: "400px" }}
              onChange={(e) => {
                setCurrentMessage(e.target.value);

                socket.emit("typing", {
                  sender: user.username,
                  receiver: currentChat,
                });
              }}
            />
            <button className="btn-prime" onClick={sendMessage}>
              Send
            </button>
            {showEmojiPicker && <EmojiPicker onEmojiClick={handleEmojiClick} />}
          </div>
        </div>
      )}
    </div>
  );
};
