import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBeLtnMqgtF3tJjnSXNDsiDa9oxjkkD_jc",
  authDomain: "servidoteste-19266.firebaseapp.com",
  projectId: "servidoteste-19266",
  storageBucket: "servidoteste-19266.firebasestorage.app",
  messagingSenderId: "374919261343",
  appId: "1:374919261343:web:5e76ef0c61cccf52bb06aa"
};

const app = initializeApp(firebaseConfig);

export const storage = getStorage(app);
export const db = getFirestore(app);