// ============================================
//        QAZI NEW MD BOT
//        Powered by Qazi Tayyib
// ============================================
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage } from '@whiskeysockets/baileys'
import pino from 'pino'
import sharp from 'sharp'

const NUMBER = '923001234567' // <-- APNA NUMBER
const FOOTER = '\n\n> Powered by Qazi Tayyib'

// ---------- Helper: kisi API se data lana ----------
async function getJSON(url) {
  const res = await fetch(url)
  return res.json()
}

// ---------- Helper: video link se bhej dena ----------
async function sendVideo(sock, from, videoUrl, caption) {
  await sock.sendMessage(from, { video: { url: videoUrl }, caption: caption + FOOTER })
}

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' })
  })

  // Pairing code (sirf pehli dafa)
  if (!sock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 3000))
    const code = await sock.requestPairingCode(NUMBER)
    console.log('PAIRING CODE:', code)
  }

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('✅ BOT CONNECT HO GAYA!')
    if (connection === 'close') {
      const c = lastDisconnect?.error?.output?.statusCode
      if (c !== DisconnectReason.loggedOut) startBot()
    }
  })

  // ---------- Saare commands yahan hain ----------
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message) return

    const from = msg.key.remoteJid
    const text = msg.message.conversation
      || msg.message.extendedTextMessage?.text
      || msg.message.imageMessage?.caption
      || ''
    if (!text.startsWith('.')) return

    const [cmd, ...args] = text.slice(1).trim().split(/\s+/)
    const q = args.join(' ')
    const reply = (t) => sock.sendMessage(from, { text: t + FOOTER }, { quoted: msg })

    console.log('CMD:', cmd, q)

    try {
      switch (cmd.toLowerCase()) {

        // ----- Basic commands -----
        case 'ping':
          await reply('🏓 Pong!')
          break

        case 'alive':
          await reply('✅ Qazi New MD Bot online hai!')
          break

        case 'menu':
          await reply(`🤖 *QAZI NEW MD BOT*

📌 *Basic*
.ping - Bot check karo
.alive - Bot online hai?
.menu - Ye menu

🎨 *Sticker*
.sticker - Photo ko reply karke likho, sticker ban jayega
.toimg - Sticker ko reply karke likho, photo ban jayegi

📥 *Downloader*
.tiktok <link>
.yt <link>
.fb <link>
.ig <link>

🧠 *AI*
.ai <sawal> - AI se kuch bhi poochho`)
          break

        // ----- Sticker: photo -> sticker -----
        case 'sticker':
        case 's': {
          const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage
          const imgMsg = msg.message.imageMessage ? msg : quoted ? { message: quoted } : null
          if (!imgMsg) return reply('❌ Kisi photo ko reply karke .sticker likho')
          const buffer = await downloadMediaMessage(imgMsg, 'buffer', {})
          const webp = await sharp(buffer)
            .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp()
            .toBuffer()
          await sock.sendMessage(from, { sticker: webp })
          break
        }

        // ----- Sticker download: sticker -> photo -----
        case 'toimg': {
          const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage
          if (!quoted?.stickerMessage) return reply('❌ Kisi sticker ko reply karke .toimg likho')
          const buffer = await downloadMediaMessage({ message: quoted }, 'buffer', {})
          const png = await sharp(buffer).png().toBuffer()
          await sock.sendMessage(from, { image: png, caption: '🖼️ Ye lo photo' + FOOTER })
          break
        }

        // ----- TikTok downloader -----
        case 'tiktok':
        case 'tt': {
          if (!q) return reply('❌ Link do, maslan: .tiktok https://vt.tiktok.com/xxxx')
          await reply('⏳ Download ho raha hai...')
          const data = await getJSON(`https://www.tikwm.com/api/?url=${encodeURIComponent(q)}`)
          const url = data?.data?.play
          if (!url) return reply('❌ Video nahi mili, link check karo')
          await sendVideo(sock, from, url, '🎵 TikTok Video')
          break
        }

        // ----- YouTube downloader -----
        case 'yt':
        case 'youtube': {
          if (!q) return reply('❌ Link do, maslan: .yt https://youtu.be/xxxx')
          await reply('⏳ Download ho raha hai...')
          const data = await getJSON(`https://api.siputzx.my.id/api/d/ytmp4?url=${encodeURIComponent(q)}`)
          const url = data?.data?.dl || data?.data?.download
          if (!url) return reply('❌ Video nahi mili, link check karo')
          await sendVideo(sock, from, url, '▶️ YouTube Video')
          break
        }

        // ----- Facebook downloader -----
        case 'fb':
        case 'facebook': {
          if (!q) return reply('❌ Link do, maslan: .fb https://facebook.com/xxxx')
          await reply('⏳ Download ho raha hai...')
          const data = await getJSON(`https://api.siputzx.my.id/api/d/fbdl?url=${encodeURIComponent(q)}`)
          const url = data?.data?.[0]?.url || data?.data?.url
          if (!url) return reply('❌ Video nahi mili, link check karo')
          await sendVideo(sock, from, url, '📘 Facebook Video')
          break
        }

        // ----- Instagram downloader -----
        case 'ig':
        case 'instagram': {
          if (!q) return reply('❌ Link do, maslan: .ig https://instagram.com/reel/xxxx')
          await reply('⏳ Download ho raha hai...')
          const data = await getJSON(`https://api.siputzx.my.id/api/d/igdl?url=${encodeURIComponent(q)}`)
          const url = data?.data?.[0]?.url || data?.data?.url
          if (!url) return reply('❌ Video nahi mili, link check karo')
          await sendVideo(sock, from, url, '📸 Instagram Video')
          break
        }

        // ----- AI chat -----
        case 'ai':
        case 'gpt': {
          if (!q) return reply('❌ Sawal likho, maslan: .ai Pakistan ka capital kya hai?')
          await reply('🧠 Soch raha hoon...')
          const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(q)}`)
          const answer = await res.text()
          await reply(answer.slice(0, 3500))
          break
        }

        default:
          await reply('❓ Ye command nahi hai. .menu likho saare commands dekhne ke liye')
      }
    } catch (e) {
      console.log('ERROR:', e.message)
      await reply('❌ Kuch ghalat ho gaya, dobara try karo')
    }
  })
}

startBot()
