import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AlertData } from '../(tabs)/history';

export default function AlertDetailScreen() {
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
    try {
      const storedAlerts = await AsyncStorage.getItem('alerts');
      if (storedAlerts) {
        const alerts: AlertData[] = JSON.parse(storedAlerts);
        const found = alerts.find(a => a.id === id);
        if (found) {
          setAlertData(found);
          setComment(found.comment || "");
          fetchAddress(found.latitude, found.longitude);
        }
      }
    } catch (e) {
      console.error(e);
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
    try {
      const storedAlerts = await AsyncStorage.getItem('alerts');
      if (storedAlerts && alertData) {
        let alerts: AlertData[] = JSON.parse(storedAlerts);
        alerts = alerts.map(a => 
          a.id === alertData.id ? { ...a, comment: comment } : a
        );
        
        await AsyncStorage.setItem('alerts', JSON.stringify(alerts));
        setIsEditing(false);
        Alert.alert("Éxito", "Comentario guardado");
      }
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar");
    }
  };

  if (!alertData) return <ActivityIndicator style={{marginTop: 50}} size="large" color="red" />;

  const mapUrl = `https://static-maps.yandex.ru/1.x/?ll=${alertData.longitude},${alertData.latitude}&size=600,300&z=15&l=map&pt=${alertData.longitude},${alertData.latitude},pm2rdm&lang=es_ES`;

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: 'Detalle de Alerta', headerTintColor: '#D32F2F' }} />

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Fecha: {alertData.date}</Text>
        <Text style={styles.addressText}>📍 {address}</Text>
      </View>

      <Text style={styles.label}>Mapa del incidente</Text>
      <View style={styles.mapContainer}>
        <Image source={{ uri: mapUrl }} style={styles.mapImage} resizeMode="cover" />
      </View>

      <Text style={styles.label}>Foto registrada</Text>
      <Image source={{ uri: alertData.photoPath }} style={styles.photo} />

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Comentarios</Text>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
             <Ionicons name="create-outline" size={24} color="#D32F2F" />
          </TouchableOpacity>
        </View>

        {isEditing ? (
          <View>
            <TextInput 
              style={styles.input}
              value={comment}
              onChangeText={setComment}
              placeholder="Escribe una nota..."
              multiline
            />
            <TouchableOpacity style={styles.saveButton} onPress={saveComment}>
              <Text style={styles.saveButtonText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.commentText}>
            {comment || "Sin comentarios aún."}
          </Text>
        )}
      </View>

      <View style={{height: 40}} /> 
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  addressText: { marginTop: 5, color: '#666' },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#444' },
  mapContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    height: 200,
    marginBottom: 20,
    elevation: 3,
  },
  mapImage: { width: '100%', height: '100%' },
  photo: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 20,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    minHeight: 60,
    backgroundColor: '#fafafa',
  },
  saveButton: {
    backgroundColor: '#D32F2F',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  saveButtonText: { color: 'white', fontWeight: 'bold' },
  commentText: { marginTop: 10, color: '#555', fontStyle: 'italic' },
});