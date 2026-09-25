// ===================================================
//  live.js  -  Live data from Firebase for the website
//  Anything published in the staff portal (app.html)
//  shows up here automatically. If Firebase is out of
//  reach, the page keeps the content from content.js.
// ===================================================

import { collection, getDocs, addDoc, query, where, orderBy, limit }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { fsDb } from "../firebase-init.js";

const PSAG = window.PSAG;
const S = window.SITE;

// Prayer requests land in the same collection the staff dashboard counts
PSAG.submitPrayer = ({ name, contact, request }) =>
  addDoc(collection(fsDb, 'prayerRequests'), {
    name:      name.slice(0, 100),
    contact:   contact.slice(0, 150),
    request:   request.slice(0, 2000),
    status:    'active',
    source:    'website',
    createdAt: new Date().toISOString(),
  });

async function loadSermons() {
  const snap = await getDocs(query(collection(fsDb, 'sermons'), orderBy('serviceDate', 'desc'), limit(6)));
  const list = snap.docs.map((d) => d.data());
  if (list.length) PSAG.renderSermons(list);
}

async function loadEvents() {
  // Only events marked public; upcoming filter and sort happen in site.js
  const snap = await getDocs(query(collection(fsDb, 'events'), where('isPublic', '==', true)));
  const list = snap.docs.map((d) => d.data());
  if (list.length) PSAG.renderEvents([...list, ...S.events]);
}

async function loadGallery() {
  const albums = (await getDocs(query(collection(fsDb, 'galleryAlbums'), where('isPublic', '==', true))))
    .docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 3);

  const photos = [];
  for (const album of albums) {
    const snap = await getDocs(query(collection(fsDb, 'galleryPhotos'), where('albumId', '==', album.id), limit(4)));
    snap.docs.forEach((d) => photos.push({ ...d.data(), album: album.title }));
    if (photos.length >= 6) break;
  }
  if (photos.length) PSAG.renderGallery(photos);
}

for (const [name, load] of [['sermons', loadSermons], ['events', loadEvents], ['gallery', loadGallery]]) {
  load().catch((err) => console.info(`[website] ${name}: showing built-in content (${err.code || err.message})`));
}
