import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, Firestore } from 'firebase/firestore';
import firebaseConfigData from '../firebase-applet-config.json';

// Helper to get config with logging and validation
const getConfigValue = (key: string, envValue: string | undefined, fileValue: string | undefined) => {
  // Clean values of accidental quotes, commas, or whitespace from env vars
  // This handles common copy-paste errors like '"my-id",' or 'my-id",'
  const clean = (val: string | undefined) => val?.replace(/^["'\s]+|["',\s]+$/g, '').trim();
  
  const cleanedEnv = clean(envValue);
  const cleanedFile = clean(fileValue);
  
  let value = cleanedEnv || cleanedFile || '';
  
  // Special validation for firestoreDatabaseId to prevent common misconfiguration
  if (key === 'firestoreDatabaseId' && cleanedEnv && (cleanedEnv.includes('.appspot.com') || cleanedEnv.includes('.firebasestorage.app'))) {
    console.warn(`Firebase Config: Ignoring environment variable for ${key} because it looks like a Storage Bucket URL instead of a Database ID.`);
    value = cleanedFile || '';
  } else if (cleanedEnv && cleanedEnv !== cleanedFile) {
    console.log(`Firebase Config: Using environment variable for ${key}`);
  }
  
  return value;
};

const firebaseConfig = {
  apiKey: getConfigValue('apiKey', import.meta.env.VITE_FIREBASE_API_KEY, firebaseConfigData.apiKey),
  authDomain: getConfigValue('authDomain', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, firebaseConfigData.authDomain),
  projectId: getConfigValue('projectId', import.meta.env.VITE_FIREBASE_PROJECT_ID, firebaseConfigData.projectId),
  appId: getConfigValue('appId', import.meta.env.VITE_FIREBASE_APP_ID, firebaseConfigData.appId),
  firestoreDatabaseId: getConfigValue('firestoreDatabaseId', import.meta.env.VITE_FIREBASE_DATABASE_ID, firebaseConfigData.firestoreDatabaseId)
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);

export { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile };

// Test connection
async function testConnection() {
  try {
    // Basic validation
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes('TODO')) {
      console.error("CRITICAL: Firebase API Key is missing or invalid.");
    }
    if (!firebaseConfig.projectId || firebaseConfig.projectId.includes('TODO')) {
      console.error("CRITICAL: Firebase Project ID is missing or invalid.");
    }

    // Try to fetch a non-existent doc to test connectivity
    await getDocFromServer(doc(db, '_connection_test_', 'test'));
    console.log("Firebase connectivity verified.");
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('the client is offline')) {
        console.error("CRITICAL: Firebase client is offline. This usually indicates an invalid API Key, Project ID, or Database ID in your configuration.");
        console.error("Current Project ID:", `[${firebaseConfig.projectId}]`);
        console.error("Current Database ID:", `[${firebaseConfig.firestoreDatabaseId}]`);
        console.error("Current API Key (first 5 chars):", firebaseConfig.apiKey.substring(0, 5) + "...");
      } else if (error.message.includes('permission-denied') || error.message.includes('Missing or insufficient permissions')) {
        // Permission denied means we successfully reached the server
        console.log("Firebase connectivity verified (server reached).");
      } else {
        console.error("Firebase connection test error:", error.message);
      }
    }
  }
}
testConnection();
