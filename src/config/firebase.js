import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyACdM8sxVpFIRRg6Y8iHpD_-RShvCF6fTA",
    authDomain: "daftar-acara-siaran-medan.firebaseapp.com",
    projectId: "daftar-acara-siaran-medan",
    storageBucket: "daftar-acara-siaran-medan.firebasestorage.app",
    messagingSenderId: "279345449314",
    appId: "1:279345449314:web:7c552763f07df7dc75043b",
    measurementId: "G-EQTWSYDCRN"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const db = getFirestore(app);