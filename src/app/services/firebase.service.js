const admin = require('firebase-admin');

class FirebaseService {
    constructor() {
        if (!admin.apps.length) {
            // Only initialize if not already initialized
            const serviceAccount = {
                type: "service_account",
                project_id: process.env.FIREBASE_PROJECT_ID,
                private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
                private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
                client_email: process.env.FIREBASE_CLIENT_EMAIL,
                client_id: process.env.FIREBASE_CLIENT_ID,
                auth_uri: process.env.FIREBASE_AUTH_URI || "https://accounts.google.com/o/oauth2/auth",
                token_uri: process.env.FIREBASE_TOKEN_URI || "https://oauth2.googleapis.com/token",
                auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_X509_CERT_URL || "https://www.googleapis.com/oauth2/v1/certs",
                client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL
            };
            
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            })
        }

        this.auth = admin.auth();
    }

    async verifyIdToken(idToken) {
        try {
            const decodedToken = await this.auth.verifyIdToken(idToken);
            return {
              success: true,
              token: decodedToken
            };
        } catch (error) {
            console.error("Error verifying ID token:", error);
            throw new Error("Unauthorized");
        }
    }

    async setCustomUserClaims(uid, claims) {
    try {
      await this.auth.setCustomUserClaims(uid, claims);
    } catch (error) {
      throw new Error(`Failed to set custom claims: ${error.message}`);
    }
  }

  async getUser(uid) {
    try {
      const userRecord = await this.auth.getUser(uid);
      return {
        success: true,
        data: userRecord
      };
    } catch (error) {
      throw new Error(`Firebase user not found: ${error.message}`);
    }
  }
}

module.exports = FirebaseService;