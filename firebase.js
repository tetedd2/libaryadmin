// ===== Firebase Config (ใส่โปรเจกต์ของคุณ) =====
const firebaseConfig = {
  apiKey: "PASTE_YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
// อีเมลแอดมินที่อนุญาต
const ADMIN_EMAILS = ["admin@example.com"];

// ===== Initialize =====
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

function isAdminEmail(email){ return ADMIN_EMAILS.includes((email||"").toLowerCase()); }
