import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function SettingsScreen() {
  const router = useRouter();
  
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const { themeMode, setThemeMode, isDark } = useTheme();
  
  const { userData, logout, subscribe, unsubscribe } = useAuth();

  const [otherHash, setOtherHash] = useState('');
  const [language, setLanguage] = useState('Español');
  const [loading, setLoading] = useState(false);
  const [showSubscriptionsModal, setShowSubscriptionsModal] = useState(false);

  const userHash = userData?.hash || 'Cargando...';
  const subscriptions = userData?.subscriptions || [];

  const copyToClipboard = async () => {
    if (userHash) {
      await Clipboard.setStringAsync(userHash);
      Alert.alert('Copiado', 'Tu Hash ha sido copiado al portapapeles.');
    }
  };

  const handleSubscribe = async () => {
    if (!otherHash.trim()) {
      Alert.alert('Error', 'El hash no puede estar vacío');
      return;
    }

    setLoading(true);
    try {
      const result = await subscribe(otherHash.trim());
      
      if (result.success) {
        Alert.alert('Éxito', `Te has suscrito a las alertas de: ${otherHash}`);
        setOtherHash('');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async (hash: string) => {
    Alert.alert(
      'Dejar de seguir',
      `¿Quieres eliminar la suscripción a ${hash}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const result = await unsubscribe(hash);
            if (result.success) {
              Alert.alert('Éxito', 'Suscripción eliminada');
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleThemeToggle = (value: boolean) => {
    setThemeMode(value ? 'dark' : 'light');
  };

  const renderSubscriptionItem = ({ item }: { item: string }) => (
    <View style={[styles.subscriptionItem, { backgroundColor: theme.background, borderColor: theme.icon }]}>
      <View style={styles.subscriptionInfo}>
        <Ionicons name="person-circle-outline" size={30} color={theme.icon} />
        <Text style={[styles.subscriptionHash, { color: theme.text }]}>{item}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleUnsubscribe(item)}
      >
        <Ionicons name="trash-outline" size={20} color={theme.tint} />
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen 
        options={{ 
          title: 'Configuración',
          headerTintColor: theme.text,
          headerStyle: { backgroundColor: theme.background }
        }} 
      />

      <View style={[styles.userInfoContainer, { backgroundColor: theme.background, borderColor: theme.icon }]}>
        <Ionicons name="person-circle" size={60} color={theme.tint} />
        <Text style={[styles.userEmail, { color: theme.text }]}>{userData?.email}</Text>
        <Text style={[styles.userLabel, { color: theme.icon }]}>Cuenta Activa</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.tint }]}>Tu Hash de Identificación</Text>
      <View style={[styles.card, { backgroundColor: theme.background, borderColor: theme.icon }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.hashText, { color: theme.text }]}>{userHash}</Text>
          <TouchableOpacity onPress={copyToClipboard} style={[styles.iconButton, { backgroundColor: theme.tint }]}>
            <Ionicons name="copy-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={[styles.helperText, { color: theme.icon }]}>Comparte este código para que te sigan.</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.tint }]}>Suscribirse a Alertas</Text>
      <View style={[styles.inputContainer, { backgroundColor: theme.background, borderColor: theme.icon }]}>
        <Text style={[styles.label, { color: theme.icon }]}>Pegar Hash aquí</Text>
        <TextInput
          style={[
            styles.input,
            { 
              borderColor: theme.icon,
              color: theme.text,
              backgroundColor: theme.background
            }
          ]}
          value={otherHash}
          onChangeText={setOtherHash}
          placeholder="Ej: abc1-def2-ghi3"
          placeholderTextColor={theme.icon}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: theme.tint }, loading && styles.disabledButton]}
          onPress={handleSubscribe}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>SUSCRIBIRSE</Text>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.secondaryButton, { backgroundColor: theme.background, borderColor: theme.icon }]}
        onPress={() => setShowSubscriptionsModal(true)}
      >
        <Ionicons name="list-outline" size={20} color={theme.text} style={{ marginRight: 8 }} />
        <Text style={[styles.secondaryButtonText, { color: theme.text }]}>
          Ver mis suscripciones ({subscriptions.length})
        </Text>
      </TouchableOpacity>

      <View style={[styles.divider, { backgroundColor: theme.icon }]} />

      <View style={[styles.rowOption, { backgroundColor: theme.background, borderColor: theme.icon }]}>
        <Text style={[styles.optionText, { color: theme.text }]}>Tema Oscuro</Text>
        <Switch
          value={isDark}
          onValueChange={handleThemeToggle}
          trackColor={{ false: theme.icon, true: theme.tint }}
          thumbColor="#fff"
        />
      </View>

      <View style={[styles.rowOption, { backgroundColor: theme.background, borderColor: theme.icon }]}>
        <Text style={[styles.optionText, { color: theme.text }]}>Idioma</Text>
        <TouchableOpacity onPress={() => setLanguage(language === 'Español' ? 'English' : 'Español')}>
          <Text style={{ color: theme.tint, fontWeight: 'bold' }}>{language}</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.icon }]} />

      <TouchableOpacity 
        style={[styles.logoutButton, { borderColor: theme.tint, backgroundColor: theme.background }]} 
        onPress={handleLogout}
      >
        <Text style={[styles.logoutText, { color: theme.tint }]}>CERRAR SESIÓN</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />

      <Modal
        visible={showSubscriptionsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSubscriptionsModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { backgroundColor: theme.background, borderBottomColor: theme.icon }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Suscripciones Activas</Text>
            <TouchableOpacity onPress={() => setShowSubscriptionsModal(false)}>
              <Ionicons name="close" size={28} color={theme.text} />
            </TouchableOpacity>
          </View>

          {subscriptions.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={50} color={theme.icon} />
              <Text style={[styles.emptyText, { color: theme.icon }]}>No sigues a nadie aún.</Text>
            </View>
          ) : (
            <FlatList
              data={subscriptions}
              renderItem={renderSubscriptionItem}
              keyExtractor={(item) => item}
              contentContainerStyle={{ padding: 16 }}
            />
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  userInfoContainer: { alignItems: 'center', marginBottom: 10, padding: 16, borderRadius: 12, borderWidth: 1 },
  userEmail: { fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  userLabel: { fontSize: 12 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  card: { borderRadius: 12, padding: 16, elevation: 2, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hashText: { fontSize: 18, fontWeight: 'bold', fontFamily: 'monospace' },
  iconButton: { padding: 8, borderRadius: 8 },
  helperText: { fontSize: 12, marginTop: 8, fontStyle: 'italic' },
  inputContainer: { padding: 16, borderRadius: 12, elevation: 2, borderWidth: 1 },
  label: { marginBottom: 5, fontSize: 12 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 12 },
  primaryButton: { padding: 14, borderRadius: 8, alignItems: 'center' },
  disabledButton: { opacity: 0.6 },
  primaryButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  secondaryButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 1, padding: 14, borderRadius: 8, marginTop: 16 },
  secondaryButtonText: { fontWeight: '500' },
  divider: { height: 1, marginVertical: 24 },
  rowOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8, marginBottom: 8, borderWidth: 1 },
  optionText: { fontSize: 16 },
  logoutButton: { marginTop: 10, padding: 15, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  logoutText: { fontWeight: 'bold', fontSize: 16 },
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  subscriptionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1 },
  subscriptionInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  subscriptionHash: { fontSize: 16, fontWeight: '500' },
  deleteButton: { padding: 8 },
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, marginTop: 10 },
});