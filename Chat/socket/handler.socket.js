//chat/socket/handler.socket.js
const RoomService = require("../services/room.service");
const MessageService = require("../services/message.service");
const db = require("../models");
const { sendMessage } = require("../kafka/config/producer");

const {
  RoomTypes,
  STATUS_MESSAGE,

} = require("../constants");

module.exports = function registerSystemHandlers(io, socket, users) {
  socket.on("register", (userId) => {
    if (!users[userId]) {
      users[userId] = new Set();
    }

    if (!users[userId].has(socket.id)) {
      users[userId].add(socket.id);
      socket.userId = userId;
    }
  });

  socket.on("send_message", async (data, callback) => {
    const { Type, Content, status, messageId } = data;
    const fromUserId = socket.userId;

    try {
      const roomId = await RoomService.getOrCreateRoom({
        type: RoomTypes.SYSTEM,
        userId: fromUserId,
      });

      if (!roomId) {
        return callback?.({ status: false, error: "Không tìm được room" });
      }


      // gửi dữ liệu đến kafka
      await sendMessage("erp.hr.request", {
        fromUserId,
        content: Content,
        roomId,
        messageId,
      });
      console.log(`[Socket] 📤 Đã gửi request sang Kafka cho user ${fromUserId}, topic: erp.hr.request`);

      const members = await RoomService.getMembersByRoomId({ RoomId: roomId });
      if (Array.isArray(members)) {
        const userIds = members.map((m) => m.UserId);

        // lưu tin nhắn từ clint gửi lên
        const item = await MessageService.createMessages({
          RoomId: roomId,
          SenderId: fromUserId,
          Content: Content,
          Type: Type,
        });

        userIds.forEach((uid) => {
          const socketSet = users[uid];
          if (socketSet) {
            socketSet.forEach((socketId) => {
              if (socketId !== socket.id) {
                io.to(socketId).emit("message_from_another_socket", {
                  item,
                });
              }
            });
          }
        });

      }
      callback?.({ status: STATUS_MESSAGE.DA_GUI, messageId });
    } catch (err) {
      console.error("Lỗi send_message:", err);
      callback?.({
        status: STATUS_MESSAGE.LOI,
        messageId,
        error: `Lỗi hệ thống ${err}`,
      });
    }
  });

  socket.on("disconnect", () => {
    const userId = socket.userId;
    if (userId && users[userId]) {
      users[userId].delete(socket.id);
      if (users[userId].size === 0) delete users[userId];
      console.log(`Socket ${socket.id} của user ${userId} đã ngắt`);
    } else {
      console.log("Socket disconnected:", socket.id);
    }
  });
};
