
import { initializeApp } from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

// Replace this with your actual Firebase configuration

const firebaseConfig = {
  apiKey: "AIzaSyCoSr_bQUj3mGvZ9ndFUjUsjqTZS6atn78",
  authDomain: "paymentvoucher-7631c.firebaseapp.com",
  projectId: "paymentvoucher-7631c",
  storageBucket: "paymentvoucher-7631c.firebasestorage.app",
  messagingSenderId: "236924218857",
  appId: "1:236924218857:web:51cb2c69bd4b396b7caf78",
  measurementId: "G-SCE3Q2Z1HW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Connect Firestore Database
const db = getFirestore(app);

const auth = getAuth(app);

// export { db };
export { db, auth };
