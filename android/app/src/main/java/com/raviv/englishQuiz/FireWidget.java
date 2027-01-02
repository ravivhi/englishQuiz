package com.raviv.englishQuiz;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Calendar;

// 🔥 The home screen widget: the days in a row, and whether today's quiz is done (✅ done, ⏳ not yet), in the look of the app's
// icon. It reads what the game told the app (MainActivity.AppBridge.setStreak) and is drawn again then, and after midnight.
public class FireWidget extends AppWidgetProvider {
    private static final String NEW_DAY = "com.raviv.englishQuiz.NEW_DAY";

    private static ComponentName name(Context c, boolean small) {
        return new ComponentName(c, small ? FireWidgetSmall.class : FireWidget.class);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        refresh(c);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        if (NEW_DAY.equals(intent.getAction())) refresh(c);
        else super.onReceive(c, intent);
    }

    // draws all the widgets on the home screen, of both sizes (none: does nothing)
    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        boolean any = false;
        for (boolean small : new boolean[]{false, true}) {
            if (m.getAppWidgetIds(name(c, small)).length == 0) continue;
            m.updateAppWidget(name(c, small), draw(c, small));
            any = true;
        }
        if (any) nextDay(c);
    }

    private static File picFile(Context c) {
        return new File(c.getFilesDir(), "widget_me.png");
    }

    static void savePic(Context c, String png) {
        try {
            if (png == null || png.isEmpty()) picFile(c).delete();
            else try (FileOutputStream f = new FileOutputStream(picFile(c))) { f.write(Base64.decode(png, Base64.DEFAULT)); }
        } catch (Exception e) {
            // (the widget keeps what it had)
        }
        refresh(c);
    }

    private static RemoteViews draw(Context c, boolean small) {
        SharedPreferences p = FireReminder.prefs(c);
        boolean done = FireReminder.playedToday(p);
        int days = done ? p.getInt("streakDays", 0) : FireReminder.dueDays(p);
        RemoteViews v = new RemoteViews(c.getPackageName(), small ? R.layout.fire_widget_small : R.layout.fire_widget);
        v.setInt(R.id.fire_widget_root, "setBackgroundResource", done ? R.drawable.widget_bg_done : R.drawable.widget_bg);   // orange once it is done
        v.setImageViewResource(R.id.fire_widget_fire, done ? R.drawable.widget_fire_on : R.drawable.widget_fire_off);   // grey until today's quiz is done
        v.setTextViewText(R.id.fire_widget_days, String.valueOf(days));
        if (small) {
            v.setTextViewTextSize(R.id.fire_widget_days, TypedValue.COMPLEX_UNIT_DIP, days > 99 ? 13 : 16);   // (3 digits fit too)
            v.setTextViewText(R.id.fire_widget_state, done ? "✅" : days > 0 ? "⏳" : "");
            v.setViewVisibility(R.id.fire_widget_state, done || days > 0 ? View.VISIBLE : View.GONE);
            v.setContentDescription(R.id.fire_widget_root, days + " ימים ברצף, " + (done ? "עשיתם היום בוחן" : "עוד לא עשיתם היום בוחן"));
        } else {
            Bitmap me = BitmapFactory.decodeFile(picFile(c).getPath());   // (null: no character yet)
            v.setViewVisibility(R.id.fire_widget_me, me == null ? View.GONE : View.VISIBLE);
            if (me != null) v.setImageViewBitmap(R.id.fire_widget_me, me);
        }
        if (!small) v.setTextViewText(R.id.fire_widget_label, days == 1 ? "יום ברצף" : "ימים ברצף");
        if (!small) v.setTextViewText(R.id.fire_widget_state, done ? "✅ עשיתם היום" : days > 0 ? "⏳ עוד לא היום" : "עשו היום בוחן");
        v.setTextColor(R.id.fire_widget_state, done ? 0xFF2F855A : 0xFF4A5568);
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.fire_widget_root,
                PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }

    // just after midnight "done today" is over. It doesn't wake a sleeping phone: it comes when the phone next wakes
    private static void nextDay(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar at = Calendar.getInstance();
        at.add(Calendar.DAY_OF_MONTH, 1);
        at.set(Calendar.HOUR_OF_DAY, 0);
        at.set(Calendar.MINUTE, 0);
        at.set(Calendar.SECOND, 5);
        am.set(AlarmManager.RTC, at.getTimeInMillis(), PendingIntent.getBroadcast(c, 0,
                new Intent(c, FireWidget.class).setAction(NEW_DAY), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    // can the app offer to put the widget on the home screen by itself? (Android 8+, and only some home screens)
    static boolean canPin(Context c) {
        if (android.os.Build.VERSION.SDK_INT < 26) return false;
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        return m != null && m.isRequestPinAppWidgetSupported();
    }

    // opens the phone's own "add to home screen?" window
    static void pin(Context c, boolean small) {
        if (canPin(c)) AppWidgetManager.getInstance(c).requestPinAppWidget(name(c, small), null, null);
    }
}
