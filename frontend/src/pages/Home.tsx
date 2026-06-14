import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Search, ShieldCheck, Zap } from 'lucide-react';

const Home: React.FC = () => {
    return (
        <div className="bg-white">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-green-50 pt-20 pb-32">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center md:text-left md:flex items-center justify-between">
                        <div className="md:w-1/2 mb-10 md:mb-0 pr-0 md:pr-10">
                            <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6 tracking-tight">
                                Your Campus.<br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-500">
                                    Your Marketplace.
                                </span>
                            </h1>
                            <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto md:mx-0">
                                Buy, sell, and exchange items exclusively with your college peers. Safe, trusted, and strictly within your campus community.
                            </p>
                            <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
                                <Link to="/items" className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1 transition-all flex items-center justify-center">
                                    <ShoppingBag className="w-5 h-5 mr-2" /> Start Browsing
                                </Link>
                                <Link to="/register" className="bg-white text-blue-600 border border-blue-100 px-8 py-4 rounded-full font-bold shadow-sm hover:shadow-md hover:bg-blue-50 transition-all text-center">
                                    Create Account
                                </Link>
                            </div>
                        </div>
                        <div className="md:w-1/2 relative">
                            <div className="absolute inset-0 bg-gradient-to-tr from-blue-200 to-green-200 blur-3xl opacity-50 rounded-full animate-pulse z-0"></div>
                            <img
                                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1471&q=80"
                                alt="Students collaborating"
                                className="relative z-10 rounded-2xl shadow-2xl shadow-blue-900/10 border-4 border-white transform transition duration-500 hover:scale-[1.02]"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Campus Exchange?</h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">We built a platform tailored specifically for the needs of college students.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-10">
                        <div className="bg-blue-50 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300 group">
                            <div className="bg-blue-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform">
                                <ShieldCheck size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">100% Verified Students</h3>
                            <p className="text-gray-600">Only users with an active college email (.edu) can join, ensuring a safe and scam-free environment.</p>
                        </div>
                        <div className="bg-green-50 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300 group">
                            <div className="bg-green-500 w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform">
                                <Search size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Hostel & College Stuff</h3>
                            <p className="text-gray-600">Find items perfectly suited for your dorm room, textbooks for your course, and reliable electronics.</p>
                        </div>
                        <div className="bg-indigo-50 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300 group">
                            <div className="bg-indigo-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform">
                                <Zap size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Quick Exchanges</h3>
                            <p className="text-gray-600">No need for shipping. Meet up directly on campus on your way to class and exchange immediately.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
