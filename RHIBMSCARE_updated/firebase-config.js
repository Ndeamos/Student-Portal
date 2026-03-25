// This uses the CDN version so you don't need NPM to work
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCZGHliopUS7WxEJGqUT50LOXarzdVlSOs",
  authDomain: "rhibms-2026.firebaseapp.com",
  projectId: "rhibms-2026",
  storageBucket: "rhibms-2026.firebasestorage.app",
  messagingSenderId: "406457534660",
  appId: "1:406457534660:web:87417d341585e6dafb6191",
  measurementId: "G-X7E7EM0J4W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Export these so we can use them in admin_portal.html
export { db, collection, addDoc };