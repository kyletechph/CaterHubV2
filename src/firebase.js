// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA38zQ1z54YZJuUleKEt36oxXsefTIqSwI",
  authDomain: "caterhub-001.firebaseapp.com",
  projectId: "caterhub-001",
  storageBucket: "caterhub-001.firebasestorage.app",
  messagingSenderId: "930603762178",
  appId: "1:930603762178:web:ccbf550f20096b66725d1b",
  measurementId: "G-PHJDBTCC1W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);