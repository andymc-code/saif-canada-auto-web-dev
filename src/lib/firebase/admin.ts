import {
  applicationDefault,
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Storage } from 'firebase-admin/storage';

const ADMIN_APP_NAME = 'saif-canada-auto-admin';

export function isEmulatorMode(): boolean {
  return Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
      process.env.FIREBASE_AUTH_EMULATOR_HOST ||
      process.env.FIREBASE_STORAGE_EMULATOR_HOST ||
      process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === 'true'
  );
}

function getProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    'demo-saif-canada-auto'
  );
}

function getStorageBucket(): string {
  return (
    process.env.FIREBASE_STORAGE_BUCKET ||
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    `${getProjectId()}.firebasestorage.app`
  );
}

function parseServiceAccountFromEnv(): ServiceAccount | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();
  if (rawJson) {
    try {
      const decoded = rawJson.startsWith('{')
        ? rawJson
        : Buffer.from(rawJson, 'base64').toString('utf8');
      const parsed = JSON.parse(decoded) as Record<string, string>;
      return {
        projectId: parsed.project_id || parsed.projectId || getProjectId(),
        clientEmail: parsed.client_email || parsed.clientEmail,
        privateKey: (parsed.private_key || parsed.privateKey || '').replace(
          /\\n/g,
          '\n'
        ),
      };
    } catch (error) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:', error);
    }
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (clientEmail && privateKey) {
    return {
      projectId: getProjectId(),
      clientEmail,
      privateKey,
    };
  }

  return null;
}

export function isFirebaseAdminConfigured(): boolean {
  if (isEmulatorMode()) return true;
  if (parseServiceAccountFromEnv() !== null) return true;
  return Boolean(
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.K_SERVICE ||
      process.env.FIREBASE_CONFIG
  );
}

export function getFirebaseAdminApp(): App {
  const existing = getApps().find((app) => app.name === ADMIN_APP_NAME);
  if (existing) {
    return existing;
  }

  const projectId = getProjectId();
  const storageBucket = getStorageBucket();

  // Local Firebase Emulator Suite needs no service-account private key
  if (isEmulatorMode()) {
    return initializeApp({ projectId, storageBucket }, ADMIN_APP_NAME);
  }

  const serviceAccount = parseServiceAccountFromEnv();
  if (serviceAccount) {
    return initializeApp(
      {
        credential: cert(serviceAccount),
        projectId,
        storageBucket,
      },
      ADMIN_APP_NAME
    );
  }

  // Firebase App Hosting / Cloud Run Application Default Credentials
  try {
    return initializeApp(
      {
        credential: applicationDefault(),
        projectId,
        storageBucket,
      },
      ADMIN_APP_NAME
    );
  } catch {
    return getApps().length > 0
      ? getApp()
      : initializeApp({ projectId, storageBucket }, ADMIN_APP_NAME);
  }
}

export function getAdminFirestore(): Firestore {
  return getFirestore(getFirebaseAdminApp());
}

export function getAdminAuth(): Auth {
  return getAuth(getFirebaseAdminApp());
}

export function getAdminStorage(): Storage {
  return getStorage(getFirebaseAdminApp());
}
