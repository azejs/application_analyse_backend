const amqp = require("amqplib");
const config = require("./Config");

const RABBITMQ_URL = config.rabbitMqUrl;
let channel;

async function connectRabbitMQ() {
    const connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    console.log("Connecté à RabbitMQ");
}

exports.sendMessage = async (queue, message) => {
    if (!channel) await connectRabbitMQ();
    if (!channel) {
        throw new Error("RabbitMQ channel unavailable: connection failed");
    }
    await channel.assertQueue(queue, { durable: true });
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
    console.log(`Message envoyé à la queue ${queue}:`, message);
};

exports.consumeMessages = async (queue, callback) => {
    if (!channel) await connectRabbitMQ();
    if (!channel) {
        throw new Error("RabbitMQ channel unavailable: connection failed");
    }
    await channel.assertQueue(queue, { durable: true });
    channel.consume(queue, (msg) => {
        if (msg !== null) {
            const content = JSON.parse(msg.content.toString());
            console.log(`Message reçu depuis ${queue}:`, content);
            callback(content);
            channel.ack(msg);
        }
    });
};
