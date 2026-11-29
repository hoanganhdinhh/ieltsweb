import { useEffect, useMemo, useRef, useState } from 'react';
import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { IconMessageCircle, IconSearch, IconSend, IconTrash, IconUser } from '@tabler/icons-react';
import { db } from '../../firebase';
import './AdminManageChats.css';

export default function AdminManageChats() {
  const [activeUsers, setActiveUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const mergeUsers = (incomingUsers) => {
      setActiveUsers((currentUsers) => {
        const usersById = new Map(currentUsers.map((user) => [user.id, user]));
        incomingUsers.forEach((user) => {
          const existingUser = usersById.get(user.id);
          usersById.set(user.id, {
            ...existingUser,
            ...user,
            name: user.name || existingUser?.name || user.id,
            email: user.email || existingUser?.email || '',
          });
        });
        return Array.from(usersById.values());
      });
    };

    const unsubscribeUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        mergeUsers(snapshot.docs.map((userDoc) => {
          const user = userDoc.data();
          return {
            id: userDoc.id,
            name: user.fullName || user.displayName || user.name || user.email || userDoc.id,
            email: user.email || '',
          };
        }));
      },
      (error) => console.error('not the load list khach hang:', error)
    );

    const unsubscribeChats = onSnapshot(
      collection(db, 'chats'),
      (snapshot) => {
        mergeUsers(snapshot.docs.map((chatDoc) => {
          const chat = chatDoc.data();
          return {
            id: chatDoc.id,
            name: chat.userName || chat.fullName || chat.name || chatDoc.id,
            email: chat.userEmail || chat.email || (chat.isGuest ? 'Guest visitor' : ''),
          };
        }));
      },
      (error) => console.error('not the load guest chats:', error)
    );

    return () => {
      unsubscribeUsers();
      unsubscribeChats();
    };
  }, []);

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return undefined;
    }

    const messagesRef = collection(db, 'chats', selectedUser.id, 'messages');
    const unsubscribe = onSnapshot(
      query(messagesRef, orderBy('createdAt', 'asc')),
      (snapshot) => {
        setMessages(snapshot.docs.map((messageDoc) => ({
          id: messageDoc.id,
          ...messageDoc.data(),
        })));
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      },
      (error) => console.error('not the load tin receive:', error)
    );

    return unsubscribe;
  }, [selectedUser]);

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return activeUsers;
    return activeUsers.filter((user) =>
      `${user.name} ${user.email}`.toLowerCase().includes(normalizedSearch)
    );
  }, [activeUsers, search]);

  const handleAdminSend = async (event) => {
    event.preventDefault();
    if (!message.trim() || !selectedUser) return;

    const textToSend = message.trim();
    setMessage('');
    try {
      await addDoc(collection(db, 'chats', selectedUser.id, 'messages'), {
        text: textToSend,
        senderRole: 'admin',
        senderName: 'Administrator',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Admin send message error:', error);
      setMessage(textToSend);
    }
  };

  const handleRecallMessage = async (messageId) => {
    if (!selectedUser || !window.confirm('Delete this message?')) return;

    try {
      await updateDoc(doc(db, 'chats', selectedUser.id, 'messages', messageId), {
        text: 'This message was deleted.',
        recalled: true,
        recalledAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Unable to recall message:', error);
    }
  };

  return (
    <div className="admin-chat">
      <div className="admin-chat__intro">
        <div>
          {/* <span className="admin-chat__eyebrow">Customer care</span> */}
          <h2>Chat Support</h2>
          {/* <p>Get help and support from our team.</p> */}
        </div>
        <div className="admin-chat__summary">
          <span className="admin-chat__summary-dot" />
          {activeUsers.length} customers
        </div>
      </div>

      <div className="admin-chat__workspace">
        <aside className="admin-chat__contacts">
          <div className="admin-chat__contacts-heading">
            <div>
              <h3>Customers</h3>
              <span>{activeUsers.length} accounts</span>
            </div>
            <IconMessageCircle size={20} />
          </div>
          <label className="admin-chat__search">
            <IconSearch size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customers..."
              aria-label="Search customers"
            />
          </label>
          <div className="admin-chat__user-list">
            {filteredUsers.length ? filteredUsers.map((user) => (
              <button
                className={`admin-chat__user ${selectedUser?.id === user.id ? 'is-selected' : ''}`}
                key={user.id}
                type="button"
                onClick={() => setSelectedUser(user)}
              >
                <span className="admin-chat__avatar">{user.name.charAt(0).toUpperCase()}</span>
                <span className="admin-chat__user-copy">
                  <strong>{user.name}</strong>
                  <small>{user.email || 'Learner'}</small>
                </span>
                <span className="admin-chat__online" />
              </button>
            )) : (
              <div className="admin-chat__list-empty">
                <IconUser size={22} />
                <span>Can not find any customers</span>
              </div>
            )}
          </div>
        </aside>

        <section className="admin-chat__conversation">
          {selectedUser ? (
            <>
              <header className="admin-chat__conversation-header">
                <span className="admin-chat__avatar admin-chat__avatar--large">{selectedUser.name.charAt(0).toUpperCase()}</span>
                <div>
                  <h3>{selectedUser.name}</h3>
                  {selectedUser.email && <small className="admin-chat__conversation-email">{selectedUser.email}</small>}
                  <span><i /> Active</span>
                </div>
              </header>
              <div className="admin-chat__messages">
                <div className="admin-chat__date">Today</div>
                {messages.length ? messages.map((msg) => (
                  <div className={`admin-chat__message-row ${msg.senderRole === 'admin' ? 'is-admin' : ''}`} key={msg.id}>
                    <div className={`admin-chat__message ${msg.recalled ? 'is-recalled' : ''}`}>
                      <p>{msg.text}</p>
                      <time>{msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Currently send'}</time>
                    </div>
                    <button
                      className="admin-chat__delete-message"
                      type="button"
                      onClick={() => handleRecallMessage(msg.id)}
                      aria-label="Recall message"
                      title="Recall message"
                      disabled={msg.recalled}
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                )) : <p className="admin-chat__no-messages">No messages yet. Start a conversation.</p>}
                <div ref={messagesEndRef} />
              </div>
              <form className="admin-chat__composer" onSubmit={handleAdminSend}>
                <input
                  type="text"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Write a support message..."
                  aria-label="Message content"
                />
                <button type="submit" disabled={!message.trim()} aria-label="send tin receive">
                  <IconSend size={17} />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="admin-chat__welcome">
              <span><IconMessageCircle size={32} /></span>
              <h3>Choose a conversation</h3>
              <p>Select a customer from the list to start a conversation.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
