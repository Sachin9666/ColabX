import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
    Mic, MicOff, Video, VideoOff, Monitor, MessageSquare, PhoneOff, Users, Copy, Settings, Plus, Calendar, Clock, Loader, X
} from 'lucide-react';
import api from '../utils/api';
import useWebRTC from '../utils/useWebRTC';

const VideoPlayer = ({ stream, muted = false, isLocal = false }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <div className="relative w-full h-full bg-slate-800">
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted={muted}
                className={`w-full h-full object-cover ${isLocal ? 'scale-x-[-1]' : ''}`}
            />
            {/* Fallback/Avatar placeholder could go here if stream is video-only or off */}
        </div>
    );
};

const ActiveMeeting = ({ meeting, user, onLeave }) => {
    const { localStream, remoteStreams, toggleVideo, toggleAudio } = useWebRTC(meeting._id, user._id);
    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(true);

    const handleToggleMic = () => {
        const newState = !micOn;
        setMicOn(newState);
        toggleAudio(newState);
    };

    const handleToggleCamera = () => {
        const newState = !cameraOn;
        setCameraOn(newState);
        toggleVideo(newState);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            {/* Meeting Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                        {meeting?.title}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Started just now • Secure Connection</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300">
                        <Users size={16} />
                        <span>{Object.keys(remoteStreams).length + 1} Participants</span>
                    </div>
                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/meetings/${meeting._id}`);
                            alert('Link copied to clipboard!'); // Simple feedback for now
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600/20 border border-blue-500/20 rounded-lg text-sm transition-colors"
                    >
                        <Copy size={16} />
                        Copy Link
                    </button>
                </div>
            </div>

            {/* Video Grid */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                {/* Main User (You) */}
                <div className="relative bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-xl group">
                    {localStream ? (
                        <VideoPlayer stream={localStream} muted={true} isLocal={true} />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-700/50">
                            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white">You</div>
                        </div>
                    )}

                    <div className="absolute bottom-4 left-4 font-medium text-white text-sm flex items-center gap-2">
                        You {micOn ? '' : '(Muted)'}
                    </div>
                    <div className="absolute top-4 right-4 bg-slate-900/50 p-1.5 rounded-lg backdrop-blur-sm">
                        {micOn ? <Mic size={14} className="text-green-400" /> : <MicOff size={14} className="text-red-400" />}
                    </div>
                </div>

                {/* Remote Participants */}
                {Object.entries(remoteStreams).map(([peerId, stream]) => (
                    <div key={peerId} className="relative bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-sm">
                        <VideoPlayer stream={stream} />
                        <div className="absolute bottom-4 left-4 font-medium text-white text-sm">User {peerId.slice(0, 5)}...</div>
                        <div className="absolute top-4 right-4 bg-slate-900/50 p-1.5 rounded-lg backdrop-blur-sm">
                            <Mic size={14} className="text-white" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Controls Bar */}
            <div className="h-20 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-6 px-8 shadow-2xl">
                <button onClick={handleToggleMic} className={`p-4 rounded-xl transition-all ${micOn ? 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600' : 'bg-red-500 text-white hover:bg-red-600'}`}>
                    {micOn ? <Mic size={20} /> : <MicOff size={20} />}
                </button>
                <button onClick={handleToggleCamera} className={`p-4 rounded-xl transition-all ${cameraOn ? 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600' : 'bg-red-500 text-white hover:bg-red-600'}`}>
                    {cameraOn ? <Video size={20} /> : <VideoOff size={20} />}
                </button>
                <button className="p-4 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition-colors"><Monitor size={20} /></button>
                <button className="p-4 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition-colors relative">
                    <MessageSquare size={20} />
                    <span className="absolute top-3 right-3 h-2 w-2 bg-blue-500 rounded-full"></span>
                </button>
                <div className="w-px h-10 bg-slate-300 dark:bg-slate-600 mx-2"></div>
                <button onClick={onLeave} className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors flex items-center gap-2">
                    <PhoneOff size={20} /> Leave
                </button>
            </div>
        </div>
    );
};

const Meeting = () => {
    // View State
    const [view, setView] = useState('list'); // 'list' or 'active'
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [activeMeeting, setActiveMeeting] = useState(null);
    const [joining, setJoining] = useState(false);

    const { id } = useParams();
    const navigate = useNavigate();

    const { user } = useSelector((state) => state.auth);

    // New Meeting Form
    const [newMeeting, setNewMeeting] = useState({ title: '', date: '', startTime: '', duration: 60 });

    useEffect(() => {
        fetchMeetings();
    }, []);

    const fetchMeetings = async () => {
        try {
            const { data } = await api.get('/meetings');
            setMeetings(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id && meetings.length > 0) {
            const meetingToJoin = meetings.find(m => m._id === id);
            if (meetingToJoin) {
                handleJoinMeeting(meetingToJoin);
            }
        }
    }, [id, meetings]);

    const handleCreateMeeting = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/meetings', newMeeting);
            setMeetings([...meetings, data]);
            setShowModal(false);
            setNewMeeting({ title: '', date: '', startTime: '', duration: 60 });
        } catch (error) {
            console.error(error);
        }
    };

    const handleJoinMeeting = (meeting) => {
        setActiveMeeting(meeting);
        setJoining(true);
        setView('active');
        setTimeout(() => setJoining(false), 1500); // Simulate connection
    };

    const handleLeaveMeeting = () => {
        setView('list');
        setActiveMeeting(null);
    };

    // ----- Render Active Meeting -----
    if (view === 'active') {
        if (joining) return (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
                <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-400 animate-pulse">Connecting to encrypted bridge...</p>
            </div>
        );

        return <ActiveMeeting meeting={activeMeeting} user={user} onLeave={handleLeaveMeeting} />;
    }

    // ----- Render List View -----
    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Meetings</h1>
                    <p className="text-slate-500 dark:text-slate-400">Schedule and manage team syncs.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 font-bold shadow-lg shadow-blue-500/20"
                >
                    <Plus size={18} /> Schedule Meeting
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center p-20"><Loader className="animate-spin text-blue-500 h-10 w-10" /></div>
            ) : meetings.length === 0 ? (
                <div className="text-center p-20 bg-slate-100 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700/50 rounded-2xl border-dashed">
                    <p className="text-slate-500 dark:text-slate-500 mb-4 text-lg">No upcoming meetings.</p>
                    <button onClick={() => setShowModal(true)} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold">Schedule One</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {meetings.map((meeting) => (
                        <div key={meeting._id} className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 p-6 rounded-2xl hover:border-blue-500/30 transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="h-12 w-12 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                                    <Video size={24} />
                                </div>
                                <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs text-slate-500 dark:text-slate-300 font-mono">
                                    {new Date(meeting.date).toLocaleDateString()}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{meeting.title}</h3>
                            <div className="space-y-2 mb-6 text-sm text-slate-500 dark:text-slate-400">
                                <div className="flex items-center gap-2"><Clock size={16} /> {meeting.startTime} ({meeting.duration} min)</div>
                                <div className="flex items-center gap-2"><Users size={16} /> 5 Invited</div>
                            </div>
                            <button
                                onClick={() => handleJoinMeeting(meeting)}
                                className="w-full py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                            >
                                <Video size={16} /> Join Meeting
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Schedule Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Schedule Meeting</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateMeeting} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Title</label>
                                <input
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newMeeting.title}
                                    onChange={(e) => setNewMeeting({ ...newMeeting, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Date</label>
                                    <input
                                        type="date"
                                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newMeeting.date}
                                        onChange={(e) => setNewMeeting({ ...newMeeting, date: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Time</label>
                                    <input
                                        type="time"
                                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newMeeting.startTime}
                                        onChange={(e) => setNewMeeting({ ...newMeeting, startTime: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold">Schedule</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Meeting;
