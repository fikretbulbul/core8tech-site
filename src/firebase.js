// Firebase web ayarı. Bu değerler gizli değildir: her web sitesinde açıkça bulunur.
// Verinin korunması Firestore güvenlik kurallarıyla (firestore.rules) sağlanır.
export const firebaseConfig = {
  apiKey: 'AIzaSyAMwA0XmETplw5-YDCxz8HIqh6SnpNzpPY',
  authDomain: 'core8tech.firebaseapp.com',
  projectId: 'core8tech',
  storageBucket: 'core8tech.firebasestorage.app',
  messagingSenderId: '691286424400',
  appId: '1:691286424400:web:20121431aa56c767e34a55',
};

let appP = null, dbP = null;
export function getApp() {
  return (appP ||= import('firebase/app').then(({ initializeApp, getApps }) => getApps()[0] || initializeApp(firebaseConfig)));
}
export function getDb() {
  return (dbP ||= Promise.all([getApp(), import('firebase/firestore/lite')]).then(([app, fs]) => ({ db: fs.getFirestore(app), fs })));
}
