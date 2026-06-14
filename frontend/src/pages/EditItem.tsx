import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { UploadCloud, X, Loader2, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const EditItem: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user, loading } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Books',
        condition: 'Used',
        price: '',
        contactPreference: 'Chat',
        location: ''
    });

    const [existingImages, setExistingImages] = useState<string[]>([]);
    const [images, setImages] = useState<File[]>([]);
    const [previewUrls, setPreviewUrls] = useState<string[]>([]);
    const [error, setError] = useState('');
    const [isFetching, setIsFetching] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    useEffect(() => {
        const fetchItemData = async () => {
            try {
                const { data } = await api.get(`/api/items/${id}`);
                
                // Security Check: Is the logged-in user the seller?
                if (user && data.seller._id !== user._id) {
                    navigate('/dashboard');
                    return;
                }

                setFormData({
                    title: data.title,
                    description: data.description,
                    category: data.category,
                    condition: data.condition,
                    price: data.price.toString(),
                    contactPreference: data.contactPreference,
                    location: data.location
                });
                
                setExistingImages(data.images || []);

            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch item data');
            } finally {
                setIsFetching(false);
            }
        };

        if (user && id) {
            fetchItemData();
        }
    }, [id, user, navigate]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            if (images.length + selectedFiles.length > 5) {
                setError('Maximum 5 images allowed');
                return;
            }

            setImages(prev => [...prev, ...selectedFiles]);

            const newUrls = selectedFiles.map(file => URL.createObjectURL(file));
            setPreviewUrls(prev => [...prev, ...newUrls]);
        }
    };

    const removeNewImage = (index: number) => {
        const newImages = [...images];
        newImages.splice(index, 1);
        setImages(newImages);

        const newUrls = [...previewUrls];
        URL.revokeObjectURL(newUrls[index]);
        newUrls.splice(index, 1);
        setPreviewUrls(newUrls);
    };

    const uploadImages = async () => {
        if (images.length === 0) return [];

        const imageFormData = new FormData();
        images.forEach(image => {
            imageFormData.append('images', image);
        });

        const { data } = await api.post('/api/upload', imageFormData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        return data; // Array of paths
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            let itemData: any = {
                ...formData,
                price: Number(formData.price),
            };

            // If user uploads new images, replace old ones.
            if (images.length > 0) {
                const uploadedImagePaths = await uploadImages();
                itemData.images = uploadedImagePaths;
            }

            await api.put(`/api/items/${id}`, itemData);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update item');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading || isFetching || !user) {
         return <div className="min-h-screen flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
    }

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Edit Item</h2>
                </div>

                <div className="p-8">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center mb-6 shadow-sm border border-red-100">
                            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Existing Images Display */}
                        {existingImages.length > 0 && previewUrls.length === 0 && (
                             <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Current Images</label>
                                <div className="flex gap-4 overflow-x-auto pb-2">
                                    {existingImages.map((img, idx) => (
                                        <div key={idx} className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 border-2 border-gray-200">
                                            <img src={`${API_URL}${img}`} alt={`Current ${idx}`} className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Uploading new images will replace these.</p>
                             </div>
                        )}

                        {/* Image Upload box */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Upload New Images (Max 5)</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl hover:bg-gray-50 transition cursor-pointer" onClick={() => document.getElementById('file-upload')?.click()}>
                                <div className="space-y-1 text-center">
                                    <UploadCloud className="mx-auto h-12 w-12 text-blue-400" />
                                    <div className="flex text-sm text-gray-600 justify-center">
                                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                                            <span>Click to upload</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="*/*" onChange={handleImageChange} />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-gray-500">Any format up to 5MB</p>
                                </div>
                            </div>

                            {previewUrls.length > 0 && (
                                <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4">
                                    {previewUrls.map((url, index) => (
                                        <div key={index} className="relative rounded-lg overflow-hidden h-24 shadow-sm border border-gray-200">
                                            <img src={url} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                                            <button type="button" onClick={(e) => { e.stopPropagation(); removeNewImage(index); }} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-80 hover:opacity-100 transition z-10">
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input type="text" name="title" required value={formData.title} onChange={handleInputChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-50 focus:bg-white transition" placeholder="e.g. Engineering Mathematics Volume 1" />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea name="description" required rows={4} value={formData.description} onChange={handleInputChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-50 focus:bg-white transition" placeholder="Describe the item condition, features, etc." />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select name="category" value={formData.category} onChange={handleInputChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-50 focus:bg-white transition">
                                    <option value="Books">Books & Notes</option>
                                    <option value="Electronics">Electronics</option>
                                    <option value="Sports">Sports</option>
                                    <option value="Hostel Items">Hostel Items</option>
                                    <option value="Others">Others</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                                <select name="condition" value={formData.condition} onChange={handleInputChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-50 focus:bg-white transition">
                                    <option value="New">New / Like New</option>
                                    <option value="Used">Used / Good Condition</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                                <input type="number" name="price" required min="0" value={formData.price} onChange={handleInputChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-50 focus:bg-white transition" placeholder="0" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Location on Campus</label>
                                <input type="text" name="location" required value={formData.location} onChange={handleInputChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-50 focus:bg-white transition" placeholder="e.g. Block C Hostel, Cafeteria" />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Contact Method</label>
                                <select name="contactPreference" value={formData.contactPreference} onChange={handleInputChange} className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-50 focus:bg-white transition">
                                    <option value="Chat">In-App Chat (Recommended)</option>
                                    <option value="Phone">Phone / WhatsApp</option>
                                    <option value="Email">Email</option>
                                </select>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                            <button type="button" onClick={() => navigate('/dashboard')} className="px-6 py-3 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none transition">
                                Cancel
                            </button>
                            <button type="submit" disabled={isSubmitting} className="px-6 py-3 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:opacity-70 transition flex items-center justify-center">
                                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                {isSubmitting ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditItem;
