import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Search, Filter, Loader2, MapPin } from 'lucide-react';

interface Item {
    _id: string;
    title: string;
    price: number;
    category: string;
    images: string[];
    location: string;
    isSold: boolean;
    createdAt: string;
}

const Browse: React.FC = () => {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [keyword, setKeyword] = useState('');
    const [category, setCategory] = useState('');
    const [sort, setSort] = useState('');

    const fetchItems = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/api/items?keyword=${keyword}&category=${category}&sort=${sort}`);
            setItems(data.filter((item: Item) => !item.isSold)); // Only show unsold items
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, [category, sort]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchItems();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* Search and Filters */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                    <div className="flex-grow relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition shadow-sm"
                            placeholder="Search for books, laptops, cycles..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-4">
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="block w-full md:w-48 pl-3 pr-10 py-3 text-base border-gray-300 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm border transition shadow-sm bg-gray-50"
                        >
                            <option value="">All Categories</option>
                            <option value="Books">Books & Notes</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Sports">Sports</option>
                            <option value="Hostel Items">Hostel Items</option>
                            <option value="Others">Others</option>
                        </select>

                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            className="block w-full md:w-48 pl-3 pr-10 py-3 text-base border-gray-300 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm border transition shadow-sm bg-gray-50"
                        >
                            <option value="">Newest First</option>
                            <option value="price_low_high">Price: Low to High</option>
                            <option value="price_high_low">Price: High to Low</option>
                        </select>

                        <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition shadow-md md:w-auto w-full">
                            Search
                        </button>
                    </div>
                </form>
            </div>

            {/* Results Grid */}
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Explore Marketplace</h2>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                </div>
            ) : items.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
                    <Filter className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No items found</h3>
                    <p className="text-gray-500">Try adjusting your filters or search terms.</p>
                    <button onClick={() => { setKeyword(''); setCategory(''); setSort(''); }} className="mt-4 text-blue-600 font-medium hover:underline">Clear all filters</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {items.map((item) => (
                        <Link key={item._id} to={`/item/${item._id}`} className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
                            <div className="h-48 bg-gray-100 relative overflow-hidden">
                                {item.images && item.images.length > 0 ? (
                                    <img
                                        src={`http://localhost:5000${item.images[0]}`}
                                        alt={item.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                                )}
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-blue-600 shadow-sm border border-white/50">
                                    {item.category}
                                </div>
                            </div>

                            <div className="p-5 flex-grow flex flex-col justify-between">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">{item.title}</h3>
                                    <div className="flex items-center text-gray-500 text-sm mb-3">
                                        <MapPin size={14} className="mr-1" />
                                        <span className="line-clamp-1">{item.location}</span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center mt-2 pt-4 border-t border-gray-50">
                                    <span className="text-xl font-extrabold text-gray-900 tracking-tight">₹{item.price}</span>
                                    <span className="text-xs text-gray-400 font-medium">
                                        {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Browse;
