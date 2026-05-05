import React from 'react';
import { Trophy, Medal, CheckCircle, Clock } from 'lucide-react';

const RANK_STYLES = [
  'text-yellow-400 bg-yellow-900/30 border-yellow-700/50',
  'text-slate-300 bg-slate-700/30 border-slate-600/50',
  'text-amber-600 bg-amber-900/20 border-amber-700/40',
];

const RankIcon = ({ rank }) => {
  if (rank === 1) return <Trophy size={14} className="text-yellow-400" />;
  if (rank === 2) return <Medal size={14} className="text-slate-300" />;
  if (rank === 3) return <Medal size={14} className="text-amber-600" />;
  return <span className="text-slate-500 text-xs font-mono">#{rank}</span>;
};

const Leaderboard = ({
  leaderboard = [],
  players = [],
  currentUser,
  matchEnded = false,
}) => {
  const allEntries = players.map((p) => {
    const entry = leaderboard.find((l) => l.username === p.username);
    return {
      username: p.username,
      solved: p.solved || false,
      score: entry?.score ?? 0,
      rank: entry?.rank ?? null,
      submittedAt: entry?.submittedAt ?? null,
    };
  });

  allEntries.sort((a, b) => {
    if (a.solved && !b.solved) return -1;
    if (!a.solved && b.solved) return 1;
    return b.score - a.score;
  });

  const displayList = allEntries.map((e, idx) => ({
    ...e,
    displayRank: e.solved ? (e.rank ?? idx + 1) : null,
  }));

  const formatTime = (submittedAt, startTime) => {
    if (!submittedAt) return null;
    const ms = new Date(submittedAt) - new Date(startTime);
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Trophy size={16} className="text-yellow-400" />
        <h3 className="text-white font-semibold text-sm">Leaderboard</h3>
        {matchEnded && (
          <span className="ml-auto text-xs bg-red-900/40 border border-red-700/50 text-red-400 px-2 py-0.5 rounded">
            Final
          </span>
        )}
      </div>

      <div className="space-y-2 flex-1 overflow-y-auto">
        {displayList.length === 0 && (
          <p className="text-slate-500 text-xs text-center py-6">
            No players yet
          </p>
        )}

        {displayList.map((entry, idx) => {
          const isCurrentUser = entry.username === currentUser;
          const rankStyle = entry.displayRank
            ? RANK_STYLES[entry.displayRank - 1] || 'text-slate-400'
            : '';

          return (
            <div
              key={entry.username}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all ${
                isCurrentUser
                  ? 'bg-orange-900/25 border-orange-700/40'
                  : 'bg-slate-800/60 border-slate-700/40'
              }`}
            >
              <div
                className={`w-7 h-7 flex items-center justify-center rounded-md border text-xs font-bold ${
                  entry.displayRank && RANK_STYLES[entry.displayRank - 1]
                    ? RANK_STYLES[entry.displayRank - 1]
                    : 'text-slate-500 bg-slate-800 border-slate-700'
                }`}
              >
                {entry.displayRank ? (
                  <RankIcon rank={entry.displayRank} />
                ) : (
                  <span className="text-slate-600">—</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-sm font-medium truncate ${
                      isCurrentUser ? 'text-orange-300' : 'text-slate-200'
                    }`}
                  >
                    {entry.username}
                  </span>
                  {isCurrentUser && (
                    <span className="text-xs text-orange-400 shrink-0">(you)</span>
                  )}
                </div>
                {entry.solved && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <CheckCircle size={10} className="text-green-400" />
                    <span className="text-xs text-green-400 font-medium">
                      {entry.score} pts
                    </span>
                  </div>
                )}
              </div>

              <div className="shrink-0">
                {entry.solved ? (
                  <CheckCircle size={15} className="text-green-400" />
                ) : (
                  <Clock size={15} className="text-slate-600" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {matchEnded && displayList.length > 0 && displayList[0].solved && (
        <div className="mt-4 pt-4 border-t border-slate-700 text-center">
          <div className="flex items-center justify-center gap-2">
            <Trophy size={16} className="text-yellow-400" />
            <span className="text-yellow-400 text-sm font-semibold">
              {displayList[0].username} wins!
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
