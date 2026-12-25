/* Two-phone connection for the standalone version: WebRTC through PeerJS.
   Offers the few calls index.html uses: presence, peers, onPeers, onConnection.

   A room code is a meeting point, not something one phone owns. Each phone tries to
   claim the code on the PeerJS server; if it is already claimed, it calls whoever holds
   it. So either phone may arrive first, and a phone that was suspended (say, while its
   owner pasted the link into a chat app) simply tries again when it wakes up.
   PeerJS's public server only introduces the phones; game data goes between them
   (through a relay when the network allows no direct path). */
window.KitNet = {
  open({ code, onError, onStatus = () => {} }) {
    const ID = 'kitchen-v2-' + code, GRACE = 120000, QUIET = 5000;
    // window.KIT_PEER lets you point at your own PeerServer
    const opts = window.KIT_PEER || {};
    const rnd = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), v => v.toString(36)).join('');
    // a fresh id per page load, so the game notices when a partner reloads
    const self = { peer: rnd(), sameTab: true, kind: 'viewer', presence: {} };
    const token = rnd();
    let peer = null, conn = null, mate = null, heard = 0, lostAt = 0, dirty = false, closed = false, turn = 0, timer = 0, fulls = 0, blocked = 0, tick = Date.now();
    const peerSubs = [], linkSubs = [];
    const peers = () => (mate ? [self, mate] : [self]);
    const tell = () => peerSubs.forEach(f => f({ peers: peers() }));
    const link = v => linkSubs.forEach(f => f(v));
    const send = () => { dirty = false; if (conn?.open) conn.send(JSON.stringify({ id: self.peer, state: self.presence })); };

    /* every attempt gets a number; callbacks from older attempts are ignored */
    function retry(ms, next = claim) { clearTimeout(timer); const n = ++turn; timer = setTimeout(() => { if (!closed && n === turn) next(); }, ms); }
    function fresh(id) { const old = peer; peer = null; old?.destroy(); ++turn; clearTimeout(timer); return (peer = id ? new Peer(id, { ...opts, token }) : new Peer(opts)); }

    function claim() {
      const p = fresh(ID), n = turn;
      timer = setTimeout(() => { if (n === turn && !p.open) retry(0); }, 10000);
      p.on('open', () => { if (n === turn) { clearTimeout(timer); if (!blocked) onStatus('waiting'); } });
      p.on('connection', c => {
        if (n !== turn) return c.close();
        // a live partner keeps the seat; a silent or returning one is replaced
        if (conn?.open && Date.now() - heard < 2500 && c.metadata?.id !== mate?.peer) {
          c.on('open', () => { c.send('{"full":true}'); setTimeout(() => c.close(), 500); });
        } else adopt(c);
      });
      p.on('disconnected', () => { if (n === turn && !conn) retry(1200); });
      p.on('error', e => {
        if (n !== turn) return;
        if (e.type === 'unavailable-id') { if (!conn) retry(0, dial); }
        else if (e.type === 'browser-incompatible') { onError('network'); api.close(); }
        else if (!conn) { if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) onStatus('offline'); retry(2000); }
      });
    }
    function dial() {
      const p = fresh(), n = turn;
      let c = null;
      const answered = () => !!c?.peerConnection?.remoteDescription;
      const giveUp = () => { if (n !== turn || conn) return; if (answered() && ++blocked > 1) onStatus('blocked'); retry(300 + Math.random() * 900); };
      timer = setTimeout(() => { if (answered()) { timer = setTimeout(giveUp, 9000); } else giveUp(); }, 6000);
      p.on('open', () => { if (n !== turn || c) return; c = p.connect(ID, { serialization: 'raw', metadata: { id: self.peer } }); adopt(c); });
      p.on('error', () => { if (n === turn && !conn) retry(500 + Math.random() * 900); });
    }
    function adopt(c) {
      c.on('open', () => {
        if (closed) return c.close();
        const old = conn; conn = c; heard = Date.now(); clearTimeout(timer); old?.close(); send();
      });
      c.on('data', raw => {
        if (c !== conn || typeof raw !== 'string' || raw.length > 8000) return;
        let p; try { p = JSON.parse(raw); } catch { return; }
        if (p?.full) { conn = null; c.close(); if (++fulls > 3) { onError('full'); return api.close(); } return retry(1500, dial); }
        if (typeof p?.id !== 'string' || !p.state || typeof p.state !== 'object') return;
        heard = Date.now(); fulls = blocked = 0;
        mate = { peer: p.id.slice(0, 40), sameTab: false, kind: 'viewer', presence: p.state };
        if (lostAt) { lostAt = 0; link(true); }
        tell();
      });
      c.on('close', () => { if (c === conn) drop(); });
      c.on('error', () => { if (c === conn) drop(); });
    }
    function drop() {
      const old = conn; conn = null; old?.close();
      if (mate && !lostAt) { lostAt = Date.now(); link(false); }
      if (!closed) retry(Math.random() * 400);
    }

    const beat = setInterval(() => {
      const now = Date.now(), slept = now - tick > 4000; tick = now;
      if (slept) return wake();
      if (conn) { send(); if (now - heard > QUIET) drop(); }
      if (lostAt && now - lostAt > GRACE) { lostAt = 0; mate = null; link(true); tell(); }
    }, 1000);
    /* Coming back from the background: sockets may be dead without saying so. */
    let waking = 0;
    function wake() {
      if (closed || document.hidden) return;
      tick = Date.now(); clearTimeout(waking);
      if (!conn) return retry(0);
      const was = heard; send();
      waking = setTimeout(() => { if (conn && heard === was) drop(); }, 2000);
    }
    let hidAt = 0;
    const seen = () => { if (document.hidden) hidAt = Date.now(); else if (hidAt && Date.now() - hidAt > 1500) { hidAt = 0; wake(); } };
    const shown = e => { if (e.persisted) wake(); };
    document.addEventListener('visibilitychange', seen); addEventListener('pageshow', shown); addEventListener('online', wake);

    const api = {
      async presence(patch) {
        const next = { ...self.presence };
        for (const k in patch) if (patch[k] === null) delete next[k]; else next[k] = patch[k];
        self.presence = next;
        if (!dirty) { dirty = true; setTimeout(send, 33); }
      },
      peers,
      onPeers(f) { peerSubs.push(f); },
      onConnection(f) { linkSubs.push(f); },
      close() {
        if (closed) return; closed = true; clearInterval(beat); clearTimeout(timer); clearTimeout(waking); send(); peerSubs.length = linkSubs.length = 0;
        document.removeEventListener('visibilitychange', seen); removeEventListener('pageshow', shown); removeEventListener('online', wake);
        const p = peer; setTimeout(() => p?.destroy(), 200);
      }
    };
    claim();
    return api;
  }
};
