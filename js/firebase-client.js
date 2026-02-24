// ===================================================
//  PRAISE SANCTUARY AG — Firebase Client
//  Replaces Supabase entirely with Firebase SDK v10
// ===================================================

// Firebase CDN imports are in index.html <script type="module">
// This file is loaded as a classic script that references the
// globally-exposed firebase helpers set up in firebase-init.js

// ===== CHURCH CONFIG =====
const CHURCH_CONFIG = {
  name:        'Assemblies of God Praise Sanctuary',
  shortName:   'Praise Sanctuary AG',
  location:    'Kwamo, Israel, Praise Sanctuary Road, Ghana',
  momo: {
    number:  '0546452288',
    name:    'Assemblies of God Praise Sanctuary',
    network: 'MTN'
  },
  currency:       'GHS',
  currencySymbol: 'GH₵'
};

// ===== DEFAULT DEPARTMENTS (seeded once on first admin login) =====
const DEFAULT_DEPARTMENTS = [
  { name:'Pastoral Care',        slug:'pastoral-care',       icon:'✝️',  color:'#6B1A1A', description:'Counselling, visitation and member welfare',   meetingDay:'Monday',   meetingLocation:"Pastor's Office" },
  { name:'Youth Ministry',       slug:'youth-ministry',      icon:'🎯',  color:'#1A4A6B', description:'Programs and activities for the youth',          meetingDay:'Saturday', meetingLocation:'Youth Hall' },
  { name:"Children's Ministry",  slug:'childrens-ministry',  icon:'🌟',  color:'#2D6B1A', description:'Sunday school and children programs',            meetingDay:'Sunday',   meetingLocation:"Children's Block" },
  { name:"Women's Fellowship",   slug:'womens-fellowship',   icon:'👩',  color:'#6B1A5A', description:'Women empowerment and fellowship',               meetingDay:'Thursday', meetingLocation:'Fellowship Hall' },
  { name:"Men's Fellowship",     slug:'mens-fellowship',     icon:'👨',  color:'#1A5A6B', description:"Men's programs and brotherhood",                 meetingDay:'Friday',   meetingLocation:'Main Hall' },
  { name:'Choir / Music Ministry',slug:'choir-music',        icon:'🎵',  color:'#6B5A1A', description:'Praise, worship and music team',                 meetingDay:'Wednesday',meetingLocation:'Sanctuary' },
  { name:'Ushering Department',  slug:'ushering',            icon:'🤝',  color:'#1A6B4A', description:'Hospitality and ushering team',                  meetingDay:'Sunday',   meetingLocation:'Main Entrance' },
  { name:'Media / Technical Team',slug:'media-technical',   icon:'📡',  color:'#3D1A6B', description:'Sound, visuals and streaming',                   meetingDay:'Saturday', meetingLocation:'Media Room' },
  { name:'Evangelism Team',      slug:'evangelism',          icon:'🌍',  color:'#6B3D1A', description:'Outreach and soul winning',                      meetingDay:'Saturday', meetingLocation:'Fellowship Hall' },
  { name:'Prayer Ministry',      slug:'prayer-ministry',     icon:'🙏',  color:'#1A1A6B', description:'Intercession and prayer team',                   meetingDay:'Tuesday',  meetingLocation:'Prayer Room' },
  { name:'Finance Committee',    slug:'finance-committee',   icon:'💼',  color:'#4A6B1A', description:'Financial oversight and budgeting',              meetingDay:'First Monday', meetingLocation:'Conference Room' },
  { name:'Facility Management',  slug:'facility-management', icon:'🏗️', color:'#6B4A1A', description:'Building and property management',               meetingDay:'As needed',meetingLocation:'Site Office' }
];

// ===== SEED DEPARTMENTS (idempotent) =====
async function seedDepartmentsIfNeeded() {
  try {
    const snap = await window.fbQuery(
      window.fbCollection(window.fsDb, 'departments'),
      window.fbLimit(1)
    );
    if (!snap.empty) return; // already seeded

    const batch = window.fbWriteBatch(window.fsDb);
    DEFAULT_DEPARTMENTS.forEach(dept => {
      const ref = window.fbDoc(window.fbCollection(window.fsDb, 'departments'));
      batch.set(ref, { ...dept, active: true, budgetAnnual: 0, createdAt: new Date().toISOString() });
    });
    await batch.commit();
    console.log('Departments seeded');
  } catch (e) {
    console.warn('Seed departments:', e.message);
  }
}

// ===== FIRESTORE HELPERS =====
// Thin wrappers so page code stays readable

