import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import { useSelector } from 'react-redux';

const JoinProject = () => {
    const { inviteCode } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useSelector(state => state.auth);
    const [status, setStatus] = useState('loading'); // loading, preview, joining, confirmed, error
    const [error, setError] = useState('');
    const [projectInfo, setProjectInfo] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) {
            // Save invite code to redirect back after login/register
            localStorage.setItem('pendingInviteCode', inviteCode);
            navigate('/login');
            return;
        }

        const loadPreview = async () => {
            try {
                const { data } = await api.get(`/projects/invite/${inviteCode}`, {
                    headers: { 'x-user-id': user?._id }
                });
                setProjectInfo(data);

                if (data.isMember) {
                    // Already a member, go to project
                    navigate(`/projects/${data.id}`);
                } else {
                    setStatus('preview');
                }
            } catch (err) {
                setStatus('error');
                setError(err.response?.data?.error || 'Invalid invitation link');
            }
        };

        loadPreview();
    }, [inviteCode, isAuthenticated, navigate, user?._id]);

    const handleJoin = async () => {
        setStatus('joining');
        try {
            const { data } = await api.post(`/projects/join/${inviteCode}`, {}, {
                headers: { 'x-user-id': user?._id }
            });
            setStatus('confirmed');

            // Redirect to project page after 1.5 seconds
            setTimeout(() => {
                navigate(`/projects/${data.project._id}`);
            }, 1500);
        } catch (err) {
            setStatus('error');
            setError(err.response?.data?.error || 'Failed to join project.');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 rounded-3xl max-w-md w-full text-center shadow-2xl">
                {status === 'loading' && (
                    <>
                        <Loader className="animate-spin text-blue-500 h-16 w-16 mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Verifying Invitation...</h2>
                        <p className="text-slate-500 dark:text-slate-400">Checking project details.</p>
                    </>
                )}

                {status === 'preview' && projectInfo && (
                    <>
                        <div className="h-20 w-20 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner">
                            🚀
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">You're Invited!</h2>
                        <p className="text-slate-500 dark:text-slate-400 mb-6 font-medium">
                            <span className="text-blue-600 dark:text-blue-400 font-bold">{projectInfo.owner}</span> has invited you to join:
                        </p>

                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 mb-8">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">{projectInfo.title}</h3>
                        </div>

                        <button
                            onClick={handleJoin}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                        >
                            <Users size={20} />
                            Join Project
                        </button>

                        <button
                            onClick={() => navigate('/dashboard')}
                            className="mt-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm transition-colors"
                        >
                            Not now, take me to Dashboard
                        </button>
                    </>
                )}

                {status === 'joining' && (
                    <>
                        <Loader className="animate-spin text-blue-500 h-16 w-16 mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Joining...</h2>
                        <p className="text-slate-500 dark:text-slate-400">Adding you to the team.</p>
                    </>
                )}

                {status === 'confirmed' && (
                    <>
                        <div className="h-20 w-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/30">
                            <CheckCircle2 className="text-emerald-500 h-10 w-10" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Welcome Aboard!</h2>
                        <p className="text-slate-500 dark:text-slate-400">Successfully joined the project.</p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="h-20 w-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30">
                            <XCircle className="text-red-500 h-10 w-10" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Error</h2>
                        <p className="text-red-400/80 mb-8">{error}</p>
                        <button
                            onClick={() => navigate('/projects')}
                            className="w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white rounded-xl font-bold transition-all hover:bg-slate-200"
                        >
                            Back to My Projects
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default JoinProject;
