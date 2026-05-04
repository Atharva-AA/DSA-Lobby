import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Clock,
  CheckCircle,
  XCircle,
  Send,
  Loader2,
  AlertCircle,
  Trophy,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../socket/socket';
import api from '../services/api';
import CodeEditor from '../components/CodeEditor';
import Leaderboard from '../components/Leaderboard';

const DIFFICULTY_STYLES = {
  easy: 'bg-green-900/40 border-green-700/50 text-green-300',
  medium: 'bg-yellow-900/40 border-yellow-700/50 text-yellow-300',
  hard: 'bg-red-900/40 border-red-700/50 text-red-300',
};

const Match = () => {
  const { roomCode } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state || {};

  const [problem, setProblem] = useState(locationState.problem || null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [timeLeft, setTimeLeft] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [players, setPlayers] = useState(locationState.players || []);
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [matchEnded, setMatchEnded] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [socketError, setSocketError] = useState('');

  const startTimeRef = useRef(locationState.startTime || null);
  const durationRef = useRef(locationState.duration || 1800);
  const timerRef = useRef(null);
  const hasSolvedRef = useRef(false);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    const tick = () => {
      if (!startTimeRef.current) return;
      const elapsed =
        (Date.now() - new Date(startTimeRef.current).getTime()) / 1000;
      const remaining = Math.max(0, durationRef.current - elapsed);
      setTimeLeft(Math.floor(remaining));
      if (remaining <= 0) clearInterval(timerRef.current);
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
  }, []);

  useEffect(() => {
    const fetchRoomIfNeeded = async () => {
      if (problem && startTimeRef.current) return;

      try {
        const res = await api.get(`/rooms/${roomCode}`);
        const roomData = res.data;

        if (roomData.status === 'waiting') {
          navigate(`/room/${roomCode}`, { replace: true });
          return;
        }

        if (roomData.problemId) {
          setProblem(roomData.problemId);
          startTimeRef.current = roomData.startTime;
          durationRef.current = roomData.duration;
          setPlayers(roomData.players || []);

          if (roomData.status === 'finished') {
            setMatchEnded(true);
            setTimeLeft(0);
          }
        } else {
          navigate(`/room/${roomCode}`, { replace: true });
        }
      } catch (err) {
        setFetchError('Failed to load match data. Returning to dashboard...');
        setTimeout(() => navigate('/dashboard'), 3000);
      }
    };

    fetchRoomIfNeeded();
  }, []);

  useEffect(() => {
    if (problem?.starterCode) {
      setCode(problem.starterCode[language] || '');
    }
  }, [problem, language]);

  useEffect(() => {
    if (startTimeRef.current && !matchEnded) {
      startTimer();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [problem, matchEnded, startTimer]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.emit('join_room', { roomCode });

    const onMatchStarted = (data) => {
      setProblem(data.problem);
      startTimeRef.current = data.startTime;
      durationRef.current = data.duration;
      setPlayers(data.players || []);
      startTimer();
    };

    const onLeaderboardUpdate = (data) => {
      setLeaderboard(data.leaderboard || []);
      setPlayers(data.players || []);

      const me = (data.players || []).find(
        (p) => p.username === user?.username
      );
      if (me?.solved) hasSolvedRef.current = true;
    };

    const onSubmissionResult = (data) => {
      setSubmitting(false);
      setSubmissionResult(data);
      if (data.correct) hasSolvedRef.current = true;
    };

    const onMatchEnd = (data) => {
      setMatchEnded(true);
      setLeaderboard(data.leaderboard || []);
      setTimeLeft(0);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    const onSocketError = (data) => {
      setSocketError(data.message || 'A socket error occurred');
      setSubmitting(false);
    };

    socket.on('match_started', onMatchStarted);
    socket.on('leaderboard_update', onLeaderboardUpdate);
    socket.on('submission_result', onSubmissionResult);
    socket.on('match_end', onMatchEnd);
    socket.on('error', onSocketError);

    return () => {
      socket.off('match_started', onMatchStarted);
      socket.off('leaderboard_update', onLeaderboardUpdate);
      socket.off('submission_result', onSubmissionResult);
      socket.off('match_end', onMatchEnd);
      socket.off('error', onSocketError);
      socket.emit('leave_room', { roomCode });
    };
  }, [roomCode, user, startTimer]);

  const handleSubmit = useCallback(() => {
    if (!code.trim() || submitting || matchEnded || hasSolvedRef.current) return;
    const socket = getSocket();
    if (!socket) return;
    setSubmitting(true);
    setSubmissionResult(null);
    setSocketError('');
    socket.emit('submit_solution', { roomCode, code, language });
  }, [code, language, roomCode, submitting, matchEnded]);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    setSubmissionResult(null);
  };

  const formatTime = (seconds) => {
    if (seconds === null) return '--:--';
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const timerColor =
    matchEnded
      ? 'text-slate-400'
      : timeLeft !== null && timeLeft <= 60
      ? 'text-red-400 animate-pulse'
      : timeLeft !== null && timeLeft <= 300
      ? 'text-yellow-400'
      : 'text-green-400';

  if (fetchError) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-57px)]">
        <div className="flex flex-col items-center gap-4 text-center px-4">
          <AlertCircle size={40} className="text-red-400" />
          <p className="text-red-300">{fetchError}</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-57px)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="animate-spin text-indigo-400" />
          <span className="text-slate-400 text-sm">Loading match...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col bg-slate-900"
      style={{ height: 'calc(100vh - 57px)' }}
    >
      <div className="bg-slate-800 border-b border-slate-700 px-5 py-2.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-white font-bold text-base truncate max-w-xs">
            {problem.title}
          </h1>
          <span
            className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize shrink-0 ${
              DIFFICULTY_STYLES[problem.difficulty] ||
              DIFFICULTY_STYLES.easy
            }`}
          >
            {problem.difficulty}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {matchEnded && (
            <div className="flex items-center gap-1.5 bg-yellow-900/30 border border-yellow-700/40 text-yellow-400 px-3 py-1 rounded-full text-xs font-medium">
              <Trophy size={12} />
              Match Ended
            </div>
          )}
          {hasSolvedRef.current && !matchEnded && (
            <div className="flex items-center gap-1.5 bg-green-900/30 border border-green-700/40 text-green-400 px-3 py-1 rounded-full text-xs font-medium">
              <CheckCircle size={12} />
              Solved!
            </div>
          )}
          <div
            className={`flex items-center gap-1.5 font-mono font-bold text-lg ${timerColor}`}
          >
            <Clock size={18} />
            {formatTime(timeLeft)}
          </div>
          <span className="text-slate-500 text-xs hidden sm:block font-mono">
            {roomCode}
          </span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-[30%] min-w-[260px] border-r border-slate-700 overflow-y-auto p-5 bg-slate-900/50">
          <h2 className="text-slate-300 font-semibold text-sm mb-3 flex items-center gap-2">
            <ChevronRight size={14} className="text-indigo-400" />
            Problem Description
          </h2>
          <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-mono bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
            {problem.description}
          </div>
          {problem.input && (
            <div className="mt-4">
              <p className="text-slate-500 text-xs uppercase tracking-wider mb-1.5">
                Sample Input
              </p>
              <pre className="bg-slate-800 rounded-lg px-3 py-2 text-slate-300 text-xs font-mono border border-slate-700 overflow-x-auto">
                {problem.input}
              </pre>
            </div>
          )}
          {problem.expectedOutput && (
            <div className="mt-3">
              <p className="text-slate-500 text-xs uppercase tracking-wider mb-1.5">
                Expected Output
              </p>
              <pre className="bg-slate-800 rounded-lg px-3 py-2 text-slate-300 text-xs font-mono border border-slate-700 overflow-x-auto">
                {problem.expectedOutput}
              </pre>
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="bg-slate-800/80 border-b border-slate-700 px-4 py-2 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={matchEnded || hasSolvedRef.current}
                className="bg-slate-700 text-white text-sm px-3 py-1.5 rounded-lg border border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="cpp">C++</option>
              </select>
            </div>

            <button
              onClick={handleSubmit}
              disabled={
                submitting ||
                matchEnded ||
                hasSolvedRef.current ||
                !code.trim()
              }
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white px-5 py-1.5 rounded-lg text-sm font-semibold transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Running...
                </>
              ) : hasSolvedRef.current ? (
                <>
                  <CheckCircle size={14} />
                  Solved!
                </>
              ) : matchEnded ? (
                'Match Ended'
              ) : (
                <>
                  <Send size={14} />
                  Submit
                </>
              )}
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            <CodeEditor
              code={code}
              language={language}
              onChange={setCode}
              readOnly={matchEnded || hasSolvedRef.current}
            />
          </div>

          {(submissionResult || socketError) && (
            <div
              className={`shrink-0 border-t px-5 py-3 ${
                submissionResult?.correct
                  ? 'bg-green-900/20 border-green-700/40'
                  : 'bg-red-900/15 border-red-700/30'
              }`}
            >
              {socketError && !submissionResult && (
                <div className="flex items-center gap-2 text-red-300 text-sm">
                  <AlertCircle size={15} />
                  <span>{socketError}</span>
                </div>
              )}
              {submissionResult && (
                <div className="flex items-start gap-3">
                  {submissionResult.correct ? (
                    <CheckCircle
                      size={16}
                      className="text-green-400 mt-0.5 shrink-0"
                    />
                  ) : (
                    <XCircle
                      size={16}
                      className="text-red-400 mt-0.5 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`font-semibold text-sm ${
                        submissionResult.correct
                          ? 'text-green-400'
                          : 'text-red-400'
                      }`}
                    >
                      {submissionResult.correct
                        ? '✓ Correct Answer!'
                        : submissionResult.message || '✗ Wrong Answer'}
                    </p>
                    {!submissionResult.correct && submissionResult.status && (
                      <p className="text-slate-400 text-xs mt-0.5">
                        Status: {submissionResult.status}
                      </p>
                    )}
                    {submissionResult.output && (
                      <div className="mt-1.5">
                        <span className="text-slate-500 text-xs">Output: </span>
                        <code className="text-slate-300 text-xs font-mono bg-slate-800 px-2 py-0.5 rounded">
                          {submissionResult.output.slice(0, 200)}
                        </code>
                      </div>
                    )}
                    {submissionResult.error && (
                      <div className="mt-1">
                        <span className="text-slate-500 text-xs">Error: </span>
                        <code className="text-red-300 text-xs font-mono">
                          {submissionResult.error.slice(0, 200)}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="w-64 border-l border-slate-700 overflow-y-auto p-4 bg-slate-900/50 shrink-0">
          <Leaderboard
            leaderboard={leaderboard}
            players={players}
            currentUser={user?.username}
            matchEnded={matchEnded}
          />

          {matchEnded && (
            <div className="mt-6">
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Match;
