import { createContext, useContext, useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const FirebaseContext = createContext(null);

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebase must be used within FirebaseProvider');
  }
  return context;
};

export function FirebaseProvider({ children }) {
  const [auth, setAuth] = useState(null);
  const [db, setDb] = useState(null);
  const [userId, setUserId] = useState(null);
  const [appId, setAppId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    try {
      let firebaseConfig;
      let effectiveAppId;

      // CHECK 1: Look for injected platform keys
      if (typeof __firebase_config !== 'undefined') {
        firebaseConfig = JSON.parse(__firebase_config);
        effectiveAppId = typeof __app_id !== 'undefined' ? __app_id : firebaseConfig.appId;
      } 
      // CHECK 2: Look for local .env.local keys
      else if (import.meta.env.VITE_API_KEY) {
        firebaseConfig = {
          apiKey: import.meta.env.VITE_API_KEY,
          authDomain: import.meta.env.VITE_AUTH_DOMAIN,
          projectId: import.meta.env.VITE_PROJECT_ID,
          storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
          messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
          appId: import.meta.env.VITE_APP_ID,
        };
        effectiveAppId = firebaseConfig.appId;
      } 
      // CHECK 3: If neither exists, throw the error
      else {
        throw new Error("Firebase config is not available. Create a .env.local file with your project keys.");
      }
      
      const app = initializeApp(firebaseConfig);
      const authInstance = getAuth(app);
      const dbInstance = getFirestore(app);

      setAuth(authInstance);
      setDb(dbInstance);
      setAppId(effectiveAppId);
      
      // Set auth instance for API service
      if (typeof window !== 'undefined') {
        import('../services/api').then(({ setAuthInstance }) => {
          setAuthInstance(authInstance);
        });
      }

      // Authentication state listener
      const unsubscribe = onAuthStateChanged(authInstance, async (user) => {
        if (user) {
          setUserId(user.uid);
          setIsAuthenticated(true);
          setIsAuthReady(true);
        } else {
          setIsAuthenticated(false);
          setIsAuthReady(true);
        }
      });

      return () => unsubscribe();

    } catch (e) {
      console.error("Firebase Initialization Error:", e);
      setError(e.message || "Failed to initialize the application.");
      setIsAuthReady(true);
    }
  }, []);

  const login = async (email, password) => {
    if (!auth) throw new Error("Auth not initialized");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (email, password) => {
    if (!auth) throw new Error("Auth not initialized");
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const value = {
    auth,
    db,
    userId,
    appId,
    isAuthReady,
    isAuthenticated,
    error,
    login,
    register,
    logout
  };

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}

