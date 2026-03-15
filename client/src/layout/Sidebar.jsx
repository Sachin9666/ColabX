import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom' ;
import { useDispatch } from 'react-redux';
import {
    Layout,
    CheckSquare,
    MessageSquare,
    Video,
    Code,
    Settings,
    LogOut,
    Folder
} from 'lucide-react';
import { logout } from '../store/authSlice';

const Sidebar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const navItems = [
        { icon: Layout, label: 'Dashboard', path: '/' },
        { icon: Folder, label: 'Projects', path: '/projects' },
        { icon: CheckSquare, label: 'My Tasks', path: '/tasks' },
        { icon: MessageSquare, label: 'Chat', path: '/chat' },
        { icon: Video, label: 'Meetings', path: '/meetings' },
        { icon: Code, label: 'Code', path: '/code' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className="w-64 bg-white/50 dark:bg-slate-800/50 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700/50 flex flex-col h-full transition-all duration-300">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700/50 flex items-center gap-3">
                <div className="h-8 w-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow-lg shadow-blue-500/20 flex items-center justify-center font-bold text-white text-lg">C</div>
                <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">ColabX</span>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
              ${isActive
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 scale-[1.02]'
                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-blue-600 dark:hover:text-white hover:translate-x-1'
                            }
            `}
                    >
                        <item.icon size={20} className="transition-transform group-hover:scale-110" />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-200 dark:border-slate-700/50">
                <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 flex items-center gap-3 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all duration-200 group"
                >
                    <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
