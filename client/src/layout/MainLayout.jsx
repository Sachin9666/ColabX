import React from 'react';
import Sidebar from './Sidebar';
import { Search, Bell, UserCircle } from 'lucide-react';
import { Outlet } from 'react-router-dom';

import { useSelector } from 'react-redux';

const MainLayout = () => {
    const { user } = useSelector(state => state.auth);

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white overflow-hidden font-sans selection:bg-blue-500/30">
            <Sidebar />

            <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-900 relative transition-colors duration-300">
                {/* Ambient background glow */}
                <div className="absolute top-[-20%] left-[20%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

                {/* Top Header */}
                <header className="h-20 border-b border-slate-200 dark:border-slate-700/50 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-8 z-10 transition-colors duration-300">
                    <div className="flex-1 max-w-xl">
                        <div className="relative group">
                            <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400 dark:text-slate-500 group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search tasks, projects, or code..."
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-slate-900 dark:text-slate-200 placeholder-slate-500 transition-all shadow-sm focus:shadow-blue-500/10"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6 pl-6">
                        <button className="relative p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors group">
                            <Bell size={22} className="text-slate-600 dark:text-slate-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors" />
                            <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                        </button>
                        <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-700 cursor-pointer hover:opacity-80 transition-opacity">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name || 'User'}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{user?.role || 'Member'}</p>
                            </div>
                            <div className="h-10 w-10 bg-gradient-to-tr from-emerald-400 to-cyan-500 rounded-full ring-2 ring-white dark:ring-slate-800 shadow-lg flex items-center justify-center text-slate-900 font-bold">
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div className="flex-1 overflow-auto p-8 relative z-0 scroll-smooth">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
