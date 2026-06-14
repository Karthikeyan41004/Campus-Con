import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { io, Socket } from 'socket.io-client';
import { Send, Search, User, MessageCircle, Mail, ArrowLeft } from 'lucide-react';

const ENDPOINT = import.meta.env.VITE_API_URL || 'http://localhost:5000';
var socket: Socket;

const getImageUrl = (url: string | undefined) => {
    if (!url) return 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg';
    if (url.startsWith('http') || url.startsWith('blob:')) return url;
    return `${ENDPOINT}${url}`;
};

interface Conversation {
    user: {
        _id: string;
        name: string;
        profilePicture: string;
    };
    lastMessage: string;
    lastMessageTime: string;
    item?: {
        title: string;
    };
}

const Messages: React.FC = () => {
    const { user, loading } = useContext(AuthContext);
    const navigate = useNavigate();

    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [fetchingConversations, setFetchingConversations] = useState(true);
    const [fetchingMessages, setFetchingMessages] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        if (user) {
            socket = io(ENDPOINT);
            socket.emit('setup', user);

            const fetchConversations = async () => {
                try {
                    const { data } = await api.get('/api/messages/conversations');
                    setConversations(data);
                } catch (error) {
                    console.error(error);
                } finally {
                    setFetchingConversations(false);
                }
            };

            fetchConversations();

            return () => {
                socket.disconnect();
            };
        }
    }, [user]);

    useEffect(() => {
        if (socket) {
            const handleMessageReceived = (msg: any) => {
                if (selectedUser && (msg.sender._id === selectedUser._id || msg.sender === selectedUser._id)) {
                    setMessages(prev => [...prev, msg]);
                }

                setConversations(prev => {
                    const newConvs = [...prev];
                    const senderId = typeof msg.sender === 'string' ? msg.sender : msg.sender._id;
                    const convIdx = newConvs.findIndex(c => c.user._id === senderId);

                    if (convIdx !== -1) {
                        const conv = newConvs[convIdx];
                        newConvs.splice(convIdx, 1);
                        newConvs.unshift({
                            ...conv,
                            lastMessage: msg.content,
                            lastMessageTime: msg.createdAt
                        });
                    } else {
                        // New message from new user - refresh list
                        api.get('/api/messages/conversations').then(({ data }) => setConversations(data));
                    }
                    return newConvs;
                });
            };

            socket.on('receive_message', handleMessageReceived);
            return () => {
                socket.off('receive_message', handleMessageReceived);
            };
        }
    }, [selectedUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const selectConversation = async (otherUser: any) => {
        setSelectedUser(otherUser);
        setFetchingMessages(true);
        try {
            const { data } = await api.get(`/api/messages/${otherUser._id}`);
            setMessages(data);
            socket.emit('join chat', otherUser._id);
        } catch (error) {
            console.error(error);
        } finally {
            setFetchingMessages(false);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser) return;

        try {
            const { data } = await api.post('/api/messages', {
                receiverId: selectedUser._id,
                content: newMessage
            });

            socket.emit('send_message', {
                receiverId: selectedUser._id,
                message: data
            });

            setMessages(prev => [...prev, data]);
            setNewMessage('');

            setConversations(prev => {
                const newConvs = [...prev];
                const convIdx = newConvs.findIndex(c => c.user._id === selectedUser._id);
                if (convIdx !== -1) {
                    const conv = newConvs[convIdx];
                    newConvs.splice(convIdx, 1);
                    newConvs.unshift({
                        ...conv,
                        lastMessage: data.content,
                        lastMessageTime: data.createdAt
                    });
                }
                return newConvs;
            });

        } catch (error) {
            console.error(error);
        }
    };

    if (loading || !user) return null;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-100px)] flex flex-col md:flex-row gap-6">

            {/* Conversations Sidebar */}
            <div className={`md:w-1/3 flex flex-col bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden ${selectedUser ? 'hidden md:flex' : 'flex w-full'}`}>
                <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                        <Mail className="mr-2 text-blue-600" size={24} /> Messages
                    </h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search chats..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm transition"
                        />
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto">
                    {fetchingConversations ? (
                        <div className="flex justify-center items-center h-32">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : conversations.length === 0 ? (
                        <div className="p-10 text-center text-gray-500">
                            <MessageCircle className="mx-auto mb-4 text-gray-300" size={48} />
                            <p>No conversations yet.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {conversations.map((conv) => (
                                <button
                                    key={conv.user._id}
                                    onClick={() => selectConversation(conv.user)}
                                    className={`w-full p-4 flex items-center hover:bg-blue-50/50 transition border-l-4 ${selectedUser?._id === conv.user._id ? 'border-blue-600 bg-blue-50/30' : 'border-transparent'}`}
                                >
                                    <img
                                        src={getImageUrl(conv.user.profilePicture)}
                                        alt={conv.user.name}
                                        className="w-12 h-12 rounded-full object-cover mr-4 border border-gray-100"
                                    />
                                    <div className="flex-grow text-left">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-gray-900 truncate">{conv.user.name}</h3>
                                            <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                                                {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage}</p>
                                        {conv.item && (
                                            <span className="inline-block mt-1 text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
                                                Re: {conv.item.title}
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className={`flex-grow flex flex-col bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden ${!selectedUser ? 'hidden md:flex items-center justify-center bg-gray-50/30' : 'flex'}`}>
                {selectedUser ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-gray-100 bg-white flex items-center justify-between shadow-sm z-10">
                            <div className="flex items-center">
                                <button onClick={() => setSelectedUser(null)} className="mr-4 md:hidden text-gray-500 hover:text-gray-900">
                                    <ArrowLeft size={24} />
                                </button>
                                <img
                                    src={getImageUrl(selectedUser.profilePicture)}
                                    alt={selectedUser.name}
                                    className="w-10 h-10 rounded-full object-cover mr-3 border border-gray-100"
                                />
                                <div>
                                    <h3 className="font-bold text-gray-900">{selectedUser.name}</h3>
                                    <p className="text-[10px] text-green-500 flex items-center">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                                        Active now
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-2 text-gray-400 hover:text-blue-600 transition hover:bg-blue-50 rounded-full" title="View Profile"><User size={20} /></button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-grow p-6 overflow-y-auto bg-blue-50/30 flex flex-col gap-4">
                            {fetchingMessages ? (
                                <div className="flex justify-center items-center h-full">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                            ) : (
                                <>
                                    {messages.map((msg, idx) => {
                                        const senderId = typeof msg.sender === 'string' ? msg.sender : msg.sender._id;
                                        const isMe = senderId === user._id;
                                        return (
                                            <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm relative ${isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                                                    <p className="text-sm leading-relaxed">{msg.content}</p>
                                                    <span className={`text-[9px] block mt-1 opacity-60 text-right ${isMe ? 'text-blue-50' : 'text-gray-400'}`}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </>
                            )}
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex items-center shadow-inner-top">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type your message here..."
                                className="flex-grow px-5 py-3 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 focus:bg-white outline-none text-sm transition"
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim()}
                                className="ml-3 p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg shadow-blue-100 transform active:scale-95 flex-shrink-0"
                            >
                                <Send size={20} />
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="text-center p-12 max-w-sm">
                        <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                            <MessageCircle size={40} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Select a Conversation</h3>
                        <p className="text-gray-500 leading-relaxed">Choose a chat from the sidebar to view messages and start talking with buyers or sellers.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Messages;
