const Room = require('../models/Room');
const generateRoomCode = require('../utils/generateRoomCode');

const createRoom = async (req, res) => {
  try {
    let roomCode;
    let attempts = 0;

    do {
      roomCode = generateRoomCode();
      attempts++;
    } while ((await Room.exists({ roomCode })) && attempts < 10);

    const room = await Room.create({
      roomCode,
      host: req.user._id,
      players: [
        {
          userId: req.user._id,
          username: req.user.username,
          score: 0,
          solved: false,
        },
      ],
    });

    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const joinRoom = async (req, res) => {
  try {
    const { roomCode } = req.body;

    if (!roomCode) {
      return res.status(400).json({ message: 'Room code is required' });
    }

    const room = await Room.findOne({ roomCode: roomCode.toUpperCase() });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.status !== 'waiting') {
      return res
        .status(400)
        .json({ message: 'Match already in progress or finished' });
    }

    const alreadyIn = room.players.some(
      (p) => p.userId.toString() === req.user._id.toString()
    );

    if (!alreadyIn) {
      room.players.push({
        userId: req.user._id,
        username: req.user.username,
        score: 0,
        solved: false,
      });
      await room.save();
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRoom = async (req, res) => {
  try {
    const room = await Room.findOne({
      roomCode: req.params.roomCode.toUpperCase(),
    }).populate('problemId');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRoom, joinRoom, getRoom };
