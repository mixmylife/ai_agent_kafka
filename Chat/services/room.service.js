const { v4: uuidv4 } = require("uuid");
const db = require("../models");
const { Op, QueryTypes } = require("sequelize");
const sequelize = db.sequelize;
const { RoomTypes } = require("../constants");
/**
 * @typedef {Object} RoomService
 * @property {function({ type: number, userId: uiid }): Promise<any>} getOrCreateRoom
 * @property {function({ RoomType: number }): Promise<any>} getMembersByRoomType
 * @property {function({ RoomId: uiid }): Promise<any>} getMembersByRoomId
 */

/** @type {RoomService} */
const RoomService = {
  async getOrCreateRoom({ type, userId }) {
    try {
      if (!type || !userId) {
        throw new Error("Request gửi đến thiếu type hoặc userid");
      }

      let room;

      room = await db.Room.findOne({
        where: {
          RoomType: type,
          CreatedById: userId,
        },
      });

      if (!room) {
        room = await db.Room.create({
          Id: uuidv4(),
          RoomType: type,
          CreatedById: userId,
          CreatedAt: new Date(),
        });
        await db.RoomMember.create({
          RoomId: room.Id,
          UserId: userId,
        });
      }

      return room?.Id;
    } catch (error) {
      throw new Error(error);
    }
  },
  async getMembersByRoomType({ RoomType }) {
    try {
      console.log(RoomType, "roomtype");
      const members = await sequelize.query(
        `SELECT a.*, b."FullName",b."AvatarUrl"
   FROM public."RoomMembers" a 
   JOIN "User" b ON a."UserId" = b."Id"
   JOIN "Room" c ON a."RoomId" = c."Id"
   WHERE c."RoomType" = :RoomType`,
        {
          replacements: { RoomType },
          type: QueryTypes.SELECT,
        }
      );

      console.log(members, "members");
      return members;
    } catch (error) {
      throw new Error(error);
    }
  },
  async getMembersByRoomId({ RoomId }) {
    try {
      const members = await db.RoomMember.findAll({
        where: { RoomId },
        attributes: ["UserId"],
      });
      return members;
    } catch (error) {
      throw new Error(error);
    }
  },

};

module.exports = RoomService;
