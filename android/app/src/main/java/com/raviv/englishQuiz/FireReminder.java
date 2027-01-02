package com.raviv.englishQuiz;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

// 🔥 A daily reminder on the phone (7:30 in the morning and 17:00, also when the app is closed): when the player has at least 1 🔥 day in a
// row, hasn't done a quiz yet today, and the days are not lost yet (the days missed since are covered by 🧊).
// The game tells the app its 🔥 days (MainActivity.AppBridge.setStreak); the phone's alarm checks them once a day.
public class FireReminder extends BroadcastReceiver {
    static final int MIN_DAYS = 1;   // at least 1 (played yesterday)
    // the times of the day's reminders: {hour, minute}; each has its own alarm (its index is the alarm's request code)
    static final int[][] TIMES = {{17, 0}, {7, 30}};
    static final int NOTIFICATION_ID = 5101;
    private static final String CHANNEL = "fire";

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("englishquiz", Context.MODE_PRIVATE);
    }

    // the next alarm of each time; setting it again replaces it. One alarm at a time, set again when it rings: a daily repeating
    // one may come hours late, and this kind also rings while the phone sleeps (no extra permission needed)
    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        for (int k = 0; k < TIMES.length; k++) {
            Calendar at = Calendar.getInstance();
            at.set(Calendar.HOUR_OF_DAY, TIMES[k][0]);
            at.set(Calendar.MINUTE, TIMES[k][1]);
            at.set(Calendar.SECOND, 0);
            at.set(Calendar.MILLISECOND, 0);
            if (at.getTimeInMillis() <= System.currentTimeMillis()) at.add(Calendar.DAY_OF_MONTH, 1);
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at.getTimeInMillis(), alarm(c, k));
        }
    }

    private static PendingIntent alarm(Context c, int k) {
        Intent i = new Intent(c, FireReminder.class).setAction("com.raviv.englishQuiz.FIRE");
        return PendingIntent.getBroadcast(c, k, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static String day(Calendar d) {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(d.getTime());
    }

    static boolean playedToday(SharedPreferences p) {
        return p.getInt("streakDays", 0) > 0 && p.getString("streakLast", "").equals(day(Calendar.getInstance()));
    }

    // how many 🔥 days a reminder is due for now (0: none)
    static int dueDays(SharedPreferences p) {
        String last = p.getString("streakLast", "");
        int days = p.getInt("streakDays", 0), ice = p.getInt("streakIce", 0);
        if (days < MIN_DAYS || last.isEmpty()) return 0;
        Calendar d = Calendar.getInstance();
        if (last.equals(day(d))) return 0;   // already played today
        // the days missed since the last one (yesterday: 0); each needs a 🧊, otherwise the days are already lost
        for (int missed = 0; missed <= ice; missed++) {
            d.add(Calendar.DAY_OF_MONTH, -1);
            if (last.equals(day(d))) return days;
        }
        return 0;
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction()) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())) {
            schedule(c);   // (alarms are forgotten when the phone restarts)
            return;
        }
        schedule(c);   // (the next one: each alarm rings once)
        int days = dueDays(prefs(c));
        if (days > 0) show(c, days);
    }

    // may the reminder be shown? (not when the app's notifications, or only this kind, are turned off on the phone)
    static boolean allowed(Context c) {
        if (!NotificationManagerCompat.from(c).areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT < 26) return true;
        NotificationChannel ch = c.getSystemService(NotificationManager.class).getNotificationChannel(CHANNEL);
        return ch == null || ch.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    static void show(Context c, int days) {
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        if (!nm.areNotificationsEnabled()) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "תזכורת לרצף 🔥", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("תזכורת יומית לעשות בוחן, כשיש לפחות יום אחד ברצף");
            c.getSystemService(NotificationManager.class).createNotificationChannel(ch);
        }
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent tap = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_fire)
                .setContentTitle(days == 1 ? "🔥 יום אחד ברצף!" : "🔥 " + days + " ימים ברצף!")
                .setContentText("עשו היום בוחן כדי לא לאבד את הרצף")
                .setContentIntent(tap)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT);
        try {
            nm.notify(NOTIFICATION_ID, b.build());
        } catch (SecurityException e) {
            // (no permission to show notifications)
        }
    }
}
