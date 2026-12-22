// Lembretes locais (gerados no próprio aparelho, sem servidor)
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Med, Settings } from './logic';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CHANNEL = 'lembretes';

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Lembretes do diário e da medicação',
      // eslint-disable-next-line import/namespace -- reexportado pelo pacote; o TypeScript confirma
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

const hm = (s: string) => { const [h, m] = s.split(':').map(Number); return { hour: h, minute: m }; };

export async function rescheduleAll(meds: Med[], s: Settings) {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!s.dailyReminder && !(s.medReminders && meds.length)) return;
    if (!(await ensurePermission())) return;
    if (s.dailyReminder) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Diário das Emoções', body: 'Como foi o seu dia? Reserve 2 minutos para o seu registro.' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, channelId: CHANNEL, ...hm(s.dailyTime) },
      });
    }
    if (s.medReminders) {
      for (const m of meds) for (const h of m.hor) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Hora da medicação', body: `${m.nome}${m.dose ? ' · ' + m.dose : ''} (${h}). Marque a dose no diário.` },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, channelId: CHANNEL, ...hm(h) },
        });
      }
    }
  } catch {
    // Lembretes indisponíveis (por exemplo, no simulador): o app segue funcionando.
  }
}
