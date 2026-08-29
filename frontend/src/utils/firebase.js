
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "projectai-445fe.firebaseapp.com",
  projectId: "projectai-445fe",
  storageBucket: "projectai-445fe.firebasestorage.app",
  messagingSenderId: "973786019171",
  appId: "1:973786019171:web:aad62995d87d9e99604f56"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export {auth , provider}