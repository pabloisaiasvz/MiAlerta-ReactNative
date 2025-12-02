import { auth, db } from '@/firebase/config';
import { AlertData, UserData } from '@/types';
import {
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    User
} from 'firebase/auth';
import {
    addDoc,
    arrayRemove,
    arrayUnion,
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    setDoc,
    Timestamp,
    updateDoc,
    where
} from 'firebase/firestore';

// Genera un hash único para el usuario
function generateUserHash(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const segments = [];
    for (let i = 0; i < 3; i++) {
        let segment = '';
        for (let j = 0; j < 4; j++) {
            segment += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        segments.push(segment);
    }
    return segments.join('-');
}

// ==================== UTILIDADES ====================

function getFirebaseErrorMessage(errorCode: string): string {
    switch (errorCode) {
        case 'auth/email-already-in-use':
            return 'Este correo ya está registrado';
        case 'auth/invalid-email':
            return 'Correo electrónico inválido';
        case 'auth/weak-password':
            return 'La contraseña es muy débil (mínimo 6 caracteres)';
        case 'auth/user-not-found':
            return 'No existe una cuenta con este correo';
        case 'auth/wrong-password':
            return 'Contraseña incorrecta';
        case 'auth/invalid-credential':
            return 'Credenciales inválidas';
        default:
            return 'Error de autenticación: ' + errorCode;
    }
}

export async function getMultipleUsersDataByHashes(hashes: string[]): Promise<Record<string, UserData>> {
    if (hashes.length === 0) return {};
    
    const userMap: Record<string, UserData> = {};
    const uniqueHashes = [...new Set(hashes)];
    
    // Si hay más de 10 hashes, Firestore requerirá múltiples consultas. 
    // Por simplicidad, solo consultamos los primeros 10 hashes únicos.
    const hashesToQuery = uniqueHashes.slice(0, 10);
    
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('hash', 'in', hashesToQuery));
        const querySnapshot = await getDocs(q);
        
        querySnapshot.forEach((doc) => {
            const data = doc.data() as UserData;
            userMap[data.hash] = {
                ...data,
                createdAt: data.createdAt?.toDate() || new Date()
            };
        });
        
        return userMap;
    } catch (error) {
        console.error('Error getting multiple users data by hash:', error);
        return {};
    }
}

// ==================== AUTENTICACIÓN ====================

export async function registerUser(email: string, password: string): Promise<UserData> {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const hash = generateUserHash();
        
        const userData: UserData = {
            uid: user.uid,
            email: user.email || email,
            hash: hash,
            createdAt: new Date(),
            subscriptions: []
        };
        
        await setDoc(doc(db, 'users', user.uid), {
            ...userData,
            createdAt: Timestamp.fromDate(userData.createdAt)
        });
        
        return userData;
    } catch (error: any) {
        throw new Error(getFirebaseErrorMessage(error.code));
    }
}

export async function loginUser(email: string, password: string): Promise<UserData> {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const userData = await getUserData(userCredential.user.uid);
        
        if (!userData) {
            throw new Error('No se encontraron datos del usuario');
        }
        
        return userData;
    } catch (error: any) {
        throw new Error(getFirebaseErrorMessage(error.code));
    }
}

export async function signOut(): Promise<void> {
    try {
        await firebaseSignOut(auth);
    } catch (error: any) {
        throw new Error('Error al cerrar sesión');
    }
}

export function onAuthChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
}

// ==================== USUARIOS ====================

export async function getUserData(uid: string): Promise<UserData | null> {
    try {
        const docRef = doc(db, 'users', uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const data = docSnap.data();
            return {
                ...data,
                createdAt: data.createdAt?.toDate() || new Date()
            } as UserData;
        }
        return null;
    } catch (error) {
        console.error('Error getting user data:', error);
        return null;
    }
}

export async function getUserByHash(hash: string): Promise<UserData | null> {
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('hash', '==', hash));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const doc = querySnapshot.docs[0];
            const data = doc.data();
            return {
                ...data,
                createdAt: data.createdAt?.toDate() || new Date()
            } as UserData;
        }
        return null;
    } catch (error) {
        console.error('Error getting user by hash:', error);
        return null;
    }
}


