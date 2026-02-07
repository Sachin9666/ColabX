import React, { useEffect, useState } from 'react';
import { Plus, MoreHorizontal, MessageSquare, Paperclip, Loader, X, Trash2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';

const KanbanColumn = ({ title, tasks, onAddTask, onDeleteTask, onMoveTask }) => (
    <div className="flex-1 min-w-[300px] flex flex-col h-full">
        <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-200">{title}</h3>
                <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-xs rounded-full border border-slate-700">{tasks.length}</span>
            </div>
            <div className="flex gap-1">
                <button onClick={() => onAddTask(title)} className="p-1 hover:bg-slate-800 rounded text-slate-400"><Plus size={16} /></button>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {tasks.map((task) => (
                <motion.div
                    layoutId={task._id}
                    key={task._id}
                    whileHover={{ y: -2, transition: { duration: 0.2 } }}
                    className="p-4 bg-slate-800/80 backdrop-blur-sm border border-slate-700/80 rounded-xl shadow-sm hover:shadow-md hover:border-blue-500/30 group relative"
                >
                    <div className="flex justify-between items-start mb-2">
                        <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded ${task.priority === 'High' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                            {task.priority}
                        </span>

                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => onDeleteTask(task._id)}
                                className="p-1 hover:bg-red-500/20 hover:text-red-400 rounded text-slate-400"
                                title="Delete Task"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>
                    <h4 className="text-sm font-medium text-slate-200 mb-3 leading-snug">{task.title}</h4>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700/50">
                        <div className="font-xs text-slate-500 text-[10px]">Author: {task.assignees?.[0]?.name || 'Unassigned'}</div>

                        {/* Quick Move Actions */}
                        <div className="flex gap-1">
                            {title !== 'To Do' && (
                                <button
                                    onClick={() => onMoveTask(task, 'To Do')}
                                    className="px-2 py-1 bg-slate-700/50 hover:bg-slate-700 text-[10px] rounded text-slate-300"
                                >
                                    To Do
                                </button>
                            )}
                            {title !== 'In Progress' && (
                                <button
                                    onClick={() => onMoveTask(task, 'In Progress')}
                                    className="px-2 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-[10px] rounded text-blue-300"
                                >
                                    In Prog
                                </button>
                            )}
                            {title !== 'Done' && (
                                <button
                                    onClick={() => onMoveTask(task, 'Done')}
                                    className="px-2 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-[10px] rounded text-emerald-300"
                                >
                                    Done
                                </button>
                            )}
                        </div>
                    </div>
                </motion.div>
            ))}
            <button onClick={() => onAddTask(title)} className="w-full py-2 flex items-center justify-center gap-2 text-slate-500 hover:text-blue-400 hover:bg-slate-800/50 rounded-xl border border-dashed border-slate-700 hover:border-blue-500/30 transition-all text-sm group">
                <Plus size={16} className="group-hover:scale-110 transition-transform" />
                Add Task
            </button>
        </div>
    </div>
);

const KanbanBoard = () => {
    const { id: projectId } = useParams();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', status: 'To Do', priority: 'Medium' });

    useEffect(() => {
        if (projectId) fetchTasks();
    }, [projectId]);

    const fetchTasks = async () => {
        try {
            const { data } = await api.get(`/tasks/${projectId}`);
            setTasks(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddTask = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/tasks', { ...newTask, projectId });
            setTasks([...tasks, data]);
            setShowModal(false);
            setNewTask({ title: '', status: 'To Do', priority: 'Medium' });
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

    const handleMoveTask = async (task, newStatus) => {
        // Optimistic update
        const updatedTasks = tasks.map(t => t._id === task._id ? { ...t, status: newStatus } : t);
        setTasks(updatedTasks);

        try {
            await api.put(`/tasks/${task._id}`, { status: newStatus });
        } catch (error) {
            console.error(error);
            // Revert on error
            fetchTasks();
        }
    };

    const openAddTaskModal = (status) => {
        setNewTask({ ...newTask, status });
        setShowModal(true);
    };

    if (loading) return <div className="flex justify-center p-10"><Loader className="animate-spin text-blue-500" /></div>;

    const todoTasks = tasks.filter(t => t.status === 'To Do');
    const inProgressTasks = tasks.filter(t => t.status === 'In Progress');
    const doneTasks = tasks.filter(t => t.status === 'Done');

    return (
        <>
            <div className="flex h-full gap-6 overflow-x-auto pb-4">
                <KanbanColumn
                    title="To Do"
                    tasks={todoTasks}
                    onAddTask={openAddTaskModal}
                    onDeleteTask={handleDeleteTask}
                    onMoveTask={handleMoveTask}
                />
                <KanbanColumn
                    title="In Progress"
                    tasks={inProgressTasks}
                    onAddTask={openAddTaskModal}
                    onDeleteTask={handleDeleteTask}
                    onMoveTask={handleMoveTask}
                />
                <KanbanColumn
                    title="Done"
                    tasks={doneTasks}
                    onAddTask={openAddTaskModal}
                    onDeleteTask={handleDeleteTask}
                    onMoveTask={handleMoveTask}
                />
            </div>

            {/* Add Task Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-slate-800 p-6 rounded-2xl w-full max-w-md border border-slate-700 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-white">Add Task to {newTask.status}</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleAddTask} className="space-y-4">
                            <input
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:ring-2 focus:ring-blue-500"
                                placeholder="Task Title"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                required
                            />
                            <select
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"
                                value={newTask.priority}
                                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                            >
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                            </select>
                            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold">Add Task</button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default KanbanBoard;
