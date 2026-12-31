/* Ligação com o servidor das salas (worker.js). */
import { W } from './config.js';
export const Rede = {
  ws: null, ok: false, fim: true,
  liga(sala, id, novo, on, chave) {
    this.para(); this.fim = false; this.on = on; this.esp = 800; const abre = () => {
      if (this.fim) return; let ws; try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/sala/' + sala + '?id=' + id + '&novo=' + (novo ? 1 : 0) + '&w=' + W, chave ? ['sv', 'k' + chave] : ['sv']); } catch (e) { on({ t: '_queda' }); return; } this.ws = ws;
      ws.onopen = () => { if (this.ws !== ws) return; this.ok = true; this.esp = 800; }; ws.onclose = () => { if (this.ws !== ws) return; this.ok = false; on({ t: '_queda' }); if (!this.fim) { setTimeout(abre, this.esp); this.esp = Math.min(this.esp * 1.6, 12000); novo = true; } };
      ws.onmessage = e => { const s = e.data, c = s.indexOf('|'); let m; try { m = JSON.parse(s.slice(c + 1)); } catch (x) { return; } on(m, s.slice(0, c)); };
    }; abre();
  },
  manda(m, para = '') { if (this.ok && this.ws.readyState === 1) this.ws.send(para + '|' + JSON.stringify(m)); },
  serv(m) { this.manda(m, '_'); },
  para() { this.fim = true; this.ok = false; const w = this.ws; this.ws = null; if (w) try { w.close(); } catch (e) { } }
};
