import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, User, Bell, Shield, Palette, Save, Loader, ToggleLeft, ToggleRight, Moon, Sun, Lock, Smartphone } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { loginSuccess } from "../store/authSlice";
import api from '../utils/api';

const Settings = () => {
    const { user } = useSelector(state => state.auth);
    const dispatch = useDispatch();

    // UI State
    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Theme State
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');

    // Form State
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        bio: user?.bio || 'Full Stack Developer | React Enthusiast'
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        setLoading(true);
        setMessage('');
        try {
            const { data } = await api.put(`/auth/${user._id}`, formData);
            dispatch(loginSuccess({ user: data, token: 'fake-jwt-token-login' }));
            setMessage('Profile updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Update failed:', error.response?.data || error.message);
            setMessage(`Failed to update profile: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async () => {
        setLoading(true);
        setMessage('');
        try {
            await api.put(`/auth/change-password/${user._id}`, passwordData);
            setMessage('Password updated successfully!');
            setPasswordData({ currentPassword: '', newPassword: '' });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Password update failed:', error);
            setMessage(`Failed to update password: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);

        if (newTheme === 'system') {
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                document.documentElement.classList.add('dark');
                document.documentElement.style.colorScheme = 'dark';
            } else {
                document.documentElement.classList.remove('dark');
                document.documentElement.style.colorScheme = 'light';
            }
        } else if (newTheme === 'light') {
            document.documentElement.classList.remove('dark');
            document.documentElement.style.colorScheme = 'light';
        } else {
            document.documentElement.classList.add('dark');
            document.documentElement.style.colorScheme = 'dark';
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className={`text-xl font-bold mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Profile Settings</h2>
                        <div className="flex items-center gap-6">
                            <div className="h-20 w-20 rounded-full bg-slate-700 flex items-center justify-center text-3xl font-bold border-2 border-slate-600 text-slate-300">
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors cursor-pointer">
                                Change Avatar
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={`text-sm font-medium ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'}`}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-sm font-medium ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'}`}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className={`text-sm font-medium ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>Bio</label>
                            <textarea
                                rows="4"
                                name="bio"
                                value={formData.bio}
                                onChange={handleChange}
                                className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'}`}
                            />
                        </div>
                        <div className="pt-4 flex items-center justify-between">
                            <span className={`text-sm font-medium ${message.includes('success') ? 'text-green-500' : 'text-red-500'}`}>
                                {message}
                            </span>
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                            >
                                {loading && <Loader size={16} className="animate-spin" />}
                                Save Changes
                            </button>
                        </div>
                    </div>
                );
            case 'notifications':
                return (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className={`text-xl font-bold mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Notifications</h2>
                        <div className="space-y-4">
                            {[
                                { title: 'Email Notifications', desc: 'Receive emails about your account activity.' },
                                { title: 'Push Notifications', desc: 'Receive push notifications on your device.' },
                                { title: 'Project Updates', desc: 'Get notified when a project is updated.' },
                                { title: 'Task Reminders', desc: 'Get reminders for upcoming tasks.' }
                            ].map((item, i) => (
                                <div key={i} className={`flex items-center justify-between p-4 rounded-xl border ${theme === 'light' ? 'bg-white border-slate-200' : 'bg-slate-800/80 border-slate-700/50'}`}>
                                    <div>
                                        <h3 className={`font-medium ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>{item.title}</h3>
                                        <p className="text-sm text-slate-400">{item.desc}</p>
                                    </div>
                                    <button className="text-blue-500 hover:text-blue-400">
                                        <ToggleRight size={32} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'security':
                return (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className={`text-xl font-bold mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Security</h2>
                        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl mb-6">
                            <div className="flex gap-3">
                                <Lock className="text-yellow-500 mt-1" size={20} />
                                <div>
                                    <h3 className="font-bold text-yellow-500">Password Requirements</h3>
                                    <p className="text-sm text-yellow-500/80 mt-1">Ensure your account is using a long, random password to stay secure.</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className={`text-sm font-medium ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>Current Password</label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'}`}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className={`text-sm font-medium ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 ${theme === 'light' ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'}`}
                                />
                            </div>
                            <div className="flex justify-between items-center">
                                <span className={`text-sm font-medium ${message.includes('success') ? 'text-green-500' : 'text-red-500'}`}>
                                    {message}
                                </span>
                                <button
                                    onClick={handleUpdatePassword}
                                    disabled={loading || !passwordData.currentPassword || !passwordData.newPassword}
                                    className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium disabled:opacity-50"
                                >
                                    {loading ? 'Updating...' : 'Update Password'}
                                </button>
                            </div>
                        </div>
                        <hr className={`my-6 ${theme === 'light' ? 'border-slate-200' : 'border-slate-700'}`} />
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className={`font-bold ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Two-Factor Authentication</h3>
                                <p className="text-sm text-slate-400 mt-1">Add an extra layer of security to your account.</p>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 bg-slate-700 rounded-lg text-slate-300 text-sm">
                                <Smartphone size={16} /> Disabled
                            </div>
                        </div>
                    </div>
                );
            case 'appearance':
                return (
                    <div className="space-y-6 animate-fadeIn">
                        <h2 className={`text-xl font-bold mb-6 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Appearance</h2>
                        <div className="grid grid-cols-3 gap-4">
                            <div onClick={() => handleThemeChange('dark')} className={`cursor-pointer group ${theme === 'dark' ? 'ring-2 ring-blue-500 rounded-xl' : ''}`}>
                                <div className="h-32 bg-slate-900 border-2 border-slate-700 rounded-xl mb-3 flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute inset-0 bg-slate-800 m-2 rounded-lg"></div>
                                    <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-slate-900 border-l border-slate-700"></div>
                                    <div className="absolute bottom-2 right-2 bg-blue-500 h-2 w-2 rounded-full"></div>
                                </div>
                                <div className={`text-center font-medium ${theme === 'dark' ? 'text-blue-400' : 'text-slate-500'}`}>Dark (Default)</div>
                            </div>
                            <div onClick={() => handleThemeChange('light')} className={`cursor-pointer group ${theme === 'light' ? 'ring-2 ring-blue-500 rounded-xl' : ''}`}>
                                <div className="h-32 bg-slate-200 border-2 border-slate-300 rounded-xl mb-3 flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute inset-0 bg-white m-2 rounded-lg"></div>
                                    <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-slate-100 border-l border-slate-200"></div>
                                </div>
                                <div className={`text-center font-medium ${theme === 'light' ? 'text-blue-600' : 'text-slate-500'}`}>Light</div>
                            </div>
                            <div onClick={() => handleThemeChange('system')} className={`cursor-pointer group ${theme === 'system' ? 'ring-2 ring-blue-500 rounded-xl' : ''}`}>
                                <div className="h-32 bg-slate-900 border-2 border-slate-600 rounded-xl mb-3 flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute inset-0 bg-slate-800 m-2 rounded-lg"></div>
                                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-900 via-transparent to-slate-200 opacity-50"></div>
                                    <div className="absolute bottom-2 right-2 flex gap-1">
                                        <div className="h-2 w-2 rounded-full bg-slate-400"></div>
                                        <div className="h-2 w-2 rounded-full bg-slate-600"></div>
                                    </div>
                                </div>
                                <div className={`text-center font-medium ${theme === 'system' ? 'text-blue-500' : 'text-slate-500'}`}>System</div>
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className={`text-2xl font-bold mb-8 ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Settings</h1>

            <div className={`grid grid-cols-1 md:grid-cols-3 gap-8`}>
                {/* Settings Sidebar */}
                <div className="space-y-2">
                    {[
                        { id: 'profile', icon: User, label: 'Profile' },
                        { id: 'notifications', icon: Bell, label: 'Notifications' },
                        { id: 'security', icon: Shield, label: 'Security' },
                        { id: 'appearance', icon: Palette, label: 'Appearance' },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : (theme === 'light' ? 'text-slate-600 hover:bg-slate-200' : 'text-slate-400 hover:bg-slate-800 hover:text-white')}`}
                        >
                            <item.icon size={18} />
                            {item.label}
                        </button>
                    ))}
                </div>

                {/* Settings Content */}
                <div className={`md:col-span-2 border rounded-2xl p-8 min-h-[500px] ${theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-800/50 border-slate-700'}`}>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default Settings;
