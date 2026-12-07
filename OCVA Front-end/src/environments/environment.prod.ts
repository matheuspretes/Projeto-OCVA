export const environment = {
  production: true,
  apiBaseUrl: 'https://ocva-api.onrender.com',
  // Firebase (notificações). Estes dados são públicos: ficam no código do site de qualquer forma.
  firebase: {
    apiKey: 'AIzaSyCRcS2ilWxb5TNxc8dbE865tiXiYzjRfyw',
    authDomain: 'ocva-75685.firebaseapp.com',
    projectId: 'ocva-75685',
    storageBucket: 'ocva-75685.firebasestorage.app',
    messagingSenderId: '290948204161',
    appId: '1:290948204161:web:0568ad426eb1a751d3ef80',
    measurementId: 'G-QFPQK6MN3R'
  },
  // Chave pública do Web Push (Firebase > Cloud Messaging > Certificados push da Web)
  vapidKey: 'BOYbqdyvSYwz25Tj6l0Ys7A32cU7_WiFDMPT4RMqh25K2M0FV4GPK-zBJ61S_INKW1OrpxIxWPNJzkGu8sWW4Po'
};
