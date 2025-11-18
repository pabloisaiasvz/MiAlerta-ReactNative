import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface AlertData {
  id: string;
  date: string;
  latitude: number;
  longitude: number;
  photoPath: string;
  comment?: string;
}

export default function HistoryScreen() {
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      loadAlerts();
    }, [])
  );

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const storedAlerts = await AsyncStorage.getItem('alerts');
      if (storedAlerts) {
        const parsedAlerts = JSON.parse(storedAlerts);
        setAlerts(parsedAlerts.reverse());
      }
    } catch (error) {
      console.error("Error cargando historial:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: AlertData }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => router.push(`/alert/${item.id}`)}
    >
      <Image source={{ uri: item.photoPath }} style={styles.cardImage} />
      
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>Alerta #{item.id.slice(-4)}</Text> 
        <Text style={styles.cardDate}>{item.date}</Text>
        <Text style={styles.cardLocation} numberOfLines={1}>
           Lat: {item.latitude.toFixed(4)}, Lon: {item.longitude.toFixed(4)}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={24} color="#666" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Mis Alertas</Text>
      <View style={styles.divider} />

      {loading ? (
        <ActivityIndicator size="large" color="#D32F2F" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No hay alertas registradas.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 50 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', paddingHorizontal: 16 },
  divider: { height: 2, backgroundColor: '#D32F2F', marginHorizontal: 16, marginVertical: 10 },
  listContent: { padding: 16 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImage: { width: 60, height: 60, borderRadius: 8, backgroundColor: '#ddd' },
  cardContent: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardDate: { fontSize: 14, color: '#666', marginTop: 2 },
  cardLocation: { fontSize: 12, color: '#888', marginTop: 2 },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#888' },
});