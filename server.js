const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const crypto = require("crypto");

const app = express();
app.use(express.static("public"));
app.get("/health", (_, res) => res.json({ ok: true, game: "Crazy Blocks" }));
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
const rooms = new Map();

function code() { return Math.random().toString(36).slice(2, 6).toUpperCase(); }
function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
function roomSnapshot(room) {
  return [...room.players.values()].map(p => ({
    id:p.id, name:p.name, score:p.score||0, lines:p.lines||0,
    alive:p.alive !== false, board:p.board || null, status:p.status || "ready"
  }));
}
function broadcast(room, data) {
  const payload = JSON.stringify(data);
  for (const p of room.players.values()) if (p.ws.readyState === WebSocket.OPEN) p.ws.send(payload);
}
function update(room) { broadcast(room, { type:"players", players:roomSnapshot(room) }); }

wss.on("connection", ws => {
  ws.id = crypto.randomUUID();
  ws.on("message", raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === "join") {
      let roomCode = String(msg.code || "").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);
      if (!roomCode) roomCode = code();
      let room = rooms.get(roomCode);
      if (!room) { room={ players:new Map(), started:false }; rooms.set(roomCode,room); }
      if (room.players.size >= 4) return send(ws,{type:"error",message:"Pokój jest pełny (maks. 4 osoby)."});
      if (room.started) return send(ws,{type:"error",message:"Ta runda już trwa. Utwórz nowy pokój."});
      const player = { id:ws.id, ws, name:String(msg.name||"Gracz").slice(0,16), score:0, lines:0, alive:true, status:"ready" };
      room.players.set(ws.id,player); ws.roomCode=roomCode;
      send(ws,{type:"joined",code:roomCode,id:ws.id});
      update(room);
      return;
    }
    const room = rooms.get(ws.roomCode); if (!room) return;
    const player = room.players.get(ws.id); if (!player) return;
    if (msg.type === "start") {
      if (room.players.size < 2) return send(ws,{type:"error",message:"Do startu potrzeba co najmniej 2 graczy."});
      room.started=true;
      for (const p of room.players.values()) { p.alive=true; p.score=0; p.lines=0; p.status="playing"; }
      broadcast(room,{type:"start",players:roomSnapshot(room)});
    } else if (msg.type === "state") {
      player.score=Math.max(0,Number(msg.score)||0); player.lines=Math.max(0,Number(msg.lines)||0);
      player.alive=msg.alive !== false; player.board=msg.board || null;
      broadcast(room,{type:"players",players:roomSnapshot(room)});
      if (player.lines >= 15 && player.alive) {
        broadcast(room,{type:"winner",id:player.id,name:player.name});
        room.started=false;
      }
    } else if (msg.type === "attack") {
      const targets=[...room.players.values()].filter(p=>p.id!==player.id && p.alive);
      if (targets.length) {
        const target=targets[Math.floor(Math.random()*targets.length)];
        send(target.ws,{type:"power",power:msg.power||"garbage",from:player.name});
        broadcast(room,{type:"event",text:`${player.name} zaatakował(a) ${target.name}!`});
      }
    } else if (msg.type === "restart") {
      room.started=false;
      for (const p of room.players.values()) { p.alive=true; p.score=0; p.lines=0; p.board=null; p.status="ready"; }
      update(room); broadcast(room,{type:"reset"});
    }
  });
  ws.on("close",()=>{
    const room=rooms.get(ws.roomCode); if (!room) return;
    room.players.delete(ws.id); update(room);
    if (!room.players.size) rooms.delete(ws.roomCode);
  });
});
const port=process.env.PORT || 3000;
server.listen(port,()=>console.log(`Crazy Blocks running on ${port}`));
