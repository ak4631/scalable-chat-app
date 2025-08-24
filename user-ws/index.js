import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });
const rooms = {};

const RELAYER_URL = "ws://localhost:3001";
const relayer = new WebSocket(RELAYER_URL);

relayer.on("open", () => {
  console.log("Relayer Connected");
});


relayer.on("message", (data) => {
  try {
    const text = data.toString("utf-8");
    const parsedData = JSON.parse(text);

    if (parsedData.type === "chat") {
      const room = parsedData.room;
      if (rooms[room]) {
        rooms[room].sockets.forEach((socket) => socket.send(text));
      }
    }
  } catch (e) {
    console.error("Invalid JSON from relayer:", e);
  }
});

wss.on("connection", (ws) => {
  ws.on("message", (data) => {
    try {
      const text = data.toString("utf-8");
      const parsedData = JSON.parse(text);
      console.log("parsed", parsedData);

      if (parsedData.type === "join-room") {
        const room = parsedData.room;
        if (!rooms[room]) {
          rooms[room] = { sockets: [] };
        }
        rooms[room].sockets.push(ws);
      }

      if (parsedData.type === "chat") {
        if (relayer.readyState === WebSocket.OPEN) {
          relayer.send(text);
        } else {
          console.warn("Relayer not connected, message dropped:", parsedData);
        }
      }
    } catch (err) {
      console.error("Invalid message from client:", err);
    }
  });
});
