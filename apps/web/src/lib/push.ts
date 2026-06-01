import api from './api';

export async function requestPushPermission(): Promise<boolean> {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return false;

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return false;

  try {
    const reg = await navigator.serviceWorker.ready;
    const { data } = await api.get<{ publicKey: string }>('/notifications/vapid-key');

    // Pass VAPID key as base64url string — browser handles decoding
    const subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: data.publicKey,
    });

    await api.post('/notifications/subscribe', subscription.toJSON());
    return true;
  } catch {
    return false;
  }
}

export async function unsubscribePush(): Promise<void> {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await sub.unsubscribe();
      await api.delete('/notifications/subscribe');
    }
  } catch {
    // ignore
  }
}
