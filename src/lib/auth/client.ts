import { useCallback, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import {
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
} from '@/lib/firebase'

export interface AuthUser {
  id: string
  username: string
  displayName: string
  email: string | null
  photoURL: string | null
  emailVerified: boolean
  createdAt: string
  admin?: boolean
}

export interface AuthState {
  user: AuthUser | null
  loading: boolean
}

function toAuthUser(fb: FirebaseUser): AuthUser {
  const fallbackName = fb.email ? fb.email.split('@')[0] : 'Creator'
  return {
    id: fb.uid,
    username: fb.displayName || fallbackName,
    displayName: fb.displayName || fallbackName,
    email: fb.email,
    photoURL: fb.photoURL,
    emailVerified: fb.emailVerified,
    createdAt: fb.metadata.creationTime || new Date().toISOString(),
  }
}

const syncInFlight = new Map<string, Promise<void>>()
const syncedUids = new Set<string>()

async function runProfileSync(fb: FirebaseUser): Promise<void> {
  const publicPath = `users/${fb.uid}`
  const privatePath = `users/${fb.uid}/private/profile`
  const fallbackName = fb.email?.split('@')[0] || 'Creator'
  const displayName = (fb.displayName?.trim() || fallbackName).slice(0, 100) || 'Creator'
  const photoURL = fb.photoURL ? fb.photoURL.slice(0, 1024) : undefined

  try {
    const pubRef = doc(db, 'users', fb.uid)
    const snap = await getDoc(pubRef)
    if (!snap.exists()) {
      await setDoc(pubRef, {
        uid: fb.uid,
        displayName,
        ...(photoURL ? { photoURL } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    } else {
      await updateDoc(pubRef, {
        displayName,
        ...(photoURL ? { photoURL } : {}),
        updatedAt: serverTimestamp(),
      })
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, publicPath)
  }

  if (fb.email) {
    try {
      const privRef = doc(db, 'users', fb.uid, 'private', 'profile')
      const privSnap = await getDoc(privRef)
      if (!privSnap.exists()) {
        await setDoc(privRef, {
          uid: fb.uid,
          email: fb.email.slice(0, 256),
          updatedAt: serverTimestamp(),
        })
      } else {
        await updateDoc(privRef, {
          email: fb.email.slice(0, 256),
          updatedAt: serverTimestamp(),
        })
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, privatePath)
    }
  }
}

async function syncUserProfileToFirestore(fb: FirebaseUser): Promise<void> {
  if (!fb.emailVerified) return
  if (syncedUids.has(fb.uid)) return

  const existing = syncInFlight.get(fb.uid)
  if (existing) return existing

  const promise = runProfileSync(fb)
    .then(() => {
      syncedUids.add(fb.uid)
    })
    .finally(() => {
      syncInFlight.delete(fb.uid)
    })

  syncInFlight.set(fb.uid, promise)
  return promise
}

export function useAuth(): AuthState & {
  refresh: () => Promise<void>
  loginWithGoogle: () => Promise<string | null>
  login: (_username: string, _password: string) => Promise<string | null>
  register: (_username: string, _password: string) => Promise<string | null>
  logout: () => Promise<void>
} {
  const [state, setState] = useState<AuthState>({ user: null, loading: true })

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setState({ user: toAuthUser(fbUser), loading: false })
        void syncUserProfileToFirestore(fbUser).catch(() => {
          /* handled in handleFirestoreError */
        })
      } else {
        setState({ user: null, loading: false })
      }
    })
    return () => unsub()
  }, [])

  const refresh = useCallback(async () => {
    const fb = auth.currentUser
    setState({ user: fb ? toAuthUser(fb) : null, loading: false })
  }, [])

  const loginWithGoogle = useCallback(async (): Promise<string | null> => {
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider)
      setState({ user: toAuthUser(cred.user), loading: false })
      await syncUserProfileToFirestore(cred.user)
      return null
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed'
      if (msg.includes('popup-closed-by-user')) return 'Sign-in popup was closed.'
      return msg
    }
  }, [])

  const login = useCallback(async (): Promise<string | null> => {
    return loginWithGoogle()
  }, [loginWithGoogle])

  const register = useCallback(async (): Promise<string | null> => {
    return loginWithGoogle()
  }, [loginWithGoogle])

  const logout = useCallback(async () => {
    await signOut(auth)
    syncedUids.clear()
    setState({ user: null, loading: false })
  }, [])

  return { ...state, refresh, loginWithGoogle, login, register, logout }
}

export async function adoptAllDesigns(): Promise<number> {
  const { adoptLocalDesignsToFirestore } = await import('@/lib/firestore-service')
  return adoptLocalDesignsToFirestore()
}

export async function adoptDesign(designId: string): Promise<boolean> {
  const { adoptSingleLocalDesignToFirestore } = await import('@/lib/firestore-service')
  return adoptSingleLocalDesignToFirestore(designId)
}
