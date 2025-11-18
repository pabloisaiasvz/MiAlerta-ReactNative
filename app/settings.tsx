import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
  const router = useRouter();
  
  const [userHash] = useState("a1b2-c3d4-e5f6"); // esto despues tiene que venir de firebase 
  const [otherHash, setOtherHash] = useState("");
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [language, setLanguage] = useState("Español");
  const [loading, setLoading] = useState(false);
  
  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(userHash);
    Alert.alert("Copiado", "Tu Hash ha sido copiado al portapapeles.");
  };

  const handleSubscribe = () => {
    if (!otherHash.trim()) {
      Alert.alert("Error", "El hash no puede estar vacío");
      return;
    }
    if (otherHash === userHash) {
      Alert.alert("Error", "No puedes suscribirte a ti mismo");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert("Éxito", `Te has suscrito a las alertas de: ${otherHash}`);
      setOtherHash("");
    }, 1500);
  };

  const handleLogout = () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro que deseas salir?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Salir", 
          style: "destructive", 
          onPress: () => {
            console.log("Sesión cerrada");
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: 'Configuración', headerTintColor: '#333' }} />

      <Text style={styles.sectionTitle}>Tu Hash de Identificación</Text>
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.hashText}>{userHash}</Text>
          <TouchableOpacity onPress={copyToClipboard}>
            <Ionicons name="copy-outline" size={24} color="#666" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Suscribirse a Alertas</Text>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Pegar Hash aquí</Text>
        <TextInput
          style={styles.input}
          value={otherHash}
          onChangeText={setOtherHash}
          placeholder="Ej: x9y8-z7..."
        />
        <TouchableOpacity 
          style={styles.primaryButton} 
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

      <TouchableOpacity style={styles.secondaryButton} onPress={() => Alert.alert("Info", "Ir a gestión de suscripciones")}>
        <Ionicons name="notifications-outline" size={20} color="#333" style={{marginRight: 8}}/>
        <Text style={styles.secondaryButtonText}>Ver Suscripciones</Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      
      <View style={styles.rowOption}>
        <Text style={styles.optionText}>Tema Oscuro</Text>
        <Switch 
          value={isDarkTheme} 
          onValueChange={setIsDarkTheme}
          trackColor={{ false: "#767577", true: "#D32F2F" }}
        />
      </View>

      <View style={styles.rowOption}>
        <Text style={styles.optionText}>Idioma</Text>
        <TouchableOpacity onPress={() => setLanguage(language === "Español" ? "English" : "Español")}>
          <Text style={{color: '#D32F2F', fontWeight: 'bold'}}>{language}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>CERRAR SESIÓN</Text>
      </TouchableOpacity>
      
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#D32F2F', marginTop: 20, marginBottom: 10 },
  card: {
    backgroundColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hashText: { fontSize: 16, color: '#333' },
  inputContainer: { backgroundColor: 'white', padding: 16, borderRadius: 12, elevation: 2 },
  label: { color: '#666', marginBottom: 5, fontSize: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#D32F2F',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  secondaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    backgroundColor: 'white',
  },
  secondaryButtonText: { color: '#333', fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#ddd', marginVertical: 24 },
  rowOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  optionText: { fontSize: 16 },
  logoutButton: {
    marginTop: 10,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D32F2F',
    alignItems: 'center',
  },
  logoutText: { color: '#D32F2F', fontWeight: 'bold', fontSize: 16 },
});