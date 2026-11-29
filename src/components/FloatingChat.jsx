
import { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { collection, addDoc, doc, query, orderBy, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { IconMessageCircle, IconSend, IconX } from '@tabler/icons-react';
import './FloatingChat.css';

export default function FloatingChat({ userId, userName, userEmail = '', localOnly = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !userId) return;
    setError('');

    if (localOnly) {
      try {
        const storedMessages = localStorage.getItem(`support_chat_${userId}`);
        setMessages(storedMessages ? JSON.parse(storedMessages) : []);
      } catch (storageError) {
        console.error('Unable to load local chat messages:', storageError);
        setError('Unable to load local chat history.');
      }
      return;
    }

    const messagesRef = collection(db, 'chats', userId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const msgList = [];
        querySnapshot.forEach((doc) => {
          msgList.push({ id: doc.id, ...doc.data() });
        });
        setMessages(msgList);
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      },
      (snapshotError) => {
        console.error('Unable to load messages:', snapshotError);
        setError('Unable to connect to chat. Please try again.');
      }
    );

    return () => unsubscribe();
  }, [isOpen, userId, localOnly]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !userId || isSending) return;

    const textToSend = message;
    setMessage('');
    setError('');
    setIsSending(true);

    try {
      if (localOnly) {
        const nextMessage = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          text: textToSend,
          senderRole: 'user',
          senderName: userName || 'Guest',
          createdAt: new Date().toISOString()
        };
        const nextMessages = [...messages, nextMessage];
        localStorage.setItem(`support_chat_${userId}`, JSON.stringify(nextMessages));
        setMessages(nextMessages);
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      await setDoc(doc(db, 'chats', userId), {
        userId,
        userName: userName || 'Guest',
        userEmail: userEmail || '',
        isGuest: false,
        updatedAt: serverTimestamp()
      }, { merge: true });
      const messagesRef = collection(db, 'chats', userId, 'messages');
      await addDoc(messagesRef, {
        text: textToSend,
        senderRole: 'user',
        senderName: userName || 'Customer',
        senderEmail: userEmail || '',
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Unable to send message:', error);
      setMessage(textToSend);
      setError('Message failed to send. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="floating-chat">
      {isOpen && (
        <div className="floating-chat__panel">
          <header className="floating-chat__header">
            <div className="floating-chat__header-icon"><IconMessageCircle size={20} /></div>
            <div>
              <strong>Support</strong>
              <span><i /> We usually reply within a few minutes</span>
            </div>
            <button type="button" className="floating-chat__close" onClick={() => setIsOpen(false)} aria-label="Close chat">
              <IconX size={18} />
            </button>
          </header>
          <div className="floating-chat__welcome">
            <strong>Hello{userName ? `, ${userName.split(' ')[0]}` : ''}! </strong>
            <span>How can we help you today?</span>
          </div>
          {error && <p className="floating-chat__error">{error}</p>}
          <div className="floating-chat__messages">
            {messages.length ? messages.map((msg) => (
              <div key={msg.id} className={`floating-chat__message-row ${msg.senderRole === 'user' ? 'is-user' : ''}`}>
                <div className={`floating-chat__message ${msg.recalled ? 'is-recalled' : ''}`}>
                  <span>{msg.text}</span>
                  <small>{msg.createdAt?.toDate
                    ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : 'Sending'}</small>
                </div>
              </div>
            )) : (
              <div className="floating-chat__empty">Send a message to start the conversation.</div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <form className="floating-chat__composer" onSubmit={handleSendMessage}>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              aria-label="Message"
            />
            <button type="submit" disabled={isSending || !message.trim()} aria-label="send tin receive">
              <IconSend size={17} />
            </button>
          </form>
        </div>
      )}
      <button type="button" className={`floating-chat__trigger ${isOpen ? 'is-open' : ''}`} onClick={() => setIsOpen(!isOpen)} aria-label={isOpen ? 'Close chat' : 'Open chat'}>
        {isOpen ? <IconX size={22} /> : <IconMessageCircle size={25} />}
        {!isOpen && <span>Support chat</span>}
      </button>
    </div>
  );
}
