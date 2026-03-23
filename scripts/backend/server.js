require('dotenv').config();
const { Server } = require('socket.io');
const express = require('express');
const path = require('path');
const http = require('http');
const { initRoutes } = require('./routes');
const { initSockets } = require('./sockets');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});

const PORT = process.env.PORT || 3000;
let raceSessions = [];
let currentSessionIndex = 0;

app.use(express.json());
app.use('/static', express.static(path.join(__dirname, '../../web/static')));
app.use('/scripts', express.static(path.join(__dirname, '../../scripts')));
app.use(express.static(path.join(__dirname, '../../web')));

initRoutes(app, io, raceSessions, currentSessionIndex);
initSockets(io, raceSessions, currentSessionIndex);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

const shutdownServer = () => {
    io.sockets.sockets.forEach((socket) => socket.disconnect(true));
    server.close(() => process.exit(0));
};

const requiredKeys = [
    "ACCESS_KEY_RECEPTIONIST",
    "ACCESS_KEY_SAFETY_OFFICIAL",
    "ACCESS_KEY_LAP_LINE_OBSERVER",
    "ACCESS_KEY_FLAG_BEARER"
];

const missingKeys = requiredKeys.filter(key => !process.env[key]);
if (missingKeys.length > 0) {
    console.warn(`Missing environment keys! Define keys on root .env`);
    shutdownServer(); 
}

process.on('SIGINT', shutdownServer);
process.on('SIGTERM', shutdownServer);
