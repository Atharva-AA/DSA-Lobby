const Room = require('../models/Room');
const Problem = require('../models/Problem');
const { executeCode } = require('../utils/judge0');

const matchTimers = new Map();

const roomHandler = (io, socket) => {
  const { userId, username } = socket.data;

  socket.on('join_room', async ({ roomCode }) => {
    try {
      const room = await Room.findOne({ roomCode }).populate('problemId');
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      socket.join(roomCode);
      socket.data.roomCode = roomCode;

      const players = room.players.map((p) => ({
        userId: p.userId,
        username: p.username,
        score: p.score,
        solved: p.solved,
      }));

      io.to(roomCode).emit('room_update', {
        roomCode: room.roomCode,
        players,
        status: room.status,
        host: room.host,
      });

      if (room.status === 'playing' && room.problemId) {
        socket.emit('match_started', {
          problem: {
            _id: room.problemId._id,
            title: room.problemId.title,
            description: room.problemId.description,
            difficulty: room.problemId.difficulty,
            input: room.problemId.input,
            expectedOutput: room.problemId.expectedOutput,
            starterCode: room.problemId.starterCode,
          },
          startTime: room.startTime,
          duration: room.duration,
          players,
        });
      }
    } catch (err) {
      socket.emit('error', { message: 'Failed to join room' });
    }
  });

  socket.on('start_match', async ({ roomCode }) => {
    try {
      const room = await Room.findOne({ roomCode });
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      if (room.host.toString() !== userId) {
        socket.emit('error', { message: 'Only the host can start the match' });
        return;
      }

      if (room.status !== 'waiting') {
        socket.emit('error', { message: 'Match has already started' });
        return;
      }

      const count = await Problem.countDocuments();
      if (count === 0) {
        socket.emit('error', {
          message: 'No problems in database. Run: npm run seed',
        });
        return;
      }

      const skip = Math.floor(Math.random() * count);
      const problem = await Problem.findOne().skip(skip);

      room.status = 'playing';
      room.problemId = problem._id;
      room.startTime = new Date();
      await room.save();

      const problemPayload = {
        _id: problem._id,
        title: problem.title,
        description: problem.description,
        difficulty: problem.difficulty,
        input: problem.input,
        expectedOutput: problem.expectedOutput,
        starterCode: problem.starterCode,
      };

      io.to(roomCode).emit('match_started', {
        problem: problemPayload,
        startTime: room.startTime,
        duration: room.duration,
        players: room.players,
      });

      const timer = setTimeout(async () => {
        await endMatch(io, roomCode);
      }, room.duration * 1000);

      matchTimers.set(roomCode, timer);
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });

  socket.on('submit_solution', async ({ roomCode, code, language }) => {
    try {
      const room = await Room.findOne({ roomCode }).populate('problemId');
      if (!room) {
        socket.emit('submission_result', {
          success: false,
          message: 'Room not found',
        });
        return;
      }

      if (room.status !== 'playing') {
        socket.emit('submission_result', {
          success: false,
          message: 'Match is not active',
        });
        return;
      }

      const player = room.players.find(
        (p) => p.userId.toString() === userId
      );

      if (!player) {
        socket.emit('submission_result', {
          success: false,
          message: 'Player not in room',
        });
        return;
      }

      if (player.solved) {
        socket.emit('submission_result', {
          success: false,
          message: 'You have already solved this problem',
        });
        return;
      }

      const problem = room.problemId;
      let result;

      try {
        result = await executeCode(code, language, problem.input);
      } catch (execErr) {
        socket.emit('submission_result', {
          success: false,
          message: execErr.message,
          output: '',
          error: execErr.message,
        });
        return;
      }

      const isCorrect =
        result.output.trim() === (problem.expectedOutput || '').trim();

      if (isCorrect) {
        player.solved = true;
        player.submittedAt = new Date();
        const elapsed = (player.submittedAt - room.startTime) / 1000;
        player.score = Math.max(100, Math.floor(1000 - elapsed * 0.5));
        await room.save();
      }

      socket.emit('submission_result', {
        success: true,
        correct: isCorrect,
        output: result.output,
        error: result.error,
        status: result.status,
      });

      const solvedPlayers = room.players
        .filter((p) => p.solved)
        .sort((a, b) => b.score - a.score)
        .map((p, idx) => ({
          rank: idx + 1,
          username: p.username,
          score: p.score,
          solved: true,
          submittedAt: p.submittedAt,
        }));

      io.to(roomCode).emit('leaderboard_update', {
        leaderboard: solvedPlayers,
        players: room.players,
      });

      const allSolved = room.players.every((p) => p.solved);
      if (allSolved) {
        await endMatch(io, roomCode);
      }
    } catch (err) {
      socket.emit('submission_result', {
        success: false,
        message: 'Server error during submission',
      });
    }
  });

  socket.on('leave_room', ({ roomCode }) => {
    socket.leave(roomCode);
    socket.data.roomCode = null;
  });

  socket.on('disconnect', async () => {
    const { roomCode } = socket.data;
    if (!roomCode || !userId) return;

    try {
      const room = await Room.findOne({ roomCode });
      if (!room || room.status !== 'waiting') return;

      room.players = room.players.filter(
        (p) => p.userId.toString() !== userId
      );
      await room.save();

      io.to(roomCode).emit('room_update', {
        roomCode: room.roomCode,
        players: room.players,
        status: room.status,
        host: room.host,
      });
    } catch (err) {
      console.error('Disconnect cleanup error:', err.message);
    }
  });
};

async function endMatch(io, roomCode) {
  try {
    const room = await Room.findOne({ roomCode });
    if (!room || room.status === 'finished') return;

    room.status = 'finished';
    await room.save();

    const leaderboard = [...room.players]
      .sort((a, b) => b.score - a.score)
      .map((p, idx) => ({
        rank: idx + 1,
        username: p.username,
        score: p.score,
        solved: p.solved,
      }));

    io.to(roomCode).emit('match_end', { leaderboard });

    if (matchTimers.has(roomCode)) {
      clearTimeout(matchTimers.get(roomCode));
      matchTimers.delete(roomCode);
    }
  } catch (err) {
    console.error('endMatch error:', err.message);
  }
}

module.exports = roomHandler;
