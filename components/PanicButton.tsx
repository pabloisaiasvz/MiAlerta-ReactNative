import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// 1. Importamos el contexto y el servicio de Firebase
import { useAuth } from '@/contexts/auth-context';
import { saveAlert } from '@/services/firebase-service';
import { AlertData } from '@/types';

export default function PanicButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [locationPermission, requestLocationPermission] = Location.useForegroundPermissions();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  
  // 2. Obtenemos los datos del usuario actual
  const { userData } = useAuth();
  
  const cameraRef = useRef<CameraView | null>(null);

  useEffect(() => {
    (async () => {
      await requestLocationPermission();
      await requestCameraPermission();
    })();
  }, []);

  const handlePanicButton = async () => {
    // Verificación de permisos
    if (!locationPermission?.granted || !cameraPermission?.granted) {
      Alert.alert("Permisos requeridos", "Se necesitan permisos de cámara y ubicación.");
      return;
    }

    // 3. Verificación de usuario identificado
    if (!userData?.hash) {
      Alert.alert("Error", "No estás identificado. Por favor inicia sesión.");
      return;
    }

    setIsLoading(true);

    try {
      // --- CAPTURA DE DATOS ---
      const locationTask = Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      let photoData = null;
      if (cameraRef.current) {
        photoData = await cameraRef.current.takePictureAsync({
          quality: 0.5,
          base64: false,
          skipProcessing: true,
        });
      }

      const location = await locationTask;
      const timestamp = Date.now();
      const dateStr = new Date(timestamp).toLocaleString();
      
      // Guardado de imagen local
      const fileName = `alert_${timestamp}.jpg`;
      const newPath = FileSystem.documentDirectory + fileName;
      
      if (photoData) {
        await FileSystem.moveAsync({
          from: photoData.uri,
          to: newPath
        });
      }

      // --- CREACIÓN DEL OBJETO DE ALERTA ---
      const alertData: AlertData = {
        id: timestamp.toString(),
        userHash: userData.hash, // <-- AQUI CONECTAMOS CON EL USUARIO
        timestamp: timestamp,
        date: dateStr,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        photoPath: newPath, // Nota: La foto queda local por ahora (se requeriría Firebase Storage para subirla)
        synced: false 
      };

      console.log("Alerta capturada:", alertData);

      // --- ENVÍO A FIREBASE ---
      const firebaseSuccess = await saveAlert(alertData);

      if (firebaseSuccess) {
        alertData.synced = true;
        console.log("Alerta subida a Firebase exitosamente");
      } else {
        console.log("Fallo al subir a Firebase, se guardará localmente");
      }

      // --- GUARDADO EN HISTORIAL LOCAL ---
      const existingAlerts = await AsyncStorage.getItem('alerts');
      const alerts = existingAlerts ? JSON.parse(existingAlerts) : [];
      alerts.push(alertData);
      await AsyncStorage.setItem('alerts', JSON.stringify(alerts));

      if (firebaseSuccess) {
        Alert.alert("¡ALERTA ENVIADA!", "Tu ubicación y alerta han sido enviadas a tus suscriptores.");
      } else {
        Alert.alert("Alerta Guardada", "Se guardó localmente (sin conexión a internet).");
      }

    } catch (e: any) {
      console.error(e);
      Alert.alert("Error", "Hubo un fallo: " + e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      
      {cameraPermission?.granted && (
        <CameraView 
          ref={cameraRef}
          style={styles.hiddenCamera}
          facing="back"
        />
      )}

      {isLoading ? (
        <ActivityIndicator size="large" color="#D32F2F" />
      ) : (
        <TouchableOpacity 
          style={styles.alertButton} 
          onPress={handlePanicButton}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>ENVIAR ALERTA</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  hiddenCamera: {
    position: 'absolute',
    width: 1, 
    height: 1,
    opacity: 0, 
    zIndex: -1,
  },
  alertButton: {
    backgroundColor: '#D32F2F',
    width: 260,
    height: 260,
    borderRadius: 130,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 12,
  },
  buttonText: {
    color: 'white',
    fontSize: 26,
    fontWeight: 'bold',
  },
});