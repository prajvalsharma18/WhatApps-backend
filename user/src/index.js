const express = require('express');
require('dotenv').config();
require('./config/db');
require('./config/redis');
const userRoutes = require('./routes/user.routes');
const { connectRabbitMQ } = require('./config/rabbitmq');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use('/api/v1' , userRoutes);

const PORT = process.env.PORT;

const startServer = async () => {
    try {
        await connectRabbitMQ();
    } catch (err) {
        console.error("Failed to connect to RabbitMQ on startup:", err.message);
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`server is running on port ${PORT}!!!`);
    });
};

startServer();
