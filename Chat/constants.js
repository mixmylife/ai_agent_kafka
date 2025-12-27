const RoomTypes = {
  DIRECT: 1, // chát 1-1
  GROUP: 2, //chát group
  SYSTEM: 3, // chát hệ thống
};

const STATUS_MESSAGE = {
  DANG_GUI: 1,
  DA_GUI: 2,
  DA_HUY: 3,
  LOI: 4,
  CHO_PHAN_HOI: 5,
};

SYSTEM_SENDER_ID = "00000000-0000-0000-0000-000000000001";

 const TYPE_MESSAGE = {
  TEXT: "text",
  IMAGE: "image",
  FILE: "file",
};

module.exports = { RoomTypes, STATUS_MESSAGE, SYSTEM_SENDER_ID, TYPE_MESSAGE };
