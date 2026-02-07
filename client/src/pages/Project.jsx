import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { useSelector } from 'react-redux';
import {
    Layout,
    MessageSquare,
    FileText,
    Code as CodeIcon,
    Activity,
    Users,
    Settings,
    Plus,
    Github,
    Loader,
    Copy,
    Check,
    X,
    Mail,
    RefreshCw
} from 'lucide-react';
import KanbanBoard from '../components/kanban/KanbanBoard';

const Project = () => {
    const { id } = useParams();
    const { user } = useSelector(state => state.auth);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('tasks');
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [copied, setCopied] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [isRegenerating, setIsRegenerating] = useState(false);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const { data } = await api.get(`/projects/${id}`, {
                    headers: { 'x-user-id': user?._id }
                });
                setProject(data);
            } catch (error) {
                console.error('Error fetching project:', error);
            } finally {
                setLoading(false);
            }
        };
        if (id && user?._id) fetchProject();
    }, [id, user?._id]);

    const handleCopyLink = () => {
        const link = `${window.location.origin}/projects/join/${project.inviteCode}`;
        navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleRegenerateCode = async () => {
        if (!window.confirm("Are you sure? Old invitation links will stop working.")) return;
        setIsRegenerating(true);
        try {
            const { data } = await api.post(`/projects/${id}/regenerate-invite-code`, {}, {
                headers: { 'x-user-id': user?._id }
            });
            setProject({ ...project, inviteCode: data.inviteCode });
        } catch (error) {
            console.error('Error regenerating code:', error);
        } finally {
            setIsRegenerating(false);
        }
    };

    const handleInviteEmail = async (e) => {
        e.preventDefault();
        alert(`Invitation sent to ${inviteEmail} (Mock)`);
        setInviteEmail('');
    };

    // Tabs Configuration
    const tabs = [
        { id: 'tasks', label: 'Tasks', icon: Layout },
        { id: 'chat', label: 'Chat', icon: MessageSquare },
        { id: 'files', label: 'Files', icon: FileText },
        { id: 'code', label: 'Code', icon: CodeIcon },
        { id: 'activity', label: 'Activity', icon: Activity },
    ];

    if (loading) return (
        <div className="flex items-center justify-center h-full">
            <Loader className="animate-spin text-blue-500 h-10 w-10" />
        </div>
    );

    if (!project) return (
        <div className="text-center p-10 text-slate-400">Project not found or Access Denied</div>
    );

    const isOwner = project.createdBy === user?._id;

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            {/* Project Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-3xl font-bold text-white tracking-tight">{project.title}</h1>
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs font-bold rounded-full border border-green-500/20">Active</span>
                    </div>
                    <p className="text-slate-400">{project.description || 'No description provided.'}</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex -space-x-2 mr-2">
                        {project.members?.map((member, i) => (
                            <div
                                key={member._id}
                                title={member.name}
                                className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 border-2 border-slate-900 flex items-center justify-center text-xs font-bold hover:z-10 transition-all cursor-pointer"
                            >
                                {member.name.charAt(0).toUpperCase()}
                            </div>
                        ))}
                        <button
                            onClick={() => setShowInviteModal(true)}
                            className="h-9 w-9 rounded-full bg-slate-800 border-2 border-slate-900 border-dashed flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
                            title="Invite Member"
                        >
                            <Plus size={14} />
                        </button>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg transition-colors text-sm font-medium">
                        <Settings size={18} />
                        Settings
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg shadow-blue-500/20 transition-all text-sm font-bold">
                        <Github size={18} />
                        Connect Repo
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center border-b border-slate-700 mb-6 font-medium text-sm overflow-x-auto">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                        flex items-center gap-2 px-6 py-3 border-b-2 transition-colors whitespace-nowrap
                        ${activeTab === tab.id
                                ? 'border-blue-500 text-blue-400'
                                : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                            }
                    `}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 min-h-0">
                {activeTab === 'tasks' && <KanbanBoard />}
                {activeTab === 'chat' && (
                    <div className="flex items-center justify-center h-full text-slate-500">
                        Chat Module Placeholder
                    </div>
                )}
            </div>

            {/* Invite Modal */}
            {showInviteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
                    <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4">
                            <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-white mb-2">Invite Members</h2>
                            <p className="text-slate-400 text-sm">Add teammates to collaborate on this project.</p>
                        </div>

                        {/* Invite Link Section */}
                        <div className="mb-8">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Invitation Link</label>
                            <div className="flex gap-2">
                                <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-300 font-mono truncate">
                                    {window.location.origin}/projects/join/{project.inviteCode}
                                </div>
                                <button
                                    onClick={handleCopyLink}
                                    className={`p-3 rounded-xl transition-all ${copied ? 'bg-emerald-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                                >
                                    {copied ? <Check size={20} /> : <Copy size={20} />}
                                </button>
                            </div>
                            {isOwner && (
                                <button
                                    onClick={handleRegenerateCode}
                                    disabled={isRegenerating}
                                    className="flex items-center gap-1.5 mt-2 text-xs text-slate-500 hover:text-blue-400 transition-colors"
                                >
                                    <RefreshCw size={12} className={isRegenerating ? 'animate-spin' : ''} />
                                    Regenerate Link
                                </button>
                            )}
                        </div>

                        {/* Email Invite Section */}
                        <div className="border-t border-slate-800 pt-6">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Invite by Email</label>
                            <form onSubmit={handleInviteEmail} className="flex gap-2">
                                <div className="relative flex-1">
                                    <Mail size={16} className="absolute left-3 top-3.5 text-slate-500" />
                                    <input
                                        type="email"
                                        placeholder="colleague@example.com"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-300 focus:outline-none focus:border-blue-500 transition-colors"
                                        value={inviteEmail}
                                        onChange={(e) => setInviteEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="px-6 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm transition-all border border-slate-700">
                                    Invite
                                </button>
                            </form>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-800">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Project Members ({project.members?.length || 0})</h4>
                            <div className="flex flex-col gap-3">
                                {project.members?.map(member => (
                                    <div key={member._id} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
                                                {member.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-200">{member.name} {member._id === user?._id && <span className="text-[10px] text-blue-500 ml-1">(You)</span>}</p>
                                                <p className="text-[10px] text-slate-500">{member.email}</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">
                                            {project.createdBy === member._id ? 'Owner' : 'Member'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Project;
