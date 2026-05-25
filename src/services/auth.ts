import { auth } from "./firebase";
import { FirebaseService } from "./firebaseService";

// Export standard Authentication handlers
export const firebaseAuth = auth;
export const login = FirebaseService.logInUser.bind(FirebaseService);
export const signup = FirebaseService.signUpUser.bind(FirebaseService);
export const logout = FirebaseService.logOutUser.bind(FirebaseService);
