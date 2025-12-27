//ai-agent-be/Chat/app.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const app = express();
const server = http.createServer(app);
const port = process.env.PORT || 8998;


const routes = require("./routes");
const initSocket = require('./socket/index.')
const errorHandler = require("./middleswares/errorHandles");
app.use(cors());
app.use(express.json());

// DB Init
const db = require("./models");
const { type } = require("os");
db.sequelize.sync().then(() => {
  console.log("Synced DB");
});

// routes
app.use("/api", routes);

// middle wares
app.use(errorHandler);

//socker
initSocket(server);

server.listen(port, () => {
  console.log(`server port :${port}`);
});

