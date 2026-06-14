import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { Package, Settings, Camera, Trash2, ShieldCheck, Edit } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getImageUrl = (url: string | undefined) => {
    if (!url) return 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg';
    if (url.startsWith('http') || url.startsWith('blob:')) return url;
    return `${API_URL}${url}`;
};

interface Item {
    _id: string;
    title: string;
    price: number;
    category: string;
    isSold: boolean;
    images: string[];
    createdAt: string;
}

const Dashboard: React.FC = () => {
    const { user, loading } = useContext(AuthContext);
    const navigate = useNavigate();
    const [items, setItems] = useState<Item[]>([]);
    const [fetchingItems, setFetchingItems] = useState(true);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        const fetchMyItems = async () => {
            try {
                if (user) {
                    // We can filter items on the frontend or backend. Since our backend API returns all,
                    // we should ideally have a `/api/items/myitems` route, but to keep it simple we can just filter
                    // Or, update backend. Since we didn't make a /myitems route, let's filter after fetching 
                    // In production, we must do this on backend. For this task we'll fetch all and filter or update backend.
                    const { data } = await api.get(`/api/items?seller=${user._id}`);
                    setItems(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setFetchingItems(false);
            }
        };
        if (user) fetchMyItems();
    }, [user]);

    const handleDeleteItem = async (itemId: string) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await api.delete(`/api/items/${itemId}`);
                setItems(items.filter(item => item._id !== itemId));
            } catch (error) {
                console.error(error);
                alert("Failed to delete item");
            }
        }
    };

    const handleMarkSold = async (itemId: string, currentStatus: boolean) => {
        try {
            await api.put(`/api/items/${itemId}`, { isSold: !currentStatus });
            setItems(items.map(item => item._id === itemId ? { ...item, isSold: !currentStatus } : item));
        } catch (error) {
            console.error(error);
            alert("Failed to update status");
        }
    };

    if (loading || !user) {
        return <div className="min-h-screen flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

            {/* Profile Header */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                <div className="h-32 bg-gradient-to-r from-blue-500 to-green-400"></div>
                <div className="px-8 pb-8 relative">
                    <div className="flex justify-between items-end -mt-12 mb-6">
                        <div className="relative">
                            <img
                                src={getImageUrl(user.profilePicture)}
                                alt="Profile"
                                className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover bg-white"
                            />
                            <button className="absolute bottom-0 right-0 p-1.5 bg-gray-900 text-white rounded-full shadow-lg hover:bg-gray-800 transition">
                                <Camera size={14} />
                            </button>
                        </div>
                        <div className="flex space-x-3">
                            <Link to="/settings" className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center transition">
                                <Settings size={16} className="mr-2" /> Settings
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
                        <p className="text-gray-500 flex items-center mt-1">
                            <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded mr-2 uppercase tracking-wide">
                                {user.department}
                            </span>
                            <span>{user.year}</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Dashboard Content */}
            <div className="flex flex-col md:flex-row gap-8">

                {/* Sidebar */}
                <div className="md:w-1/4">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Dashboard Menu</h3>
                        <nav className="space-y-2">
                            <a href="#" className="flex items-center px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-medium transition">
                                <Package size={20} className="mr-3" /> My Listings
                            </a>
                            {user.isAdmin && (
                                <Link to="/admin" className="flex items-center px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition">
                                    <ShieldCheck size={20} className="mr-3" /> Admin Panel
                                </Link>
                            )}
                        </nav>
                    </div>
                </div>

                {/* Listings Area */}
                <div className="md:w-3/4">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Your Active Listings</h2>
                        <Link to="/post" className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition shadow-sm shadow-blue-200">
                            Post New Item
                        </Link>
                    </div>

                    {fetchingItems ? (
                        <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
                    ) : items.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
                            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Package size={32} />
                            </div>
                            <h3 className="text-xl font-medium text-gray-900 mb-2">No items listed yet</h3>
                            <p className="text-gray-500 max-w-sm mx-auto mb-6">Turn your unused college items into cash. List them today!</p>
                            <Link to="/post" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-blue-700 bg-blue-100 hover:bg-blue-200 transition">
                                List your first item
                            </Link>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <ul className="divide-y divide-gray-100">
                                {items.map((item) => (
                                    <li key={item._id} className="p-6 hover:bg-gray-50 transition flex flex-col sm:flex-row gap-6">
                                        <div className="sm:w-32 sm:h-32 flex-shrink-0 bg-gray-100 rounded-xl overflow-hidden relative">
                                            {item.images && item.images.length > 0 ? (
                                                <img src={`${API_URL}${item.images[0]}`} alt={item.title} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                                            )}
                                            {item.isSold && (
                                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                    <span className="text-white font-bold bg-green-500 px-3 py-1 rounded-full text-sm">SOLD</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-grow flex flex-col justify-between">
                                            <div>
                                                <div className="flex justify-between items-start">
                                                    <h4 className="text-xl font-bold text-gray-900 mb-1">{item.title}</h4>
                                                    <span className="text-lg font-bold text-blue-600">₹{item.price}</span>
                                                </div>
                                                <p className="text-sm text-gray-500 mb-2">Listed on {new Date(item.createdAt).toLocaleDateString()}</p>
                                                <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-md">{item.category}</span>
                                            </div>
                                            <div className="flex justify-end space-x-3 mt-4 sm:mt-0">
                                                <button
                                                    onClick={() => handleMarkSold(item._id, item.isSold)}
                                                    className={`px-4 py-2 text-sm font-medium rounded-lg border ${item.isSold ? 'bg-gray-100 text-gray-600 border-gray-200' : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100 transition'}`}
                                                >
                                                    {item.isSold ? 'Mark Available' : 'Mark Sold'}
                                                </button>
                                                <Link to={`/item/${item._id}`} className="px-4 py-2 bg-white text-gray-600 text-sm font-medium rounded-lg border border-gray-200 hover:bg-gray-50 transition flex items-center">
                                                    View
                                                </Link>
                                                <Link to={`/edit-item/${item._id}`} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition" title="Edit Item">
                                                    <Edit size={18} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDeleteItem(item._id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                                    title="Delete Item"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
