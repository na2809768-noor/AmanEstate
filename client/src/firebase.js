// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "mern-estate-34029.firebaseapp.com",
  projectId: "mern-estate-34029",
  storageBucket: "mern-estate-34029.firebasestorage.app",
  messagingSenderId: "280553851331",
  appId: "1:280553851331:web:921b3a48acbbcc35869576"
};

// Initialize Firebase
 export const app = initializeApp(firebaseConfig);