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

export default function SettingsScreen() {
  const router = useRouter();
  
  // 1. Obtener esquemas de color correctamente
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme];
  const isDark = colorScheme === 'dark';
  
  const { themeMode, setThemeMode } = useTheme();
  const { t, language, setLanguage } = useTranslation();
  const { userData, logout, subscribe, unsubscribe } = useAuth();

  const [otherHash, setOtherHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSubscriptionsModal, setShowSubscriptionsModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const userHash = userData?.hash || 'Cargando...';
  const subscriptions = userData?.subscriptions || [];

  const copyToClipboard = async () => {
    if (userHash) {
      await Clipboard.setStringAsync(userHash);
      Alert.alert(t('copied'), t('hashCopied'));
    }
  };

  const handleSubscribe = async () => {
    if (!otherHash.trim()) {
      Alert.alert(t('error'), 'El hash no puede estar vacío');
      return;
    }

    setLoading(true);
    try {
      const result = await subscribe(otherHash.trim());
      
      if (result.success) {
        Alert.alert(t('success'), `Te has suscrito a las alertas de: ${otherHash}`);
        setOtherHash('');
      } else {
        Alert.alert(t('error'), result.message);
      }
    } catch (error: any) {
      Alert.alert(t('error'), error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async (hash: string) => {
    Alert.alert(
      t('unsubscribe'),
      `¿Quieres eliminar la suscripción a ${hash}?`,
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            const result = await unsubscribe(hash);
            if (result.success) {
              Alert.alert(t('success'), 'Suscripción eliminada');
            } else {
              Alert.alert(t('error'), result.message);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      t('logout'),
      '¿Estás seguro que deseas salir?',
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('ok'),
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleThemeChange = async (mode: 'light' | 'dark') => {
    await setThemeMode(mode);
  };

  const handleLanguageSelect = async (lang: 'es' | 'en') => {
    await setLanguage(lang);
    setShowLanguageModal(false);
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
        <Ionicons name="trash-outline" size={20} color="#D32F2F" />
      </TouchableOpacity>
    </View>
  );

  // --- ESTILOS DINÁMICOS ---
  const cardBackgroundColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const inputBackgroundColor = isDark ? '#2C2C2E' : '#F9F9F9';

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen 
        options={{ 
          title: t('settings'),
          headerTintColor: theme.text,
          headerStyle: { backgroundColor: theme.background }
        }} 
      />

      {/* Información del Usuario */}
      <View style={[styles.userInfoContainer, { backgroundColor: cardBackgroundColor, borderColor: theme.icon }]}>
        <Ionicons name="person-circle" size={60} color={theme.text} />
        <Text style={[styles.userEmail, { color: theme.text }]}>{userData?.email}</Text>
        <Text style={[styles.userLabel, { color: theme.icon }]}>{t('account')}</Text>
      </View>

      {/* Hash de Identificación */}
      <Text style={[styles.sectionTitle, { color: theme.tint }]}>{t('myHash')}</Text>
      <View style={[styles.card, { backgroundColor: cardBackgroundColor, borderColor: theme.icon }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.hashText, { color: theme.text }]}>{userHash}</Text>
          
          <TouchableOpacity 
            onPress={copyToClipboard} 
            style={[styles.iconButton, { backgroundColor: theme.tint }]}
          >
            {/* Si es modo oscuro, el tinte es blanco, así que el icono debe ser oscuro para verse */}
            <Ionicons name="copy-outline" size={20} color={isDark ? '#000' : '#fff'} />
          </TouchableOpacity>
        </View>
        <Text style={[styles.helperText, { color: theme.icon }]}>{t('shareHash')}</Text>
      </View>

      {/* Suscribirse a Alertas */}
      <Text style={[styles.sectionTitle, { color: theme.tint }]}>{t('addSubscription')}</Text>
      <View style={[styles.inputContainer, { backgroundColor: cardBackgroundColor, borderColor: theme.icon }]}>
        <Text style={[styles.label, { color: theme.icon }]}>{t('enterHash')}</Text>
        
        <TextInput
          style={[
            styles.input,
            { 
              borderColor: theme.icon,
              color: theme.text,
              backgroundColor: inputBackgroundColor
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
            <ActivityIndicator color={isDark ? '#000' : '#fff'} />
          ) : (
            <Text style={[styles.primaryButtonText, { color: isDark ? '#000' : '#fff' }]}>
                {t('subscribe').toUpperCase()}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Ver Suscripciones */}
      <TouchableOpacity
        style={[styles.secondaryButton, { backgroundColor: cardBackgroundColor, borderColor: theme.icon }]}
        onPress={() => setShowSubscriptionsModal(true)}
      >
        <Ionicons name="list-outline" size={20} color={theme.text} style={{ marginRight: 8 }} />
        <Text style={[styles.secondaryButtonText, { color: theme.text }]}>
          {t('mySubscriptions')} ({subscriptions.length})
        </Text>
      </TouchableOpacity>

      <View style={[styles.divider, { backgroundColor: theme.icon }]} />

      {/* IDIOMA */}
      <View style={styles.settingsSection}>
        <Text style={[styles.settingsSectionTitle, { color: theme.icon }]}>{t('language').toUpperCase()}</Text>
        
        <TouchableOpacity
          style={[styles.rowOption, { backgroundColor: cardBackgroundColor, borderColor: theme.tint }]}
          onPress={() => setShowLanguageModal(true)}
        >
          <View style={styles.optionLeft}>
            <Ionicons name="language-outline" size={24} color={theme.tint} />
            <View>
              <Text style={[styles.optionText, { color: theme.text, fontWeight: '600' }]}>
                {language === 'es' ? '🇪🇸 Español' : '🇺🇸 English'}
              </Text>
              <Text style={[styles.optionSubtext, { color: theme.icon }]}>
                {language === 'es' ? 'Toca para cambiar' : 'Tap to change'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={22} color={theme.tint} />
        </TouchableOpacity>
      </View>

      {/* TEMA */}
      <View style={styles.settingsSection}>
        <Text style={[styles.settingsSectionTitle, { color: theme.icon }]}>{t('theme').toUpperCase()}</Text>
        
        <View style={styles.themeGrid}>
          {/* Light */}
          <TouchableOpacity
            style={[
              styles.themeOption,
              { backgroundColor: cardBackgroundColor, borderColor: theme.icon },
              themeMode === 'light' && { borderColor: theme.tint, borderWidth: 2 },
            ]}
            onPress={() => handleThemeChange('light')}
          >
            <View style={[styles.themePreview, { backgroundColor: '#fff', borderColor: '#ddd' }]}>
              <Ionicons name="sunny" size={32} color="#FDB813" />
            </View>
            <Text style={[
              styles.themeLabel, 
              { color: theme.text },
              themeMode === 'light' && { fontWeight: 'bold', color: theme.tint }
            ]}>
              {t('light')}
            </Text>
            {themeMode === 'light' && (
              <Ionicons name="checkmark-circle" size={24} color={theme.tint} style={styles.themeCheck} />
            )}
          </TouchableOpacity>

          {/* Dark */}
          <TouchableOpacity
            style={[
              styles.themeOption,
              { backgroundColor: cardBackgroundColor, borderColor: theme.icon },
              themeMode === 'dark' && { borderColor: theme.tint, borderWidth: 2 },
            ]}
            onPress={() => handleThemeChange('dark')}
          >
            <View style={[styles.themePreview, { backgroundColor: '#1a1a1a', borderColor: '#333' }]}>
              <Ionicons name="moon" size={32} color="#7B68EE" />
            </View>
            <Text style={[
              styles.themeLabel, 
              { color: theme.text },
              themeMode === 'dark' && { fontWeight: 'bold', color: theme.tint }
            ]}>
              {t('dark')}
            </Text>
            {themeMode === 'dark' && (
              <Ionicons name="checkmark-circle" size={24} color={theme.tint} style={styles.themeCheck} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.icon }]} />

      {/* Cerrar Sesión */}
      <TouchableOpacity 
        style={[styles.logoutButton, { borderColor: '#D32F2F', backgroundColor: cardBackgroundColor }]} 
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={22} color="#D32F2F" />
        <Text style={[styles.logoutText, { color: '#D32F2F' }]}>{t('logout').toUpperCase()}</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />

      {/* MODAL DE SELECCIÓN DE IDIOMA */}
      <Modal
        visible={showLanguageModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.languageModal, { backgroundColor: cardBackgroundColor }]}>
            <Text style={[styles.languageModalTitle, { color: theme.text }]}>
              {language === 'es' ? 'Selecciona el idioma' : 'Select language'}
            </Text>
            
            <TouchableOpacity
              style={[
                styles.languageOption,
                { backgroundColor: cardBackgroundColor, borderColor: theme.icon },
                language === 'es' && { borderColor: theme.tint, borderWidth: 2 }
              ]}
              onPress={() => handleLanguageSelect('es')}
            >
              <Text style={styles.languageFlag}>🇪🇸</Text>
              <Text style={[styles.languageText, { color: theme.text }]}>Español</Text>
              {language === 'es' && <Ionicons name="checkmark-circle" size={24} color={theme.tint} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.languageOption,
                { backgroundColor: cardBackgroundColor, borderColor: theme.icon },
                language === 'en' && { borderColor: theme.tint, borderWidth: 2 }
              ]}
              onPress={() => handleLanguageSelect('en')}
            >
              <Text style={styles.languageFlag}>🇺🇸</Text>
              <Text style={[styles.languageText, { color: theme.text }]}>English</Text>
              {language === 'en' && <Ionicons name="checkmark-circle" size={24} color={theme.tint} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cancelButton, { backgroundColor: theme.icon + '20' }]}
              onPress={() => setShowLanguageModal(false)}
            >
              <Text style={[styles.cancelButtonText, { color: theme.text }]}>
                {language === 'es' ? 'Cancelar' : 'Cancel'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de Suscripciones */}
      <Modal
        visible={showSubscriptionsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSubscriptionsModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { backgroundColor: cardBackgroundColor, borderBottomColor: theme.icon }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>{t('mySubscriptions')}</Text>
            <TouchableOpacity onPress={() => setShowSubscriptionsModal(false)}>
              <Ionicons name="close" size={28} color={theme.text} />
            </TouchableOpacity>
          </View>

          {subscriptions.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={50} color={theme.icon} />
              <Text style={[styles.emptyText, { color: theme.icon }]}>{t('noSubscriptions')}</Text>
              <Text style={[styles.emptySubtext, { color: theme.icon }]}>{t('subscribeToOthers')}</Text>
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
  userInfoContainer: { 
    alignItems: 'center', 
    marginBottom: 10, 
    padding: 16, 
    borderRadius: 12, 
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userEmail: { fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  userLabel: { fontSize: 12, marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  card: { 
    borderRadius: 12, 
    padding: 16, 
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hashText: { fontSize: 18, fontWeight: 'bold', fontFamily: 'monospace', flex: 1 },
  iconButton: { padding: 8, borderRadius: 8 },
  helperText: { fontSize: 12, marginTop: 8, fontStyle: 'italic' },
  inputContainer: { 
    padding: 16, 
    borderRadius: 12, 
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  label: { marginBottom: 5, fontSize: 12, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 12 },
  primaryButton: { padding: 14, borderRadius: 8, alignItems: 'center' },
  disabledButton: { opacity: 0.6 },
  primaryButtonText: { fontWeight: 'bold', fontSize: 16 },
  secondaryButton: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    padding: 14, 
    borderRadius: 8, 
    marginTop: 16 
  },
  secondaryButtonText: { fontWeight: '500' },
  divider: { height: 1, marginVertical: 24 },
  settingsSection: { marginBottom: 20 },
  settingsSectionTitle: { 
    fontSize: 12, 
    fontWeight: '700', 
    marginBottom: 12, 
    letterSpacing: 1
  },
  rowOption: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 16, 
    paddingHorizontal: 16, 
    borderRadius: 12, 
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionText: { fontSize: 16 },
  optionSubtext: { fontSize: 12, marginTop: 2 },
  themeGrid: { 
    flexDirection: 'row', 
    gap: 12,
  },
  themeOption: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  themePreview: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
  },
  themeLabel: {
    fontSize: 16,
    textAlign: 'center',
  },
  themeCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  logoutButton: { 
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10, 
    padding: 15, 
    borderRadius: 12, 
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutText: { fontWeight: 'bold', fontSize: 16 },
  
  // Modal de Idioma
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageModal: {
    width: '85%',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  languageModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  languageFlag: {
    fontSize: 32,
  },
  languageText: {
    fontSize: 18,
    fontWeight: '500',
    flex: 1,
  },
  cancelButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Modal de Suscripciones
  modalContainer: { flex: 1 },
  modalHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderBottomWidth: 1,
    paddingTop: 50,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  subscriptionItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 10, 
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  subscriptionInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  subscriptionHash: { fontSize: 16, fontWeight: '500', fontFamily: 'monospace' },
  deleteButton: { padding: 8 },
  emptyState: { alignItems: 'center', marginTop: 100, paddingHorizontal: 40 },
  emptyText: { fontSize: 16, marginTop: 16, fontWeight: '600' },
  emptySubtext: { fontSize: 14, marginTop: 8, textAlign: 'center' },
});