import React, { useEffect, useState } from 'react';
import { Plus, Search, Filter, Loader, ArrowRight, Trash2, X, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Projects = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '' });
    const [inviteCode, setInviteCode] = useState('');
    const [joining, setJoining] = useState(false);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await api.get('/projects');
            setProjects(data);
        } catch (err) {
            console.error(err);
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

    const handleDeleteProject = async (e, projectId) => {
        e.preventDefault(); // Prevent navigation
        if (!window.confirm("Are you sure you want to delete this project?")) return;

        try {
            await api.delete(`/projects/${projectId}`);
            setProjects(projects.filter(p => p._id !== projectId));
        } catch (error) {
            console.error(error);
        }
    };

    const handleJoinProject = async (e) => {
        e.preventDefault();
        setJoining(true);
        try {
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
            navigate(`/projects/${data.project._id}`);
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.error || "Failed to join project.");
        } finally {
            setJoining(false);
        }
    };

    const filteredProjects = projects.filter(project =>
        project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Projects</h1>
                    <p className="text-slate-500 dark:text-slate-400">Manage and track all your active team workspaces.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            className="pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowJoinModal(true)}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-white rounded-lg flex items-center gap-2 text-sm font-bold transition-all border border-slate-200 dark:border-slate-700"
                    >
                        <Users size={18} />
                        Join
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 text-sm font-bold transition-all shadow-lg shadow-blue-500/20"
                    >
                        <Plus size={18} />
                        New Project
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-20"><Loader className="animate-spin text-blue-500 h-10 w-10" /></div>
            ) : filteredProjects.length === 0 ? (
                <div className="text-center p-20 bg-slate-100 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/50 rounded-2xl border-dashed">
                    <p className="text-slate-500 dark:text-slate-500 mb-4 text-lg">No projects found.</p>
                    {projects.length === 0 && (
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={() => setShowJoinModal(true)}
                                className="px-6 py-2 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white rounded-lg font-bold"
                            >
                                Join a Project
                            </button>
                            <button
                                onClick={() => setShowModal(true)}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold"
                            >
                                Start First Project
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {filteredProjects.map((project) => (
                        <Link
                            to={`/projects/${project._id}`}
                            key={project._id}
                            className="bg-white dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all border border-slate-200 dark:border-slate-700/50 p-6 rounded-2xl flex items-center justify-between group"
                        >
                            <div className="flex items-center gap-6">
                                <div className="h-14 w-14 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-xl flex items-center justify-center text-2xl border border-blue-500/20 group-hover:scale-110 transition-transform">
                                    📁
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl text-slate-800 dark:text-white mb-1 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">{project.title}</h3>
                                    <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                                        <span className="flex items-center gap-1.5"><Users size={12} /> {project.members?.length || 1} Members</span>
                                        <span className="h-4 w-px bg-slate-300 dark:bg-slate-700"></span>
                                        <span className="text-emerald-500 dark:text-emerald-400 uppercase tracking-wider">Active</span>
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 line-clamp-1">
                                        {project.description || 'No description provided.'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-slate-400">
                                <button
                                    onClick={(e) => handleDeleteProject(e, project._id)}
                                    className="p-2 hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors z-10"
                                    title="Delete Project"
                                >
                                    <Trash2 size={18} />
                                </button>
                                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Create Project Modal */}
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
                                    rows="3"
                                />
                            </div>
                            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold">Create Project</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Join Project Modal */}
            {showJoinModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm text-left">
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
        </div>
    );
};

export default Projects;
