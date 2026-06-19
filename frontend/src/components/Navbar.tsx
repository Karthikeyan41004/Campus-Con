import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, PlusCircle, Search, Menu, X, Mail, Users, Info } from 'lucide-react';

const getImageUrl = (url: string | undefined) => {
    if (!url) return 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg';
    if (url.startsWith('http')) return url;
    return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${url}`;
};

const Navbar: React.FC = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setMenuOpen(false);
    };

    return (
        <nav className="fixed top-0 w-full z-50 bg-white shadow-sm border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center">
                        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-500 bg-clip-text text-transparent">
                            Campus-Con
                        </Link>
                    </div>

                    <div className="hidden md:flex space-x-6 items-center">
                        <Link to="/items" className="flex items-center text-gray-600 hover:text-blue-600 font-medium transition-colors">
                            <Search className="w-4 h-4 mr-1" /> Browse
                        </Link>
                        <Link to="/messages" className="flex items-center text-gray-600 hover:text-blue-600 font-medium transition-colors">
                            <Mail className="w-4 h-4 mr-1" /> Messages
                        </Link>
                        <Link to="/communication" className="flex items-center text-gray-600 hover:text-blue-600 font-medium transition-colors">
                            <Users className="w-4 h-4 mr-1" /> Communication
                        </Link>
                        <Link to="/about" className="flex items-center text-gray-600 hover:text-blue-600 font-medium transition-colors">
                            <Info className="w-4 h-4 mr-1" /> About
                        </Link>


                        {user ? (
                            <>
                                <Link to="/post" className="flex items-center text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-full font-medium transition-all shadow-md shadow-blue-200">
                                    <PlusCircle className="w-4 h-4 mr-2" /> Post Item
                                </Link>
                                <div className="relative mx-2 group cursor-pointer py-4">
                                    <div className="flex items-center text-gray-700 font-medium hover:text-blue-600 transition-colors">
                                        <img src={getImageUrl(user.profilePicture)} alt={user.name} className="w-9 h-9 rounded-full mr-2 object-cover border-2 border-transparent group-hover:border-blue-500 transition-all duration-300 shadow-sm" />
                                        {user.name.split(' ')[0]}
                                    </div>
                                    <div className="absolute right-0 top-full mt-0 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right scale-95 group-hover:scale-100 z-50">
                                        <div className="p-2 space-y-1">
                                            {user.isAdmin && (
                                                <Link to="/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 rounded-lg transition-colors font-semibold">
                                                    Admin Panel
                                                </Link>
                                            )}
                                            <Link to="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 rounded-lg transition-colors">Dashboard</Link>
                                            <Link to="/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 rounded-lg transition-colors">Settings</Link>
                                            <div className="h-px bg-gray-100 my-1"></div>
                                            <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center"><LogOut className="w-4 h-4 mr-2" /> Logout</button>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">Login</Link>
                                <Link to="/register" className="bg-blue-600 text-white px-5 py-2 rounded-full font-medium hover:bg-blue-700 transition-all shadow-md shadow-blue-200">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="md:hidden flex items-center">
                        <button onClick={() => setMenuOpen(!menuOpen)} className="text-gray-600 p-2">
                            {menuOpen ? <X /> : <Menu />}
                        </button>
                    </div>
                </div>
            </div>

            {menuOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
                    <div className="px-4 pt-2 pb-6 space-y-3">
                        <Link to="/items" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-medium py-2 border-b border-gray-50 flex items-center"><Search className="w-4 h-4 mr-2" /> Browse Items</Link>
                        <Link to="/messages" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-medium py-2 border-b border-gray-50 flex items-center"><Mail className="w-4 h-4 mr-2" /> My Messages</Link>
                        <Link to="/communication" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-medium py-2 border-b border-gray-50 flex items-center"><Users className="w-4 h-4 mr-2" /> Communication</Link>
                        <Link to="/about" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-medium py-2 border-b border-gray-50 flex items-center"><Info className="w-4 h-4 mr-2" /> About</Link>

                        {user ? (
                            <>
                                {user.isAdmin && (
                                    <Link to="/admin" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-semibold py-2 border-b border-gray-50">
                                        Admin Panel
                                    </Link>
                                )}
                                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-medium py-2 border-b border-gray-50">My Dashboard</Link>
                                <Link to="/settings" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-medium py-2 border-b border-gray-50">Settings</Link>
                                <Link to="/post" onClick={() => setMenuOpen(false)} className="block text-blue-600 font-medium py-2 border-b border-gray-50">Post New Item</Link>
                                <button onClick={handleLogout} className="block w-full text-left text-red-500 font-medium py-2">Logout</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={() => setMenuOpen(false)} className="block text-gray-600 font-medium py-2 border-b border-gray-50">Login</Link>
                                <Link to="/register" onClick={() => setMenuOpen(false)} className="block text-blue-600 font-medium py-2">Sign Up</Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
