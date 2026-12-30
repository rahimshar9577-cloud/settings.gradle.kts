const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json({limit:'1mb'}));
app.get('/health', (_req,res) => res.json({ok:true}));
app.post('/api/chat', async (req,res) => {
  try {
    const { message } = req.body || {};
    if (!message) return res.status(400).json({error:'message required'});
    const base = process.env.AI_BASE_URL;
    const key = process.env.AI_API_KEY;
    const model = process.env.AI_MODEL;
    if (!base || !key || !model) return res.status(503).json({error:'AI backend is not configured'});
    const r = await fetch(base.replace(/\/$/,'') + '/chat/completions', {
      method:'POST',
      headers:{'Authorization':`Bearer ${key}`,'Content-Type':'application/json'},
      body:JSON.stringify({model, messages:[{role:'system',content:'You are a helpful assistant. Reply in Sindhi when appropriate.'},{role:'user',content:message}]})
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({error:'AI provider error',details:data});
    res.json({reply:data.choices?.[0]?.message?.content || 'No reply'});
  } catch (e) { res.status(500).json({error:e.message}); }
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on ${port}`));
