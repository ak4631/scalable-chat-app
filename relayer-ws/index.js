import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 3001});

const servers = [];

wss.on('connection', function connection(ws) {
  ws.on('error', console.error);
    servers.push(ws);

  ws.on('message', function message(data) {
    console.log("data_val",data)
    servers.map(socket =>{
        socket.send(data);
    })
  });
});