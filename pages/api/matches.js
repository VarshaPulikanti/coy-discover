import { load, pub } from '../../lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const db = load();
  res.json(db.matches.map((id) => db.profiles.find((p) => p.id === id)).filter(Boolean).map(pub));
}
