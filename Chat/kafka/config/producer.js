//// kafka/producer.js
const kafka = require("./index");

const producer = kafka.producer();

const sendMessage = async (topic, message, userId
) => {
  await producer.connect();
  await producer.send({
    topic,
    messages: [{ value: JSON.stringify(message) }],
  });
};

module.exports = { sendMessage, producer };
