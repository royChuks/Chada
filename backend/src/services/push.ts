let EXPO_ACCESS_TOKEN: string | undefined

function resolveExpoToken(): string | undefined {
  return process.env.EXPO_ACCESS_TOKEN
}

/**
 * Send an Expo push notification.
 * Silent no-op when there is no token (avoids crashing not-yet-migrated flows).
 */
export async function sendPushNotification(
  expoPushToken: string | null | undefined,
  title: string,
  body: string,
  data: Record<string, string> = {},
): Promise<{ ok: boolean; reason?: string }> {
  if (!EXPO_ACCESS_TOKEN) {
    EXPO_ACCESS_TOKEN = resolveExpoToken()
  }

  const token = (expoPushToken ?? '').trim()
  if (!token) {
    return { ok: true, reason: 'no_token_skipped' }
  }
  if (!EXPO_ACCESS_TOKEN) {
    return { ok: false, reason: 'missing_expo_access_token' }
  }

  try {
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${EXPO_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        to: token,
        title,
        body,
        data,
        sound: 'default',
        priority: 'high',
      }),
    })

    const text = await res.text()
    // Expo returns HTTP 200 even for "DeviceNotRegistered"; inspect JSON if possible.
    if (!res.ok) {
      return { ok: false, reason: `http_${res.status}: ${text}` }
    }

    try {
      const parsed = JSON.parse(text) as { data?: Array<{ status?: string }> }
      const status = parsed.data?.[0]?.status
      if (status && status !== 'ok') {
        // Do not hard-fail the caller for transient / bad-token Expo states.
        return { ok: false, reason: `expo_${status}` }
      }
    } catch {
      // non-JSON 200 responses are rare; treat as success if status line looks okay.
      if (!text.toLowerCase().includes('ok')) {
        return { ok: false, reason: `unexpected_response: ${text.slice(0, 120)}` }
      }
    }

    return { ok: true }
  } catch (err) {
    console.error('Expo push error:', err)
    return { ok: false, reason: 'fetch_error' }
  }
}
