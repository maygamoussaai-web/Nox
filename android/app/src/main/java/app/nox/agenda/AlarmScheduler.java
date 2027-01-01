package app.nox.agenda;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

public final class AlarmScheduler {
    private static final String PREF = "nox-alarms";
    private static final String CHANNEL = "nox-alerts";
    private static final String CHANNEL_QUIET = "nox-quiet";
    private static final int MAX = 64;

    private AlarmScheduler() {}

    public static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager == null) return;
        NotificationChannel loud = new NotificationChannel(CHANNEL, context.getString(R.string.channel_name), NotificationManager.IMPORTANCE_HIGH);
        loud.setDescription("Intervalles de l'agenda");
        loud.enableVibration(true);
        NotificationChannel quiet = new NotificationChannel(CHANNEL_QUIET, context.getString(R.string.channel_quiet), NotificationManager.IMPORTANCE_LOW);
        quiet.setSound(null, null);
        quiet.enableVibration(false);
        manager.createNotificationChannel(loud);
        manager.createNotificationChannel(quiet);
    }

    public static void sync(Context context, String json) {
        SharedPreferences prefs = context.getSharedPreferences(PREF, Context.MODE_PRIVATE);
        cancelAll(context, prefs);
        prefs.edit().putString("payload", json).putInt("count", 0).apply();
        scheduleStored(context);
    }

    public static void restore(Context context) {
        ensureChannels(context);
        scheduleStored(context);
    }

    public static void show(Context context, String title, String body) {
        ensureChannels(context);
        SharedPreferences prefs = context.getSharedPreferences(PREF, Context.MODE_PRIVATE);
        boolean sound = prefs.getBoolean("sound", true);
        boolean quiet = inQuiet(prefs);
        String channel = quiet || !sound ? CHANNEL_QUIET : CHANNEL;
        Intent open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent content = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channel)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title == null || title.isEmpty() ? "Nox" : title)
                .setContentText(body == null ? "" : body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body == null ? "" : body))
                .setContentIntent(content)
                .setAutoCancel(true)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        if (quiet || !sound) {
            builder.setSilent(true);
        } else {
            builder.setDefaults(NotificationCompat.DEFAULT_SOUND | NotificationCompat.DEFAULT_VIBRATE);
        }
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (manager != null) {
            manager.notify((int) (System.currentTimeMillis() & 0x7fffffff), builder.build());
        }
    }

    private static void scheduleStored(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREF, Context.MODE_PRIVATE);
        String raw = prefs.getString("payload", null);
        if (raw == null || raw.isEmpty()) return;
        try {
            JSONObject root = new JSONObject(raw);
            boolean sound = root.optBoolean("sound", true);
            Integer quietStart = root.isNull("quietStart") ? null : root.optInt("quietStart");
            Integer quietEnd = root.isNull("quietEnd") ? null : root.optInt("quietEnd");
            JSONArray alarms = root.optJSONArray("alarms");
            SharedPreferences.Editor editor = prefs.edit();
            editor.putBoolean("sound", sound);
            if (quietStart == null) editor.remove("quietStart");
            else editor.putInt("quietStart", quietStart);
            if (quietEnd == null) editor.remove("quietEnd");
            else editor.putInt("quietEnd", quietEnd);
            editor.putBoolean("hasQuiet", quietStart != null && quietEnd != null);
            int count = 0;
            long now = System.currentTimeMillis();
            if (alarms != null) {
                AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
                int limit = Math.min(alarms.length(), MAX);
                for (int i = 0; i < limit; i++) {
                    JSONObject item = alarms.getJSONObject(i);
                    long at = item.optLong("at", 0);
                    if (at < now - 15_000) continue;
                    Intent intent = new Intent(context, AlarmReceiver.class);
                    intent.putExtra("title", item.optString("title", "Nox"));
                    intent.putExtra("body", item.optString("body", ""));
                    intent.putExtra("snoozeMin", item.optInt("snoozeMin", 10));
                    intent.putExtra("vibrate", item.optBoolean("vibrate", true));
                    intent.putExtra("tone", item.optString("tone", "device"));
                    PendingIntent pending = PendingIntent.getBroadcast(
                            context,
                            count,
                            intent,
                            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                    if (manager != null) {
                        scheduleOne(manager, at, pending);
                    }
                    count++;
                }
            }
            editor.putInt("count", count).apply();
        } catch (Exception ignored) {
            prefs.edit().putInt("count", 0).apply();
        }
    }

    public static void snooze(Context context, String title, String body, int minutes, boolean vibrate) {
        long at = System.currentTimeMillis() + Math.max(1, minutes) * 60_000L;
        Intent intent = new Intent(context, AlarmReceiver.class);
        intent.putExtra("title", title == null ? "Nox" : title);
        intent.putExtra("body", "Rappel");
        intent.putExtra("snoozeMin", minutes);
        intent.putExtra("vibrate", vibrate);
        int code = 5000 + (int) (at % 800);
        PendingIntent pending = PendingIntent.getBroadcast(
                context,
                code,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager != null) scheduleOne(manager, at, pending);
    }

    private static void scheduleOne(AlarmManager manager, long at, PendingIntent pending) {
        if (Build.VERSION.SDK_INT >= 31 && !manager.canScheduleExactAlarms()) {
            manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending);
            return;
        }
        manager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending);
    }

    private static void cancelAll(Context context, SharedPreferences prefs) {
        int count = prefs.getInt("count", 0);
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < count; i++) {
            Intent intent = new Intent(context, AlarmReceiver.class);
            PendingIntent pending = PendingIntent.getBroadcast(
                    context,
                    i,
                    intent,
                    PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
            if (pending != null && manager != null) {
                manager.cancel(pending);
                pending.cancel();
            }
        }
    }

    private static boolean inQuiet(SharedPreferences prefs) {
        if (!prefs.getBoolean("hasQuiet", false)) return false;
        int start = prefs.getInt("quietStart", -1);
        int end = prefs.getInt("quietEnd", -1);
        if (start < 0 || end < 0 || start == end) return false;
        Calendar calendar = Calendar.getInstance();
        int minute = calendar.get(Calendar.HOUR_OF_DAY) * 60 + calendar.get(Calendar.MINUTE);
        if (start < end) return minute >= start && minute < end;
        return minute >= start || minute < end;
    }
}
