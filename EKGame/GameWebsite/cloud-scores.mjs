import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import { getFirestore, collection, doc, getDocs, query, orderBy, limit, runTransaction }
  from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';

// Firebase web configuration is public. Access is controlled by firestore.rules.
const app = initializeApp({
  projectId: 'guessit-f3ac0',
  appId: '1:859853503211:web:c7682c0698932c269ddcae',
  apiKey: 'AIzaSyARXcKMNt5q6gshsmmEVVYGelaZFTjbefg',
  authDomain: 'guessit-f3ac0.firebaseapp.com'
});
const auth = getAuth(app);
const database = getFirestore(app);
let signingIn;

async function player() {
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;
  if (!signingIn) {
    signingIn = signInAnonymously(auth).then(result => result.user)
      .finally(() => { signingIn = null; });
  }
  return signingIn;
}

export async function syncScore(username, score) {
  username = username.trim();
  if (!username || username.length > 100 || !Number.isSafeInteger(score) || score < 0) {
    throw new Error('Invalid username or score');
  }
  const user = await player();
  // Hash names so slashes, Unicode, and long usernames are safe document paths.
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(username));
  const nameKey = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const scores = collection(database, 'highscores', nameKey, 'players');
  const ownScore = doc(scores, user.uid);
  // Each browser can only change its own contribution. A username's best is
  // the maximum contribution, preserving the game's existing shared-name behavior.
  const saved = await runTransaction(database, async transaction => {
    const previous = await transaction.get(ownScore);
    const best = Math.max(score, previous.exists() ? previous.data().score : 0);
    if (!previous.exists() || best > previous.data().score) {
      transaction.set(ownScore, { score: best });
    }
    return best;
  });
  const highest = await getDocs(query(scores, orderBy('score', 'desc'), limit(1)));
  return Math.max(saved, highest.empty ? 0 : highest.docs[0].data().score);
}
