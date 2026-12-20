// Tiene sveglio il database: il piano gratuito di Supabase mette in pausa i progetti
// che restano circa una settimana senza richieste. Vercel chiama questo indirizzo una
// volta al giorno (vedi vercel.json) e da qui parte una piccola lettura sul database.
// Indirizzo e chiave pubblica vengono letti da supabase.js, così restano in un solo posto.
module.exports = async (req, res) => {
  try {
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const js = await (await fetch('https://' + host + '/supabase.js')).text();
    const url = (js.match(/SUPABASE_URL\s*=\s*"([^"]+)"/) || [])[1];
    const key = (js.match(/SUPABASE_ANON_KEY\s*=\s*"([^"]+)"/) || [])[1];
    if (!url || !key) throw new Error('supabase.js non leggibile');
    const r = await fetch(url + '/rest/v1/rpc/get_invite', {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: 'keepalive' })   // token inesistente: la lettura avviene, non torna nessun invito
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok, database: r.status, at: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ ok: false, error: String((e && e.message) || e) });
  }
};
