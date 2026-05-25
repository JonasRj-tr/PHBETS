import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  sendPasswordResetEmail
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { UserProfile, Bet, SiteNotification } from "../types";

// Firebase error handler required by Firebase Integration Skill Rules
enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: any, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Core Exception: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export class FirebaseService {
  /**
   * Monitor auth state changed
   */
  static listenToAuth(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Register a new user and generate their Firestore profile with 500.0 credit
   */
  static async signUpUser(email: string, pass: string): Promise<UserProfile> {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, pass);
      const user = credential.user;

      // Determine Admin role based on target admin email
      const isAdminEmail = email.toLowerCase() === "phbet@x.com";
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email || email,
        balance: 500.00, // Startup Gift for betting
        role: isAdminEmail ? "admin" : "user",
        favorites: [],
        createdAt: new Date().toISOString()
      };

      const path = `users/${user.uid}`;
      try {
        await setDoc(doc(db, "users", user.uid), profile);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }

      return profile;
    } catch (error) {
      console.error("Sign up user failed:", error);
      throw error;
    }
  }

  /**
   * Log in user
   */
  static async logInUser(email: string, pass: string): Promise<UserProfile> {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, pass);
      const user = credential.user;

      // Retrieve User Profile
      return await this.getUserProfile(user.uid);
    } catch (error) {
      console.error("Login service error:", error);
      throw error;
    }
  }

  /**
   * Retrieve Profile
   */
  static async getUserProfile(uid: string): Promise<UserProfile> {
    const path = `users/${uid}`;
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }

      // If document does not exist yet (e.g. newly initialized auth but clean DB state)
      // gracefully create user profile
      const user = auth.currentUser;
      const isAdminEmail = user?.email?.toLowerCase() === "phbet@x.com";
      const fallbackProfile: UserProfile = {
        uid: uid,
        email: user?.email || "phbet_user@app.com",
        balance: 500.00,
        role: isAdminEmail ? "admin" : "user",
        favorites: [],
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, "users", uid), fallbackProfile);
      return fallbackProfile;
    } catch (err) {
      return handleFirestoreError(err, OperationType.GET, path);
    }
  }

  /**
   * Listen to real-time updates on a user's profile
   */
  static listenToProfile(uid: string, onUpdate: (profile: UserProfile) => void) {
    const path = `users/${uid}`;
    return onSnapshot(doc(db, "users", uid), (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data() as UserProfile);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }

  /**
   * Sends reset password request
   */
  static async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
  }

  /**
   * Log out
   */
  static async logOutUser(): Promise<void> {
    await signOut(auth);
  }

  /**
   * Place a wager
   */
  static async placeBet(betData: Omit<Bet, "id" | "userId" | "createdAt">): Promise<Bet> {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("Erro: Você precisa estar autenticado para realizar apostas.");
    }

    const betId = "bet_" + Math.random().toString(36).substr(2, 9);
    const newBet: Bet = {
      ...betData,
      id: betId,
      userId: user.uid,
      createdAt: new Date().toISOString()
    };

    const path = `bets/${betId}`;
    try {
      // 1. Save bet
      await setDoc(doc(db, "bets", betId), newBet);

      // 2. Decrement balance
      const userRef = doc(db, "users", user.uid);
      const profile = await this.getUserProfile(user.uid);
      const nextBalance = Number((profile.balance - betData.amount).toFixed(2));
      await updateDoc(userRef, { balance: nextBalance });

      return newBet;
    } catch (err) {
      return handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  /**
   * Listen in real-time to User's wagers
   */
  static listenToUserBets(uid: string, onUpdate: (bets: Bet[]) => void) {
    const q = query(
      collection(db, "bets"),
      where("userId", "==", uid)
    );
    const path = "bets";
    return onSnapshot(q, (snap) => {
      const bets: Bet[] = [];
      snap.forEach((doc) => {
        bets.push(doc.data() as Bet);
      });
      // Sort client side
      bets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(bets);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }

  /**
   * Listen to All wagers in real-time (Admin Dashboard tracking)
   */
  static listenToAllBets(onUpdate: (bets: Bet[]) => void) {
    const q = collection(db, "bets");
    const path = "bets";
    return onSnapshot(q, (snap) => {
      const bets: Bet[] = [];
      snap.forEach((doc) => {
        bets.push(doc.data() as Bet);
      });
      bets.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(bets);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  }

  /**
   * Update Profile Favorites
   */
  static async toggleFavorite(uid: string, teamTag: string): Promise<string[]> {
    const userRef = doc(db, "users", uid);
    const profile = await this.getUserProfile(uid);
    const hasFav = profile.favorites.includes(teamTag);
    const nextFavs = hasFav
      ? profile.favorites.filter((f) => f !== teamTag)
      : [...profile.favorites, teamTag];

    const path = `users/${uid}`;
    try {
      await updateDoc(userRef, { favorites: nextFavs });
      return nextFavs;
    } catch (err) {
      return handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  /**
   * Update Profile Balance explicitly (Admin Action or startup mock)
   */
  static async depositBalance(uid: string, amount: number): Promise<number> {
    const userRef = doc(db, "users", uid);
    const profile = await this.getUserProfile(uid);
    const nextBalance = Number((profile.balance + amount).toFixed(2));

    const path = `users/${uid}`;
    try {
      await updateDoc(userRef, { balance: nextBalance });
      return nextBalance;
    } catch (err) {
      return handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  /**
   * Settle a Bet manually (Admin Action)
   */
  static async settleBet(betId: string, status: "won" | "lost"): Promise<void> {
    const betRef = doc(db, "bets", betId);
    const path = `bets/${betId}`;
    try {
      const betSnap = await getDoc(betRef);
      if (!betSnap.exists()) throw new Error("Aposta não encontrada");
      const bet = betSnap.data() as Bet;

      if (bet.status !== "pending") return; // already settled

      // 1. Update bet
      await updateDoc(betRef, { status: status });

      // 2. If won, credit the user balance
      if (status === "won") {
        const userRef = doc(db, "users", bet.userId);
        const profileSnap = await getDoc(userRef);
        if (profileSnap.exists()) {
          const profile = profileSnap.data() as UserProfile;
          const prizePool = Number((profile.balance + bet.potentialPayout).toFixed(2));
          await updateDoc(userRef, { balance: prizePool });
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  /**
   * Retrieve all registered users list (Admin only)
   */
  static async getRegisteredUsers(): Promise<UserProfile[]> {
    const path = "users";
    try {
      const q = collection(db, "users");
      const snap = await getDocs(q);
      const users: UserProfile[] = [];
      snap.forEach((doc) => {
        users.push(doc.data() as UserProfile);
      });
      return users;
    } catch (err) {
      return handleFirestoreError(err, OperationType.LIST, path);
    }
  }
}
