package app.nox.agenda;

import android.webkit.JavascriptInterface;

public final class NativeBridge {
    private final MainActivity activity;

    NativeBridge(MainActivity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public void syncAlarms(String json) {
        activity.runOnUiThread(() -> AlarmScheduler.sync(activity.getApplicationContext(), json));
    }

    @JavascriptInterface
    public void requestAlerts() {
        activity.runOnUiThread(activity::askNotifications);
    }

    @JavascriptInterface
    public void requestExact() {
        activity.runOnUiThread(activity::askExact);
    }

    @JavascriptInterface
    public void previewAlarm() {
        activity.runOnUiThread(activity::previewAlarm);
    }
}
