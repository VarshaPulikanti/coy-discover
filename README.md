# Coy Discover

Swipe-based Discover tab (Next.js 14 + API routes + JSON-file persistence). Single logged-in user assumed.

## Run
```
npm install
npm run dev     # http://localhost:3000 (open in mobile view for drag gestures)
npm run reset   # wipe swipes/matches and re-seed
```
`data/db.json` is created and seeded on first request: 30 profiles, every odd-numbered id (p1, p3, ...) has already liked you.

## API
| Route | Behaviour |
|---|---|
| `GET /api/feed` | Profiles not yet swiped on |
| `POST /api/swipe` `{profileId, action: "like"\|"pass"}` | Records swipe, returns `{match, profile}`; 409 if already swiped |
| `GET /api/matches` | Mutual matches only |

## Privacy (the core promise)
- The `likesMe` flag lives only server-side; `pub()` strips it from every response, so a client can never see who liked them.
- A match is created only when the user likes a profile that had already liked them.
- Each profile can be swiped once (server enforces with 409), so it never reappears in `/feed`, even after reload.

## Design notes
- Drag uses Pointer Events (no animation library): rotation and LIKE/PASS stamps follow the drag, >110px releases the card.
- Buttons provide the desktop path. Home tab is intentionally blank.
