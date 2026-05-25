import { db } from "./firebase";
import { FirebaseService } from "./firebaseService";

// Export standard firestore references and services
export const firestoreDb = db;
export const getProfile = FirebaseService.getUserProfile.bind(FirebaseService);
export const placeBet = FirebaseService.placeBet.bind(FirebaseService);
export const listenBets = FirebaseService.listenToUserBets.bind(FirebaseService);
export const toggleFavorite = FirebaseService.toggleFavorite.bind(FirebaseService);
