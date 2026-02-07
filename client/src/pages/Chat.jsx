import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
    Search,
    MoreVertical,
    Phone,
    Video,
    Smile,
    Paperclip,
    Send,
    Users,
    Code,
    Plus,
    Loader
} from 'lucide-react';
import socket from '../utils/socket';
import api from '../utils/api';

const Chat = () => {
    const { user } = useSelector((state) => state.auth);
    const [activeChat, setActiveChat] = useState('General');
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef();

    const rooms = [
        { id: 'General', name: 'General Chat', type: 'group' },
        { id: 'Alpha', name: 'Team Alpha', type: 'group' },
        { id: 'Beta', name: 'Team Beta', type: 'group' },
    ];

    useEffect(() => {
        // Join Room
        socket.emit('join_room', activeChat);

        // Fetch History
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const { data } = await api.get(`/chat/${activeChat}`);
                setMessages(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();

        // Listen for messages
        const messageHandler = (msg) => {
            if (msg.room === activeChat) {
                setMessages((prev) => [...prev, msg]);
            }
        };

        socket.on('receive_message', messageHandler);

        return () => {
            socket.off('receive_message', messageHandler);
        };
    }, [activeChat]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const messageData = {
            room: activeChat,
            sender: user?._id || 'unknown',
            senderName: user?.name || 'User',
            text: inputValue,
            type: 'text'
        };

        socket.emit('send_message', messageData);
        setInputValue('');
    };

    return (
        <div className="flex h-[calc(100vh-8rem)] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/30 backdrop-blur-sm shadow-xl">
            {/* Contacts Sidebar */}
            <div className="w-80 border-r border-slate-200 dark:border-slate-700/50 flex flex-col bg-slate-50 dark:bg-slate-800/50">
                <div className="p-4 border-b border-slate-200 dark:border-slate-700/50">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search channels..."
                            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-lg text-sm focus:outline-none focus:border-blue-500 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                    {rooms.map((room) => (
                        <button
                            key={room.id}
                            onClick={() => setActiveChat(room.id)}
                            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeChat === room.id ? 'bg-blue-600 shadow-lg shadow-blue-500/20' : 'hover:bg-slate-200 dark:hover:bg-slate-700/50'}`}
                        >
                            <div className="h-10 w-10 bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 rounded-full flex items-center justify-center font-bold">
                                {room.name.charAt(0)}
                            </div>
                            <div className="flex-1 text-left min-w-0">
                                <span className={`font-semibold text-sm truncate ${activeChat === room.id ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>{room.name}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-slate-100/50 dark:bg-slate-900/50">
                {/* Chat Header */}
                <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-700/50 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 rounded-full flex items-center justify-center font-bold">
                            {activeChat.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-slate-100">{activeChat} Chat</h3>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
                    {loading ? (
                        <div className="flex justify-center"><Loader className="animate-spin text-blue-500" /></div>
                    ) : messages.length === 0 ? (
                        <div className="text-center text-slate-500 mt-10">No messages yet. Say hi!</div>
                    ) : (
                        messages.map((msg, i) => (
                            <div key={i} className={`flex gap-3 ${msg.senderName === user?.name ? 'flex-row-reverse' : ''}`}>
                                <div className={`h-8 w-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${msg.senderName === user?.name ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                    {msg.senderName?.charAt(0) || 'U'}
                                </div>
                                <div className={`max-w-[70%] space-y-1 ${msg.senderName === user?.name ? 'items-end flex flex-col' : ''}`}>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-xs font-bold ${msg.senderName === user?.name ? 'text-slate-500 dark:text-slate-300' : 'text-slate-600 dark:text-slate-300'}`}>{msg.senderName}</span>
                                    </div>
                                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.senderName === user?.name ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-tl-none'}`}>
                                        {msg.text}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={scrollRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-700/50 bg-white dark:bg-slate-800/30">
                    <form onSubmit={handleSendMessage} className="flex items-end gap-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-2 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all">
                        <button type="button" className="p-2 text-slate-400 hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                            <Plus size={20} />
                        </button>
                        <textarea
                            placeholder="Type a message..."
                            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 resize-none max-h-32 py-2 text-sm"
                            rows="1"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage(e)}
                        />
                        <button type="submit" className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg shadow-blue-500/20 transition-all">
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Chat;
