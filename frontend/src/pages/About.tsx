import React from 'react';
import { Shield, Users, Globe, CheckCircle } from 'lucide-react';

const About: React.FC = () => {
    return (
        <div className="bg-white min-h-screen">
            {/* Header / Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-green-50 pt-20 pb-24">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
                    <div className="absolute top-12 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 right-10 w-96 h-96 bg-green-400/10 rounded-full blur-3xl"></div>
                </div>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <span className="px-4 py-1.5 rounded-full text-xs font-extrabold uppercase bg-blue-50 text-blue-600 border border-blue-100 tracking-wider">
                        Our Mission
                    </span>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mt-6 mb-6 tracking-tight">
                        Connecting Campuses,<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-500">
                            Empowering Communities.
                        </span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                        Campus Exchange is a dedicated student-and-staff marketplace and discussion network designed to make university life more affordable, sustainable, and connected.
                    </p>
                </div>
            </div>

            {/* Core Values Section */}
            <div className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Built on Trust and Community</h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">We focus on three core pillars to deliver a secure and collaborative experience.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-10">
                        <div className="bg-gradient-to-b from-blue-50/50 to-white border border-blue-50 rounded-3xl p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="bg-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform shadow-lg shadow-blue-100">
                                <Shield size={26} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Strict Security</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Access is restricted exclusively to members with verified university credentials. By removing anonymous users and external buyers, we eliminate common online scams.
                            </p>
                        </div>
                        <div className="bg-gradient-to-b from-green-50/50 to-white border border-green-50 rounded-3xl p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="bg-green-500 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform shadow-lg shadow-green-100">
                                <Globe size={26} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Eco-Friendly Exchange</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Keep goods circular. Instead of throwing away old textbooks, furniture, and appliances, pass them on to the next generation of students and reduce campus carbon footprint.
                            </p>
                        </div>
                        <div className="bg-gradient-to-b from-indigo-50/50 to-white border border-indigo-50 rounded-3xl p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                            <div className="bg-indigo-600 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white group-hover:scale-110 transition-transform shadow-lg shadow-indigo-100">
                                <Users size={26} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Role-Based Spaces</h3>
                            <p className="text-gray-600 leading-relaxed">
                                Our community is built for everyone. We provide tailored, private discussion spaces for students and faculty staff, alongside open public communication hub.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* How It Works */}
            <div className="py-20 bg-gray-50 border-y border-gray-100">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-16">How Campus Exchange Works</h2>
                    
                    <div className="space-y-12">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="bg-blue-600 text-white font-extrabold text-xl w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md">1</div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Register with Verified Credentials</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    Sign up using your college email address. The system automatically configures student and staff roles based on your registration details to unlock matching dashboard capabilities.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="bg-green-500 text-white font-extrabold text-xl w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md">2</div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Browse or List Items & Posts</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    Upload images of things you want to sell, configure price points, or look up academic textbooks. You can also start or join structured discussions in the Communication Hub under relevant tabs.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="bg-indigo-600 text-white font-extrabold text-xl w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md">3</div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Meet Safely on Campus</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    Coordinate details securely using our real-time messaging client. Once you have reached an agreement, meet on-campus in public, safe areas like the library, cafeteria, or dorm lobbies. No shipping costs, no waiting.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Impact/Stats section */}
            <div className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-10 md:p-16 relative overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.15),transparent_40%)]"></div>
                        <div className="relative z-10 grid md:grid-cols-2 gap-10 items-center">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-extrabold mb-6 leading-tight">Empowering a Connected College Ecosystem</h2>
                                <p className="text-blue-100 mb-8 leading-relaxed">
                                    By bridging commerce and community discussion, Campus Exchange serves as the ultimate hub for day-to-day student life. Save money on supplies, receive advice from staff, and connect with peers.
                                </p>
                                <ul className="space-y-3">
                                    <li className="flex items-center text-sm"><CheckCircle className="w-5 h-5 text-green-400 mr-3 shrink-0" /> Verified users with automatic role configuration</li>
                                    <li className="flex items-center text-sm"><CheckCircle className="w-5 h-5 text-green-400 mr-3 shrink-0" /> Local campus exchanges reducing shipping waste</li>
                                    <li className="flex items-center text-sm"><CheckCircle className="w-5 h-5 text-green-400 mr-3 shrink-0" /> Real-time peer messages & secure notifications</li>
                                </ul>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 text-center">
                                    <p className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">100%</p>
                                    <p className="text-sm font-bold text-blue-200 mt-2">Verified Members</p>
                                </div>
                                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 text-center">
                                    <p className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">Free</p>
                                    <p className="text-sm font-bold text-blue-200 mt-2">Listing Fees</p>
                                </div>
                                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 text-center">
                                    <p className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">0 min</p>
                                    <p className="text-sm font-bold text-blue-200 mt-2">Shipping Wait Time</p>
                                </div>
                                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10 text-center">
                                    <p className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">Circular</p>
                                    <p className="text-sm font-bold text-blue-200 mt-2">Campus Economy</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;
