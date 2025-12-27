const { Server } = require("socket.io");
const handlers = require("./handler.socket");
const { startKafkaConsumer } = require("../kafka/config/consumer");
const { v4: uuidv4 } = require("uuid");
const moment = require("moment");
const MessageService = require("../services/message.service");
const {

  SYSTEM_SENDER_ID,
  TYPE_MESSAGE,
} = require("../constants");
function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  const users = {};

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    handlers(io, socket, users);
  });

  startKafkaConsumer("erp.hr.response", async (data) => {
    const { user_id, result, room_id } = data;
    console.log(`[Socket] 📩 Đã nhận response từ Kafka cho user ${user_id}: ${result?.substring(0, 50)}...`);
    if (!result) return
    const reply = {
      messageId: uuidv4(),
      Content: result,
      Type: TYPE_MESSAGE.TEXT,
      CreatedAt: moment(),
      SenderId: SYSTEM_SENDER_ID,
      RoomId: room_id,
      Me: false,
    };

    await MessageService.createMessages({
      RoomId: reply.RoomId,
      SenderId: reply.SenderId,
      Content: reply.Content,
      Type: reply.Type,
    });

    const socketSet = users[user_id];
    if (socketSet) {
      socketSet.forEach((socketId) => {
        io.to(socketId).emit("receive_message", { reply });
      });
    }
  });

  return io;
}

module.exports = initSocket;
