const express = require("express");
const router = express.Router();
const RoomService = require("../services/room.service");
const MessageService = require("../services/message.service");
router.post("/", (req, res, next) => {
  try {
    const { message } = req.body;
    res.json({
      messages: `Bạn vừa gửi: "${message}"`,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/messages", async (req, res, next) => {
  try {
    const { type, userId, pageNumber, pageSize } = req.body;
    let data = await MessageService.getAllMessageByRoomId({
      type,
      userId,
      pageNumber,
      pageSize,
    });
    res.json({
      messages: data,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/members", async (req, res, next) => {
  try {
    const { RoomType } = req.query;
    let data = await RoomService.getMembersByRoomType({
      RoomType
    });
    res.json(data);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
