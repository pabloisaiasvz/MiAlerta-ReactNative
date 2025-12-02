import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/hooks/use-translation';
import { getSubscriptionAlertsWithUserData } from '@/services/firebase-service';
import { AlertData } from '@/types';

interface FeedAlertData extends AlertData {
    userName: string;
}

export default function FeedScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme];
    const { t } = useTranslation();
    const router = useRouter();

    const { userData } = useAuth();
    const [alerts, setAlerts] = useState<FeedAlertData[]>([]);
    const [loading, setLoading] = useState(true);
    // Estado para guardar las direcciones resueltas
    const [addressMap, setAddressMap] = useState<Record<string, string>>({}); 

    useFocusEffect(
        useCallback(() => {
            loadFeed();
        }, [userData?.subscriptions])
    );

    const loadFeed = async () => {
        if (!userData?.subscriptions || userData.subscriptions.length === 0) {
            setAlerts([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const { alerts: fetchedAlerts, userMap } = await getSubscriptionAlertsWithUserData(userData.subscriptions);
            
            const alertsWithNames: FeedAlertData[] = fetchedAlerts.map(alert => ({
                ...alert,
                userName: userMap[alert.userHash]?.email || alert.userHash, 
            }));

            setAlerts(alertsWithNames);
            
            // Iniciar la geocodificación para todas las alertas
            alertsWithNames.forEach(alert => {
                fetchAddressForAlert(alert.id, alert.latitude, alert.longitude);
            });

        } catch (error) {
            console.error('Error loading feed:', error);
        } finally {
            setLoading(false);
        }
    };
    
    // Función para obtener la dirección de una alerta
    const fetchAddressForAlert = async (id: string, lat: number, lon: number) => {
        try {
            const result = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
            if (result.length > 0) {
                const addr = result[0];
                const addressString = `${addr.street || ''} ${addr.streetNumber || ''}, ${addr.city || ''}`.trim();
                setAddressMap(prev => ({ ...prev, [id]: addressString || "Ubicación desconocida" }));
            } else {
                setAddressMap(prev => ({ ...prev, [id]: "Dirección no encontrada" }));
            }
        } catch (e) {
            setAddressMap(prev => ({ ...prev, [id]: "Error de geocodificación" }));
        }
    };


    const handlePressAlert = (alertId: string) => {
        router.push(`/alert/${alertId}`);
    };

    const renderAlert = ({ item }: { item: FeedAlertData }) => {
        const address = addressMap[item.id];
        const locationText = address || `${item.latitude.toFixed(6)}, ${item.longitude.toFixed(6)}`;
        const isAddressLoading = !address;

        return (
            <TouchableOpacity 
                style={[styles.alertCard, { backgroundColor: theme.background, borderColor: theme.icon }]}
                onPress={() => handlePressAlert(item.id)}
                activeOpacity={0.8}
            >
                <View style={styles.alertHeader}>
                    <View style={[styles.avatar, { backgroundColor: theme.tint + '20' }]}>
                        <Ionicons name="person" size={20} color={theme.tint} />
                    </View>
                    <View style={styles.alertHeaderText}>
                        <Text style={[styles.userHash, { color: theme.text }]}>{item.userName}</Text> 
                        <Text style={[styles.alertDate, { color: theme.icon }]}>{item.date}</Text>
                    </View>
                </View>

                {item.photoPath && (
                    <Image source={{ uri: item.photoPath }} style={styles.alertImage} />
                )}

                <View style={styles.alertFooter}>
                    <View style={styles.locationRow}>
                        <Ionicons name="location" size={16} color={theme.tint} />
                        <Text style={[styles.locationText, { color: theme.text, fontStyle: isAddressLoading ? 'italic' : 'normal' }]}>
                            {isAddressLoading ? 'Cargando ubicación...' : locationText}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={[styles.centerContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.tint} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>{t('alertsFeed')}</Text>
            <View style={[styles.divider, { backgroundColor: theme.tint }]} />

            {alerts.length > 0 ? (
                <FlatList
                    data={alerts}
                    keyExtractor={(item) => item.id}
                    renderItem={renderAlert}
                    contentContainerStyle={styles.listContent}
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="notifications-off-outline" size={64} color={theme.icon} />
                    <Text style={[styles.emptyText, { color: theme.icon }]}>{t('noFeedAlerts')}</Text>
                    <Text style={[styles.emptySubtext, { color: theme.icon }]}>{t('subscribeToSeeAlerts')}</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 10 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', paddingHorizontal: 16 },
    divider: { height: 2, marginHorizontal: 16, marginVertical: 10 },
    listContent: { padding: 16 },
    alertCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    alertHeaderText: { marginLeft: 12, flex: 1 },
    userHash: { fontSize: 16, fontWeight: '600' },
    alertDate: { fontSize: 12, marginTop: 2 },
    alertImage: { width: '100%', height: 200, borderRadius: 8, backgroundColor: '#ddd', marginBottom: 12 },
    alertFooter: { gap: 8 },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    locationText: { fontSize: 14, flex: 1 },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
    emptyText: { fontSize: 18, fontWeight: '600', marginTop: 16 },
    emptySubtext: { fontSize: 14, marginTop: 8, textAlign: 'center', paddingHorizontal: 40 },
});