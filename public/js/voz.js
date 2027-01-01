/* Conversa por voz. Quem liga o microfone abre uma ligação direta (WebRTC) com cada pessoa da ilha.
   Quando a internet não deixa ligar direto, a voz vai em pedacinhos pelo servidor da sala. */
import { Rede } from './rede.js'; import { refazSom } from './som.js';
export const VOZ = { on: 0, mudo: 0, falando: 0, pedindo: 0, quem: {} }; // quem[id] = { on microfone ligado, f falando agora }
let J, avisa, fluxo = null, ac = null, proc = null, fonte = null, tq = 0, cala = 0, falou = 0;
const SAI = {}, ENT = {}, TOCA = {}, ICE = { iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }] };
export function ligaVoz(o) { J = o.J; avisa = o.toast; try { VOZ.mudo = localStorage.getItem('sv_semvoz') === '1' ? 1 : 0; } catch (e) { } }
const ctx = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => 0); return ac; };
const fechaPc = p => { if (p && p.pc) try { p.pc.close(); } catch (e) { } if (p && p.el) { p.el.srcObject = null; p.el.remove(); } };
function voltaSom() { if (ac) { ac.close().catch(() => 0); ac = null; for (const k in TOCA) delete TOCA[k]; } refazSom(); for (const k in ENT) { const a = ENT[k].el; if (a) a.play().catch(() => 0); } }
export async function microfone() { // liga e desliga
  if (VOZ.pedindo) return; if (VOZ.on) return desliga();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return avisa('Este aparelho não deixa usar o microfone aqui', null, 'nao');
  VOZ.pedindo = 1; try { ctx(); if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { VOZ.pedindo = 0; voltaSom(); return avisa(e && e.name === 'NotFoundError' ? 'Nenhum microfone encontrado' : 'Permita o microfone nos ajustes do navegador para falar', null, 'nao'); }
  VOZ.pedindo = 0; VOZ.on = 1; fluxo.getAudioTracks().forEach(t => t.onended = () => VOZ.on && desliga()); escuta(); Rede.manda({ t: 'voz', k: 'on' }); liga(); clearInterval(tq); tq = setInterval(liga, 2000); avisa('Microfone ligado. Todos na ilha ouvem você', null, 'item');
}
export function desliga(calado) { if (!VOZ.on) return; VOZ.on = VOZ.falando = 0; clearInterval(tq); if (fluxo) fluxo.getTracks().forEach(t => { t.onended = null; t.stop(); }); fluxo = null; if (proc) { proc.onaudioprocess = null; proc.disconnect(); fonte.disconnect(); proc = fonte = null; } voltaSom(); for (const id in SAI) { fechaPc(SAI[id]); delete SAI[id]; } Rede.manda({ t: 'voz', k: 'off' }); if (!calado) avisa('Microfone desligado'); }
function liga() { // chama quem ainda não está ligado; depois de 7 segundos sem ligação direta, usa o servidor
  if (!VOZ.on) return; for (const id in SAI) if (!J.outros[id]) { fechaPc(SAI[id]); delete SAI[id]; } for (const id in J.outros) { const s = SAI[id]; if (!s) chama(id); else if (!s.ok && !s.rel && Date.now() - s.t > 7000) s.rel = 1; }
}
async function chama(id) {
  const s = SAI[id] = { t: Date.now(), ok: 0, rel: 0, ic: [] }; Rede.manda({ t: 'voz', k: 'on' }, id); if (!window.RTCPeerConnection) { s.rel = 1; return; }
  try { const pc = s.pc = new RTCPeerConnection(ICE); for (const t of fluxo.getAudioTracks()) pc.addTransceiver(t, { direction: 'sendonly', streams: [fluxo] }); pc.onicecandidate = e => e.candidate && Rede.manda({ t: 'voz', k: 'ic', d: 1, c: e.candidate.toJSON() }, id); pc.onconnectionstatechange = () => { const q = pc.connectionState; if (q === 'connected') { s.ok = 1; s.rel = 0; } else if (q === 'failed' || q === 'disconnected') { s.ok = 0; s.rel = 1; } }; await pc.setLocalDescription(await pc.createOffer()); Rede.manda({ t: 'voz', k: 'of', s: pc.localDescription.sdp }, id); } catch (e) { s.rel = 1; }
}
const MU = 255, mu = v => { const s = v < 0 ? 128 : 0; v = Math.min(1, Math.abs(v)); return s | Math.round(Math.log1p(MU * v) / Math.log1p(MU) * 127); }, um = b => { const v = (Math.pow(1 + MU, (b & 127) / 127) - 1) / MU; return b & 128 ? -v : v; };
function escuta() { // mede se a pessoa está falando e, se precisar, manda a voz pelo servidor
  const c = ctx(); fonte = c.createMediaStreamSource(fluxo); proc = c.createScriptProcessor(2048, 1, 1); let pos = 0, lote = []; const q = c.sampleRate / 16000;
  proc.onaudioprocess = e => { if (!VOZ.on) return; const d = e.inputBuffer.getChannelData(0); let r = 0; for (let i = 0; i < d.length; i += 2) r += d[i] * d[i]; r = Math.sqrt(r / (d.length / 2)); const ag = Date.now(); if (r > .012) falou = ag; const f = ag - falou < 450 ? 1 : 0; if (f !== VOZ.falando) { VOZ.falando = f; Rede.manda({ t: 'voz', k: 'f', v: f }); }
    const rel = Object.keys(SAI).filter(i => SAI[i].rel); if (!rel.length || !f) { lote = []; return; } while (pos < d.length) { const a = pos | 0, b = Math.min(d.length, Math.max(a + 1, (pos + q) | 0)); let s = 0; for (let i = a; i < b; i++) s += d[i]; lote.push(mu(s / (b - a))); pos += q; } pos -= d.length; if (lote.length >= 1900) { const m = { t: 'voz', k: 'a', d: btoa(String.fromCharCode(...lote)) }; lote = []; if (rel.length === 1) Rede.manda(m, rel[0]); else Rede.manda(m); } };
  fonte.connect(proc); const z = c.createGain(); z.gain.value = 0; proc.connect(z); z.connect(c.destination);
}
function tocaParte(id, d) { const c = ctx(); if (c.state !== 'running') return; const s = atob(d), n = s.length, b = c.createBuffer(1, n, 16000), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = um(s.charCodeAt(i)); const o = c.createBufferSource(); o.buffer = b; o.connect(c.destination); let t = TOCA[id] || 0; if (t < c.currentTime + .02) t = c.currentTime + .2; else if (t > c.currentTime + 1) return; o.start(t); TOCA[id] = t + b.duration; }
export async function vozMsg(m, de) {
  const q = VOZ.quem[de] || (VOZ.quem[de] = { on: 0, f: 0 });
  if (m.k === 'on') q.on = 1; else if (m.k === 'off') { q.on = q.f = 0; fechaPc(ENT[de]); delete ENT[de]; } else if (m.k === 'f') { q.on = 1; q.f = m.v ? 1 : 0; }
  else if (m.k === 'a') { const e = ENT[de]; if (!VOZ.mudo && !(e && e.ok) && typeof m.d === 'string' && m.d.length < 20000) tocaParte(de, m.d); }
  else if (m.k === 'of') { fechaPc(ENT[de]); if (!window.RTCPeerConnection) return; const e = ENT[de] = { ok: 0, ic: [] }; try { const pc = e.pc = new RTCPeerConnection(ICE); pc.ontrack = v => { const a = e.el = document.createElement('audio'); a.autoplay = true; a.setAttribute('playsinline', ''); a.srcObject = v.streams[0] || new MediaStream([v.track]); a.muted = !!VOZ.mudo; a.style.display = 'none'; document.body.appendChild(a); a.play().catch(() => 0); }; pc.onicecandidate = v => v.candidate && Rede.manda({ t: 'voz', k: 'ic', d: 0, c: v.candidate.toJSON() }, de); pc.onconnectionstatechange = () => e.ok = pc.connectionState === 'connected' ? 1 : 0; await pc.setRemoteDescription({ type: 'offer', sdp: m.s }); await pc.setLocalDescription(await pc.createAnswer()); Rede.manda({ t: 'voz', k: 'an', s: pc.localDescription.sdp }, de); e.pr = 1; for (const c of e.ic.splice(0)) pc.addIceCandidate(c).catch(() => 0); } catch (x) { e.ok = 0; } }
  else if (m.k === 'an') { const s = SAI[de]; if (s && s.pc) try { await s.pc.setRemoteDescription({ type: 'answer', sdp: m.s }); s.pr = 1; for (const c of s.ic.splice(0)) s.pc.addIceCandidate(c).catch(() => 0); } catch (x) { s.rel = 1; } }
  else if (m.k === 'ic') { const p = m.d ? ENT[de] : SAI[de]; if (p && p.pc) { if (p.pr) p.pc.addIceCandidate(m.c).catch(() => 0); else p.ic.push(m.c); } }
}
export const saiuVoz = id => { for (const T of [SAI, ENT]) { fechaPc(T[id]); delete T[id]; } delete VOZ.quem[id]; delete TOCA[id]; };
export function calaVoz(v) { VOZ.mudo = v ? 1 : 0; try { localStorage.setItem('sv_semvoz', VOZ.mudo ? '1' : '0'); } catch (e) { } for (const k in ENT) if (ENT[k].el) ENT[k].el.muted = !!v; }
// alguns celulares só deixam o som começar depois de um toque
if (typeof addEventListener === 'function') addEventListener('touchend', () => { for (const k in ENT) { const a = ENT[k].el; if (a && a.paused) a.play().catch(() => 0); } if (ac && ac.state !== 'running') ac.resume().catch(() => 0); }, { passive: true });
export const vozTeste = { SAI, ENT, TOCA };
