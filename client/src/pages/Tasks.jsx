import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, AlertCircle, Loader, Filter, Trash2, CheckCircle, Circle, Plus, X } from 'lucide-react';
import api from '../utils/api';

const MyTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterPriority, setFilterPriority] = useState('All');
    const [showModal, setShowModal] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', status: 'To Do', priority: 'Medium', projectId: '' });

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            const { data: projectsData } = await api.get('/projects');
            setProjects(projectsData);

            const allTasks = [];
            for (let p of projectsData) {
                const res = await api.get(`/tasks/${p._id}`);
                allTasks.push(...res.data.map(t => ({ ...t, projectName: p.title, projectId: p._id })));
            }
            setTasks(allTasks);
            // Set default project for new task if available
            if (projectsData.length > 0) {
                setNewTask(prev => ({ ...prev, projectId: projectsData[0]._id }));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/tasks', newTask);
            // Add project name for display
            const project = projects.find(p => p._id === newTask.projectId);
            setTasks([...tasks, { ...data, projectName: project?.title }]);
            setShowModal(false);
            setNewTask({ title: '', status: 'To Do', priority: 'Medium', projectId: projects[0]?._id || '' });
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm("Delete this task?")) return;
        try {
            await api.delete(`/tasks/${taskId}`);
            setTasks(tasks.filter(t => t._id !== taskId));
        } catch (error) {
            console.error(error);
        }
    };

    const toggleTaskStatus = async (task) => {
        const newStatus = task.status === 'Done' ? 'To Do' : 'Done';
        // Optimistic update
        setTasks(tasks.map(t => t._id === task._id ? { ...t, status: newStatus } : t));

        try {
            await api.put(`/tasks/${task._id}`, { status: newStatus });
        } catch (error) {
            console.error(error);
            fetchAllData(); // Revert
        }
    };

    const getPriorityColor = (p) => {
        switch (p) {
            case 'High': return 'text-red-500 bg-red-500/10 border-red-500/20';
            case 'Medium': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
            default: return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
        }
    };

    const filteredTasks = tasks.filter(task => {
        const statusMatch = filterStatus === 'All' || task.status === filterStatus;
        const priorityMatch = filterPriority === 'All' || task.priority === filterPriority;
        return statusMatch && priorityMatch;
    });

    return (
        <div className="max-w-5xl mx-auto">
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">My Tasks</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-lg">You have {tasks.filter(t => t.status !== 'Done').length} active tasks.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center gap-2"
                    >
                        <Plus size={18} /> New Task
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6 pb-6 border-b border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center gap-2">
                    <Filter size={16} className="text-slate-500" />
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Status:</span>
                    <select
                        className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-blue-500"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Priority:</span>
                    <select
                        className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-blue-500"
                        value={filterPriority}
                        onChange={(e) => setFilterPriority(e.target.value)}
                    >
                        <option value="All">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-20"><Loader className="animate-spin text-blue-500 h-10 w-10" /></div>
            ) : filteredTasks.length === 0 ? (
                <div className="bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-20 text-center">
                    <p className="text-slate-500 mb-4">No tasks match your filters.</p>
                    <button onClick={() => { setFilterStatus('All'); setFilterPriority('All') }} className="text-blue-500 hover:underline">Clear Filters</button>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredTasks.map((task) => (
                        <div key={task._id} className="bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all border border-slate-200 dark:border-slate-700 p-6 rounded-2xl group flex items-center gap-6">
                            <button
                                onClick={() => toggleTaskStatus(task)}
                                className={`h-12 w-12 rounded-xl flex items-center justify-center border transition-all ${task.status === 'Done' ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400' : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 hover:border-blue-500 hover:text-blue-500'}`}
                            >
                                {task.status === 'Done' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                            </button>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className={`font-bold text-lg ${task.status === 'Done' ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>{task.title}</h3>
                                    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full border ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-slate-500">
                                    <span className="flex items-center gap-1.5"><Clock size={14} /> Due: Today</span>
                                    <span className="h-1 w-1 bg-slate-300 dark:bg-slate-700 rounded-full"></span>
                                    <span className="text-blue-500 dark:text-blue-400 font-medium">{task.projectName}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                <span className={`px-3 py-1 text-xs font-bold rounded-lg border ${task.status === 'Done' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600'}`}>
                                    {task.status}
                                </span>
                                <button
                                    onClick={() => handleDeleteTask(task._id)}
                                    className="p-2 hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400 rounded-lg text-slate-400 dark:text-slate-500 transition-colors"
                                    title="Delete Task"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Task Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Create New Task</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Title</label>
                                <input
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newTask.title}
                                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Project</label>
                                <select
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newTask.projectId}
                                    onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value })}
                                    required
                                >
                                    {projects.map(p => (
                                        <option key={p._id} value={p._id}>{p.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Priority</label>
                                    <select
                                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white outline-none"
                                        value={newTask.priority}
                                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                    >
                                        <option>Low</option>
                                        <option>Medium</option>
                                        <option>High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Status</label>
                                    <select
                                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white outline-none"
                                        value={newTask.status}
                                        onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                                    >
                                        <option>To Do</option>
                                        <option>In Progress</option>
                                        <option>Done</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold">Create Task</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyTasks;
