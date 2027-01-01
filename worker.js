/* Servidor das salas no Cloudflare. Cada sala é um Durable Object que repassa as mensagens
   entre os jogadores, escolhe quem comanda o mundo e guarda o mundo salvo. */
import { DurableObject } from 'cloudflare:workers';
export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.ult = 0; this.taxa = new Map(); }
  todos() { return this.ctx.getWebSockets().map(ws => ({ ws, a: ws.deserializeAttachment() || {} })).filter(o => o.a.id && !o.a.fim); }
  manda(ws, m) { try { ws.send(typeof m === 'string' ? m : '_|' + JSON.stringify(m)); } catch (e) { } }
  async fetch(req) {
    if (req.method === 'DELETE') { // só quem criou a ilha tem a chave
      const k = await this.ctx.storage.get('chave'), S = await this.ctx.storage.get('S'); if (!S) return new Response('vazia', { status: 404 }); if (!k || req.headers.get('X-Chave') !== k) return new Response('sem chave', { status: 403 });
      if (this.todos().length) return new Response('tem gente', { status: 409 }); await this.ctx.storage.deleteAll(); return new Response('ok');
    }
    const u = new URL(req.url), id = u.searchParams.get('id') || '', novo = u.searchParams.get('novo') === '1';
    if (req.headers.get('Upgrade') !== 'websocket' || !/^[a-z0-9]{6,12}$/.test(id)) return new Response('Use o jogo para entrar', { status: 400 });
    const [cli, srv] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(srv);
    let l = this.todos(); l.filter(o => o.a.id === id).forEach(o => this.sai(o.ws, o.a, true)); l = this.todos();
    const S = await this.ctx.storage.get('S'), pr = (req.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim()), ch = pr.find(s => /^k[0-9a-f]{32}$/.test(s)), H = pr.includes('sv') ? { 'Sec-WebSocket-Protocol': 'sv' } : {};
    if (!l.length && !S && novo && ch && !(await this.ctx.storage.get('chave'))) await this.ctx.storage.put('chave', ch.slice(1));
    // tamanho do mapa: quem está com o jogo antigo aberto não entra em ilha que já cresceu, para não estragar o que foi salvo
    const w = +u.searchParams.get('w') || 320, W = (await this.ctx.storage.get('W')) || 320; if (w < W) { this.manda(srv, { t: '_cheia' }); srv.close(1000, 'versao'); return new Response(null, { status: 101, webSocket: cli, headers: H }); }
    if (w > W) { if (S) await this.ctx.storage.put('antes', S); await this.ctx.storage.put('W', w); l.forEach(o => this.sai(o.ws, o.a, true)); l = []; }
    if (!l.length && !S && !novo) { this.manda(srv, { t: '_vazia' }); srv.close(1000, 'vazia'); return new Response(null, { status: 101, webSocket: cli, headers: H }); }
    if (l.length >= 8) { this.manda(srv, { t: '_cheia' }); srv.close(1000, 'cheia'); return new Response(null, { status: 101, webSocket: cli, headers: H }); }
    // quem criou a ilha tem a chave: só essa pessoa pode apagar, e é o aparelho dela que comanda quando ela está
    let k = await this.ctx.storage.get('chave'); if (!k && S && ch) { let p = ''; try { p = Object.keys(JSON.parse(S).inv || {})[0]; } catch (e) { } if (p && p === id) { k = ch.slice(1); await this.ctx.storage.put('chave', k); } } // ilha antiga, sem chave: vale a primeira mochila feita nela
    const cri = !!k && !!ch && ch.slice(1) === k; // a ilha fica aberta para quem tem o código, com ou sem quem criou
    l = this.todos(); const dono = !l.some(o => o.a.dono); srv.serializeAttachment({ id, dono, w, cri }); if (dono) this.ult = Date.now();
    this.manda(srv, { t: '_ola', dono, quem: dono ? id : l.find(o => o.a.dono).a.id, S: dono && S ? S : null, cri, tem: !!k });
    return new Response(null, { status: 101, webSocket: cli, headers: H });
  }
  sai(ws, a, calado) {
    ws.serializeAttachment({ ...a, fim: 1 }); try { ws.close(1000, 'saiu'); } catch (e) { } const l = this.todos();
    if (a.dono && l.length) this.promove(l[0]); if (!calado) l.forEach(o => this.manda(o.ws, { t: '_saiu', id: a.id }));
  }
  async alarm() { await this.ctx.storage.delete('fora'); }
  promove(n) { const l = this.todos(); l.forEach(o => { const d = o.ws === n.ws; if (!!o.a.dono !== d) o.ws.serializeAttachment({ ...o.a, dono: d }); }); this.ult = Date.now(); l.forEach(o => this.manda(o.ws, { t: '_dono', id: n.a.id })); }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 900000) return; const a = ws.deserializeAttachment(); if (!a || a.fim) return;
    const seg = Math.floor(Date.now() / 1000), t = this.taxa.get(a.id); if (!t || t.s !== seg) this.taxa.set(a.id, { s: seg, n: 1 }); else if (++t.n > (a.dono ? 400 : 160)) return;
    if (a.dono) this.ult = Date.now(); const c = msg.indexOf('|'), para = msg.slice(0, c), corpo = msg.slice(c + 1);
    if (para === '_') { let m; try { m = JSON.parse(corpo); } catch (e) { return; } if (m.c === 'salva' && (a.dono || a.cri) && typeof m.S === 'string') await this.ctx.storage.put('S', m.S); if (m.c === 'semdono' && !a.dono && Date.now() - this.ult > 3500) this.promove({ ws, a }); if (m.c === 'quero' && a.cri && !a.dono) this.promove({ ws, a }); return; }
    const s = a.id + '|' + corpo; for (const o of this.todos()) if (o.ws !== ws && (!para || o.a.id === para)) this.manda(o.ws, s);
  }
  async webSocketClose(ws) { const a = ws.deserializeAttachment(); if (a && !a.fim) await this.sai(ws, a); }
  async webSocketError(ws) { await this.webSocketClose(ws); }
}
export default {
  async fetch(req, env) { const m = new URL(req.url).pathname.match(/^\/sala\/(\d{6})$/); if (!m) return env.ASSETS.fetch(req); return env.SALAS.getByName(m[1]).fetch(req); }
};
