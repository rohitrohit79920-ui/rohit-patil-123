import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AssistantMessage,
  FavoritePlantItem,
  IdentificationHistoryItem,
  MedicinalPlant,
  PageView,
  PlantIdentificationResult,
} from '../types/plant';
import { MEDICINAL_PLANTS } from '../data/plants';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';

const LOCAL_FAVORITES_KEY = 'herbvision_favorites_v1';
const LOCAL_HISTORY_KEY = 'herbvision_history_v1';
const LOCAL_THUMBS_KEY = 'herbvision_thumbs_v1';
const LOCAL_CHAT_KEY = 'herbvision_assistant_chat_v1';

function safeSlugId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  return cleaned || `plant-${Date.now()}`;
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

interface AppContextValue {
  activePage: PageView;
  navigateTo: (page: PageView) => void;
  plants: MedicinalPlant[];
  selectedPlant: MedicinalPlant | null;
  openPlantDetails: (plant: MedicinalPlant) => void;
  selectedIdentification: IdentificationHistoryItem | null;
  openIdentificationDetails: (record: IdentificationHistoryItem) => void;
  assistantContextPlant: {
    commonName: string;
    scientificName: string;
    family: string;
    medicinalParts: string[];
    toxicity: string;
  } | null;
  askAssistantAboutPlant: (plant: {
    commonName: string;
    scientificName: string;
    family: string;
    medicinalParts: string[];
    toxicity: string;
  } | null) => void;
  assistantMessages: AssistantMessage[];
  setAssistantMessages: React.Dispatch<React.SetStateAction<AssistantMessage[]>>;
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  favorites: FavoritePlantItem[];
  favoritesLoading: boolean;
  isFavorite: (plantKey: string) => boolean;
  toggleFavorite: (item: {
    plantKey: string;
    commonName: string;
    scientificName: string;
    family: string;
    category: string;
    imageRef: string;
  }) => Promise<void>;
  updateFavoriteNotes: (favoriteId: string, notes: string) => Promise<void>;
  removeFavorite: (favoriteId: string) => Promise<void>;
  history: IdentificationHistoryItem[];
  historyLoading: boolean;
  saveIdentification: (
    result: PlantIdentificationResult,
    thumbnailDataUrl?: string
  ) => Promise<IdentificationHistoryItem>;
  deleteIdentification: (id: string) => Promise<void>;
  syncNotice: string | null;
  clearSyncNotice: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageView>('dashboard');
  const [selectedPlant, setSelectedPlant] = useState<MedicinalPlant | null>(MEDICINAL_PLANTS[0]);
  const [selectedIdentification, setSelectedIdentification] = useState<IdentificationHistoryItem | null>(null);
  const [assistantContextPlant, setAssistantContextPlant] = useState<AppContextValue['assistantContextPlant']>(null);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>(() =>
    readJsonStorage<AssistantMessage[]>(LOCAL_CHAT_KEY, [])
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<FavoritePlantItem[]>(() =>
    readJsonStorage<FavoritePlantItem[]>(LOCAL_FAVORITES_KEY, [])
  );
  const [favoritesLoading, setFavoritesLoading] = useState(false);

  const [history, setHistory] = useState<IdentificationHistoryItem[]>(() =>
    readJsonStorage<IdentificationHistoryItem[]>(LOCAL_HISTORY_KEY, [])
  );
  const [historyLoading, setHistoryLoading] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    writeJsonStorage(LOCAL_CHAT_KEY, assistantMessages.slice(-40));
  }, [assistantMessages]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (currentUser && currentUser.emailVerified) {
        try {
          const profilePath = `users/${currentUser.uid}/private/profile`;
          const profileRef = doc(db, 'users', currentUser.uid, 'private', 'profile');
          const snap = await getDoc(profileRef);
          const safeName = (currentUser.displayName || 'Botanical Researcher').slice(0, 120);
          const safeEmail = (currentUser.email || '').slice(0, 254);
          if (!snap.exists()) {
            await setDoc(profileRef, {
              uid: currentUser.uid,
              displayName: safeName,
              email: safeEmail,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(profileRef, {
              displayName: safeName,
              email: safeEmail,
              updatedAt: serverTimestamp(),
            });
          }
          void profilePath;
        } catch (err) {
          console.warn('Could not sync private user profile:', err);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Load user-scoped Favorites and History from Firestore when signed in
  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      setFavorites(readJsonStorage<FavoritePlantItem[]>(LOCAL_FAVORITES_KEY, []));
      setHistory(readJsonStorage<IdentificationHistoryItem[]>(LOCAL_HISTORY_KEY, []));
      return;
    }

    let cancelled = false;
    const uid = user.uid;

    async function loadUserCollections() {
      setFavoritesLoading(true);
      setHistoryLoading(true);
      const thumbsMap = readJsonStorage<Record<string, string>>(LOCAL_THUMBS_KEY, {});

      try {
        const favPath = `users/${uid}/favorites`;
        const favQuery = query(
          collection(db, 'users', uid, 'favorites'),
          where('userId', '==', uid),
          limit(50)
        );
        const favSnap = await getDocs(favQuery).catch((error) =>
          handleFirestoreError(error, OperationType.LIST, favPath)
        );
        if (!cancelled) {
          const loadedFavs: FavoritePlantItem[] = favSnap.docs
            .map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
              const updatedTs = data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : createdTs;
              return {
                id: d.id,
                plantKey: String(data.plantKey || d.id),
                commonName: String(data.commonName || ''),
                scientificName: String(data.scientificName || ''),
                family: String(data.family || ''),
                category: String(data.category || ''),
                imageRef: String(data.imageRef || ''),
                notes: String(data.notes || ''),
                createdAt: createdTs,
                updatedAt: updatedTs,
              };
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setFavorites(loadedFavs);
        }

        const histPath = `users/${uid}/identifications`;
        const histQuery = query(
          collection(db, 'users', uid, 'identifications'),
          where('userId', '==', uid),
          limit(50)
        );
        const histSnap = await getDocs(histQuery).catch((error) =>
          handleFirestoreError(error, OperationType.LIST, histPath)
        );
        if (!cancelled) {
          const loadedHistory: IdentificationHistoryItem[] = histSnap.docs
            .map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
              return {
                id: d.id,
                commonName: String(data.commonName || ''),
                scientificName: String(data.scientificName || ''),
                family: String(data.family || ''),
                confidence: (data.confidence || 'Moderate') as IdentificationHistoryItem['confidence'],
                confidenceScore: Number(data.confidenceScore ?? 0),
                isUnclear: Boolean(data.isUnclear),
                unclearReason: '',
                visibleParts: [],
                description: String(data.description || ''),
                identifyingFeatures: Array.isArray(data.identifyingFeatures) ? data.identifyingFeatures : [],
                leafCharacteristics: '',
                flowerCharacteristics: '',
                medicinalParts: Array.isArray(data.medicinalParts) ? data.medicinalParts : [],
                traditionalUses: Array.isArray(data.traditionalUses) ? data.traditionalUses : [],
                phytochemicals: Array.isArray(data.phytochemicals) ? data.phytochemicals : [],
                scientificEvidence: String(data.scientificEvidence || ''),
                traditionalPreparation: '',
                safetyWarnings: String(data.safetyWarnings || ''),
                toxicity: String(data.toxicity || ''),
                habitat: String(data.habitat || ''),
                regionalNames: Array.isArray(data.regionalNames) ? data.regionalNames : [],
                conservationStatus: String(data.conservationStatus || ''),
                createdAt: createdTs,
                thumbnailDataUrl: thumbsMap[d.id],
              };
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setHistory(loadedHistory);
        }
      } finally {
        if (!cancelled) {
          setFavoritesLoading(false);
          setHistoryLoading(false);
        }
      }
    }

    void loadUserCollections();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const navigateTo = useCallback((page: PageView) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openPlantDetails = useCallback((plant: MedicinalPlant) => {
    setSelectedPlant(plant);
    setSelectedIdentification(null);
    setActivePage('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openIdentificationDetails = useCallback((record: IdentificationHistoryItem) => {
    setSelectedIdentification(record);
    setSelectedPlant(null);
    setActivePage('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const askAssistantAboutPlant = useCallback(
    (plant: AppContextValue['assistantContextPlant']) => {
      setAssistantContextPlant(plant);
      setActivePage('assistant');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        setSyncNotice(`Signed in as ${result.user.displayName || result.user.email}. Cloud favorites and history are active.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setSyncNotice('Signed out. Switched back to local browser storage.');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign out.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const isFavorite = useCallback(
    (plantKey: string) => favorites.some((f) => f.plantKey === safeSlugId(plantKey) || f.id === safeSlugId(plantKey)),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (item: {
      plantKey: string;
      commonName: string;
      scientificName: string;
      family: string;
      category: string;
      imageRef: string;
    }) => {
      const favId = safeSlugId(item.plantKey);
      const existingItem = favorites.find((f) => f.id === favId || f.plantKey === favId);

      if (existingItem) {
        if (user && user.emailVerified) {
          const path = `users/${user.uid}/favorites/${existingItem.id}`;
          try {
            await deleteDoc(doc(db, 'users', user.uid, 'favorites', existingItem.id));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, path);
          }
        }
        const updated = favorites.filter((f) => f.id !== existingItem.id);
        setFavorites(updated);
        if (!user) writeJsonStorage(LOCAL_FAVORITES_KEY, updated);
        return;
      }

      const nowIso = new Date().toISOString();
      const boundedRecord: FavoritePlantItem = {
        id: favId,
        plantKey: favId,
        commonName: item.commonName.slice(0, 120) || 'Medicinal Plant',
        scientificName: item.scientificName.slice(0, 160) || 'Species pending',
        family: item.family.slice(0, 100) || 'Unknown',
        category: item.category.slice(0, 80) || 'Medicinal',
        imageRef: item.imageRef.slice(0, 300),
        notes: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/favorites/${favId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'favorites', favId), {
            userId: user.uid,
            plantKey: boundedRecord.plantKey,
            commonName: boundedRecord.commonName,
            scientificName: boundedRecord.scientificName,
            family: boundedRecord.family,
            category: boundedRecord.category,
            imageRef: boundedRecord.imageRef,
            notes: boundedRecord.notes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }

      const updated = [boundedRecord, ...favorites];
      setFavorites(updated);
      if (!user) writeJsonStorage(LOCAL_FAVORITES_KEY, updated);
    },
    [favorites, user]
  );

  const updateFavoriteNotes = useCallback(
    async (favoriteId: string, notes: string) => {
      const safeNotes = notes.slice(0, 600);
      const nowIso = new Date().toISOString();

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/favorites/${favoriteId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'favorites', favoriteId), {
            notes: safeNotes,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }

      const updated = favorites.map((f) =>
        f.id === favoriteId ? { ...f, notes: safeNotes, updatedAt: nowIso } : f
      );
      setFavorites(updated);
      if (!user) writeJsonStorage(LOCAL_FAVORITES_KEY, updated);
    },
    [favorites, user]
  );

  const removeFavorite = useCallback(
    async (favoriteId: string) => {
      if (user && user.emailVerified) {
        const path = `users/${user.uid}/favorites/${favoriteId}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'favorites', favoriteId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
      const updated = favorites.filter((f) => f.id !== favoriteId);
      setFavorites(updated);
      if (!user) writeJsonStorage(LOCAL_FAVORITES_KEY, updated);
    },
    [favorites, user]
  );

  const saveIdentification = useCallback(
    async (
      result: PlantIdentificationResult,
      thumbnailDataUrl?: string
    ): Promise<IdentificationHistoryItem> => {
      const recordId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const nowIso = new Date().toISOString();

      if (thumbnailDataUrl) {
        const thumbs = readJsonStorage<Record<string, string>>(LOCAL_THUMBS_KEY, {});
        const nextThumbs = { ...thumbs, [recordId]: thumbnailDataUrl };
        // Keep last 20 thumbnails locally to avoid localStorage bloat
        const keys = Object.keys(nextThumbs);
        if (keys.length > 20) {
          for (const oldKey of keys.slice(0, keys.length - 20)) {
            delete nextThumbs[oldKey];
          }
        }
        writeJsonStorage(LOCAL_THUMBS_KEY, nextThumbs);
      }

      const record: IdentificationHistoryItem = {
        ...result,
        id: recordId,
        createdAt: nowIso,
        thumbnailDataUrl,
      };

      if (user && user.emailVerified) {
        const path = `users/${user.uid}/identifications/${recordId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'identifications', recordId), {
            userId: user.uid,
            commonName: (result.commonName || 'Specimen').slice(0, 140),
            scientificName: (result.scientificName || 'Pending').slice(0, 160),
            family: (result.family || 'Unknown').slice(0, 100),
            confidence: result.confidence,
            confidenceScore: Math.max(0, Math.min(100, Math.round(result.confidenceScore))),
            isUnclear: Boolean(result.isUnclear),
            description: (result.description || 'No description').slice(0, 3000),
            identifyingFeatures: result.identifyingFeatures.slice(0, 15).map((s) => s.slice(0, 240)),
            medicinalParts: result.medicinalParts.slice(0, 12).map((s) => s.slice(0, 80)),
            traditionalUses: result.traditionalUses.slice(0, 15).map((s) => s.slice(0, 260)),
            phytochemicals: result.phytochemicals.slice(0, 20).map((s) => s.slice(0, 140)),
            scientificEvidence: (result.scientificEvidence || '').slice(0, 2500),
            safetyWarnings: (result.safetyWarnings || '').slice(0, 2000),
            toxicity: (result.toxicity || '').slice(0, 1000),
            habitat: (result.habitat || '').slice(0, 1000),
            regionalNames: result.regionalNames.slice(0, 15).map((s) => s.slice(0, 100)),
            conservationStatus: (result.conservationStatus || '').slice(0, 240),
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }

      const updated = [record, ...history].slice(0, 50);
      setHistory(updated);
      if (!user) writeJsonStorage(LOCAL_HISTORY_KEY, updated);

      return record;
    },
    [history, user]
  );

  const deleteIdentification = useCallback(
    async (id: string) => {
      if (user && user.emailVerified) {
        const path = `users/${user.uid}/identifications/${id}`;
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'identifications', id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, path);
        }
      }
      const updated = history.filter((item) => item.id !== id);
      setHistory(updated);
      if (!user) writeJsonStorage(LOCAL_HISTORY_KEY, updated);
    },
    [history, user]
  );

  const clearSyncNotice = useCallback(() => setSyncNotice(null), []);

  const value = useMemo<AppContextValue>(
    () => ({
      activePage,
      navigateTo,
      plants: MEDICINAL_PLANTS,
      selectedPlant,
      openPlantDetails,
      selectedIdentification,
      openIdentificationDetails,
      assistantContextPlant,
      askAssistantAboutPlant,
      assistantMessages,
      setAssistantMessages,
      user,
      authReady,
      authLoading,
      authError,
      signInWithGoogle,
      signOutUser,
      favorites,
      favoritesLoading,
      isFavorite,
      toggleFavorite,
      updateFavoriteNotes,
      removeFavorite,
      history,
      historyLoading,
      saveIdentification,
      deleteIdentification,
      syncNotice,
      clearSyncNotice,
    }),
    [
      activePage,
      navigateTo,
      selectedPlant,
      openPlantDetails,
      selectedIdentification,
      openIdentificationDetails,
      assistantContextPlant,
      askAssistantAboutPlant,
      assistantMessages,
      user,
      authReady,
      authLoading,
      authError,
      signInWithGoogle,
      signOutUser,
      favorites,
      favoritesLoading,
      isFavorite,
      toggleFavorite,
      updateFavoriteNotes,
      removeFavorite,
      history,
      historyLoading,
      saveIdentification,
      deleteIdentification,
      syncNotice,
      clearSyncNotice,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
