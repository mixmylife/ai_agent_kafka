const db = require("../models");
const { v4: uuidv4 } = require("uuid");
const { Op, QueryTypes } = require("sequelize");
const sequelize = db.sequelize;
const RoomService = require("../services/room.service");
/**
 * @typedef {Object} MessageService
 * @property {function({ type: number, userId: uiid, pageNumber, number,pageSize: number }): Promise<any>} getAllMessageByRoomId
 * @property {function({ RoomId:uiid, SenderId:uiid, Content:string, Type:string }): Promise<any>} createMessages
 * @property {function({ RoomId:uiid, Since: date, userId:uiid }): Promise<any>} getAllMissMessageByRoomId
 */

/** @type {MessageService} */
const MessageService = {
  async getAllMessageByRoomId({ type, userId, pageNumber, pageSize }) {
    try {
      if (!type || !userId) {
        throw new Error("Thiếu type hoặc userId");
      }

      const roomId = await RoomService.getOrCreateRoom({ type, userId });
      if (!roomId) {
        throw new Error("Không tìm thấy Room");
      }

      const offset = pageNumber * pageSize;

      let messages = await sequelize.query(
        `
      SELECT a.*, b."AvatarUrl",b."FullName",
        CASE WHEN a."SenderId" = :userId THEN TRUE ELSE FALSE END AS "Me"
      FROM "Messages" a
      LEFT JOIN "User" b ON a."SenderId" = b."Id"
      WHERE a."RoomId" = :roomId
      ORDER BY a."CreatedAt" DESC
      LIMIT :pageSize OFFSET :offset
      `,
        {
          replacements: {
            userId,
            roomId,
            pageSize,
            offset,
          },
          type: QueryTypes.SELECT,
        }
      );
      let totalMessagesResult = await sequelize.query(
        `
      SELECT count(*)
      FROM "Messages" a
      WHERE a."RoomId" = :roomId
      `,
        {
          replacements: {
            roomId,
          },
          type: QueryTypes.SELECT,
        }
      );

      const totalMessages = totalMessagesResult[0].count || 0;
      const hasMore = offset + messages.length < totalMessages;

      return {
        messages,
        hasMore,
      };
    } catch (error) {
      console.error(error);
      throw new Error("Lỗi lấy tin nhắn");
    }
  },
  async createMessages({ RoomId, SenderId, Content, Type }) {
    if (!RoomId || !SenderId) {
      throw new Error("Request error");
    }
    try {
      let id = uuidv4();
      const item = {
        RoomId,
        SenderId,
        Content: typeof Content === 'object' ? Content.content : Content,
        CreatedAt: new Date(),
        Id: id,
        Type,
        Me: true
      }
      await db.Message.create(item);
      return item;
    } catch (error) {
      throw new Error(error);
    }
  },
  async getAllMissMessageByRoomId({ RoomId, Since, userId }) {
    try {
      if (!RoomId) {
        throw new Error("Thiếu RoomId");
      }

      let messages = await sequelize.query(
        `
      SELECT a.*, b."AvatarUrl",b."FullName",
        CASE WHEN a."SenderId" = :userId THEN TRUE ELSE FALSE END AS "Me"
      FROM "Messages" a
      LEFT JOIN "User" b ON a."SenderId" = b."Id"
      WHERE a."RoomId" = :RoomId and a."CreatedAt" > :Since
      ORDER BY a."CreatedAt" DESC
      `,
        {
          replacements: {
            userId,
            RoomId,
            Since,
          },
          type: QueryTypes.SELECT,
        }
      );
      return messages;
    } catch (error) {
      console.error(error);
      throw new Error("Lỗi lấy tin nhắn");
    }
  },
};

module.exports = MessageService;


// fix(content): ép kiểu Content về string để tránh SequelizeValidationError
// - Lỗi xảy ra khi Content là object (Kafka gửi về dạng JSON), nhưng DB yêu cầu string.
// - Đã xử lý bằng cách lấy Content.content nếu là object.
