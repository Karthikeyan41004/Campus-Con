import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { Users, Send, MessageSquare, Loader2, AlertCircle, Plus } from 'lucide-react';

interface Post {
    _id: string;
    title: string;
    content: string;
    category: string;
    authorName: string;
    authorRole: string;
    createdAt: string;
}

const Communication: React.FC = () => {
    const { user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState<'student' | 'staff' | 'common'>('common');
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showPostModal, setShowPostModal] = useState(false);
    const [newPost, setNewPost] = useState({ title: '', content: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            // Default tab based on role if common is not preferred
            // but the prompt says Common is accessible to both.
        }
    }, [user]);

    useEffect(() => {
        fetchPosts();
    }, [activeTab]);

    const fetchPosts = async () => {
        setLoading(true);
        setError('');
        try {
            const { data } = await api.get(`/api/communications/${activeTab}`);
            setPosts(data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch posts');
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/api/communications', {
                ...newPost,
                category: activeTab
            });
            setNewPost({ title: '', content: '' });
            setShowPostModal(false);
            fetchPosts();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create post');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!user) return <div className="p-8 text-center text-gray-500">Please log in to access this module.</div>;

    const tabs = [
        { id: 'student', label: 'Student', icon: Users, show: user.role === 'student' || user.isAdmin },
        { id: 'staff', label: 'Staff', icon: Users, show: user.role === 'staff' || user.isAdmin },
        { id: 'common', label: 'Common', icon: MessageSquare, show: true },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <Users className="w-8 h-8 mr-3 text-blue-600" />
                        Communication Hub
                    </h1>
                    <p className="text-gray-600 mt-1">Connect and share within your community.</p>
                </div>
                <button
                    onClick={() => setShowPostModal(true)}
                    className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-200"
                >
                    <Plus className="w-5 h-5 mr-2" /> Start Discussion
                </button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-2xl mb-8 w-full md:w-max">
                {tabs.filter(t => t.show).map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                            activeTab === tab.id
                                ? 'bg-white text-blue-600 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <tab.icon className="w-4 h-4 mr-2" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center mb-6 border border-red-100">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
                    <p className="text-gray-500 font-medium">Loading discussions...</p>
                </div>
            ) : posts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post) => (
                        <div key={post._id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between mb-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                    post.category === 'student' ? 'bg-green-100 text-green-600' :
                                    post.category === 'staff' ? 'bg-purple-100 text-purple-600' :
                                    'bg-blue-100 text-blue-600'
                                }`}>
                                    {post.category}
                                </span>
                                <span className="text-xs text-gray-400 font-medium">
                                    {new Date(post.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                                {post.title}
                            </h3>
                            <p className="text-gray-600 text-sm line-clamp-3 mb-4 leading-relaxed">
                                {post.content}
                            </p>
                            <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                                <div className="flex items-center">
                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-xs font-bold mr-2">
                                        {post.authorName.charAt(0)}
                                    </div>
                                    <div className="text-xs">
                                        <p className="font-bold text-gray-900">{post.authorName}</p>
                                        <p className="text-gray-500 capitalize">{post.authorRole}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                    <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No discussions yet</h3>
                    <p className="text-gray-500 max-w-xs mx-auto">Be the first to start a conversation in the {activeTab} category!</p>
                </div>
            )}

            {/* Post Modal */}
            {showPostModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowPostModal(false)}></div>
                    <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">New Discussion</h2>
                                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase ${
                                    activeTab === 'student' ? 'bg-green-100 text-green-600' :
                                    activeTab === 'staff' ? 'bg-purple-100 text-purple-600' :
                                    'bg-blue-100 text-blue-600'
                                }`}>
                                    Posting to: {activeTab}
                                </span>
                            </div>
                            <form onSubmit={handleCreatePost} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Topic Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                                        placeholder="What's on your mind?"
                                        value={newPost.title}
                                        onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Content</label>
                                    <textarea
                                        required
                                        rows={5}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none resize-none"
                                        placeholder="Share more details..."
                                        value={newPost.content}
                                        onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                                    ></textarea>
                                </div>
                                <div className="flex gap-4 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowPostModal(false)}
                                        className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center disabled:opacity-50"
                                    >
                                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4 mr-2" /> Post Now</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Communication;
