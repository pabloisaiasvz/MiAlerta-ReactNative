import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/hooks/use-translation';

export interface AlertData {
  id: string;
  date: string;
  latitude: number;
  longitude: number;
  photoPath: string;
  comment?: string;
}

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const { t } = useTranslation();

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
      style={[styles.card, { backgroundColor: theme.background, borderColor: theme.icon }]}
      onPress={() => router.push(`/alert/${item.id}`)}
    >
      <Image source={{ uri: item.photoPath }} style={styles.cardImage} />
      
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>{t('alert')} #{item.id.slice(-4)}</Text> 
        <Text style={[styles.cardDate, { color: theme.icon }]}>{item.date}</Text>
        <Text style={[styles.cardLocation, { color: theme.icon }]} numberOfLines={1}>
           Lat: {item.latitude.toFixed(4)}, Lon: {item.longitude.toFixed(4)}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={24} color={theme.icon} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>{t('myAlerts')}</Text>
      <View style={[styles.divider, { backgroundColor: theme.tint }]} />

      {loading ? (
        <ActivityIndicator size="large" color={theme.tint} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: theme.icon }]}>{t('noAlerts')}</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    paddingTop: 10 
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    paddingHorizontal: 16 
  },
  divider: { 
    height: 2, 
    marginHorizontal: 16, 
    marginVertical: 10 
  },
  listContent: { 
    padding: 16 
  },
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
  },
  cardImage: { 
    width: 60, 
    height: 60, 
    borderRadius: 8, 
    backgroundColor: '#ddd' 
  },
  cardContent: { 
    flex: 1, 
    marginLeft: 12 
  },
  cardTitle: { 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  cardDate: { 
    fontSize: 14, 
    marginTop: 2 
  },
  cardLocation: { 
    fontSize: 12, 
    marginTop: 2 
  },
  emptyText: { 
    textAlign: 'center', 
    marginTop: 20 
  },
});