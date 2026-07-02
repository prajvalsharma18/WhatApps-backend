const express = require('express');
require('dotenv').config();
require('./config/db');
const chatRoutes = require('./routes/chat.routes');
const cors = require('cors');
const { app, server } = require('./config/socket');
const { USER_SERVICE } = require('./config/services');

app.use(express.json());
app.use(cors());
app.use('/api/v1/', chatRoutes);

const PORT = process.env.PORT || 5002;

server.listen(PORT, () => {
  console.log(`Chat server is running on port ${PORT}`);
  console.log(`User service URL: ${USER_SERVICE}`);
});
