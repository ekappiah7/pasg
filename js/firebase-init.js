// ===================================================
//  firebase-init.js  —  ES Module
//  Initialises Firebase and exposes helpers as
//  window globals so classic <script> files can use them
// ===================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updatePassword,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  writeBatch,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
  getStorage,
  ref         as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// ─────────────────────────────────────────────────────
//  🔥 YOUR FIREBASE PROJECT CONFIG
//  Replace these values with your own from:
//  Firebase Console → Project Settings → Your apps → Web app
// ─────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyDJSAKmcHF5X73gq1LypDyeGhjSR15Sfe4",
  authDomain: "psag-online.firebaseapp.com",
  projectId: "psag-online",
  storageBucket: "psag-online.firebasestorage.app",
  messagingSenderId: "261071972290",
  appId: "1:261071972290:web:92a515ba15f6f3310d185b"
};
// ─────────────────────────────────────────────────────

const app     = initializeApp(firebaseConfig);
const fbAuth  = getAuth(app);
const fsDb    = getFirestore(app);
const fbStorage = getStorage(app);

// ─── Expose everything as window globals ───────────────
// Auth
window.fbAuth                         = fbAuth;
window.fbSignInWithEmailAndPassword   = signInWithEmailAndPassword;
window.fbCreateUserWithEmailAndPassword = createUserWithEmailAndPassword;
window.fbSignOut                      = signOut;
window.fbSendEmailVerification        = sendEmailVerification;
window.fbSendPasswordResetEmail       = sendPasswordResetEmail;
window.fbUpdatePassword               = updatePassword;
window.fbOnAuthStateChanged           = onAuthStateChanged;
window.fbUpdateProfile                = updateProfile;

// Firestore
window.fsDb           = fsDb;
window.fbCollection   = collection;
window.fbDoc          = doc;
window.fbAddDoc       = addDoc;
window.fbSetDoc       = setDoc;
window.fbGetDoc       = getDoc;
window.fbGetDocs      = getDocs;
window.fbUpdateDoc    = updateDoc;
window.fbDeleteDoc    = deleteDoc;
window.fbQuery        = query;
window.fbWhere        = where;
window.fbOrderBy      = orderBy;
window.fbLimit        = limit;
window.fbStartAfter   = startAfter;
window.fbWriteBatch   = writeBatch;
window.fbServerTimestamp = serverTimestamp;

// Storage
window.fbStorage      = fbStorage;
window.fbStorageRef   = storageRef;
window.fbUploadBytes  = uploadBytes;
window.fbGetDownloadURL = getDownloadURL;
window.fbDeleteObject = deleteObject;

console.log('🔥 Firebase initialised — Praise Sanctuary AG');

// ES module exports, for the public website and gallery
export { app, fbAuth, fsDb, fbStorage };
