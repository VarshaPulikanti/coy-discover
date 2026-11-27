import { load, pub } from '../../lib/db';

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const db = load();
  res.json(db.profiles.filter((p) => !db.swipes[p.id]).map(pub));
}
