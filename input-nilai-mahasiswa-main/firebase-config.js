import { initializeApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
// TAMBAH: doc, updateDoc, deleteDoc
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD8MGU7P19uBkKt1aXCEM4ipGA7V6kLzVE",
  authDomain: "input-nilai-mahasiswa-54f76.firebaseapp.com",
  projectId: "input-nilai-mahasiswa-54f76",
  storageBucket: "input-nilai-mahasiswa-54f76.appspot.com",
  messagingSenderId: "145614446777",
  appId: "1:145614446777:web:6de2160c65ca007a7f7b68",
  measurementId: "G-XR938ETD38"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// EKSPOR: doc, updateDoc, deleteDoc
export { db, collection, addDoc, getDocs, doc, updateDoc, deleteDoc };