const DB = {
  // Get a collection reference
  col: (path) => window.fbCollection(window.fsDb, path),

  // Get a doc reference (path segments)
  doc: (...segs) => window.fbDoc(window.fsDb, ...segs),

  // Add doc (auto-id)
  async add(collection, data) {
    const ref = await window.fbAddDoc(window.fbCollection(window.fsDb, collection), {
      ...data,
      createdAt: new Date().toISOString()
    });
    return { id: ref.id };
  },

  // Set doc (known id)
  async set(collection, id, data) {
    await window.fbSetDoc(window.fbDoc(window.fsDb, collection, id), {
      ...data,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return { id };
  },

  // Update doc
  async update(collection, id, data) {
    await window.fbUpdateDoc(window.fbDoc(window.fsDb, collection, id), {
      ...data,
      updatedAt: new Date().toISOString()
    });
    return { id };
  },

  // Delete doc
  async delete(collection, id) {
    await window.fbDeleteDoc(window.fbDoc(window.fsDb, collection, id));
    return { id };
  },

  // Get single doc
  async getDoc(collection, id) {
    const snap = await window.fbGetDoc(window.fbDoc(window.fsDb, collection, id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  },

  // Query collection — options: { where, orderBy, limit, startAfter }
  async getAll(collection, options = {}) {
    let q = window.fbCollection(window.fsDb, collection);
    const constraints = [];

    if (options.where) {
      options.where.forEach(([field, op, val]) => {
        constraints.push(window.fbWhere(field, op, val));
      });
    }
    if (options.orderBy) {
      const [field, dir] = options.orderBy;
      constraints.push(window.fbOrderBy(field, dir || 'asc'));
    }
    if (options.startAfter) {
      constraints.push(window.fbStartAfter(options.startAfter));
    }
    if (options.limit) {
      constraints.push(window.fbLimit(options.limit));
    }

    const snap = await window.fbGetDocs(window.fbQuery(q, ...constraints));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },

  // Count documents matching a query
  async count(collection, options = {}) {
    const docs = await this.getAll(collection, options);
    return docs.length;
  },

  // Upload file to Firebase Storage, return public URL
  async uploadFile(path, file) {
    const ref = window.fbStorageRef(window.fbStorage, path);
    const snap = await window.fbUploadBytes(ref, file);
    const url  = await window.fbGetDownloadURL(snap.ref);
    return url;
  }
};

// ===== AUTH HELPERS =====
const Auth = {
  async signIn(email, password) {
    return window.fbSignInWithEmailAndPassword(window.fbAuth, email, password);
  },
  async signUp(email, password) {
    return window.fbCreateUserWithEmailAndPassword(window.fbAuth, email, password);
  },
  async signOut() {
    return window.fbSignOut(window.fbAuth);
  },
  async sendVerification(user) {
    return window.fbSendEmailVerification(user);
  },
  async resetPassword(email) {
    return window.fbSendPasswordResetEmail(window.fbAuth, email);
  },
  async updatePassword(newPass) {
    return window.fbUpdatePassword(window.fbAuth.currentUser, newPass);
  },
  onStateChange(cb) {
    return window.fbOnAuthStateChanged(window.fbAuth, cb);
  },
  get currentUser() {
    return window.fbAuth.currentUser;
  }
};

// ===== UTILITY HELPERS =====
function formatCurrency(amount, showSymbol = true) {
  const num = parseFloat(amount) || 0;
  const formatted = num.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return showSymbol ? `GH₵ ${formatted}` : formatted;
}

function formatDate(dateStr, options = {}) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date)) return '—';
  return date.toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric', ...options });
}

function formatDatetime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-GH', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

function generateReceiptNumber() {
  const now   = new Date();
  const year  = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const rand  = Math.floor(Math.random() * 9000) + 1000;
  return `PSAG-${year}${month}-${rand}`;
}

function generateMemberNumber() {
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `PSM-${rand}`;
}

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

function timeAgo(dateStr) {
  if (!dateStr) return '—';
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800)return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(dateStr);
}

// ===== OFFLINE QUEUE (cash payments, no internet) =====
const offlineQueue = {
  key: 'psag_offline_queue',
  add(item) {
    const q = this.get();
    q.push({ ...item, offlineId: Date.now(), queuedAt: new Date().toISOString() });
    localStorage.setItem(this.key, JSON.stringify(q));
  },
  get() {
    try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch { return []; }
  },
  remove(offlineId) {
    const q = this.get().filter(i => i.offlineId !== offlineId);
    localStorage.setItem(this.key, JSON.stringify(q));
  },
  clear() { localStorage.removeItem(this.key); }
};
