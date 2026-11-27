import { load, save, pub } from '../../lib/db';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { profileId, action } = req.body || {};
  if (!['like', 'pass'].includes(action)) return res.status(400).json({ error: 'action must be like or pass' });

  const db = load();
  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  if (db.swipes[profileId]) return res.status(409).json({ error: 'Already swiped' });

  db.swipes[profileId] = action;
  // Match only if the user liked AND that profile had already liked the user.
  const match = action === 'like' && profile.likesMe === true;
  if (match) db.matches.push(profileId);
  save(db);

  res.json({ match, profile: match ? pub(profile) : null });
}
