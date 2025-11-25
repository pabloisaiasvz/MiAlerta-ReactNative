import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  // @ts-ignore: Ignoramos el error de TypeScript porque esta función sí existe en React Native
  getReactNativePersistence,
  initializeAuth
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: "AIzaSyAGneRY-9w3T6rHB6n31pS9SjPchJqJ_Xw",
  authDomain: "tpfinal-pablovelazquez.firebaseapp.com",
  projectId: "tpfinal-pablovelazquez",
  storageBucket: "tpfinal-pablovelazquez.firebasestorage.app",
  messagingSenderId: "202212552425",
  appId: "1:202212552425:web:219085299b2d4b87c5ca78",
  measurementId: "G-5ZYSY0TY0L"
};

// 1. Inicializar la App
const app = initializeApp(firebaseConfig);

// 2. Inicializar Auth (Lógica Híbrida Web/Móvil)
let auth;

if (Platform.OS === 'web') {
  // Si estamos en la PC (Navegador), usamos la auth normal
  auth = getAuth(app);
} else {
  // Si estamos en el Celular/Emulador, usamos la persistencia nativa con AsyncStorage
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

// 3. Inicializar Base de Datos
const db = getFirestore(app);

export { app, auth, db };

