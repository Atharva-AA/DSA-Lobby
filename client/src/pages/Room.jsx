import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Copy,
  Check,
  Play,
  Users,
  Loader2,
  AlertCircle,
  Crown,
  Wifi,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../socket/socket';
import api from '../services/api';
import PlayerList from '../components/PlayerList';

const Room = () => {
  const { roomCode } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const isHost = room?.host?.toString() === user?._id?.toString();

  const handleRoomUpdate = useCallback((data) => {
    setRoom((prev) =>
      prev
        ? { ...prev, players: data.players, status: data.status, host: data.host }
        : prev
    );
  }, []);

  const handleMatchStarted = useCallback(
    (data) => {
      navigate(`/match/${roomCode}`, {
        state: {
          problem: data.problem,
          startTime: data.startTime,
          duration: data.duration,
          players: data.players,
        },
      });
    },
    [navigate, roomCode]
  );

  const handleSocketError = useCallback((data) => {
    setError(data.message || 'A socket error occurred');
    setStarting(false);
  }, []);

  useEffect(() => {
    const fetchAndJoin = async () => {
      try {
        const res = await api.get(`/rooms/${roomCode}`);
        const roomData = res.data;

        if (roomData.status === 'playing' || roomData.status === 'finished') {
          navigate(`/match/${roomCode}`, { replace: true });
          return;
        }

        setRoom(roomData);
        setLoading(false);

        const socket = getSocket();
        if (!socket) {
          setError('Socket not initialized. Please refresh.');
          return;
        }

        setSocketConnected(socket.connected);
        socket.on('connect', () => setSocketConnected(true));
        socket.on('disconnect', () => setSocketConnected(false));
        socket.on('room_update', handleRoomUpdate);
        socket.on('match_started', handleMatchStarted);
        socket.on('error', handleSocketError);

        socket.emit('join_room', { roomCode });
      } catch (err) {
        setError(err.response?.data?.message || 'Room not found');
        setLoading(false);
      }
    };

    fetchAndJoin();

    return () => {
      const socket = getSocket();
      if (socket) {
        socket.off('room_update', handleRoomUpdate);
        socket.off('match_started', handleMatchStarted);
        socket.off('error', handleSocketError);
        socket.off('connect');
        socket.off('disconnect');
        socket.emit('leave_room', { roomCode });
      }
    };
  }, [roomCode, handleRoomUpdate, handleMatchStarted, handleSocketError, navigate]);

  const handleStartMatch = () => {
    setError('');
    setStarting(true);
    const socket = getSocket();
    if (!socket) {
      setError('Socket not connected');
      setStarting(false);
      return;
    }
    socket.emit('start_match', { roomCode });
    setTimeout(() => setStarting(false), 8000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-57px)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="animate-spin text-indigo-400" />
          <span className="text-slate-400 text-sm">Loading room...</span>
        </div>
      </div>
    );
  }

  if (error && !room) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-57px)]">
        <div className="flex flex-col items-center gap-4 text-center">
          <AlertCircle size={40} className="text-red-400" />
          <p className="text-red-300 font-medium">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-indigo-400 hover:text-indigo-300 text-sm underline"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <h1 className="text-2xl font-bold text-white">Room Lobby</h1>
          <div
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
              socketConnected
                ? 'bg-green-900/30 border-green-700/50 text-green-400'
                : 'bg-slate-700/30 border-slate-600/50 text-slate-400'
            }`}
          >
            <Wifi size={11} />
            {socketConnected ? 'Connected' : 'Connecting...'}
          </div>
        </div>
        <p className="text-slate-400 text-sm">
          {isHost
            ? 'You are the host. Start the match when everyone is ready.'
            : 'Waiting for the host to start the match...'}
        </p>
      </div>

      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-1">
          <span className="text-slate-400 text-xs uppercase tracking-wider font-medium">
            Room Code
          </span>
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check size={13} className="text-green-400" />
                <span className="text-green-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={13} />
                Copy
              </>
            )}
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-4xl font-mono font-bold text-white tracking-[0.3em]">
            {roomCode}
          </span>
        </div>
        <p className="text-slate-500 text-xs mt-2">
          Share this code with friends to invite them
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-red-900/30 border border-red-700/50 text-red-300 rounded-lg px-4 py-3 mb-4 text-sm">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} className="text-slate-400" />
          <h2 className="text-white font-semibold text-sm">
            Players ({room?.players?.length ?? 0})
          </h2>
        </div>
        <PlayerList
          players={room?.players || []}
          hostId={room?.host}
          currentUserId={user?._id}
        />
      </div>

      {isHost && (
        <div className="bg-indigo-900/20 border border-indigo-700/40 rounded-2xl p-6">
          <div className="flex items-start gap-3 mb-4">
            <Crown size={18} className="text-yellow-400 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-white font-semibold text-sm mb-1">
                Host Controls
              </h3>
              <p className="text-slate-400 text-xs">
                A random problem will be selected and all players will receive it
                simultaneously. The match timer starts immediately.
              </p>
            </div>
          </div>
          <button
            onClick={handleStartMatch}
            disabled={starting || (room?.players?.length ?? 0) < 1}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {starting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Starting match...
              </>
            ) : (
              <>
                <Play size={18} />
                Start Match
              </>
            )}
          </button>
        </div>
      )}

      {!isHost && (
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
            <Loader2 size={16} className="animate-spin text-slate-400" />
          </div>
          <div>
            <p className="text-slate-300 text-sm font-medium">
              Waiting for host to start...
            </p>
            <p className="text-slate-500 text-xs mt-0.5">
              The match will begin automatically once the host clicks Start.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Room;
