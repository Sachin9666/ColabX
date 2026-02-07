import React, { useEffect, useState } from 'react';
import { Plus, Loader, X, CheckCircle2, Clock, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Dashboard = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [recentTasks, setRecentTasks] = useState([]);
    const [upcomingMeetings, setUpcomingMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '' });
    const [inviteCode, setInviteCode] = useState('');
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            // Fetch Projects
            const { data: projectsData } = await api.get('/projects');
            setProjects(projectsData);

            // Fetch Recent Tasks (from all projects)
            // Ideally backend would have /tasks/me or /tasks/recent
            // For now, aggregate top 3 pending tasks locally
            const allTasks = [];
            // Limit to first 3 projects to avoid too many requests in this simple loop
            for (let p of projectsData.slice(0, 5)) {
                const res = await api.get(`/tasks/${p._id}`);
                allTasks.push(...res.data.map(t => ({ ...t, projectName: p.title, projectId: p._id })));
            }
            // Sort by priority/date mock (since we don't have createdat explicitly sorted in API yet)
            setRecentTasks(allTasks.filter(t => t.status !== 'Done').slice(0, 3));

            // Fetch Meetings
            const { data: meetingsData } = await api.get('/meetings');
            setUpcomingMeetings(meetingsData.slice(0, 2));

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/projects', newProject);
            setProjects([data, ...projects]);
            setShowModal(false);
            setNewProject({ title: '', description: '' });
        } catch (error) {
            console.error(error);
        }
    };

    const handleJoinProject = async (e) => {
        e.preventDefault();
        setJoining(true);
        try {
            // Extract code from link if pasted as URL
            let code = inviteCode.trim();
            if (code.includes('/projects/join/')) {
                code = code.split('/projects/join/').pop().split('?')[0].split('#')[0];
            }
            // Remove any trailing slashes
            code = code.replace(/\/$/, "");

            const { data } = await api.post(`/projects/join/${code}`);
            setProjects([data.project, ...projects.filter(p => p._id !== data.project._id)]);
            setShowJoinModal(false);
            setInviteCode('');
            // Optional: alert("Joined project!"); 
            navigate(`/projects/${data.project._id}`);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.error || "Failed to join project.");
        } finally {
            setJoining(false);
        }
    };

    return (
        <>
            <div className="mb-8 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Recent Projects</h3>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowJoinModal(true)}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-white rounded-xl flex items-center gap-2 text-sm transition-all border border-slate-200 dark:border-slate-700"
                    >
                        <Users size={18} />
                        Join Project
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-2 text-sm transition-all shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95"
                    >
                        <Plus size={18} />
                        New Project
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-10"><Loader className="animate-spin text-blue-500" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                    {projects.length === 0 ? (
                        <div className="text-slate-500 col-span-full text-center py-10">
                            No projects found. Create one to get started!
                        </div>
                    ) : (
                        projects.slice(0, 6).map((project) => (
                            <Link to={`/projects/${project._id}`} key={project._id} className="block p-6 bg-white dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700/50 rounded-2xl hover:border-blue-500/50 transition-all group cursor-pointer hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="h-12 w-12 bg-slate-100 dark:bg-slate-700/50 rounded-xl flex items-center justify-center text-2xl shadow-inner">
                                        🚀
                                    </div>
                                    <span className="px-3 py-1 text-xs font-medium rounded-full border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                                        Active
                                    </span>
                                </div>
                                <h4 className="font-bold text-lg mb-2 text-slate-800 dark:text-slate-100 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                                    {project.title}
                                </h4>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed line-clamp-2">
                                    {project.description || 'No description provided.'}
                                </p>
                            </Link>
                        ))
                    )}
                </div>
            )}

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Create New Project</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateProject} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Title</label>
                                <input
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newProject.title}
                                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Description</label>
                                <textarea
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newProject.description}
                                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                                />
                            </div>
                            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold">Create</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Join Modal */}
            {showJoinModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Join a Project</h3>
                            <button onClick={() => setShowJoinModal(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleJoinProject} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Invitation Link or Code</label>
                                <input
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                                    placeholder="Paste link here..."
                                    value={inviteCode}
                                    onChange={(e) => setInviteCode(e.target.value)}
                                    required
                                />
                                <p className="text-[10px] text-slate-500 mt-2 italic">Example: http://.../projects/join/abc12345 or just the code abc12345</p>
                            </div>
                            <button
                                type="submit"
                                disabled={joining}
                                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center justify-center gap-2"
                            >
                                {joining ? <Loader size={18} className="animate-spin" /> : <Users size={18} />}
                                {joining ? "Joining..." : "Join Project"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Recent Activity Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Tasks */}
                <div className="p-6 bg-white dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700/50 rounded-2xl">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">My Tasks</h3>
                        <Link to="/tasks" className="text-sm text-blue-500 hover:underline">View All</Link>
                    </div>

                    {recentTasks.length === 0 ? (
                        <p className="text-slate-500 text-sm">No pending tasks.</p>
                    ) : (
                        <div className="space-y-4">
                            {recentTasks.map((task) => (
                                <Link to="/tasks" key={task._id} className="flex items-center gap-4 p-3 hover:bg-slate-50 dark:hover:bg-slate-700/30 rounded-lg transition-colors cursor-pointer group">
                                    <div className="h-5 w-5 rounded-md border-2 border-slate-300 dark:border-slate-500 flex items-center justify-center">

                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-500 dark:group-hover:text-blue-400">
                                            {task.title}
                                        </p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500">{task.projectName}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Meetings */}
                <div className="p-6 bg-white dark:bg-slate-800/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700/50 rounded-2xl">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Upcoming Meetings</h3>
                        <Link to="/meetings" className="text-sm text-blue-500 hover:underline">View All</Link>
                    </div>

                    {upcomingMeetings.length === 0 ? (
                        <p className="text-slate-500 text-sm">No upcoming meetings.</p>
                    ) : (
                        <div className="space-y-4">
                            {upcomingMeetings.map(meeting => (
                                <div key={meeting._id} className="flex items-center gap-4 p-4 bg-gradient-to-r from-purple-500/5 to-blue-500/5 dark:from-purple-500/10 dark:to-blue-500/10 border border-purple-500/20 rounded-xl">
                                    <div className="h-12 w-12 bg-white dark:bg-slate-800 rounded-lg flex flex-col items-center justify-center border border-slate-200 dark:border-slate-700 shadow-sm">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">{new Date(meeting.date).toLocaleString('default', { month: 'short' }).toUpperCase()}</span>
                                        <span className="text-lg font-bold text-slate-800 dark:text-white">{new Date(meeting.date).getDate()}</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 dark:text-white">{meeting.title}</h4>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">{meeting.startTime} • {meeting.duration} min</p>
                                    </div>
                                    <Link to="/meetings" className="ml-auto px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg transition-colors">
                                        Join
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Dashboard;
