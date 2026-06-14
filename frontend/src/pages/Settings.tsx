import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { Camera, User, BookOpen, Clock, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const getImageUrl = (url: string | undefined) => {
    if (!url) return 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg';
    if (url.startsWith('http') || url.startsWith('blob:')) return url;
    return `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${url}`;
};

const Settings: React.FC = () => {
    const { user, login, loading } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        department: '',
        year: ''
    });

    const [profilePicture, setProfilePicture] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        } else if (user) {
            setFormData({
                name: user.name,
                department: user.department,
                year: user.year || ''
            });
            setProfilePicture(user.profilePicture || '');
            setPreviewUrl(user.profilePicture || '');
        }
    }, [user, loading, navigate]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const uploadImage = async (): Promise<string | null> => {
        if (!imageFile) return null;

        const imageFormData = new FormData();
        imageFormData.append('images', imageFile);

        const { data } = await api.post('/api/upload', imageFormData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        if (data && data.length > 0) {
            return data[0]; // Take the first uploaded image path
        }
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        setMessage('');

        try {
            let uploadedImagePath = profilePicture;
            
            if (imageFile) {
                const newPath = await uploadImage();
                if (newPath) {
                    uploadedImagePath = newPath;
                    setProfilePicture(newPath);
                }
            }

            const updateData = {
                ...formData,
                profilePicture: uploadedImagePath
            };

            const { data } = await api.put('/api/users/profile', updateData);
            login(data); // update global user state
            setMessage('Profile updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading || !user) return null;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="max-w-2xl mx-auto px-4 sm:px-6 py-12"
        >
            <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-8 md:py-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                    <h2 className="text-3xl font-bold text-white relative z-10 text-center">Settings & Profile</h2>
                    <p className="text-blue-100 mt-2 text-center relative z-10">Manage your account information</p>
                </div>

                <div className="px-8 py-10 relative">
                    <div className="absolute -top-16 left-1/2 transform -translate-x-1/2">
                        <div className="relative inline-block">
                            <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-white">
                                <img src={getImageUrl(previewUrl)} alt="Profile" className="w-full h-full object-cover" />
                            </div>
                            <label htmlFor="profile-upload" className="absolute bottom-1 right-1 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition shadow-md border-2 border-white group">
                                <Camera className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                <input id="profile-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                            </label>
                        </div>
                    </div>

                    <div className="mt-16">
                        {error && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center mb-6 border border-red-100">
                                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                                <span className="text-sm border-l border-red-200 pl-3 ml-1">{error}</span>
                            </motion.div>
                        )}

                        {message && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center mb-6 border border-green-100">
                                <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                                <span className="text-sm border-l border-green-200 pl-3 ml-1">{message}</span>
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                    <User className="w-4 h-4 mr-2 text-gray-400" /> Full Name
                                </label>
                                <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all focus:bg-white" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                        <BookOpen className="w-4 h-4 mr-2 text-gray-400" /> Department
                                    </label>
                                    <select name="department" value={formData.department} onChange={handleInputChange} className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all focus:bg-white">
                                        <option value="Computer Science">Computer Science</option>
                                        <option value="Information Technology">Information Technology</option>
                                        <option value="Electronics">Electronics</option>
                                        <option value="Mechanical">Mechanical</option>
                                        <option value="Civil">Civil</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                                        <Clock className="w-4 h-4 mr-2 text-gray-400" /> Year of Study
                                    </label>
                                    <select name="year" value={formData.year} onChange={handleInputChange} className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all focus:bg-white">
                                        <option value="1">1st Year</option>
                                        <option value="2">2nd Year</option>
                                        <option value="3">3rd Year</option>
                                        <option value="4">4th Year</option>
                                        <option value="Alumni">Alumni</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-100 flex justify-end gap-3">
                                <button type="button" onClick={() => navigate('/dashboard')} className="px-6 py-3 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition w-full sm:w-auto">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSubmitting} className="px-6 py-3 border border-transparent rounded-xl shadow-lg shadow-blue-200 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:opacity-70 transition flex items-center justify-center w-full sm:w-auto">
                                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default Settings;
