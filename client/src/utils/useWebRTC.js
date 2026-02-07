import { useState, useEffect, useRef } from 'react';
import socket from './socket';

const useWebRTC = (roomId, userId) => {
    const [localStream, setLocalStream] = useState(null);
    const [remoteStreams, setRemoteStreams] = useState({});
    const peerConnections = useRef({});
    const localStreamRef = useRef(null);
    const pendingCandidates = useRef({}); // Queue for candidates before PC exists or remote description is set

    useEffect(() => {
        if (!roomId) return;
        let isMounted = true;

        const startWebRTC = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });

                if (!isMounted) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                }

                setLocalStream(stream);
                localStreamRef.current = stream;

                socket.emit('join_room', roomId);
            } catch (error) {
                console.error("Error accessing media devices:", error);
            }
        };

        startWebRTC();

        // 2. Handle Socket Events
        const handleUserConnected = (newUserId) => {
            console.log("DEBUG: User connected to room:", newUserId);
            if (newUserId !== socket.id) {
                createOffer(newUserId);
            }
        };

        const handleOfferEvent = (data) => {
            console.log("DEBUG: Received offer from:", data.from);
            handleOffer(data.offer, data.from);
        };

        const handleAnswerEvent = (data) => {
            console.log("DEBUG: Received answer from:", data.from);
            handleAnswer(data.answer, data.from);
        };

        const handleIceCandidateEvent = (data) => {
            console.log("DEBUG: Received ICE candidate from:", data.from);
            handleIceCandidate(data.candidate, data.from);
        };

        socket.on('user-connected', handleUserConnected);
        socket.on('offer', handleOfferEvent);
        socket.on('answer', handleAnswerEvent);
        socket.on('ice-candidate', handleIceCandidateEvent);

        return () => {
            isMounted = false;
            socket.off('user-connected', handleUserConnected);
            socket.off('offer', handleOfferEvent);
            socket.off('answer', handleAnswerEvent);
            socket.off('ice-candidate', handleIceCandidateEvent);

            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach(track => track.stop());
                localStreamRef.current = null;
            }
            Object.values(peerConnections.current).forEach(pc => pc.close());
            peerConnections.current = {};
            setRemoteStreams({});
        };
    }, [roomId]);

    const createPeerConnection = (peerId) => {
        if (peerConnections.current[peerId]) return peerConnections.current[peerId];

        const pc = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' } // Public STUN server
            ]
        });

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit('ice-candidate', { candidate: event.candidate, to: peerId });
            }
        };

        pc.ontrack = (event) => {
            setRemoteStreams(prev => ({ ...prev, [peerId]: event.streams[0] }));
        };

        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => pc.addTrack(track, localStreamRef.current));
        }

        peerConnections.current[peerId] = pc;

        // Process any pending candidates for this peer
        if (pendingCandidates.current[peerId]) {
            pendingCandidates.current[peerId].forEach(candidate => {
                pc.addIceCandidate(new RTCIceCandidate(candidate))
                    .catch(e => console.error("Error adding pending candidate:", e));
            });
            delete pendingCandidates.current[peerId];
        }

        return pc;
    };

    const createOffer = async (peerId) => {
        const pc = createPeerConnection(peerId);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('offer', { offer, to: peerId });
    };

    const handleOffer = async (offer, peerId) => {
        const pc = createPeerConnection(peerId);
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('answer', { answer, to: peerId });
    };

    const handleAnswer = async (answer, peerId) => {
        const pc = peerConnections.current[peerId];
        if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
        }
    };

    const handleIceCandidate = async (candidate, peerId) => {
        const pc = peerConnections.current[peerId];
        if (pc && pc.remoteDescription) {
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
                console.error("Error adding received ice candidate", e);
            }
        } else {
            // Queue candidate
            if (!pendingCandidates.current[peerId]) {
                pendingCandidates.current[peerId] = [];
            }
            pendingCandidates.current[peerId].push(candidate);
        }
    };

    const toggleVideo = async (enabled) => {
        if (!localStream) return;

        if (enabled) {
            // Restart Camera
            try {
                const newStream = await navigator.mediaDevices.getUserMedia({ video: true });
                const videoTrack = newStream.getVideoTracks()[0];

                // Add to local stream
                const oldTrack = localStream.getVideoTracks()[0];
                if (oldTrack) {
                    localStream.removeTrack(oldTrack);
                    oldTrack.stop();
                }
                localStream.addTrack(videoTrack);
                localStreamRef.current = localStream;

                // Replace track in all peer connections
                for (const pc of Object.values(peerConnections.current)) {
                    const sender = pc.getSenders().find(s => s.track?.kind === 'video');
                    if (sender) {
                        sender.replaceTrack(videoTrack).catch(e => console.error("Error replacing video track:", e));
                    }
                }
                setLocalStream(new MediaStream(localStream.getTracks())); // Trigger re-render
            } catch (error) {
                console.error("Error restarting camera:", error);
            }
        } else {
            // Stop Camera Hardware
            localStream.getVideoTracks().forEach(track => {
                track.stop();
                localStream.removeTrack(track);
            });
            setLocalStream(new MediaStream(localStream.getTracks())); // Trigger re-render
        }
    };

    const toggleAudio = async (enabled) => {
        if (!localStream) return;

        if (enabled) {
            // Restart Mic
            try {
                const newStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const audioTrack = newStream.getAudioTracks()[0];

                const oldTrack = localStream.getAudioTracks()[0];
                if (oldTrack) {
                    localStream.removeTrack(oldTrack);
                    oldTrack.stop();
                }
                localStream.addTrack(audioTrack);
                localStreamRef.current = localStream;

                for (const pc of Object.values(peerConnections.current)) {
                    const sender = pc.getSenders().find(s => s.track?.kind === 'audio');
                    if (sender) {
                        sender.replaceTrack(audioTrack).catch(e => console.error("Error replacing audio track:", e));
                    }
                }
                setLocalStream(new MediaStream(localStream.getTracks()));
            } catch (error) {
                console.error("Error restarting mic:", error);
            }
        } else {
            // Stop Mic Hardware
            localStream.getAudioTracks().forEach(track => {
                track.stop();
                localStream.removeTrack(track);
            });
            setLocalStream(new MediaStream(localStream.getTracks()));
        }
    };

    return { localStream, remoteStreams, toggleVideo, toggleAudio };
};

export default useWebRTC;
