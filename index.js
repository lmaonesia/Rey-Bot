
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from "@whiskeysockets/baileys";

import pino from "pino";

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection }) => {
    if (connection === "open") {
      console.log("REY BOT CONNECTED!");
    }

    if (connection === "close") {
      console.log("Connection closed.");
      startBot();
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    const chat = msg.key.remoteJid;

    if (text === ".ping") {
      await sock.sendMessage(chat, {
        text: "Pong! REY BOT aktif 🤖"
      });
    }

    if (text === ".menu") {
      await sock.sendMessage(chat, {
        text: `🤖 REY BOT

STICKER MENU
.s
.sa
.brat
.bratvid

GROUP MENU
.tagall
.welcome

TOOLS
.ping`
      });
    }
  });
}

startBot();
