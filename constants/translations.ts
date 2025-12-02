export const translations = {
  es: {
    // Auth
    login: 'Iniciar Sesión',
    register: 'Crear Cuenta',
    email: 'Correo Electrónico',
    password: 'Contraseña',
    confirmPassword: 'Confirmar Contraseña',
    loginButton: 'INICIAR SESIÓN',
    registerButton: 'REGISTRARSE',
    noAccount: '¿No tienes cuenta?',
    signUp: 'Regístrate',
    alreadyHaveAccount: '¿Ya tienes cuenta?',
    signIn: 'Inicia sesión',
    logout: 'Cerrar Sesión',
    
    // Tabs
    home: 'Inicio',
    history: 'Historial',
    subscriptions: 'Suscripciones',
    feed: 'Alertas',
    
    // Home
    appName: 'MiAlerta',
    sendAlert: 'ENVIAR ALERTA',
    alertSent: '¡ALERTA ENVIADA!',
    alertSentMessage: 'Tu ubicación y alerta han sido enviadas a tus suscriptores.',
    alertSaved: 'Alerta Guardada',
    alertSavedOffline: 'Se guardó localmente (sin conexión a internet).',
    
    // History
    myAlerts: 'Mis Alertas',
    noAlerts: 'No hay alertas registradas.',
    alert: 'Alerta',
    
    // Subscriptions
    mySubscriptions: 'Mis Suscripciones',
    myHash: 'Mi Hash',
    shareHash: 'Comparte este hash para que otros puedan suscribirse a tus alertas',
    addSubscription: 'Agregar Suscripción',
    enterHash: 'Ingresa el hash del usuario',
    subscribe: 'Suscribirse',
    unsubscribe: 'Cancelar',
    noSubscriptions: 'No tienes suscripciones aún',
    subscribeToOthers: 'Suscríbete a otros usuarios para ver sus alertas',
    
    // Feed
    alertsFeed: 'Feed de Alertas',
    noFeedAlerts: 'No hay alertas de tus suscripciones',
    subscribeToSeeAlerts: 'Suscríbete a otros usuarios para ver sus alertas aquí',
    
    // Settings
    settings: 'Configuración',
    account: 'Cuenta',
    theme: 'Tema',
    language: 'Idioma',
    light: 'Claro',
    dark: 'Oscuro',
    system: 'Sistema',
    spanish: 'Español',
    english: 'Inglés',
    
    // Errors
    error: 'Error',
    permissionsRequired: 'Permisos requeridos',
    permissionsMessage: 'Se necesitan permisos de cámara y ubicación.',
    notAuthenticated: 'No estás identificado. Por favor inicia sesión.',
    passwordsDontMatch: 'Las contraseñas no coinciden',
    success: 'Éxito',
    accountCreated: 'Cuenta creada correctamente',
    
    // Common
    ok: 'OK',
    cancel: 'Cancelar',
    save: 'Guardar',
    delete: 'Eliminar',
    edit: 'Editar',
    close: 'Cerrar',
    loading: 'Cargando...',
    copied: 'Copiado',
    hashCopied: 'Hash copiado al portapapeles',
  },
  
  en: {
    // Auth
    login: 'Login',
    register: 'Sign Up',
    email: 'Email Address',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    loginButton: 'LOGIN',
    registerButton: 'SIGN UP',
    noAccount: "Don't have an account?",
    signUp: 'Sign up',
    alreadyHaveAccount: 'Already have an account?',
    signIn: 'Sign in',
    logout: 'Logout',
    
    // Tabs
    home: 'Home',
    history: 'History',
    subscriptions: 'Subscriptions',
    feed: 'Alerts',
    
    // Home
    appName: 'MiAlerta',
    sendAlert: 'SEND ALERT',
    alertSent: 'ALERT SENT!',
    alertSentMessage: 'Your location and alert have been sent to your subscribers.',
    alertSaved: 'Alert Saved',
    alertSavedOffline: 'Saved locally (no internet connection).',
    
    // History
    myAlerts: 'My Alerts',
    noAlerts: 'No alerts recorded.',
    alert: 'Alert',
    
    // Subscriptions
    mySubscriptions: 'My Subscriptions',
    myHash: 'My Hash',
    shareHash: 'Share this hash so others can subscribe to your alerts',
    addSubscription: 'Add Subscription',
    enterHash: 'Enter user hash',
    subscribe: 'Subscribe',
    unsubscribe: 'Unsubscribe',
    noSubscriptions: 'No subscriptions yet',
    subscribeToOthers: 'Subscribe to other users to see their alerts',
    
    // Feed
    alertsFeed: 'Alerts Feed',
    noFeedAlerts: 'No alerts from your subscriptions',
    subscribeToSeeAlerts: 'Subscribe to other users to see their alerts here',
    
    // Settings
    settings: 'Settings',
    account: 'Account',
    theme: 'Theme',
    language: 'Language',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    spanish: 'Spanish',
    english: 'English',
    
    // Errors
    error: 'Error',
    permissionsRequired: 'Permissions Required',
    permissionsMessage: 'Camera and location permissions are required.',
    notAuthenticated: 'You are not authenticated. Please log in.',
    passwordsDontMatch: "Passwords don't match",
    success: 'Success',
    accountCreated: 'Account created successfully',
    
    // Common
    ok: 'OK',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    loading: 'Loading...',
    copied: 'Copied',
    hashCopied: 'Hash copied to clipboard',
  },
};

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.es;