import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys'
import pino from 'pino'

const NUMBER = '923298298126' // <-- YAHAN APNA NUMBER LIKHO

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false
  })

  if (!sock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 3000))
    const code = await sock.requestPairingCode(NUMBER)
    console.log('============================')
    console.log('PAIRING CODE:', code)
    console.log('============================')
  }

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('✅ BOT CONNECT HO GAYA!')
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      if (code !== DisconnectReason.loggedOut) startBot()
      else console.log('❌ Logout ho gaya, session delete karo')
    }
  })

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
    const from = msg.key.remoteJid

    if (text === '.ping') await sock.sendMessage(from, { text: '🏓 Pong! Bot chal raha hai' })
    if (text === '.alive') await sock.sendMessage(from, { text: '✅ Qazi MD Bot online hai' })
    if (text === '.menu') await sock.sendMessage(from, { text: '🤖 *QAZI MD BOT*\n\n.ping\n.alive\n.menu' })
  })
}

startBot()
