import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function AuthLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#D32F2F',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name="login"
          options={{
            title: 'Iniciar Sesión',
            headerShown: false, // Ocultamos header en login para que se vea más limpio
          }}
        />
        <Stack.Screen
          name="register"
          options={{
            title: 'Crear Cuenta',
            headerBackTitle: 'Volver',
          }}
        />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}