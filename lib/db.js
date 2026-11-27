import fs from 'fs';
import path from 'path';

const FILE = path.join(process.cwd(), 'data', 'db.json');
const NAMES = ['Aarav','Diya','Kabir','Meera','Rohan','Ananya','Vihaan','Ishita','Arjun','Saanvi','Reyansh','Kavya','Aditya','Tara','Dev','Nisha','Karan','Riya','Yash','Pooja','Neil','Sneha','Rahul','Aisha','Varun','Myra','Siddharth','Naina','Manav','Zoya'];
const PLACES = ['IIT Delhi','DU North Campus','Gurgaon','BITS Pilani','Mumbai','Bengaluru','Pune','NSUT','Surat','Jaipur'];
const INTERESTS = ['Coffee','Football','Indie music','Hiking','Cooking','Photography','Gaming','Standup comedy','Books','Travel','Cricket','Anime','Yoga','Podcasts','Dancing'];
const BIOS = ['Will trade playlists for chai.','Overthinks texts, underthinks plans.','Weekend trekker, weekday sleeper.','Ask me about my sourdough.','Looking for someone to split fries with.','Professional meme curator.','Probably at a cafe right now.','Terrible at small talk, great at big talk.'];

function seed() {
  const profiles = NAMES.map((name, i) => ({
    id: `p${i + 1}`,
    name,
    age: 19 + (i % 8),
    photo: `https://picsum.photos/seed/coy${i + 1}/600/800`,
    bio: BIOS[i % BIOS.length],
    place: PLACES[i % PLACES.length],
    interests: [0, 1, 2].map((k) => INTERESTS[(i * 3 + k * 4) % INTERESTS.length]),
    likesMe: i % 2 === 0, // private: half of profiles already liked the user
  }));
  return { profiles, swipes: {}, matches: [] };
}

export function load() {
  if (!fs.existsSync(FILE)) save(seed());
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}
export function save(db) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
}
// Privacy: strip the "likesMe" flag before anything leaves the server.
export const pub = ({ likesMe, ...rest }) => rest;
