require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.url}`);
  next();
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Socket.io initialization
io.on('connection', (socket) => {
  console.log('📱 A user connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('👋 User disconnected');
  });
});

// Pass io to routes
app.set('socketio', io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/hostels', require('./routes/hostels'));
app.use('/api/requests', require('./routes/requests'));
app.use('/api/users', require('./routes/users'));

app.get('/', (req, res) => {
  res.send('Hostel Management API with Socket.io is running...');
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
