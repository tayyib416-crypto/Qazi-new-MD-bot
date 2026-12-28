// ============================================
//           QAZI MD BOT
//        Powered by Qazi Tayyib
// ============================================
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage } from '@whiskeysockets/baileys'
import pino from 'pino'
import sharp from 'sharp'

const NUMBER = '923298298126' // <-- APNA NUMBER
const OWNER = NUMBER + '@s.whatsapp.net'
const FOOTER = '\n\n> Powered by Qazi Tayyib'
const startTime = Date.now()

// Auto settings (command se on/off hoti hain)
const auto = { react:false, status:false, statuslike:false, reply:false, typing:false, welcome:{}, antilink:{} }
const games = {} // math / quiz ke jawab

const jokes = ['Teacher: Homework kyun nahi kiya? Student: Sir, light gayi thi. Teacher: To mombatti jala lete. Student: Sir, maachis mandir mein thi. Teacher: To le aate. Student: Sir, nahaya nahi tha. Teacher: Kyun? Student: Sir, pani nahi tha. Teacher: Pani kyun nahi tha? Student: Sir, motor nahi chal rahi thi. Teacher: Motor kyun nahi? Student: Sir bataya to tha, light gayi thi! 😂','Pappu doctor ke paas gaya: Doctor sahab, mujhe bhoolne ki bimari hai. Doctor: Kab se hai? Pappu: Kya kab se hai? 😂']
const shayari = ['Dil ke armaan aansuon mein beh gaye,\nHum wafa karke bhi tanha reh gaye 💔','Mohabbat mein nahi hai farq jeene aur marne ka,\nUsi ko dekh kar jeete hain jis kafir pe dam nikle ❤️']

async function getJSON(url){ const r = await fetch(url); return r.json() }
function uptime(){ const s = Math.floor((Date.now()-startTime)/1000); return `${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s` }

