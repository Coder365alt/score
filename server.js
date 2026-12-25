const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static HTML files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Store current scoreboard state on the server
let scoreState = { home: 0, away: 0 };

io.on('connection', (socket) => {
  // Send current score to a screen as soon as it connects
  socket.emit('scoreUpdate', scoreState);

  // Listen for score changes from the operator
  socket.on('changeScore', ({ team, points }) => {
    scoreState[team] = Math.max(0, scoreState[team] + points);
    io.emit('scoreUpdate', scoreState); // Push to all displays
  });

  // Listen for reset command
  socket.on('resetScores', () => {
    scoreState = { home: 0, away: 0 };
    io.emit('scoreUpdate', scoreState);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
