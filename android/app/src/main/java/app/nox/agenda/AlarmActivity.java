package app.nox.agenda;

import android.app.Activity;
import android.media.AudioAttributes;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class AlarmActivity extends Activity {
    private Ringtone ringtone;
    private Vibrator vibrator;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        }
        getWindow().addFlags(
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                        | WindowManager.LayoutParams.FLAG_ALLOW_LOCK_WHILE_SCREEN_ON);
        String title = getIntent().getStringExtra("title");
        String body = getIntent().getStringExtra("body");
        int snoozeMin = getIntent().getIntExtra("snoozeMin", 10);
        boolean vibrate = getIntent().getBooleanExtra("vibrate", true);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFF070706);
        root.setPadding(48, 120, 48, 80);
        root.setGravity(android.view.Gravity.CENTER_HORIZONTAL);

        TextView kicker = label("SONNERIE", 14, 0xFFE4A15A);
        TextView time = label(body == null ? "" : body, 72, 0xFFF3EFE6);
        TextView name = label(title == null || title.isEmpty() ? "Nox" : title, 32, 0xFFF3EFE6);
        Button stop = button("Arrêter", 0xFFE4A15A, 0xFF070706);
        Button snooze = button("Répéter " + snoozeMin + " min", 0x00000000, 0xFFF3EFE6);
        stop.setOnClickListener(v -> finish());
        snooze.setOnClickListener(v -> {
            AlarmScheduler.snooze(this, title, body, snoozeMin, vibrate);
            finish();
        });

        root.addView(kicker);
        root.addView(time);
        root.addView(name);
        root.addView(space(64));
        root.addView(stop);
        root.addView(space(24));
        root.addView(snooze);
        setContentView(root);
        ring(vibrate);
    }

    private void ring(boolean vibrate) {
        Uri uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (uri == null) uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        ringtone = RingtoneManager.getRingtone(this, uri);
        if (ringtone != null) {
            if (Build.VERSION.SDK_INT >= 21) {
                ringtone.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
            }
            if (Build.VERSION.SDK_INT >= 28) ringtone.setLooping(true);
            ringtone.play();
        }
        if (!vibrate) return;
        vibrator = (Vibrator) getSystemService(VIBRATOR_SERVICE);
        if (vibrator == null) return;
        long[] pattern = {0, 180, 80, 180, 400};
        if (Build.VERSION.SDK_INT >= 26) {
            vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0));
        } else {
            vibrator.vibrate(pattern, 0);
        }
    }

    @Override
    protected void onDestroy() {
        if (ringtone != null && ringtone.isPlaying()) ringtone.stop();
        if (vibrator != null) vibrator.cancel();
        super.onDestroy();
    }

    private TextView label(String text, int sp, int color) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextColor(color);
        view.setTextSize(sp);
        view.setGravity(android.view.Gravity.CENTER);
        view.setPadding(0, 12, 0, 12);
        return view;
    }

    private Button button(String text, int background, int color) {
        Button button = new Button(this);
        button.setText(text);
        button.setTextColor(color);
        button.setTextSize(18);
        button.setAllCaps(false);
        button.setBackgroundColor(background);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(64));
        button.setLayoutParams(params);
        return button;
    }

    private android.view.View space(int dp) {
        android.view.View view = new android.view.View(this);
        view.setLayoutParams(new LinearLayout.LayoutParams(1, dp(dp)));
        return view;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
