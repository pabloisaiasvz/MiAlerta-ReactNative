import { useAuth } from '@/contexts/auth-context';
import { useTranslation } from '@/hooks/use-translation';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';

const ALERT_RED = '#D32F2F';
const LOGO_BG_LIGHT = '#FFEBEB'; 
const LOGO_BG_DARK = '#2E2E2E'; 

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading } = useAuth();
  const { t } = useTranslation();

  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', confirmPassword: '' });


  const handleRegister = async () => {
    // Validación de campos no vacíos
    if (!email.trim() || !password || !confirmPassword) {
      Alert.alert(t('error'), t('fillAllFields') || 'Por favor, rellena todos los campos.'); 
      return;
    }
    
    // Validación de coincidencia de contraseñas
    if (password !== confirmPassword) {
      Alert.alert(t('error'), t('passwordsDoNotMatch') || 'Las contraseñas no coinciden.');
      return;
    }
    
    if (password.length < 6) {
      Alert.alert(t('error'), t('passwordTooShort') || 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      await register(email.trim(), password);
      
      // Alert de éxito y redirección
      Alert.alert(t('success') || 'Éxito', t('accountCreated') || 'Cuenta creada correctamente.', [
        { text: t('ok') || 'OK', onPress: () => router.replace('/(tabs)') }
      ]);
      
    } catch (error: any) {
      Alert.alert(t('error') || 'Error', error.message);
    }
  };


  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.background,
      borderColor: theme.icon,
      color: theme.text
    }
  ];

  const buttonStyle = [
    styles.button,
    { backgroundColor: ALERT_RED, opacity: isLoading ? 0.6 : 1 } 
  ];

  const labelStyle = [styles.label, { color: theme.text }];
  const linkStyle = [styles.loginLink, { color: ALERT_RED }];


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          
          <View style={styles.header}>
            <View style={[
              styles.logoContainer, 
              { 
                backgroundColor: colorScheme === 'light' ? LOGO_BG_LIGHT : LOGO_BG_DARK, 
                shadowColor: ALERT_RED, 
                shadowOpacity: colorScheme === 'light' ? 0.4 : 0.7,
              }
            ]}>
              <Ionicons name="alert-circle" size={80} color={ALERT_RED} />
            </View>
          </View>
          
          <Text style={[styles.title, { color: theme.text }]}>Crear Cuenta</Text>
          <Text style={[styles.subtitle, { color: theme.icon }]}>Regístrate para usar MiAlerta</Text> 

          <View style={styles.form}>
            <Text style={labelStyle}>{t('email')}</Text>
            <TextInput
              style={inputStyle}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={theme.icon}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

            <Text style={labelStyle}>{t('password')}</Text>
            <TextInput
              style={inputStyle}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholderTextColor={theme.icon}
            />
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}


            <Text style={labelStyle}>{t('confirmPassword')}</Text>
            <TextInput
              style={inputStyle}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              placeholderTextColor={theme.icon}
            />
            {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword}</Text> : null}


            <TouchableOpacity style={buttonStyle} onPress={handleRegister} disabled={isLoading}>
              {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>REGISTRARSE</Text>}
            </TouchableOpacity>
          </View>

          <View style={styles.loginContainer}>
            <Text style={[styles.loginText, { color: theme.icon }]}>{t('alreadyHaveAccount') || '¿Ya tienes cuenta?'} </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={linkStyle}>{t('signIn') || 'Iniciar sesión'}</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', marginBottom: 20 },
  logoContainer: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 16, 
    borderWidth: 0,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
    elevation: 8, 
  },
  content: { padding: 24, justifyContent: 'center', minHeight: '100%' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, marginBottom: 32, textAlign: 'center' },
  form: { gap: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 12 },
  button: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  errorText: { color: ALERT_RED, fontSize: 12, marginTop: -12, marginLeft: 5 },
  loginContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  loginText: { fontSize: 14 },
  loginLink: { fontSize: 14, fontWeight: '600' },
});