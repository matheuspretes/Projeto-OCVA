// Service worker das notificações (Firebase Cloud Messaging).
// Recebe as mensagens quando o site está fechado ou em segundo plano e mostra a notificação.
// Os scripts do Firebase são copiados do pacote npm para /firebase no build (angular.json).

// Ao clicar na notificação, abre (ou foca) o site na página indicada
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || '/inicio';
  const destino = new URL(link, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      for (const janela of janelas) {
        if (janela.url.startsWith(self.location.origin) && 'focus' in janela) {
          janela.navigate(destino);
          return janela.focus();
        }
      }
      return clients.openWindow(destino);
    })
  );
});

importScripts('/firebase/firebase-app-compat.js', '/firebase/firebase-messaging-compat.js');

// Mesmos dados públicos do environment.ts
firebase.initializeApp({
  apiKey: 'AIzaSyCRcS2ilWxb5TNxc8dbE865tiXiYzjRfyw',
  authDomain: 'ocva-75685.firebaseapp.com',
  projectId: 'ocva-75685',
  storageBucket: 'ocva-75685.firebasestorage.app',
  messagingSenderId: '290948204161',
  appId: '1:290948204161:web:0568ad426eb1a751d3ef80'
});

// A API manda mensagens só com dados (titulo, corpo e link); aqui viram uma notificação
firebase.messaging().onBackgroundMessage((mensagem) => {
  const dados = mensagem.data || {};
  return self.registration.showNotification(dados.titulo || 'OCVA', {
    body: dados.corpo || '',
    icon: '/assets/icon/favicon.png',
    data: { link: dados.link || '/inicio' }
  });
});
