import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { io, Socket } from 'socket.io-client';
import { MessageCircle, MapPin, Verified, Share2, AlertTriangle, X, Send } from 'lucide-react';

const ENDPOINT = import.meta.env.VITE_API_URL || 'http://localhost:5000';
var socket: Socket;

const getImageUrl = (url: string | undefined) => {
    if (!url) return 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg';
    if (url.startsWith('http') || url.startsWith('blob:')) return url;
    return `${ENDPOINT}${url}`;
};

const ItemDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [item, setItem] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);

    // Chat related state
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const { data } = await api.get(`/api/items/${id}`);
                setItem(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchItem();
    }, [id]);

    useEffect(() => {
        if (user && item && chatOpen) {
            socket = io(ENDPOINT);
            socket.emit('setup', user);

            const fetchMessages = async () => {
                try {
                    const { data } = await api.get(`/api/messages/${item.seller._id}`);
                    setMessages(data);
                    socket.emit('join chat', item.seller._id); // Join room based on seller ID for simplicity in 1-1
                } catch (error) {
                    console.error(error);
                }
            };
            fetchMessages();

            return () => {
                socket.disconnect();
            };
        }
    }, [user, item, chatOpen]);

    useEffect(() => {
        if (chatOpen && socket) {
            const handleReceiveMessage = (newMessageRecieved: any) => {
                setMessages(prev => [...prev, newMessageRecieved]);
            };

            socket.on('receive_message', handleReceiveMessage);

            return () => {
                socket.off('receive_message', handleReceiveMessage);
            };
        }
    }, [chatOpen]);


    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || !item) return;

        try {
            const { data } = await api.post('/api/messages', {
                receiverId: item.seller._id,
                content: newMessage,
                itemId: item._id
            });

            socket.emit('send_message', {
                receiverId: item.seller._id,
                message: data
            });

            setMessages([...messages, data]);
            setNewMessage('');
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="min-h-screen flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
    if (!item) return <div className="text-center py-20 text-2xl text-gray-500">Item not found</div>;

    const isOwner = user && user._id === item.seller._id;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">

                {/* Images Gallery */}
                <div className="md:w-3/5 p-6 bg-gray-50 border-r border-gray-100 flex flex-col">
                    <div className="bg-white rounded-2xl overflow-hidden aspect-[4/3] flex items-center justify-center border border-gray-200 shadow-sm relative mb-4">
                        {item.isSold && (
                            <div className="absolute top-4 right-4 bg-red-500 text-white font-bold px-4 py-1 rounded-full shadow-lg z-10 animate-pulse">
                                SOLD OUT
                            </div>
                        )}
                        {item.images && item.images.length > 0 ? (
                            <img src={`${ENDPOINT}${item.images[activeImage]}`} alt={item.title} className="w-full h-full object-contain" />
                        ) : (
                            <div className="text-gray-400">No images available</div>
                        )}
                    </div>

                    {item.images && item.images.length > 1 && (
                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                            {item.images.map((img: string, idx: number) => (
                                <button
                                    key={idx}
                                    onClick={() => setActiveImage(idx)}
                                    className={`w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition ${activeImage === idx ? 'border-blue-500 shadow-md ring-2 ring-blue-200' : 'border-transparent opacity-70 hover:opacity-100'}`}
                                >
                                    <img src={`${ENDPOINT}${img}`} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Item Details */}
                <div className="md:w-2/5 p-8 flex flex-col relative justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-4">
                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">{item.category}</span>
                            <button className="text-gray-400 hover:text-blue-500 transition"><Share2 size={20} /></button>
                        </div>

                        <h1 className="text-3xl font-extrabold text-gray-900 mb-2 leading-tight">{item.title}</h1>
                        <p className="text-4xl font-black text-blue-600 mb-6 font-mono tracking-tight">₹{item.price}</p>

                        <div className="space-y-4 mb-8">
                            <div className="flex items-center text-gray-600">
                                <MapPin className="w-5 h-5 mr-3 text-gray-400" />
                                <span>{item.location}</span>
                            </div>
                            <div className="flex justify-between border-t border-b border-gray-100 py-4 mt-4">
                                <div className="text-center px-4 border-r border-gray-100 w-1/2">
                                    <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Condition</p>
                                    <p className="font-bold text-gray-900">{item.condition}</p>
                                </div>
                                <div className="text-center px-4 w-1/2">
                                    <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Posted</p>
                                    <p className="font-bold text-gray-900">{new Date(item.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mb-8 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-3 text-lg">Description</h3>
                            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{item.description}</p>
                        </div>
                    </div>

                    {/* Seller Card & Actions */}
                    <div className="mt-8">
                        <h3 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-widest text-gray-500">Seller Information</h3>
                        <div className="flex items-center justify-between bg-white rounded-2xl p-4 border border-gray-200 shadow-sm mb-6">
                            <div className="flex items-center">
                                <img src={getImageUrl(item.seller.profilePicture)} alt={item.seller.name} className="w-12 h-12 rounded-full mr-4 border border-gray-200 object-cover" />
                                <div>
                                    <h4 className="font-bold text-gray-900 flex items-center">
                                        {item.seller.name} <Verified className="w-4 h-4 text-blue-500 ml-1" />
                                    </h4>
                                    <p className="text-xs text-gray-500">{item.seller.department} • {item.seller.year}</p>
                                </div>
                            </div>
                        </div>

                        {!isOwner && !item.isSold && (
                            <button
                                onClick={() => {
                                    if (!user) navigate('/login');
                                    else setChatOpen(true);
                                }}
                                className="w-full flex items-center justify-center px-8 py-4 bg-blue-600 text-white text-lg font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition transform hover:-translate-y-0.5"
                            >
                                <MessageCircle className="w-6 h-6 mr-2" />
                                {user ? 'Chat with Seller' : 'Login to Chat'}
                            </button>
                        )}

                        {isOwner && (
                            <div className="w-full text-center py-4 bg-gray-50 text-gray-500 rounded-xl font-medium border border-gray-200">
                                This is your listing. <Link to="/dashboard" className="text-blue-600 hover:underline">Manage in Dashboard</Link>.
                            </div>
                        )}

                        <button className="w-full mt-4 flex items-center justify-center text-red-500 text-sm font-medium hover:text-red-600 transition">
                            <AlertTriangle className="w-4 h-4 mr-1" /> Report this ad
                        </button>
                    </div>
                </div>
            </div>

            {/* Chat Bot Window */}
            {chatOpen && (
                <div className="fixed bottom-0 right-0 md:bottom-6 md:right-6 w-full md:w-96 bg-white rounded-t-2xl md:rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden z-50 transform transition-all translate-y-0 h-[500px] max-h-screen">
                    <div className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-md z-10">
                        <div className="flex items-center">
                            <img src={getImageUrl(item.seller.profilePicture)} alt={item.seller.name} className="w-8 h-8 rounded-full border border-blue-400 mr-3 object-cover" />
                            <div>
                                <h3 className="font-bold text-sm">{item.seller.name}</h3>
                                <p className="text-xs text-blue-200">Response usually in 1hr</p>
                            </div>
                        </div>
                        <button onClick={() => setChatOpen(false)} className="text-blue-100 hover:text-white transition p-1 rounded-full hover:bg-blue-700"><X size={20} /></button>
                    </div>

                    <div className="flex-grow bg-blue-50/30 p-4 overflow-y-auto flex flex-col gap-3 h-[350px]">
                        <div className="text-center mb-2">
                            <span className="text-[10px] text-gray-400 bg-white px-3 py-1 rounded-full border border-blue-50 shadow-sm">
                                Secured Campus Chat
                            </span>
                        </div>

                        {messages.length === 0 ? (
                            <div className="flex-grow flex flex-col items-center justify-center text-gray-400 opacity-50">
                                <MessageCircle size={32} className="mb-2" />
                                <p className="text-xs">Send a message to start bargaining!</p>
                            </div>
                        ) : (
                            messages.map((msg, idx) => {
                                const senderId = typeof msg.sender === 'string' ? msg.sender : msg.sender._id;
                                const isMe = senderId === user?._id;
                                return (
                                    <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] rounded-2xl px-4 py-2 shadow-sm relative ${isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}`}>
                                            <p className="text-sm">{msg.content}</p>
                                            <span className={`text-[9px] block mt-1 text-right ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                )
                            })
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-100 flex items-center shadow-inner-top">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            className="flex-grow bg-gray-100 border border-transparent focus:bg-white focus:border-blue-200 focus:ring-4 focus:ring-blue-50 rounded-xl px-4 py-2.5 outline-none text-sm transition"
                            placeholder="Type a message..."
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="ml-2 bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition transform active:scale-95 flex-shrink-0 shadow-lg shadow-blue-100"
                        >
                            <Send size={18} />
                        </button>
                    </form>

                </div>
            )}
        </div>
    );
};

export default ItemDetails;
