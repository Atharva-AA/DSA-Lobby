import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Users,
  ArrowRight,
  Zap,
  Shield,
  Trophy,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="flex items-start gap-3 p-4 bg-slate-800/40 rounded-xl border border-slate-700/50">
    <div className="w-8 h-8 bg-indigo-900/50 rounded-lg flex items-center justify-center shrink-0">
      <Icon size={16} className="text-indigo-400" />
    </div>
    <div>
      <p className="text-white text-sm font-medium">{title}</p>
      <p className="text-slate-400 text-xs mt-0.5">{description}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateRoom = async () => {
    setError('');
    setCreateLoading(true);
    try {
      const res = await api.post('/rooms/create');
      navigate(`/room/${res.data.roomCode}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create room');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!roomCodeInput.trim()) return;
    setError('');
    setJoinLoading(true);
    try {
      const res = await api.post('/rooms/join', {
        roomCode: roomCodeInput.trim().toUpperCase(),
      });
      navigate(`/room/${res.data.roomCode}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to join room');
    } finally {
      setJoinLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white">
          Welcome back,{' '}
          <span className="text-indigo-400">{user?.username}</span> 👋
        </h1>
        <p className="text-slate-400 mt-2">
          Create a room or join an existing one to start competing.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-red-900/30 border border-red-700/50 text-red-300 rounded-lg px-4 py-3 mb-6 text-sm">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 hover:border-indigo-600/50 transition-colors">
          <div className="w-12 h-12 bg-indigo-600/20 border border-indigo-600/30 rounded-xl flex items-center justify-center mb-5">
            <Plus size={24} className="text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Create Room</h2>
          <p className="text-slate-400 text-sm mb-6">
            Start a new competition room. You'll get a shareable code to invite
            your friends and colleagues.
          </p>
          <button
            onClick={handleCreateRoom}
            disabled={createLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {createLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                Create Room
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 hover:border-indigo-600/50 transition-colors">
          <div className="w-12 h-12 bg-violet-600/20 border border-violet-600/30 rounded-xl flex items-center justify-center mb-5">
            <Users size={24} className="text-violet-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Join Room</h2>
          <p className="text-slate-400 text-sm mb-6">
            Have a room code? Enter it below to join an existing competition and
            battle it out.
          </p>
          <form onSubmit={handleJoinRoom} className="flex gap-2">
            <input
              type="text"
              value={roomCodeInput}
              onChange={(e) =>
                setRoomCodeInput(e.target.value.toUpperCase().slice(0, 6))
              }
              placeholder="ROOM CODE"
              maxLength={6}
              className="flex-1 bg-slate-900/60 border border-slate-600 text-white placeholder-slate-500 rounded-xl px-4 py-2.5 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
            />
            <button
              type="submit"
              disabled={joinLoading || roomCodeInput.length < 4}
              className="bg-violet-600 hover:bg-violet-500 disabled:bg-violet-900 disabled:cursor-not-allowed text-white font-semibold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 text-sm"
            >
              {joinLoading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <>
                  Join
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-slate-700/50 pt-8">
        <h3 className="text-slate-300 font-semibold mb-4 text-sm uppercase tracking-wider">
          Platform Features
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <FeatureCard
            icon={Zap}
            title="Real-time Competition"
            description="Live updates via Socket.IO — see submissions and rankings instantly."
          />
          <FeatureCard
            icon={Shield}
            title="Code Execution"
            description="Code is executed securely via Judge0 API with support for JS, Python, C++."
          />
          <FeatureCard
            icon={Trophy}
            title="Live Leaderboard"
            description="Score is based on correctness and submission speed. First to solve wins!"
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
