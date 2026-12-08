import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "uncat-485d5.firebaseapp.com",
  projectId: "uncat-485d5",
  storageBucket: "uncat-485d5.appspot.com",
  messagingSenderId: "145007706002",
  appId: "1:145007706002:web:3db38ead27dfab47698b4b",
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

const db = getFirestore(app);


export { app, auth, db };

