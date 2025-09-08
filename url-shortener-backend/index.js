const express = require('express');
const cors = require('cors');
const nanoid = require('nanoid');
const dayjs = require('dayjs');

const app = express();
app.use(cors());
app.use(express.json());

let links = new Map(); // In-memory store

app.post('/api/links', (req, res) => {
  let { originalUrl, validityMinutes = 30, preferredCode } = req.body;
  let code = preferredCode || nanoid(8);
  while (links.has(code) && !preferredCode) code = nanoid(8); // Auto-regenerate on collision
  if (links.has(code)) return res.status(409).json({ error: 'Code taken' });
  const createdAt = dayjs();
  const expiresAt = createdAt.add(validityMinutes, 'minute');
  links.set(code, { originalUrl, createdAt: createdAt.toISOString(), expiresAt: expiresAt.toISOString(), clicks: [] });
  res.json({ code, originalUrl, createdAt: createdAt.toISOString(), expiresAt: expiresAt.toISOString() });
});

app.get('/api/links', (req, res) => res.json(Array.from(links.values())));

app.get('/api/links/:code', (req, res) => {
  const link = links.get(req.params.code);
  if (!link) return res.status(404).json({ error: 'Not found' });
  res.json(link);
});

app.get('/r/:code', (req, res) => {
  const link = links.get(req.params.code);
  if (!link || dayjs().isAfter(link.expiresAt)) return res.status(410).json({ error: 'Expired' });
  link.clicks.push({
    timestamp: dayjs().toISOString(),
    referrer: req.headers.referer || 'unknown',
    userAgent: req.headers['user-agent'],
    location: 'US' // Mock; use real IP geolocation in prod
  });
  res.redirect(302, link.originalUrl);
});

app.get('/api/links/:code/stats', (req, res) => {
  const link = links.get(req.params.code);
  if (!link) return res.status(404).json({ error: 'Not found' });
  res.json({ total: link.clicks.length, clicks: link.clicks });
});

app.listen(5000, () => console.log('Backend on 5000'));
