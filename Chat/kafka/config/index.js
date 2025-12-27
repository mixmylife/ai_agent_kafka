const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "chat-result-consumer",
  brokers: [process.env.KAFKA_SERVERS || "localhost:9092"],
});


module.exports = kafka;