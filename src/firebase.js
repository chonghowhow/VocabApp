import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyBZedeo7MkXcIi-VMzVtoE5HCPY6gwfvPk",
  authDomain: "vocabapp-da88f.firebaseapp.com",
  projectId: "vocabapp-da88f",
  storageBucket: "vocabapp-da88f.firebasestorage.app",
  messagingSenderId: "379382226554",
  appId: "1:379382226554:web:8cce1a1d61fb023211e5c3",
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const provider = new GoogleAuthProvider()
export const db = getFirestore(app)
