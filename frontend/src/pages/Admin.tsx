import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { 
    ShieldCheck, 
    Users, 
    Mail, 
    Plus, 
    Trash2, 
    Search, 
    UserCheck, 
    UserX, 
    Loader2, 
    AlertCircle, 
    CheckCircle2 
} from 'lucide-react';

interface AllowedEmail {
    _id: string;
    email: string;
    role: 'student' | 'staff' | 'admin';
    createdAt: string;
}

interface UserAccount {
    _id: string;
    name: string;
    email: string;
    role: 'student' | 'staff' | 'admin';
    department: string;
    year: string;
    isBlocked: boolean;
    createdAt: string;
}

const Admin: React.FC = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const navigate = useNavigate();

    // Tabs
    const [activeTab, setActiveTab] = useState<'whitelist' | 'users'>('whitelist');

    // State lists
    const [allowedEmails, setAllowedEmails] = useState<AllowedEmail[]>([]);
    const [users, setUsers] = useState<UserAccount[]>([]);
    
    // UI states
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form inputs
    const [newEmail, setNewEmail] = useState('');
    const [newRole, setNewRole] = useState<'student' | 'staff' | 'admin'>('student');
    const [emailSearch, setEmailSearch] = useState('');
    const [userSearch, setUserSearch] = useState('');

    // Redirect if not admin
    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                navigate('/login');
            } else if (!user.isAdmin) {
                navigate('/dashboard');
            }
        }
    }, [user, authLoading, navigate]);

    // Fetch data
    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            const [allowedRes, usersRes] = await Promise.all([
                api.get('/api/users/allowed'),
                api.get('/api/users')
            ]);
            setAllowedEmails(allowedRes.data);
            setUsers(usersRes.data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load admin panel data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && user.isAdmin) {
            fetchData();
        }
    }, [user]);

    // Handle adding allowed email
    const handleAddEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const emailTrimmed = newEmail.trim().toLowerCase();
        if (!emailTrimmed) {
            setError('Email is required');
            return;
        }

        // Validate format
        const parts = emailTrimmed.split('@');
        if (parts.length !== 2) {
            setError('Please enter a valid email address');
            return;
        }

        const [prefix, domain] = parts;
        if (domain !== 'msajce.edu') {
            setError('Email must belong to the college domain (msajce.edu)');
            return;
        }

        if (newRole === 'student' && !/^\d+$/.test(prefix)) {
            setError('Student emails must use a numeric roll number (e.g. 311822104001@msajce.edu)');
            return;
        }

        setActionLoading('add-email');
        try {
            const { data } = await api.post('/api/users/allowed', {
                email: emailTrimmed,
                role: newRole
            });
            setAllowedEmails([data, ...allowedEmails]);
            setNewEmail('');
            setSuccess(`Successfully added ${emailTrimmed} to whitelist.`);
            
            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to whitelist email');
        } finally {
            setActionLoading(null);
        }
    };

    // Handle deleting allowed email
    const handleDeleteAllowed = async (id: string, email: string) => {
        if (!window.confirm(`Are you sure you want to remove ${email} from the whitelist?`)) {
            return;
        }

        setError('');
        setSuccess('');
        setActionLoading(`delete-${id}`);

        try {
            await api.delete(`/api/users/allowed/${id}`);
            setAllowedEmails(allowedEmails.filter(item => item._id !== id));
            setSuccess(`Successfully removed ${email} from whitelist.`);
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to remove whitelisted email');
        } finally {
            setActionLoading(null);
        }
    };

    // Handle toggle blocking user
    const handleToggleBlock = async (id: string, name: string, isCurrentlyBlocked: boolean) => {
        const actionText = isCurrentlyBlocked ? 'unblock' : 'block';
        if (!window.confirm(`Are you sure you want to ${actionText} user ${name}?`)) {
            return;
        }

        setError('');
        setSuccess('');
        setActionLoading(`block-${id}`);

        try {
            const { data } = await api.put(`/api/users/${id}/block`);
            setUsers(users.map(u => u._id === id ? { ...u, isBlocked: data.isBlocked } : u));
            setSuccess(`User ${name} has been successfully ${isCurrentlyBlocked ? 'unblocked' : 'blocked'}.`);
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || `Failed to ${actionText} user`);
        } finally {
            setActionLoading(null);
        }
    };

    // Filters
    const filteredEmails = allowedEmails.filter(item => 
        item.email.toLowerCase().includes(emailSearch.toLowerCase()) ||
        item.role.toLowerCase().includes(emailSearch.toLowerCase())
    );

    const filteredUsers = users.filter(acc => 
        acc.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        acc.email.toLowerCase().includes(userSearch.toLowerCase()) ||
        acc.department.toLowerCase().includes(userSearch.toLowerCase())
    );

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <Loader2 className="animate-spin h-12 w-12 text-blue-600" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {/* Header */}
            <div className="flex items-center space-x-3 mb-8">
                <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
                    <ShieldCheck size={32} />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Admin Control Panel</h1>
                    <p className="text-gray-500 text-sm">Manage authentication whitelist policies and active registered users.</p>
                </div>
            </div>

            {/* Alert Logs */}
            {error && (
                <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl flex items-center border border-red-100 shadow-sm animate-fade-in">
                    <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                    <p className="text-sm font-medium">{error}</p>
                </div>
            )}
            {success && (
                <div className="mb-6 bg-green-50 text-green-700 p-4 rounded-xl flex items-center border border-green-100 shadow-sm animate-fade-in">
                    <CheckCircle2 className="w-5 h-5 mr-3 flex-shrink-0" />
                    <p className="text-sm font-medium">{success}</p>
                </div>
            )}

            {/* Metrics cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center space-x-4">
                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-xl">
                        <Mail size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-400">Total Whitelisted Emails</p>
                        <h3 className="text-2xl font-bold text-gray-900">{allowedEmails.length}</h3>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center space-x-4">
                    <div className="p-4 bg-green-50 text-green-600 rounded-xl">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-400">Registered Accounts</p>
                        <h3 className="text-2xl font-bold text-gray-900">{users.length}</h3>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center space-x-4">
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl">
                        <UserX size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-400">Blocked Accounts</p>
                        <h3 className="text-2xl font-bold text-gray-900">{users.filter(u => u.isBlocked).length}</h3>
                    </div>
                </div>
            </div>

            {/* Main Tabs Dashboard */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Tabs Bar */}
                <div className="flex border-b border-gray-100 bg-gray-50/50">
                    <button
                        onClick={() => setActiveTab('whitelist')}
                        className={`flex-1 py-4 px-6 font-semibold text-sm flex justify-center items-center space-x-2 border-b-2 transition ${
                            activeTab === 'whitelist' 
                                ? 'border-blue-600 text-blue-600 bg-white' 
                                : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50/30'
                        }`}
                    >
                        <Mail size={18} />
                        <span>Whitelist Whitelist ({allowedEmails.length})</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`flex-1 py-4 px-6 font-semibold text-sm flex justify-center items-center space-x-2 border-b-2 transition ${
                            activeTab === 'users' 
                                ? 'border-blue-600 text-blue-600 bg-white' 
                                : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50/30'
                        }`}
                    >
                        <Users size={18} />
                        <span>Registered Users ({users.length})</span>
                    </button>
                </div>

                <div className="p-6">
                    {activeTab === 'whitelist' ? (
                        <div className="space-y-6">
                            {/* Whitelist controls */}
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Form to add new allowed email */}
                                <form onSubmit={handleAddEmail} className="lg:w-1/3 bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center">
                                            <Plus size={18} className="mr-1 text-blue-600" /> Whitelist New Email
                                        </h3>
                                        
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Email Address</label>
                                                <input
                                                    type="text"
                                                    value={newEmail}
                                                    onChange={(e) => setNewEmail(e.target.value)}
                                                    placeholder="e.g. 311822104001@msajce.edu"
                                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition"
                                                />
                                                <span className="text-[10px] text-gray-400 mt-1 block">
                                                    Format: digits@msajce.edu for students.
                                                </span>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Account Role</label>
                                                <select
                                                    value={newRole}
                                                    onChange={(e) => setNewRole(e.target.value as any)}
                                                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition"
                                                >
                                                    <option value="student">Student (Roll No Prefix Only)</option>
                                                    <option value="staff">Staff / Faculty</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={actionLoading === 'add-email'}
                                        className="mt-6 w-full py-2.5 px-4 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition flex items-center justify-center space-x-2 disabled:opacity-50"
                                    >
                                        {actionLoading === 'add-email' ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <>
                                                <Plus size={16} />
                                                <span>Add to Whitelist</span>
                                            </>
                                        )}
                                    </button>
                                </form>

                                {/* List of allowed emails */}
                                <div className="lg:w-2/3 flex flex-col space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-base font-bold text-gray-900">Whitelisted Domains & Emails</h3>
                                        {/* Search */}
                                        <div className="relative w-64">
                                            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="text"
                                                value={emailSearch}
                                                onChange={(e) => setEmailSearch(e.target.value)}
                                                placeholder="Search email or role..."
                                                className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                            />
                                        </div>
                                    </div>

                                    <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
                                                        <th className="px-6 py-3">Whitelisted Email</th>
                                                        <th className="px-6 py-3">Expected Role</th>
                                                        <th className="px-6 py-3 text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50 text-sm">
                                                    {filteredEmails.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={3} className="px-6 py-8 text-center text-gray-400">
                                                                No whitelisted emails match your search.
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        filteredEmails.map((item) => (
                                                            <tr key={item._id} className="hover:bg-gray-50/50 transition">
                                                                <td className="px-6 py-4 font-medium text-gray-900 flex items-center space-x-2">
                                                                    <Mail className="w-4 h-4 text-gray-400" />
                                                                    <span>{item.email}</span>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                                                                        item.role === 'admin' 
                                                                            ? 'bg-red-50 text-red-700' 
                                                                            : item.role === 'staff'
                                                                            ? 'bg-purple-50 text-purple-700'
                                                                            : 'bg-blue-50 text-blue-700'
                                                                    }`}>
                                                                        {item.role}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4 text-right">
                                                                    <button
                                                                        onClick={() => handleDeleteAllowed(item._id, item.email)}
                                                                        disabled={actionLoading === `delete-${item._id}`}
                                                                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                                                                        title="Revoke whitelist access"
                                                                    >
                                                                        {actionLoading === `delete-${item._id}` ? (
                                                                            <Loader2 size={16} className="animate-spin" />
                                                                        ) : (
                                                                            <Trash2 size={16} />
                                                                        )}
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        // Registered Users Tab
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-base font-bold text-gray-900">User Account Database</h3>
                                {/* Search */}
                                <div className="relative w-64">
                                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        value={userSearch}
                                        onChange={(e) => setUserSearch(e.target.value)}
                                        placeholder="Search by name, email, dept..."
                                        className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                    />
                                </div>
                            </div>

                            <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase">
                                                <th className="px-6 py-3">User</th>
                                                <th className="px-6 py-3">Role</th>
                                                <th className="px-6 py-3">Department & Year</th>
                                                <th className="px-6 py-3">Status</th>
                                                <th className="px-6 py-3 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50 text-sm">
                                            {filteredUsers.length === 0 ? (
                                                <tr>
                                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                                                        No users found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredUsers.map((acc) => (
                                                    <tr key={acc._id} className="hover:bg-gray-50/50 transition">
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col">
                                                                <span className="font-bold text-gray-900">{acc.name}</span>
                                                                <span className="text-xs text-gray-400">{acc.email}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                                                                acc.role === 'admin' 
                                                                    ? 'bg-red-50 text-red-700' 
                                                                    : acc.role === 'staff'
                                                                    ? 'bg-purple-50 text-purple-700'
                                                                    : 'bg-blue-50 text-blue-700'
                                                            }`}>
                                                                {acc.role}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col">
                                                                <span className="text-gray-800">{acc.department}</span>
                                                                <span className="text-xs text-gray-500">{acc.year}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                                                acc.isBlocked 
                                                                    ? 'bg-red-50 text-red-600 border border-red-100' 
                                                                    : 'bg-green-50 text-green-600 border border-green-100'
                                                            }`}>
                                                                {acc.isBlocked ? (
                                                                    <>
                                                                        <UserX className="w-3.5 h-3.5 mr-1" />
                                                                        <span>Blocked</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <UserCheck className="w-3.5 h-3.5 mr-1" />
                                                                        <span>Active</span>
                                                                    </>
                                                                )}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            {/* Prevent blocking oneself */}
                                                            {acc.email === user?.email ? (
                                                                <span className="text-xs text-gray-400 italic">Self</span>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleToggleBlock(acc._id, acc.name, acc.isBlocked)}
                                                                    disabled={actionLoading === `block-${acc._id}`}
                                                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1 float-right disabled:opacity-50 ${
                                                                        acc.isBlocked 
                                                                            ? 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100' 
                                                                            : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                                                    }`}
                                                                >
                                                                    {actionLoading === `block-${acc._id}` ? (
                                                                        <Loader2 size={12} className="animate-spin" />
                                                                    ) : acc.isBlocked ? (
                                                                        <>
                                                                            <UserCheck size={12} />
                                                                            <span>Unblock</span>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <UserX size={12} />
                                                                            <span>Block</span>
                                                                        </>
                                                                    )}
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Admin;