async function startBot(){
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const { version } = await fetchLatestBaileysVersion()
  const sock = makeWASocket({ version, auth: state, logger: pino({ level:'silent' }) })

  if(!sock.authState.creds.registered){
    await new Promise(r=>setTimeout(r,3000))
    console.log('PAIRING CODE:', await sock.requestPairingCode(NUMBER))
  }
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', ({connection,lastDisconnect})=>{
    if(connection==='open') console.log('✅ QAZI MD BOT CONNECT HO GAYA!')
    if(connection==='close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) startBot()
  })

  // Welcome message
  sock.ev.on('group-participants.update', async ({id,participants,action})=>{
    if(action==='add' && auto.welcome[id])
      for(const p of participants)
        await sock.sendMessage(id,{ text:`🎉 Welcome @${p.split('@')[0]}!\nGroup mein khush aamdeed, .menu likho bot dekhne ke liye`+FOOTER, mentions:[p] })
  })

  sock.ev.on('messages.upsert', async ({messages})=>{
    const msg = messages[0]
    if(!msg.message) return
    const from = msg.key.remoteJid
    const sender = msg.key.participant || from
    const isGroup = from.endsWith('@g.us')
    const isOwner = msg.key.fromMe || sender === OWNER
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || ''

    // ----- AUTO FEATURES -----
    if(from === 'status@broadcast'){
      if(auto.status) await sock.readMessages([msg.key])
      if(auto.statuslike) await sock.sendMessage(from,{ react:{ text:'❤️', key:msg.key } },{ statusJidList:[sender] })
      return
    }
    if(auto.react && !msg.key.fromMe) await sock.sendMessage(from,{ react:{ text:'❤️', key:msg.key } })
    if(auto.typing && !msg.key.fromMe) await sock.sendPresenceUpdate('composing', from)
    if(auto.reply && !isGroup && !msg.key.fromMe && !text.startsWith('.'))
      await sock.sendMessage(from,{ text:'Assalam-o-Alaikum! 👋 Main abhi busy hoon, jald jawab dunga.\nBot use karna hai to .menu likho'+FOOTER })
    if(isGroup && auto.antilink[from] && /(https?:\/\/|chat\.whatsapp\.com)/i.test(text) && !isOwner){
      await sock.sendMessage(from,{ delete: msg.key })
      await sock.sendMessage(from,{ text:`🚫 @${sender.split('@')[0]} is group mein link bhejna mana hai!`+FOOTER, mentions:[sender] })
      return
    }

    // Game ka jawab check
    if(games[from] && text.trim() === String(games[from])){
      delete games[from]
      return sock.sendMessage(from,{ text:'🎉 Bilkul sahi jawab! Tum to genius ho 🏆'+FOOTER },{ quoted:msg })
    }
    if(!text.startsWith('.')) return

    const [cmd,...args] = text.slice(1).trim().split(/\s+/)
    const q = args.join(' ')
    const reply = t => sock.sendMessage(from,{ text:t+FOOTER },{ quoted:msg })
    const react = e => sock.sendMessage(from,{ react:{ text:e, key:msg.key } })
    console.log('CMD:',cmd,q)
    await react('⏳')

    try{
      switch(cmd.toLowerCase()){

      case 'ping': { const t=Date.now(); await reply(`🏓 Pong!\n⚡ Speed: ${((Date.now()-t)/1000).toFixed(2)}s`); break }
      case 'alive': await reply(`✅ *QAZI MD BOT* online hai!\n⏰ Uptime: ${uptime()}\n👑 Owner: Qazi Tayyib`); break
      case 'owner': await sock.sendMessage(from,{ contacts:{ displayName:'Qazi Tayyib', contacts:[{ vcard:`BEGIN:VCARD\nVERSION:3.0\nFN:Qazi Tayyib\nTEL;type=CELL;type=VOICE;waid=${NUMBER}:+${NUMBER}\nEND:VCARD` }] } }); break

      case 'menu': await reply(`╭━━〔 🤖 *QAZI MD BOT* 〕━━╮
┃ 👑 Owner : Qazi Tayyib
┃ ⏰ Uptime: ${uptime()}
╰━━━━━━━━━━━━━━━━╯

🧠 *AI*
.ai .gpt .imagine .translate

📥 *DOWNLOADER*
.tiktok .yt .song .fb .ig
.apk .mediafire

⚙️ *AUTO (Owner)*
.autoreact .autostatus .statuslike
.autoreply .autotyping

👥 *GROUP*
.tagall .hidetag .welcome
.antilink .kick .promote
.ping .alive

😂 *FUN*
.joke .shayari .poetry .math
.quiz .tts .sticker .toimg
.emojimix .truth .dare .ship .qr .dp`); break

      // ---------- AI ----------
      case 'ai': case 'gpt': {
        if(!q) return reply('❌ Sawal likho, maslan: .ai Pakistan ka capital?')
        const r = await fetch(`https://text.pollinations.ai/${encodeURIComponent(q)}`)
        await reply('🧠 ' + (await r.text()).slice(0,3500)); break }

      case 'imagine': case 'img': {
        if(!q) return reply('❌ Batao kya banana hai, maslan: .imagine ek billi chaand par')
        await reply('🎨 Photo ban rahi hai, 20 second ruko...')
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(q)}?width=1024&height=1024&nologo=true`
        await sock.sendMessage(from,{ image:{ url }, caption:`🎨 *${q}*`+FOOTER },{ quoted:msg }); break }

      case 'translate': case 'tr': {
        if(!q) return reply('❌ Maslan: .translate I love you')
        const d = await getJSON(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|ur`)
        await reply('🌐 ' + (d?.responseData?.translatedText || 'Translate nahi hua')); break }

      // ---------- DOWNLOADER ----------
      case 'tiktok': case 'tt': {
        if(!q) return reply('❌ Link do: .tiktok <link>')
        const d = await getJSON(`https://www.tikwm.com/api/?url=${encodeURIComponent(q)}`)
        if(!d?.data?.play) return reply('❌ Video nahi mili')
        await sock.sendMessage(from,{ video:{ url:d.data.play }, caption:'🎵 TikTok Video'+FOOTER }); break }

      case 'yt': case 'youtube': {
        if(!q) return reply('❌ Link do: .yt <link>')
        const d = await getJSON(`https://api.siputzx.my.id/api/d/ytmp4?url=${encodeURIComponent(q)}`)
        const url = d?.data?.dl || d?.data?.download
        if(!url) return reply('❌ Video nahi mili, link check karo')
        await sock.sendMessage(from,{ video:{ url }, caption:'▶️ YouTube Video'+FOOTER }); break }

      case 'song': case 'play': {
        if(!q) return reply('❌ Gaane ka naam likho: .song Atif Aslam')
        const s = await getJSON(`https://api.siputzx.my.id/api/s/youtube?query=${encodeURIComponent(q)}`)
        const link = s?.data?.[0]?.url
        if(!link) return reply('❌ Gaana nahi mila')
        const d = await getJSON(`https://api.siputzx.my.id/api/d/ytmp3?url=${encodeURIComponent(link)}`)
        const url = d?.data?.dl || d?.data?.download
        if(!url) return reply('❌ Download nahi hua, dobara try karo')
        await sock.sendMessage(from,{ audio:{ url }, mimetype:'audio/mpeg' }); break }

      case 'fb': case 'facebook': {
        if(!q) return reply('❌ Link do: .fb <link>')
        const d = await getJSON(`https://api.siputzx.my.id/api/d/fbdl?url=${encodeURIComponent(q)}`)
        const url = d?.data?.[0]?.url || d?.data?.url
        if(!url) return reply('❌ Video nahi mili')
        await sock.sendMessage(from,{ video:{ url }, caption:'📘 Facebook Video'+FOOTER }); break }

      case 'ig': case 'instagram': {
        if(!q) return reply('❌ Link do: .ig <link>')
        const d = await getJSON(`https://api.siputzx.my.id/api/d/igdl?url=${encodeURIComponent(q)}`)
        const url = d?.data?.[0]?.url || d?.data?.url
        if(!url) return reply('❌ Video nahi mili')
        await sock.sendMessage(from,{ video:{ url }, caption:'📸 Instagram Video'+FOOTER }); break }

      case 'apk': {
        if(!q) return reply('❌ App ka naam likho: .apk WhatsApp')
        await reply('📱 App dhoond raha hoon...')
        const d = await getJSON(`https://api.siputzx.my.id/api/d/apk?query=${encodeURIComponent(q)}`)
        const app = d?.data
        const url = app?.download || app?.dl || app?.link
        if(!url) return reply('❌ App nahi mili, naam sahi likh kar try karo')
        await sock.sendMessage(from,{ document:{ url }, mimetype:'application/vnd.android.package-archive', fileName:(app.name||q)+'.apk', caption:`📱 *${app.name||q}*\n📦 Size: ${app.size||'?'}`+FOOTER }); break }

      case 'mediafire': case 'mf': {
        if(!q || !q.includes('mediafire.com')) return reply('❌ MediaFire ka link do: .mediafire <link>')
        await reply('☁️ File nikal raha hoon, bari file hai to time lagega...')
        const d = await getJSON(`https://api.siputzx.my.id/api/d/mediafire?url=${encodeURIComponent(q)}`)
        const f = d?.data
        const url = f?.download || f?.dl || f?.url
        if(!url) return reply('❌ File nahi mili, link check karo')
        await sock.sendMessage(from,{ document:{ url }, mimetype:'application/octet-stream', fileName:f.name||f.filename||'file', caption:`☁️ *${f.name||'MediaFire File'}*\n📦 Size: ${f.size||'?'}`+FOOTER }); break }

      // ---------- AUTO (Owner only) ----------
      case 'autoreact': case 'autostatus': case 'statuslike': case 'autoreply': case 'autotyping': {
        if(!isOwner) return reply('🚫 Ye sirf owner ke liye hai')
        const key = {autoreact:'react',autostatus:'status',statuslike:'statuslike',autoreply:'reply',autotyping:'typing'}[cmd.toLowerCase()]
        auto[key] = q.toLowerCase() === 'on'
        await reply(`⚙️ ${cmd} ab *${auto[key]?'ON ✅':'OFF ❌'}* hai`); break }

      // ---------- GROUP ----------
      case 'tagall': case 'hidetag': {
        if(!isGroup) return reply('❌ Ye sirf group mein chalta hai')
        const meta = await sock.groupMetadata(from)
        const ids = meta.participants.map(p=>p.id)
        const txt = cmd==='tagall'
          ? `📢 *${q||'Sab idhar dekho!'}*\n\n` + ids.map(i=>'@'+i.split('@')[0]).join('\n')
          : (q || '📢 Sab idhar dekho!')
        await sock.sendMessage(from,{ text:txt+FOOTER, mentions:ids }); break }

      case 'welcome': case 'antilink': {
        if(!isGroup) return reply('❌ Ye sirf group mein chalta hai')
        auto[cmd.toLowerCase()][from] = q.toLowerCase()==='on'
        await reply(`⚙️ ${cmd} is group mein *${q.toLowerCase()==='on'?'ON ✅':'OFF ❌'}* ho gaya`); break }

      case 'kick': case 'promote': {
        if(!isGroup) return reply('❌ Ye sirf group mein chalta hai')
        const target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
        if(!target) return reply(`❌ Banday ko tag karo: .${cmd} @user`)
        await sock.groupParticipantsUpdate(from,[target], cmd==='kick'?'remove':'promote')
        await reply(cmd==='kick'?'👋 Banda bahar kar diya':'👑 Admin bana diya'); break }

      // ---------- FUN ----------
      case 'joke': await reply('😂 ' + jokes[Math.floor(Math.random()*jokes.length)]); break
      case 'shayari': await reply('💔 ' + shayari[Math.floor(Math.random()*shayari.length)]); break
      case 'poetry': {
        const r = await fetch(`https://text.pollinations.ai/${encodeURIComponent('Urdu mein 4 line ki shayari likho topic: '+(q||'mohabbat'))}`)
        await reply('✍️ ' + (await r.text()).slice(0,1500)); break }
      case 'math': {
        const a=Math.floor(Math.random()*50)+1, b=Math.floor(Math.random()*50)+1
        games[from]=a+b
        await reply(`🧮 Math Challenge!\n\n*${a} + ${b} = ?*\nJawab chat mein likho, pehla sahi jawab jeetega 🏆`); break }
      case 'quiz': {
        games[from]='islamabad'
        await reply('🏆 Quiz Time!\n\nPakistan ka capital konsa hai?\nJawab chhote harfon mein likho'); break }
      case 'tts': {
        if(!q) return reply('❌ Kuch likho: .tts Assalam o Alaikum')
        await sock.sendMessage(from,{ audio:{ url:`https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ur&q=${encodeURIComponent(q)}` }, mimetype:'audio/mpeg', ptt:true }); break }
      case 'truth': await reply('🤫 Truth: Tumhari sab se bari sharmindagi wali baat kya hai?'); break
      case 'dare': await reply('🔥 Dare: Apni sab se purani photo group mein bhejo!'); break
      case 'ship': {
        const m = msg.message.extendedTextMessage?.contextInfo?.mentionedJid || []
        if(m.length<2) return reply('❌ Do bandon ko tag karo: .ship @a @b')
        await sock.sendMessage(from,{ text:`❤️ @${m[0].split('@')[0]} + @${m[1].split('@')[0]}\nPyaar: *${Math.floor(Math.random()*101)}%*`+FOOTER, mentions:m }); break }
      case 'qr': {
        if(!q) return reply('❌ Text likho: .qr Hello')
        await sock.sendMessage(from,{ image:{ url:`https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(q)}` }, caption:'📷 QR Code'+FOOTER }); break }
      case 'dp': {
        const target = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || sender
        try{ const url = await sock.profilePictureUrl(target,'image')
          await sock.sendMessage(from,{ image:{ url }, caption:'🖼️ Profile Photo'+FOOTER })
        }catch{ await reply('❌ DP nahi mili, privacy lagi hui hai') } break }

      case 'sticker': case 's': {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage
        const img = msg.message.imageMessage ? msg : quoted ? { message:quoted } : null
        if(!img) return reply('❌ Photo ko reply karke .sticker likho')
        const buf = await downloadMediaMessage(img,'buffer',{})
        const webp = await sharp(buf).resize(512,512,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp().toBuffer()
        await sock.sendMessage(from,{ sticker:webp }); break }

      case 'toimg': {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage
        if(!quoted?.stickerMessage) return reply('❌ Sticker ko reply karke .toimg likho')
        const buf = await downloadMediaMessage({message:quoted},'buffer',{})
        await sock.sendMessage(from,{ image: await sharp(buf).png().toBuffer(), caption:'🖼️ Ye lo photo'+FOOTER }); break }

      case 'emojimix': {
        const [e1,e2] = q.split('+').map(s=>s?.trim())
        if(!e1||!e2) return reply('❌ Aise likho: .emojimix 😂+🔥')
        const d = await getJSON(`https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v5&q=${encodeURIComponent(e1)}_${encodeURIComponent(e2)}`)
        const url = d?.results?.[0]?.media_formats?.png_transparent?.url
        if(!url) return reply('❌ Ye dono emoji mix nahi hote, doosre try karo')
        const buf = Buffer.from(await (await fetch(url)).arrayBuffer())
        await sock.sendMessage(from,{ sticker: await sharp(buf).resize(512,512).webp().toBuffer() }); break }

      default: await reply('❓ Ye command nahi hai. .menu likho saare commands dekhne ke liye')
      }
      await react('✅')
    }catch(e){
      console.log('ERROR:',e.message)
      await react('❌')
      await reply('❌ Kuch ghalat ho gaya, dobara try karo')
    }
  })
}
startBot()
