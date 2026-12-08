// firebase-admin v13+ removed the namespaced API (admin.auth(), admin.apps,
// admin.credential); use the modular entry points instead.
import { cert, getApp, getApps, initializeApp, type App, type ServiceAccount } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";

let adminAuth: Auth | null = null;
let adminApp: App | null = null;

function initializeFirebaseAdmin() {
  if (adminApp) {
    return { adminAuth: adminAuth!, adminApp };
  }

  const serviceAccount = {
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  };

  if (!getApps().length) {
    adminApp = initializeApp({
      credential: cert(serviceAccount as ServiceAccount),
    });
  } else {
    adminApp = getApp();
  }

  adminAuth = getAuth(adminApp);

  return { adminAuth, adminApp };
}

export function getAdminAuth() {
  const { adminAuth } = initializeFirebaseAdmin();
  return adminAuth;
}

export function getAdminApp() {
  const { adminApp } = initializeFirebaseAdmin();
  return adminApp;
}

// For backward compatibility
export { getAdminAuth as adminAuth, getAdminApp as adminApp };
