import React from 'react';
import { GitBranch, GitCommit, GitPullRequest, Star, Clock } from 'lucide-react';

const CodeCollab = () => {
    // Mock Repo Data
    const repos = [
        { id: 1, name: 'project-collab-client', stars: 12, forks: 4, lastUpdate: '2 hours ago', status: 'active' },
        { id: 2, name: 'project-collab-server', stars: 8, forks: 2, lastUpdate: '5 hours ago', status: 'active' },
    ];

    const commits = [
        { id: 'c1', message: 'feat: add auth persistence', author: 'Rahul', time: '10m ago' },
        { id: 'c2', message: 'fix: tailwind config issues', author: 'Rahul', time: '1h ago' },
        { id: 'c3', message: 'chore: initial commit', author: 'System', time: '2d ago' },
    ];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Repo View */}
            <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Connected Repositories</h2>
                    <button className="bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-white px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm  transition-colors">
                        Add Repository
                    </button>
                </div>

                {repos.map((repo) => (
                    <div key={repo.id} className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 hover:border-blue-500/50 dark:hover:border-slate-600 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
                                    <GitBranch size={20} className="text-blue-500 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors">{repo.name}</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">main • Updated {repo.lastUpdate}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400 text-sm">
                                <span className="flex items-center gap-1"><Star size={14} /> {repo.stars}</span>
                                <span className="flex items-center gap-1"><GitPullRequest size={14} /> {repo.forks}</span>
                            </div>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-700/50">
                            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Recent Commits</h4>
                            <div className="space-y-3">
                                {commits.map((commit) => (
                                    <div key={commit.id} className="flex items-center justify-between group">
                                        <div className="flex items-center gap-3">
                                            <GitCommit size={16} className="text-slate-400 dark:text-slate-500 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors" />
                                            <span className="text-sm text-slate-700 dark:text-slate-300 font-mono">{commit.message}</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-slate-500">
                                            <span>{commit.author}</span>
                                            <span>{commit.time}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Sidebar Status */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                        <GitPullRequest size={18} className="text-purple-500 dark:text-purple-400" />
                        Open Pull Requests
                    </h3>
                    <div className="space-y-4">
                        {[1, 2].map((pr) => (
                            <div key={pr} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer text-sm">
                                <div className="flex justify-between mb-1">
                                    <span className="text-slate-800 dark:text-white font-medium">Update Auth Flow</span>
                                    <span className="text-emerald-500 dark:text-green-400">#42</span>
                                </div>
                                <p className="text-slate-500 dark:text-slate-400 text-xs mb-2">opened 4 hours ago by rahul</p>
                                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                    <div className="bg-emerald-500 dark:bg-green-500 h-full w-2/3"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CodeCollab;
