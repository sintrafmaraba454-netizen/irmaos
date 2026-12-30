/* ===== 3. REDE: liga os aparelhos sem servidor próprio.
   Os aparelhos se encontram por servidores públicos e gratuitos de mensagens (MQTT).
   Depois tentam uma ligação direta (WebRTC), que é mais rápida. Se não der, seguem pelo servidor público. */
const Q = {}; location.search.slice(1).split('&').forEach(p => { const a = p.split('='); if (a[0]) Q[a[0]] = decodeURIComponent(a[1] || '1'); });
const BROKERS = Q.broker ? [Q.broker] : ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
function utf8(s) { return new TextEncoder().encode(s); }
class Mqtt { // cliente MQTT mínimo (só o necessário: conectar, assinar e publicar)
  constructor(url, topic, onmsg, onst) { this.u = url; this.t = topic; this.on = onmsg; this.st = onst; this.ok = false; this.w = 1500; this.open(); }
  open() {
    if (this.fim) return; let ws; try { ws = new WebSocket(this.u, 'mqtt'); } catch (e) { return; } this.ws = ws; ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0);
    ws.onopen = () => { const id = utf8('btoc' + Math.random().toString(36).slice(2, 12)); this.pk(0x10, [0, 4, 77, 81, 84, 84, 4, 2, 0, 50, 0, id.length].concat(Array.from(id))); };
    ws.onmessage = e => { const a = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + a.length); b.set(this.buf); b.set(a, this.buf.length); this.buf = b; this.parse(); };
    ws.onclose = () => { const era = this.ok; this.ok = false; clearInterval(this.pi); if (era) this.st(); if (!this.fim) { setTimeout(() => this.open(), this.w); this.w = Math.min(this.w * 1.7, 20000); } }; ws.onerror = () => { };
  }
  pk(h, body) { const n = body.length, l = []; let x = n; do { let b = x % 128; x = Math.floor(x / 128); if (x) b |= 128; l.push(b); } while (x); const o = new Uint8Array(1 + l.length + n); o[0] = h; o.set(l, 1); o.set(body, 1 + l.length); if (this.ws.readyState === 1) this.ws.send(o); }
  parse() {
    for (; ;) {
      const b = this.buf; if (b.length < 2) return; let m = 1, n = 0, i = 1, c; do { if (i >= b.length) return; c = b[i++]; n += (c & 127) * m; m *= 128; } while (c & 128); if (b.length < i + n) return; const p = b.subarray(i, i + n), ty = b[0] >> 4; this.buf = b.slice(i + n);
      if (ty === 2 && p[1] === 0) { const t = Array.from(utf8(this.t)); this.pk(0x82, [0, 1, 0, t.length].concat(t, [0])); this.pi = setInterval(() => this.pk(0xC0, []), 25000); }
      else if (ty === 9) { this.ok = true; this.w = 1500; this.st(); }
      else if (ty === 3) { const tl = p[0] * 256 + p[1]; let s; try { s = new TextDecoder().decode(p.subarray(2 + tl)); } catch (e) { continue; } this.on(s); }
    }
  }
  pub(s) { if (!this.ok) return; const t = utf8(this.t), d = utf8(s), o = new Uint8Array(2 + t.length + d.length); o[1] = t.length; o.set(t, 2); o.set(d, 2 + t.length); this.pk(0x30, o); }
  close() { this.fim = 1; try { this.ws.close(); } catch (e) { } }
}
const Rede = {
  id: '', seq: 0, peers: {}, br: [], partes: {}, visto: {},
  start(code, id, onmsg, onst) {
    this.stop(); this.id = id; this.on = onmsg; this.st = onst; this.sess = Math.random().toString(36).slice(2, 7);
    const topic = 'beira-do-tocantins/v1/' + code;
    if (typeof WebSocket !== 'undefined' && !Q.offline) this.br = BROKERS.map(u => new Mqtt(u, topic, s => this.rx(s), () => this.st()));
    if (Q.local && window.BroadcastChannel) { this.bc = new BroadcastChannel(topic); this.bc.onmessage = e => this.rx(e.data); }
  },
  stop() { this.br.forEach(b => b.close()); this.br = []; for (const k in this.peers) this.fecha(k); this.peers = {}; if (this.bc) this.bc.close(); this.bc = null; },
  online() { return !!this.bc || this.br.some(b => b.ok); },
  direto() { const k = Object.keys(this.peers); return k.length > 0 && k.every(p => this.peers[p].ok); },
  send(m, to) { // manda pelo caminho direto quando existe; senão pelo servidor público
    const s = JSON.stringify(m), n = Math.ceil(s.length / 9000);
    for (let i = 0; i < n; i++) { const pk = JSON.stringify({ f: this.id, s: this.sess, q: ++this.seq, to: to, n: n > 1 ? [i, n, this.seq - i] : undefined, d: n > 1 ? s.substr(i * 9000, 9000) : s }); this.raw(pk, to); }
  },
  raw(pk, to) {
    let falta = Object.keys(this.peers).length === 0; for (const k in this.peers) { if (to && k !== to) continue; const p = this.peers[k]; if (p.ok) { try { p.dc.send(pk); continue; } catch (e) { } } falta = true; } if (to && !this.peers[to]) falta = true;
    if (falta) { this.br.forEach(b => b.pub(pk)); if (this.bc) this.bc.postMessage(pk); }
  },
  rx(s) {
    let o; try { o = JSON.parse(s); } catch (e) { return; } if (!o || typeof o.f !== 'string' || o.f === this.id || (o.to && o.to !== this.id)) return;
    const vk = o.f + o.s, v = this.visto[vk] || (this.visto[vk] = { set: {}, max: 0 }); if (v.set[o.q] || o.q < v.max - 400) return; v.set[o.q] = 1; if (o.q > v.max) { v.max = o.q; delete v.set[o.q - 401]; }
    let d = o.d; if (o.n) { const k = vk + o.n[2], p = this.partes[k] || (this.partes[k] = { a: [], c: 0 }); p.a[o.n[0]] = d; if (++p.c < o.n[1]) return; d = p.a.join(''); delete this.partes[k]; }
    let m; try { m = JSON.parse(d); } catch (e) { return; }
    if (!this.peers[o.f]) { this.peers[o.f] = { t: 0 }; if (m.t !== 'tchau') this.liga(o.f); } this.peers[o.f].t = Date.now();
    if (m.t === 'sg') return this.sinal(o.f, m.d); if (m.t === 'tchau') { this.fecha(o.f); delete this.peers[o.f]; } this.on(m, o.f);
  },
  tick() { const n = Date.now(); for (const k in this.peers) if (n - this.peers[k].t > 9000) { this.fecha(k); delete this.peers[k]; this.on({ t: 'tchau' }, k); } },
  fecha(k) { const p = this.peers[k]; if (p && p.pc) { try { p.pc.close(); } catch (e) { } } if (p) { p.pc = p.dc = null; p.ok = false; } },
  liga(k) { if (typeof RTCPeerConnection === 'undefined' || Q.semrtc) return; if (this.id < k) setTimeout(() => { if (this.peers[k] && !this.peers[k].pc) this.oferta(k); }, 400); },
  pc(k) {
    const p = this.peers[k]; this.fecha(k); const pc = p.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] });
    pc.onicecandidate = e => { if (e.candidate) this.send({ t: 'sg', d: { c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate } }, k); };
    pc.oniceconnectionstatechange = () => { if (p.pc !== pc) return; if (/failed|disconnected|closed/.test(pc.iceConnectionState)) { p.ok = false; this.st(); if (pc.iceConnectionState === 'failed') { this.fecha(k); p.tent = (p.tent || 0) + 1; if (p.tent < 3 && this.id < k) setTimeout(() => { if (this.peers[k] === p) this.oferta(k); }, 5000 * p.tent); } } else if (pc.iceConnectionState === 'connected' && p.dc && p.dc.readyState === 'open') { p.ok = true; this.st(); } };
    pc.ondatachannel = e => this.canal(p, e.channel); return pc;
  },
  canal(p, dc) { p.dc = dc; dc.onopen = () => { p.ok = true; this.st(); }; dc.onclose = () => { if (p.dc === dc) { p.ok = false; this.st(); } }; dc.onmessage = e => this.rx(e.data); },
  oferta(k) { try { const p = this.peers[k], pc = this.pc(k); this.canal(p, pc.createDataChannel('jogo')); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => this.send({ t: 'sg', d: { s: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } } }, k)).catch(() => { }); } catch (e) { } },
  sinal(k, d) {
    if (typeof RTCPeerConnection === 'undefined' || Q.semrtc || !d) return; const p = this.peers[k];
    try {
      if (d.s && d.s.type === 'offer') { const pc = this.pc(k); p.fila = []; pc.setRemoteDescription(d.s).then(() => { this.esvazia(p); return pc.createAnswer(); }).then(a => pc.setLocalDescription(a)).then(() => this.send({ t: 'sg', d: { s: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } } }, k)).catch(() => { }); }
      else if (d.s && p.pc) p.pc.setRemoteDescription(d.s).then(() => this.esvazia(p)).catch(() => { });
      else if (d.c) { if (p.pc && p.pc.remoteDescription && p.pc.remoteDescription.type) p.pc.addIceCandidate(d.c).catch(() => { }); else (p.fila = p.fila || []).push(d.c); }
    } catch (e) { }
  },
  esvazia(p) { (p.fila || []).forEach(c => p.pc && p.pc.addIceCandidate(c).catch(() => { })); p.fila = []; }
};
