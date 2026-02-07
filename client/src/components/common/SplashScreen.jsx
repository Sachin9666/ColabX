import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SplashScreen = ({ finishLoading }) => {
    const text = "ColabX";
    const characters = text.split("");

    useEffect(() => {
        const timer = setTimeout(() => {
            finishLoading();
        }, 3500); // Wait for animation to finish
        return () => clearTimeout(timer);
    }, [finishLoading]);

    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.8, ease: "easeInOut" } }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950 overflow-hidden"
        >
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                        opacity: [0.1, 0.2, 0.1]
                    }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="absolute -top-1/4 -right-1/4 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.5, 1],
                        rotate: [0, -90, 0],
                        opacity: [0.1, 0.3, 0.1]
                    }}
                    transition={{ duration: 15, repeat: Infinity }}
                    className="absolute -bottom-1/4 -left-1/4 w-[700px] h-[700px] bg-purple-600/10 rounded-full blur-[120px]"
                />
            </div>

            {/* Logo Icon Animation */}
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: 0.2
                }}
                className="mb-8 relative"
            >
                <div className="h-20 w-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-2xl shadow-blue-500/20 flex items-center justify-center font-bold text-white text-4xl">
                    C
                </div>
                {/* Glow ring */}
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -inset-2 border-2 border-blue-500/30 rounded-2xl blur-sm"
                />
            </motion.div>

            {/* Typing text animation */}
            <div className="flex items-center h-12">
                {characters.map((char, i) => (
                    <motion.span
                        key={i}
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                            duration: 0.2,
                            delay: 0.5 + (i * 0.15),
                            ease: "easeOut"
                        }}
                        className="text-5xl font-black tracking-tighter text-white drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                    >
                        {char}
                    </motion.span>
                ))}
            </div>

            {/* Subtitle */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
                className="mt-4 text-slate-500 font-medium tracking-widest uppercase text-xs"
            >
                Advanced Collaboration Workspace
            </motion.p>

            {/* Progress Bar */}
            <div className="mt-12 w-48 h-[2px] bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 3, delay: 0.5, ease: "easeInOut" }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                />
            </div>
        </motion.div>
    );
};

export default SplashScreen;
