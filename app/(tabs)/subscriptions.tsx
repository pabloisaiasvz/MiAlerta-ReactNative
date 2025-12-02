import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/hooks/use-translation';
import { getMultipleUsersDataByHashes } from '@/services/firebase-service';
import { UserData } from '@/types';


export default function SubscriptionsScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme];
    const { themeMode, setThemeMode, isDark } = useTheme();

    const { t } = useTranslation();
    const { userData, subscribe, unsubscribe, refreshUserData } = useAuth(); 
    
    const [newHash, setNewHash] = useState('');
    const [loading, setLoading] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(true);
    
    const [subscribedUsersMap, setSubscribedUsersMap] = useState<Record<string, UserData>>({}); 

    const ALERT_RED = '#D32F2F';

    const inputBg = theme.background;

    const fetchSubscribedUsersData = useCallback(async (hashes: string[]) => {
        if (!hashes || hashes.length === 0) {
            setSubscribedUsersMap({});
            setIsDataLoading(false);
            return;
        }
        setIsDataLoading(true);
        const userMap = await getMultipleUsersDataByHashes(hashes);
        setSubscribedUsersMap(userMap);
        setIsDataLoading(false);
    }, []); 

    useFocusEffect(
        useCallback(() => {
            refreshUserData();
            return () => {
                setIsDataLoading(false); 
            };
        }, []) 
    );

    useEffect(() => {
        if (userData?.subscriptions) {
            fetchSubscribedUsersData(userData.subscriptions);
        } else {
            setSubscribedUsersMap({});
            setIsDataLoading(false);
        }
    }, [userData?.subscriptions, fetchSubscribedUsersData]); 

    const handleCopyHash = async () => {
        if (userData?.hash) {
            await Clipboard.setStringAsync(userData.hash);
            Alert.alert(t('copied') || 'Copiado', t('hashCopied') || 'Hash copiado al portapapeles.');
        }
    };

    const handleSubscribe = async () => {
        if (!newHash.trim()) {
            Alert.alert(t('error') || 'Error', t('fillAllFields') || 'El hash no puede estar vacío.');
            return;
        }

        setLoading(true);
        const result = await subscribe(newHash.trim());
        setLoading(false);

        if (result.success) {
            Alert.alert(t('success') || 'Éxito', result.message);
            setNewHash('');
        } else {
            Alert.alert(t('error') || 'Error', result.message);
        }
    };

    const handleUnsubscribe = async (hash: string) => {
        const displayHash = subscribedUsersMap[hash]?.email || hash; 

        Alert.alert(
            t('unsubscribe') || 'Dejar de seguir',
            `${t('confirmUnsubscribe') || '¿Quieres eliminar la suscripción a'} ${displayHash}?`,
            [
                { text: t('cancel') || 'Cancelar', style: 'cancel' },
                {
                    text: t('ok') || 'Aceptar',
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        const result = await unsubscribe(hash);
                        setLoading(false);
                        
                        if (result.success) {
                            Alert.alert(t('success') || 'Éxito', result.message);
                        } else {
                            Alert.alert(t('error') || 'Error', result.message);
                        }
                    },
                },
            ]
        );
    };

    const handleThemeToggle = (value: boolean) => {
        setThemeMode(value ? 'dark' : 'light');
    };

    // --- RENDERIZADO DEL ITEM DE SUSCRIPCIÓN ---
    const renderSubscriptionItem = ({ item: hash }: { item: string }) => {
        const user = subscribedUsersMap[hash];
        const displayHash = user?.email || hash;
        
        const cardBackgroundColor = isDark ? theme.tabIconDefault : '#fff'; 

        return (
            <View style={[styles.subscriptionCard, { backgroundColor: cardBackgroundColor, borderColor: theme.icon }]}>
                <View style={styles.subscriptionInfo}>
                    <Ionicons name="person-circle-outline" size={32} color={theme.tint} />
                    <Text style={[styles.subscriptionHash, { color: theme.text }]}>{displayHash}</Text>
                </View>
                <TouchableOpacity onPress={() => handleUnsubscribe(hash)} style={styles.deleteButton}>
                    <Ionicons name="trash-outline" size={22} color={ALERT_RED} />
                </TouchableOpacity>
            </View>
        );
    };
    // ---------------------------------------------


    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
                {t('mySubscriptions')}
            </Text>
            <View style={[styles.divider, { backgroundColor: theme.tint }]} />

            {/* Mi Hash */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('myHash')}</Text>
                <TouchableOpacity
                    style={[
                        styles.hashContainer, 
                        { 
                            backgroundColor: isDark ? '#2C2C2E' : theme.tint + '20',
                            borderColor: theme.tint 
                        }
                    ]}
                    onPress={handleCopyHash}
                >
                    <Text style={[styles.hashText, { color: theme.tint }]}>{userData?.hash}</Text>
                    <Ionicons name="copy-outline" size={20} color={theme.tint} />
                </TouchableOpacity>
                <Text style={[styles.helpText, { color: theme.icon }]}>{t('shareHash')}</Text>
            </View>

            {/* Agregar Suscripción */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    {t('addSubscription')}
                </Text>
                <View style={styles.inputRow}>
                    <TextInput
                        style={[
                            styles.input, 
                            { 
                                backgroundColor: inputBg, 
                                borderColor: theme.icon, 
                                color: theme.text 
                            }
                        ]}
                        placeholder={t('enterHash')}
                        placeholderTextColor={theme.icon}
                        value={newHash}
                        onChangeText={setNewHash}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    
                    <TouchableOpacity
                        style={[styles.addButton, { backgroundColor: theme.tint }]}
                        onPress={handleSubscribe}
                        disabled={loading || !newHash.trim()}
                    >
                        {loading ? (
                            <ActivityIndicator color={isDark ? '#000' : '#fff'} />
                        ) : (
                            <Ionicons name="add" size={30} color={isDark ? '#000' : '#fff'} />
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Lista de Suscripciones */}
            <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 20, paddingHorizontal: 16 }]}>
                {t('subscriptions')}
            </Text>

            {isDataLoading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={theme.tint} />
                    <Text style={[styles.helpText, { color: theme.icon, marginTop: 10 }]}>Cargando nombres de usuarios...</Text>
                </View>
            ) : userData?.subscriptions && userData.subscriptions.length > 0 ? (
                <FlatList
                    data={userData.subscriptions}
                    keyExtractor={(item) => item}
                    renderItem={renderSubscriptionItem}
                    contentContainerStyle={styles.listContent}
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="people-outline" size={64} color={theme.icon} />
                    <Text style={[styles.emptyText, { color: theme.icon }]}>{t('noSubscriptions')}</Text>
                    <Text style={[styles.emptySubtext, { color: theme.icon }]}>{t('subscribeToOthers')}</Text>
                </View>
            )}
        </View>
    );
}

const ALERT_RED = '#D32F2F';

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 50 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', paddingHorizontal: 16 },
    divider: { height: 2, marginHorizontal: 16, marginVertical: 10 },
    section: { paddingHorizontal: 16, marginBottom: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 10 },
    hashContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 12,
        borderWidth: 2,
    },
    hashText: { fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
    helpText: { fontSize: 12, marginTop: 8, textAlign: 'center' },
    inputRow: { flexDirection: 'row', gap: 10 },
    input: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
    },
    addButton: {
        width: 54, 
        height: 54, 
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: { paddingHorizontal: 16, paddingBottom: 20 },
    subscriptionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    subscriptionInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    subscriptionHash: { fontSize: 16, fontWeight: '500', fontFamily: 'monospace' },
    deleteButton: { padding: 5 },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
    emptyText: { fontSize: 18, fontWeight: '600', marginTop: 16 },
    emptySubtext: { fontSize: 14, marginTop: 8, textAlign: 'center', paddingHorizontal: 40 },
});