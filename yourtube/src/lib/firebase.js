// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC7C9pwzyCipxhCXTVdgIpi_ezK-66xpTA",
  authDomain: "yourtube-e2de2.firebaseapp.com",
  projectId: "yourtube-e2de2",
  storageBucket: "yourtube-e2de2.firebasestorage.app",
  messagingSenderId: "668000072475",
  appId: "1:668000072475:web:93790e3605567169ab59be"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
export { auth, provider };
