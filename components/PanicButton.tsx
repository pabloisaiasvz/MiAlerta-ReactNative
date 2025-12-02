import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/hooks/use-translation';
import { saveAlert } from '@/services/firebase-service';
import { AlertData } from '@/types';

export default function PanicButton() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const isDark = colorScheme === 'dark';
  const { t } = useTranslation();

  const [isLoading, setIsLoading] = useState(false);
  
  // Hooks de permisos
  const [locationPermission, requestLocationPermission] = Location.useForegroundPermissions();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  
  const { userData } = useAuth();
  const cameraRef = useRef<CameraView | null>(null);

  useEffect(() => {
    (async () => {
      // Pedimos permisos al montar el componente
      await requestLocationPermission();
      await requestCameraPermission();
    })();
  }, []);

  const handlePanicButton = async () => {
    console.log("🔴 Botón de pánico presionado");

    // 1. Verificar autenticación
    if (!userData?.hash) {
      Alert.alert(t('error'), t('notAuthenticated'));
      return;
    }

    if (Platform.OS !== 'web') {
      if (!locationPermission?.granted || !cameraPermission?.granted) {
        Alert.alert(t('permissionsRequired'), t('permissionsMessage'));
        return;
      }
    }

    setIsLoading(true);

    try {
      const locationTask = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High, 
        timeout: 10000, 
        maximumAge: 1000, 
      });

      console.log("📍 Ubicación obtenida");

      let photoPath = '';
      
      try {
        
        if (Platform.OS !== 'web' && cameraRef.current) { 
           const photoData = await cameraRef.current.takePictureAsync({
             quality: 0.5,
             base64: false,
             skipProcessing: true,
           });
          
           if (photoData?.uri) {
             const fileName = `alert_${Date.now()}.jpg`;
             const newPath = FileSystem.documentDirectory + fileName; 
             await FileSystem.moveAsync({
               from: photoData.uri,
               to: newPath
             });
             photoPath = newPath;
           }
        }
      } catch (cameraError) {
        console.warn("⚠️ No se pudo tomar foto (esperado en web/cámara inactiva):", cameraError);
      }

      // 5. Preparar datos de la alerta
      const timestamp = Date.now();
      const dateStr = new Date(timestamp).toLocaleString();
      
      const alertData: AlertData = {
        id: timestamp.toString(),
        userHash: userData.hash,
        timestamp: timestamp,
        date: dateStr,
        latitude: locationTask.coords.latitude,
        longitude: locationTask.coords.longitude,
        photoPath: photoPath || '',
        synced: false 
      };

      // 6. Guardar en Firebase
      const firebaseSuccess = await saveAlert(alertData);

      // 7. Guardar Localmente (Respaldo)
      
      if (firebaseSuccess) {
        alertData.synced = true;
        console.log("✅ Alerta subida a Firebase");
      } else {
        console.log("⚠️ Falló Firebase, guardando local");
      }

      try {
        const existingAlerts = await AsyncStorage.getItem('alerts');
        const alerts = existingAlerts ? JSON.parse(existingAlerts) : [];
        alerts.push(alertData);
        await AsyncStorage.setItem('alerts', JSON.stringify(alerts));
      } catch (storageError) {
        console.error("Error storage local:", storageError);
      }

      if (firebaseSuccess) {
        Alert.alert(t('alertSent'), t('alertSentMessage'));
      } else {
        Alert.alert(t('alertSaved'), t('alertSavedOffline'));
      }

    } catch (e: any) {
      console.error("❌ Error CRÍTICO enviando alerta:", e);
      Alert.alert(t('error'), e.message || "Error desconocido");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* Cámara Oculta: NO renderizar en Web para evitar conflictos */}
      {Platform.OS !== 'web' && cameraPermission?.granted && (
        <CameraView 
          ref={cameraRef}
          style={styles.hiddenCamera}
          facing="back"
        />
      )}

      {isLoading ? (
        <ActivityIndicator size="large" color={theme.tint} />
      ) : (
        <TouchableOpacity 
          style={[
            styles.alertButton, 
            { 
              backgroundColor: theme.tint,
              borderWidth: isDark ? 1 : 0,
              borderColor: '#ccc'
            }
          ]} 
          onPress={handlePanicButton}
          activeOpacity={0.7}
        >
          <Text style={[styles.buttonText, { color: isDark ? '#000' : '#fff' }]}>
            {t('sendAlert') || "ENVIAR"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 20,
  },
});