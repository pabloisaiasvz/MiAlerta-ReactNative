import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getAlertByIdFromFirebase } from '@/services/firebase-service';
import { AlertData } from '../(tabs)/history';

export default function AlertDetailScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const { userData } = useAuth();

  const { id } = useLocalSearchParams();
  const [alertData, setAlertData] = useState<AlertData | null>(null);
  const [address, setAddress] = useState("Buscando dirección...");
  const [comment, setComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadAlertData();
  }, [id]);

  const loadAlertData = async () => {
    let foundAlert: AlertData | null = null;
    
    try {
      // Intenta buscar la alerta primero localmente (Alertas Propias)
      const storedAlerts = await AsyncStorage.getItem('alerts');
      if (storedAlerts) {
        const alerts: AlertData[] = JSON.parse(storedAlerts);
        foundAlert = alerts.find(a => a.id === id) || null;
      }
      
      // Si no se encuentra localmente, busca en Firebase (Alertas Suscritas)
      if (!foundAlert) {
        foundAlert = await getAlertByIdFromFirebase(id as string); 
      }

      // Procesar resultado
      if (foundAlert) {
        setAlertData(foundAlert);
        setComment(foundAlert.comment || "");
        fetchAddress(foundAlert.latitude, foundAlert.longitude);
      } else {
        setAlertData(null); 
        Alert.alert("Error", "Alerta no encontrada en la base de datos.");
      }

    } catch (e) {
      console.error("Error al cargar datos de alerta:", e);
      setAlertData(null);
    }
  };

  const fetchAddress = async (lat: number, lon: number) => {
    try {
      const result = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
      if (result.length > 0) {
        const addr = result[0];
        setAddress(`${addr.street || ''} ${addr.streetNumber || ''}, ${addr.city || ''}`);
      } else {
        setAddress("Dirección no encontrada");
      }
    } catch (e) {
      setAddress("Error obteniendo dirección");
    }
  };

  const saveComment = async () => {
    // Solo permitir edición si es una alerta propia (local)
    const isOwnAlert = alertData?.userHash === userData?.hash;

    if (!isOwnAlert) {
        Alert.alert("Permiso Denegado", "Solo puedes añadir o modificar comentarios en tus propias alertas guardadas localmente.");
        setIsEditing(false);
        return;
    }

    try {
      const storedAlerts = await AsyncStorage.getItem('alerts');
      if (storedAlerts && alertData) {
        let alerts: AlertData[] = JSON.parse(storedAlerts);
        // Actualizar la alerta con el nuevo comentario
        alerts = alerts.map(a => 
          a.id === alertData.id ? { ...a, comment: comment } : a
        );
        
        await AsyncStorage.setItem('alerts', JSON.stringify(alerts));
        // Actualizar el estado local para reflejar el cambio inmediatamente
        setAlertData(prev => prev ? {...prev, comment: comment} : null);
        setIsEditing(false);
        Alert.alert("Éxito", "Comentario guardado localmente.");
      }
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar el comentario.");
    }
  };


  if (!alertData) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  const canEditComment = alertData.userHash === userData?.hash; 
  
  const mapUrl = `https://static-maps.yandex.ru/1.x/?ll=${alertData.longitude},${alertData.latitude}&size=600,300&z=15&l=map&pt=${alertData.longitude},${alertData.latitude},pm2rdm&lang=es_ES`;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen 
        options={{ 
          title: 'Detalle de Alerta',
          headerTintColor: theme.text,
          headerStyle: { backgroundColor: theme.background }
        }} 
      />
      
      <View style={styles.mainHeader}>
        <Text style={[styles.detailTitle, { color: theme.text }]}>
            Alerta #{alertData.id.slice(-4)}
        </Text>
        <Text style={[styles.detailSubtitle, { color: theme.icon }]}>
            Detalle completo de la alerta
        </Text>
        <View style={[styles.detailDivider, { backgroundColor: theme.tint }]} />
      </View>


      <View style={[styles.card, { backgroundColor: theme.background, borderColor: theme.icon }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Fecha: {alertData.date}</Text>
        <Text style={[styles.addressText, { color: theme.icon }]}>📍 {address}</Text>
      </View>

      <Text style={[styles.label, { color: theme.text }]}>Mapa del incidente</Text>
      <View style={styles.mapContainer}>
        <Image source={{ uri: mapUrl }} style={styles.mapImage} resizeMode="cover" />
      </View>

      <Text style={[styles.label, { color: theme.text }]}>Foto registrada</Text>
      <Image source={{ uri: alertData.photoPath }} style={styles.photo} />

      <View style={[styles.card, { backgroundColor: theme.background, borderColor: theme.icon }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Comentarios</Text>
          
          {canEditComment && (
              <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
                <Ionicons name="create-outline" size={24} color={theme.tint} />
              </TouchableOpacity>
          )}
        </View>

        {isEditing ? (
          <View>
            <TextInput 
              style={[
                styles.input,
                { 
                  borderColor: theme.icon,
                  backgroundColor: theme.background,
                  color: theme.text
                }
              ]}
              value={comment}
              onChangeText={setComment}
              placeholder="Escribe una nota..."
              placeholderTextColor={theme.icon}
              multiline
            />
            <TouchableOpacity 
              style={[styles.saveButton, { backgroundColor: theme.tint }]} 
              onPress={saveComment}
            >
              <Text style={styles.saveButtonText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={[styles.commentText, { color: theme.icon }]}>
            {comment || "Sin comentarios aún."}
          </Text>
        )}
      </View>

      <View style={{height: 40}} /> 
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  addressText: {
    marginTop: 5,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  mapContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    height: 200,
    marginBottom: 20,
    elevation: 3,
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  photo: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 20,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    minHeight: 60,
  },
  saveButton: {
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  commentText: {
    marginTop: 10,
    fontStyle: 'italic',
  },
  mainHeader: {
    marginBottom: 20,
    marginTop: 10, 
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  detailSubtitle: {
    fontSize: 14,
    marginBottom: 10,
  },
  detailDivider: {
    height: 2,
    width: '100%',
    marginTop: 5,
  },
});