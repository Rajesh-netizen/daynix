import { supabase } from './supabaseClient'

// Convert the VAPID public key into the format required by PushManager.
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)

  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)

  return Uint8Array.from(
    [...rawData].map((char) => char.charCodeAt(0))
  )
}

/**
 * Enable Web Push notifications for the currently signed-in user.
 *
 * Call this function from a button click because the browser
 * requires a user gesture before showing the permission prompt.
 */
export async function enablePushNotifications() {
  if (!('serviceWorker' in navigator)) {
    throw new Error('Your browser does not support service workers.')
  }

  if (!('PushManager' in window)) {
    throw new Error('Your browser does not support push notifications.')
  }

  if (!('Notification' in window)) {
    throw new Error('Notifications are not supported by this browser.')
  }

  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY

  if (!vapidPublicKey) {
    throw new Error('Missing VITE_VAPID_PUBLIC_KEY in your .env file.')
  }

  // Confirm the user is signed in.
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) throw userError

  if (!user) {
    throw new Error('Please sign in to enable notifications.')
  }

  // Ask for notification permission.
  let permission = Notification.permission

  if (permission === 'default') {
    permission = await Notification.requestPermission()
  }

  if (permission !== 'granted') {
    throw new Error(
      'Notification permission was not granted. Check your browser settings.'
    )
  }

  // Wait until DAYNIX's service worker is ready.
  const registration = await navigator.serviceWorker.ready

  if (!registration.pushManager) {
    throw new Error('Push notifications are unavailable in this browser.')
  }

  // Reuse an existing subscription or create a new one.
  let subscription = await registration.pushManager.getSubscription()

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    })
  }

  const subscriptionData = subscription.toJSON()

  if (
    !subscriptionData.endpoint ||
    !subscriptionData.keys?.p256dh ||
    !subscriptionData.keys?.auth
  ) {
    throw new Error('The browser returned an incomplete push subscription.')
  }

  // Save this device's subscription for the signed-in user.
  const { error: saveError } = await supabase
    .from('push_subscriptions')
    .upsert(
      {
        user_id: user.id,
        endpoint: subscriptionData.endpoint,
        p256dh: subscriptionData.keys.p256dh,
        auth: subscriptionData.keys.auth,
        expiration_time: subscription.expirationTime
          ? Math.floor(subscription.expirationTime)
          : null,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'endpoint',
      }
    )

  if (saveError) {
    throw saveError
  }

  return {
    success: true,
    message: 'Notifications enabled successfully!',
  }
}