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

// Importamos el hook para usar la lógica de Firebase
import { useAuth } from '@/contexts/auth-context';

export default function SettingsScreen() {
  const router = useRouter();
  
  // Obtenemos los datos reales y funciones del contexto
  const { userData, logout, subscribe, unsubscribe } = useAuth();

  const [otherHash, setOtherHash] = useState('');
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [language, setLanguage] = useState('Español');
  const [loading, setLoading] = useState(false);
  const [showSubscriptionsModal, setShowSubscriptionsModal] = useState(false);

  // Usamos el hash real de Firebase o mostramos cargando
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
      // Llamamos a la función real de Firebase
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
            // El _layout se encargará de redirigir al Login
          },
        },
      ]
    );
  };

  // Renderizado de cada ítem en la lista de suscripciones
  const renderSubscriptionItem = ({ item }: { item: string }) => (
    <View style={styles.subscriptionItem}>
      <View style={styles.subscriptionInfo}>
        <Ionicons name="person-circle-outline" size={30} color="#555" />
        <Text style={styles.subscriptionHash}>{item}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleUnsubscribe(item)}
      >
        <Ionicons name="trash-outline" size={20} color="#D32F2F" />
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: 'Configuración', headerTintColor: '#333' }} />

      {/* Info del Usuario */}
      <View style={styles.userInfoContainer}>
        <Ionicons name="person-circle" size={60} color="#D32F2F" />
        <Text style={styles.userEmail}>{userData?.email}</Text>
        <Text style={styles.userLabel}>Cuenta Activa</Text>
      </View>

      <Text style={styles.sectionTitle}>Tu Hash de Identificación</Text>
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.hashText}>{userHash}</Text>
          <TouchableOpacity onPress={copyToClipboard} style={styles.iconButton}>
            <Ionicons name="copy-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.helperText}>Comparte este código para que te sigan.</Text>
      </View>

      <Text style={styles.sectionTitle}>Suscribirse a Alertas</Text>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Pegar Hash aquí</Text>
        <TextInput
          style={styles.input}
          value={otherHash}
          onChangeText={setOtherHash}
          placeholder="Ej: abc1-def2-ghi3"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[styles.primaryButton, loading && styles.disabledButton]}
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
        style={styles.secondaryButton}
        onPress={() => setShowSubscriptionsModal(true)}
      >
        <Ionicons name="list-outline" size={20} color="#333" style={{ marginRight: 8 }} />
        <Text style={styles.secondaryButtonText}>
          Ver mis suscripciones ({subscriptions.length})
        </Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      <View style={styles.rowOption}>
        <Text style={styles.optionText}>Tema Oscuro</Text>
        <Switch
          value={isDarkTheme}
          onValueChange={setIsDarkTheme}
          trackColor={{ false: '#767577', true: '#D32F2F' }}
        />
      </View>

      <View style={styles.rowOption}>
        <Text style={styles.optionText}>Idioma</Text>
        <TouchableOpacity onPress={() => setLanguage(language === 'Español' ? 'English' : 'Español')}>
          <Text style={{ color: '#D32F2F', fontWeight: 'bold' }}>{language}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>CERRAR SESIÓN</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />

      {/* Modal para ver suscripciones */}
      <Modal
        visible={showSubscriptionsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSubscriptionsModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Suscripciones Activas</Text>
            <TouchableOpacity onPress={() => setShowSubscriptionsModal(false)}>
              <Ionicons name="close" size={28} color="#333" />
            </TouchableOpacity>
          </View>

          {subscriptions.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={50} color="#ccc" />
              <Text style={styles.emptyText}>No sigues a nadie aún.</Text>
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
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  userInfoContainer: { alignItems: 'center', marginBottom: 10, backgroundColor: '#fff', padding: 16, borderRadius: 12 },
  userEmail: { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 8 },
  userLabel: { fontSize: 12, color: '#666' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#D32F2F', marginTop: 20, marginBottom: 10 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, elevation: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hashText: { fontSize: 18, color: '#333', fontWeight: 'bold', fontFamily: 'monospace' },
  iconButton: { backgroundColor: '#D32F2F', padding: 8, borderRadius: 8 },
  helperText: { fontSize: 12, color: '#888', marginTop: 8, fontStyle: 'italic' },
  inputContainer: { backgroundColor: 'white', padding: 16, borderRadius: 12, elevation: 2 },
  label: { color: '#666', marginBottom: 5, fontSize: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 12, backgroundColor: '#f9f9f9' },
  primaryButton: { backgroundColor: '#D32F2F', padding: 14, borderRadius: 8, alignItems: 'center' },
  disabledButton: { backgroundColor: '#E57373' },
  primaryButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  secondaryButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#ccc', padding: 14, borderRadius: 8, marginTop: 16, backgroundColor: 'white' },
  secondaryButtonText: { color: '#333', fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#ddd', marginVertical: 24 },
  rowOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, backgroundColor: '#fff', paddingHorizontal: 10, borderRadius: 8, marginBottom: 8 },
  optionText: { fontSize: 16 },
  logoutButton: { marginTop: 10, padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#D32F2F', alignItems: 'center', backgroundColor: '#fff' },
  logoutText: { color: '#D32F2F', fontWeight: 'bold', fontSize: 16 },
  // Estilos del Modal
  modalContainer: { flex: 1, backgroundColor: '#f5f5f5' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  subscriptionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 10 },
  subscriptionInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  subscriptionHash: { fontSize: 16, fontWeight: '500' },
  deleteButton: { padding: 8 },
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#888', fontSize: 16, marginTop: 10 },
});