import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { UserRole } from './issuesService';

export interface UserSession {
  id: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  role: UserRole;
  ward: string;
  department?: string;
  imageUrl?: string;
  authMethod?: 'OTP' | 'PASSWORD' | 'CLERK';
  savedAt: number;
}

const SESSION_STORAGE_KEY = 'belaku_active_user_session_v1';

const SECURE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};

/**
 * Saves the authenticated user's session to device storage.
 * Keeps the user logged in even after the app is completely closed or killed.
 */
export async function saveUserSession(session: UserSession): Promise<void> {
  try {
    const serialized = JSON.stringify(session);
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SESSION_STORAGE_KEY, serialized);
      }
      return;
    }
    await SecureStore.setItemAsync(SESSION_STORAGE_KEY, serialized, SECURE_STORE_OPTIONS);
  } catch (error) {
    console.warn('[SessionService] Error saving user session:', error);
  }
}

/**
 * Retrieves the saved user session from device storage upon app launch.
 */
export async function getUserSession(): Promise<UserSession | null> {
  try {
    let serialized: string | null = null;
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        serialized = localStorage.getItem(SESSION_STORAGE_KEY);
      }
    } else {
      serialized = await SecureStore.getItemAsync(SESSION_STORAGE_KEY, SECURE_STORE_OPTIONS);
    }

    if (!serialized) {
      return null;
    }

    const parsed = JSON.parse(serialized) as UserSession;
    if (parsed && parsed.id && parsed.role) {
      return parsed;
    }
    return null;
  } catch (error) {
    console.warn('[SessionService] Error retrieving user session:', error);
    return null;
  }
}

/**
 * Clears the user session on explicit logout/sign-out.
 */
export async function clearUserSession(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
      return;
    }
    await SecureStore.deleteItemAsync(SESSION_STORAGE_KEY, SECURE_STORE_OPTIONS);
  } catch (error) {
    console.warn('[SessionService] Error clearing user session:', error);
  }
}

/**
 * Updates partial session fields (e.g., when profile/role is updated in Supabase).
 */
export async function updateUserSession(partial: Partial<UserSession>): Promise<void> {
  try {
    const current = await getUserSession();
    if (!current) return;
    const updated: UserSession = {
      ...current,
      ...partial,
      savedAt: Date.now(),
    };
    await saveUserSession(updated);
  } catch (error) {
    console.warn('[SessionService] Error updating user session:', error);
  }
}

