require("dotenv").config();

const amqp = require("amqplib");

let connection;
let channel;
let connectingPromise = null;

const getRabbitMQConfig = () => ({
    protocol: "amqp",
    hostname: process.env.RABBITMQ_HOST,
    port: Number(process.env.RABBITMQ_PORT) || 5672,
    username: process.env.RABBITMQ_USER,
    password: process.env.RABBITMQ_PASSWORD,
    heartbeat: 30,
});

const resetConnection = () => {
    connection = null;
    channel = null;
};

const connectRabbitMQ = async () => {
    if (channel) {
        return channel;
    }

    if (connectingPromise) {
        return connectingPromise;
    }

    connectingPromise = (async () => {
        try {
            connection = await amqp.connect(getRabbitMQConfig());

            connection.on("error", (err) => {
                console.error("RabbitMQ connection error:", err.message);
                resetConnection();
            });

            connection.on("close", () => {
                console.log("RabbitMQ connection closed");
                resetConnection();
            });

            channel = await connection.createChannel();

            channel.on("error", (err) => {
                console.error("RabbitMQ channel error:", err.message);
                channel = null;
            });

            channel.on("close", () => {
                console.log("RabbitMQ channel closed");
                channel = null;
            });

            console.log("Connected to RabbitMQ");
            return channel;
        } catch (err) {
            resetConnection();
            console.error("Error connecting to RabbitMQ:", err.message);
            throw err;
        } finally {
            connectingPromise = null;
        }
    })();

    return connectingPromise;
};

const getChannel = () => channel;

const publishToQueue = async (queueName, message) => {
    if (!channel) {
        await connectRabbitMQ();
    }

    if (!channel) {
        throw new Error("RabbitMQ channel is not available");
    }

    await channel.assertQueue(queueName, { durable: true });

    const sent = channel.sendToQueue(
        queueName,
        Buffer.from(JSON.stringify(message)),
        { persistent: true }
    );

    if (!sent) {
        throw new Error("Failed to publish OTP message to RabbitMQ");
    }
};

module.exports = {
    connectRabbitMQ,
    getChannel,
    publishToQueue,
};
