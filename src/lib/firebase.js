import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAwqb_T4gObbYB3NonTw7Qk3GQ0nxF9BzA",
  authDomain: "loginfirebase-9d539.firebaseapp.com",
  projectId: "loginfirebase-9d539",
  appId: "1:975620703335:web:65d24d89cf31af6db680c2",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
