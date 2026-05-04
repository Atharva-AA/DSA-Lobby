import React from 'react';
import { Crown, User, CheckCircle, Clock } from 'lucide-react';

const PlayerList = ({ players = [], hostId, currentUserId, showStatus = false }) => {
  return (
    <div className="space-y-2">
      {players.length === 0 && (
        <p className="text-slate-500 text-sm text-center py-4">No players yet</p>
      )}
      {players.map((player) => {
        const isHost = player.userId?.toString() === hostId?.toString();
        const isCurrentUser = player.userId?.toString() === currentUserId?.toString();

        return (
          <div
            key={player.userId}
            className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-colors ${
              isCurrentUser
                ? 'bg-indigo-900/30 border-indigo-700/50'
                : 'bg-slate-700/40 border-slate-700/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  isCurrentUser ? 'bg-indigo-600' : 'bg-slate-600'
                }`}
              >
                <User size={14} className="text-white" />
              </div>
              <div>
                <span className="text-white text-sm font-medium">
                  {player.username}
                  {isCurrentUser && (
                    <span className="ml-1.5 text-xs text-indigo-400">(you)</span>
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {showStatus && (
                <>
                  {player.solved ? (
                    <CheckCircle size={16} className="text-green-400" />
                  ) : (
                    <Clock size={16} className="text-slate-500" />
                  )}
                </>
              )}
              {isHost && (
                <div className="flex items-center gap-1 bg-yellow-900/40 border border-yellow-700/50 rounded px-2 py-0.5">
                  <Crown size={11} className="text-yellow-400" />
                  <span className="text-yellow-400 text-xs">Host</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PlayerList;