// ==================== SUSCRIPCIONES ====================

export async function subscribeToUser(
    currentUserUid: string,
    targetHash: string
): Promise<{ success: boolean; message: string }> {
    try {
        const targetUser = await getUserByHash(targetHash);
        if (!targetUser) {
            return { success: false, message: 'El hash no existe' };
        }
        
        const currentUserData = await getUserData(currentUserUid);
        if (!currentUserData) {
            return { success: false, message: 'Error al obtener datos del usuario' };
        }
        
        if (currentUserData.hash === targetHash) {
            return { success: false, message: 'No puedes suscribirte a ti mismo' };
        }
        
        if (currentUserData.subscriptions?.includes(targetHash)) {
            return { success: false, message: 'Ya estás suscrito a este usuario' };
        }
        
        const userRef = doc(db, 'users', currentUserUid);
        await updateDoc(userRef, {
            subscriptions: arrayUnion(targetHash)
        });
        
        return { success: true, message: 'Suscripción exitosa' };
    } catch (error) {
        console.error('Error subscribing:', error);
        return { success: false, message: 'Error al suscribirse' };
    }
}

export async function unsubscribeFromUser(
    currentUserUid: string,
    targetHash: string
): Promise<{ success: boolean; message: string }> {
    try {
        const userRef = doc(db, 'users', currentUserUid);
        await updateDoc(userRef, {
            subscriptions: arrayRemove(targetHash)
        });
        
        return { success: true, message: 'Suscripción cancelada' };
    } catch (error) {
        console.error('Error unsubscribing:', error);
        return { success: false, message: 'Error al cancelar suscripción' };
    }
}

// ==================== ALERTAS ====================

export async function saveAlert(alertData: AlertData): Promise<boolean> {
    try {
        await addDoc(collection(db, 'alerts'), {
            ...alertData,
            createdAt: Timestamp.now()
        });
        return true;
    } catch (error) {
        console.error('Error saving alert:', error);
        return false;
    }
}

export async function getAlertByIdFromFirebase(alertId: string): Promise<AlertData | null> {
    try {
        const docRef = doc(db, 'alerts', alertId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            
            return {
                id: docSnap.id,
                userHash: data.userHash || '',
                timestamp: data.timestamp,
                date: data.date || '',
                latitude: data.latitude,
                longitude: data.longitude,
                photoPath: data.photoPath || '',
                synced: true,
                comment: data.comment || '',
            } as AlertData;
        } else {
            return null;
        }
    } catch (error) {
        console.error('Error fetching alert by ID:', error);
        return null;
    }
}

export async function getSubscriptionAlertsWithUserData(
    subscriptionHashes: string[]
): Promise<{ alerts: AlertData[], userMap: Record<string, UserData> }> {
    try {
        if (!subscriptionHashes || subscriptionHashes.length === 0) {
            return { alerts: [], userMap: {} };
        }

        // 1. Obtener las alertas
        const alertsRef = collection(db, 'alerts');
        const q = query(
            alertsRef,
            where('userHash', 'in', subscriptionHashes),
            orderBy('timestamp', 'desc'),
            limit(50)
        );
        
        const querySnapshot = await getDocs(q);
        const alerts: AlertData[] = [];
        const hashesToFetch: string[] = [];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            alerts.push({
                id: doc.id,
                userHash: data.userHash,
                timestamp: data.timestamp,
                date: data.date,
                latitude: data.latitude,
                longitude: data.longitude,
                photoPath: data.photoPath,
                synced: true,
                comment: data.comment || ''
            } as AlertData);
            
            // Recolectar todos los hashes únicos de las alertas
            if (!hashesToFetch.includes(data.userHash)) {
                hashesToFetch.push(data.userHash);
            }
        });

        // 2. Obtener los datos de los usuarios (Emails)
        const userMap = await getMultipleUsersDataByHashes(hashesToFetch);

        return { alerts, userMap };

    } catch (error) {
        console.error('Error getting subscription alerts:', error);
        return { alerts: [], userMap: {} };
    }
}