import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getAuth, signInAnonymously } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyD7cD0GuG5FBP-nawRxTNqlkreAnTZaC9c",
  authDomain: "ecoserve-aed68.firebaseapp.com",
  projectId: "ecoserve-aed68",
  storageBucket: "ecoserve-aed68.firebasestorage.app",
  messagingSenderId: "559330850646",
  appId: "1:559330850646:web:01a1133dd9a8aac43e08f7",
  measurementId: "G-62WQSD7DWM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const db = getFirestore(app);
export const storage = getStorage(app);

// Reduce retry time so it fails fast if storage isn't enabled in the console
storage.maxUploadRetryTime = 10000; // 10 seconds

export const auth = getAuth(app);

// Helper functions for Storage
export const uploadFileToStorage = async (file: File, path: string): Promise<string> => {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  return downloadURL;
};

// Helper functions for Firestore
export const saveAnalysisResult = async (data: any) => {
  try {
    const docRef = await addDoc(collection(db, 'analysis_logs'), {
      ...data,
      timestamp: serverTimestamp(),
    });
    return docRef.id;
  } catch (e) {
    console.error("Error adding document: ", e);
    throw e;
  }
};

export const saveSystemLog = async (type: 'INFO' | 'WARN' | 'ERROR' | 'SYSTEM', message: string) => {
  try {
    await addDoc(collection(db, 'system_logs'), {
      type,
      message,
      timestamp: serverTimestamp(),
    });
  } catch (e) {
    console.error("Error adding log: ", e);
  }
};
