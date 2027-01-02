package com.raviv.englishQuiz;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.ServiceWorkerClientCompat;
import androidx.webkit.ServiceWorkerControllerCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.InstallStateUpdatedListener;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.InstallStatus;
import com.google.android.play.core.install.model.UpdateAvailability;


import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Locale;
import java.util.Set;

// English Quiz: the game's files ship inside the app (assets/web) and are shown in a WebView, under the site's own
// address (https://ravivh.com/englishQuiz/), so nothing is loaded from the website and Chrome is not needed (no
// parent has to approve the site in Chrome). Firebase (names, friends, duels) still goes over the network.
public class MainActivity extends Activity {
    private static final String HOST = "ravivh.com";
    private static final String ORIGIN = "https://" + HOST;
    private static final String START_URL = ORIGIN + "/englishQuiz/";
    private static final int PURPLE = 0xFF4A00E0;

    private SharedPreferences prefs;
    private FrameLayout root;
    private WebView webView;
    private TtsBridge tts;
    private final Handler main = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView()).setAppearanceLightStatusBars(false);
        root = new FrameLayout(this);
        root.setBackgroundColor(PURPLE);
        // the game stays clear of the status bar, the navigation bar and the keyboard
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets b = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.ime()
                    | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(b.left, b.top, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        setContentView(root);

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }

        prefs = getSharedPreferences("englishquiz", MODE_PRIVATE);
        startGame(savedInstanceState);
        checkForUpdate();
    }

    // ---------------------------------------------------------------------------------------------------------
    // The game
    // ---------------------------------------------------------------------------------------------------------

    private void startGame(Bundle savedInstanceState) {
        if (webView != null) return;
        root.removeAllViews();
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        webView = new WebView(this);
        webView.setBackgroundColor(PURPLE);
        root.addView(webView, new FrameLayout.LayoutParams(-1, -1));

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);   // the phone's font size setting would break the game's layout
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/englishQuiz/", new GameFiles())
                .build();

        tts = new TtsBridge();
        webView.addJavascriptInterface(tts, "EnglishQuizTTS");
        webView.addJavascriptInterface(new AppBridge(), "EnglishQuizApp");
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                return showChooser(callback, params);
            }
        });

        final String start = readAsset("bridge/eq-start.js");
        final boolean docStart = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT);
        if (docStart) WebViewCompat.addDocumentStartJavaScript(webView, start, Collections.singleton(ORIGIN));

        // (the start script removes the service worker; this is in case one is registered all the same)
        if (WebViewFeature.isFeatureSupported(WebViewFeature.SERVICE_WORKER_BASIC_USAGE)) {
            ServiceWorkerControllerCompat.getInstance().setServiceWorkerClient(new ServiceWorkerClientCompat() {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                    return loader.shouldInterceptRequest(request.getUrl());
                }
            });
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                if (!docStart) view.evaluateJavascript("window.__eqLate=true;" + start, null);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (u.toString().startsWith(START_URL)) return false;
                // any other link (e.g. outside the game) opens in the phone's browser
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception e) {
                    // no app for it: stay
                }
                return true;
            }
        });

        if (savedInstanceState != null && webView.restoreState(savedInstanceState) != null) return;
        webView.loadUrl(START_URL);
    }

    // The game's files from assets/web/ (copied there from the repo at build time).
    private final class GameFiles implements WebViewAssetLoader.PathHandler {
        @Override
        public WebResourceResponse handle(String path) {
            if (path == null || path.isEmpty() || path.endsWith("/")) path = (path == null ? "" : path) + "index.html";
            if (path.contains("..")) return null;
            try {
                InputStream in = getAssets().open("web/" + path);
                String mime = mimeOf(path);
                WebResourceResponse r = new WebResourceResponse(mime, mime.startsWith("text/") || mime.endsWith("json") || mime.endsWith("javascript") ? "utf-8" : null, in);
                r.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-cache"));
                return r;
            } catch (IOException e) {
                return null;   // not in the app: let the WebView try the network
            }
        }
    }

    private static String mimeOf(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        int dot = p.lastIndexOf('.');
        String ext = dot < 0 ? "" : p.substring(dot + 1);
        switch (ext) {
            case "html": return "text/html";
            case "js": case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "txt": return "text/plain";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "gif": return "image/gif";
            case "svg": return "image/svg+xml";
            case "ico": return "image/x-icon";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "ttf": return "font/ttf";
            case "otf": return "font/otf";
            case "mp3": return "audio/mpeg";
            case "wav": return "audio/wav";
            case "ogg": return "audio/ogg";
            case "m4a": return "audio/mp4";
            case "mp4": return "video/mp4";
            default: return "application/octet-stream";
        }
    }

    // The phone's back button: the game keeps history entries for its own back steps (pop-ups, inner pages); with
    // none left it is on the main screen, and back leaves the app.
    private void goBack() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else finish();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        goBack();
    }

    // What the page can ask the app
    final class AppBridge {
        // Google Play's test robots (the pre-launch report runs every new version on Firebase Test Lab phones and
        // types random names): the page then saves nothing to the cloud, so no made-up players appear
        @JavascriptInterface
        public boolean isTestDevice() {
            try {
                if ("true".equals(Settings.System.getString(getContentResolver(), "firebase.test.lab"))) return true;   // (a Firebase Test Lab phone)
            } catch (Exception e) { /* next sign */ }
            // a phone driven by a test program (Google's robots tap through the app with one): Android says so itself
            if (android.app.ActivityManager.isUserAMonkey()) return true;
            if (Build.VERSION.SDK_INT >= 29 && android.app.ActivityManager.isRunningInUserTestHarness()) return true;
            return false;
        }

        // 🔥 the game's days in a row (last: the last day with a quiz, yyyy-MM-dd; ice: its 🧊), for the daily reminder.
        // The first time there are more than 5, Android 13+ asks if the app may show notifications (once).
        @JavascriptInterface
        public void setStreak(String last, int days, int ice) {
            prefs.edit().putString("streakLast", last == null ? "" : last).putInt("streakDays", days).putInt("streakIce", ice).apply();
            FireWidget.refresh(MainActivity.this);
            if (days < FireReminder.MIN_DAYS) return;
            FireReminder.schedule(MainActivity.this);
            if (Build.VERSION.SDK_INT >= 33 && !prefs.getBoolean("notifAsked", false)
                    && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                notifAskedNow = true;
                prefs.edit().putBoolean("notifAsked", true).apply();
                runOnUiThread(() -> requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIFY));
            }
        }

        // 🔔 are the reminders turned off on this phone? (not before Android's own question was asked: setStreak asks it first)
        @JavascriptInterface
        public boolean remindersOff() {
            if (notifAskedNow || (Build.VERSION.SDK_INT >= 33 && !prefs.getBoolean("notifAsked", false))) return false;
            return !FireReminder.allowed(MainActivity.this);
        }

        // opens the app's notifications page in the phone's settings
        @JavascriptInterface
        public void openReminderSettings() {
            runOnUiThread(() -> {
                Intent i = Build.VERSION.SDK_INT >= 26
                        ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())
                        : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
                try { startActivity(i); } catch (Exception e) { /* (no such page on this phone) */ }
            });
        }

        // the picture of the player's character, for the big widget (a PNG in base64; "": no character)
        @JavascriptInterface
        public void setWidgetPic(String png) {
            FireWidget.savePic(MainActivity.this, png);
        }

        // 💬 is WhatsApp (or WhatsApp Business) on the phone, and not turned off? Without it the page hides its share buttons
        @JavascriptInterface
        public boolean hasWhatsApp() {
            for (String p : new String[] { "com.whatsapp", "com.whatsapp.w4b" }) {
                try {
                    if (getPackageManager().getApplicationInfo(p, 0).enabled) return true;
                } catch (Exception e) { /* not installed */ }
            }
            return false;
        }

        // 🔥 the home screen widget: can the app offer to add it, and the phone's own window that adds it
        @JavascriptInterface
        public boolean canAddWidget() {
            return FireWidget.canPin(MainActivity.this);
        }

        @JavascriptInterface
        public void addWidget() {
            runOnUiThread(() -> FireWidget.pin(MainActivity.this, false));
        }

        @JavascriptInterface
        public void addSmallWidget() {
            runOnUiThread(() -> FireWidget.pin(MainActivity.this, true));
        }

        // 🎤 the Hebrew translate box: the phone's own speech window (Google), so the app needs no microphone permission.
        // The words heard come back to the page in window.onHebrewSpeech(text), or "" when nothing was heard.
        @JavascriptInterface
        public boolean canListen() {
            return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).resolveActivity(getPackageManager()) != null;
        }

        @JavascriptInterface
        public void listenHebrew() {
            runOnUiThread(() -> {
                Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "he-IL");
                i.putExtra(RecognizerIntent.EXTRA_PROMPT, "דברו בעברית");
                try { startActivityForResult(i, REQ_SPEECH); } catch (Exception e) { sendSpeech(""); }
            });
        }

        @JavascriptInterface
        public String appVersion() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "";
            }
        }
    }

    // ---------------------------------------------------------------------------------------------------------
    // Pictures from the phone (the photo of a word list, a background picture): gallery or camera
    // ---------------------------------------------------------------------------------------------------------

    private static final int REQ_CHOOSER = 4101;
    private static final int REQ_UPDATE = 4102;
    private static final int REQ_NOTIFY = 4103;
    private volatile boolean notifAskedNow = false;   // Android's own question was shown since the app opened: no second one on top of it
    private static final int REQ_SPEECH = 4104;

    // ---- A new version on Google Play: Play's own "update available" window (at most once a day), the download
    // in the background while the game goes on, then "restart now?" (Play's in-app updates)
    private AppUpdateManager updates;
    private InstallStateUpdatedListener updateListener;
    private boolean restartAsked;

    private void checkForUpdate() {
        try {
            updates = AppUpdateManagerFactory.create(this);
            updateListener = state -> { if (state.installStatus() == InstallStatus.DOWNLOADED) askRestart(); };
            updates.registerListener(updateListener);
            updates.getAppUpdateInfo().addOnSuccessListener(info -> {
                if (info.installStatus() == InstallStatus.DOWNLOADED) { askRestart(); return; }
                long last = prefs.getLong("updateAsked", 0);
                if (info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE
                        && info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)
                        && System.currentTimeMillis() - last > 24L * 3600 * 1000) {
                    prefs.edit().putLong("updateAsked", System.currentTimeMillis()).apply();
                    startUpdate(info);
                }
            });
        } catch (Exception e) { /* no Google Play on this phone (or not installed from Play): no update check */ }
    }

    private void startUpdate(AppUpdateInfo info) {
        try {
            updates.startUpdateFlowForResult(info, this, AppUpdateOptions.newBuilder(AppUpdateType.FLEXIBLE).build(), REQ_UPDATE);
        } catch (Exception e) { /* Play couldn't show it: next time */ }
    }

    // the new version is downloaded: it starts after a restart of the app
    private void askRestart() {
        if (restartAsked || isFinishing()) return;
        restartAsked = true;
        new AlertDialog.Builder(this)
                .setTitle("גרסה חדשה מוכנה ✨")
                .setMessage("הגרסה החדשה של המשחק ירדה. להפעיל אותה עכשיו? (ההתקדמות נשמרת)")
                .setPositiveButton("כן, להפעיל", (d, w) -> updates.completeUpdate())
                .setNegativeButton("אחר כך", (d, w) -> {})
                .show();
    }
    private ValueCallback<Uri[]> chooserCallback;
    private Uri cameraUri;
    private File cameraFile;

    private boolean showChooser(ValueCallback<Uri[]> callback, WebChromeClient.FileChooserParams params) {
        if (chooserCallback != null) chooserCallback.onReceiveValue(null);
        chooserCallback = callback;
        cameraUri = null;
        cameraFile = null;
        boolean image = false;
        if (params != null && params.getAcceptTypes() != null) {
            for (String t : params.getAcceptTypes()) if (t != null && t.contains("image")) image = true;
        }
        Intent get = new Intent(Intent.ACTION_GET_CONTENT);
        get.addCategory(Intent.CATEGORY_OPENABLE);
        get.setType(image ? "image/*" : "*/*");
        if (params != null && params.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) {
            get.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        }
        Intent chooser = Intent.createChooser(get, null);
        if (image) {
            try {
                File dir = new File(getCacheDir(), "photos");
                if (!dir.exists()) //noinspection ResultOfMethodCallIgnored
                    dir.mkdirs();
                File[] old = dir.listFiles();   // the page read the earlier photos long ago
                if (old != null) for (File f : old) //noinspection ResultOfMethodCallIgnored
                    f.delete();
                cameraFile = new File(dir, "photo-" + System.currentTimeMillis() + ".jpg");
                cameraUri = FileProvider.getUriForFile(this, getPackageName() + ".files", cameraFile);
                Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                cam.putExtra(MediaStore.EXTRA_OUTPUT, cameraUri);
                cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
            } catch (Exception e) {
                cameraUri = null;
                cameraFile = null;
            }
        }
        try {
            startActivityForResult(chooser, REQ_CHOOSER);
        } catch (Exception e) {
            chooserCallback = null;
            callback.onReceiveValue(null);
            return false;
        }
        return true;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_SPEECH) {
            java.util.ArrayList<String> heard = resultCode == RESULT_OK && data != null ? data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null;
            sendSpeech(heard != null && !heard.isEmpty() ? heard.get(0) : "");
            return;
        }
        if (requestCode != REQ_CHOOSER) return;
        ValueCallback<Uri[]> cb = chooserCallback;
        chooserCallback = null;
        if (cb == null) return;
        Uri[] result = null;
        if (resultCode == RESULT_OK) {
            ClipData clip = data == null ? null : data.getClipData();
            if (clip != null && clip.getItemCount() > 0) {
                result = new Uri[clip.getItemCount()];
                for (int i = 0; i < clip.getItemCount(); i++) result[i] = clip.getItemAt(i).getUri();
            } else if (data != null && data.getData() != null) {
                result = new Uri[]{data.getData()};
            } else if (cameraFile != null && cameraUri != null && cameraFile.length() > 0) {
                result = new Uri[]{cameraUri};
            }
        }
        cb.onReceiveValue(result);
        cameraUri = null;
        cameraFile = null;
    }

    private void sendSpeech(String text) {
        if (webView == null) return;
        String js = "window.onHebrewSpeech&&window.onHebrewSpeech(" + org.json.JSONObject.quote(text == null ? "" : text) + ")";
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    // ---------------------------------------------------------------------------------------------------------

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (tts != null) tts.stop();
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        // (the app is open: the 🔥 reminder on the phone is not needed any more)
        androidx.core.app.NotificationManagerCompat.from(this).cancel(FireReminder.NOTIFICATION_ID);
        if (updates != null) updates.getAppUpdateInfo().addOnSuccessListener(info -> {
            if (info.installStatus() == InstallStatus.DOWNLOADED) askRestart();
        });
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (updates != null && updateListener != null) updates.unregisterListener(updateListener);
        if (tts != null) tts.shutdown();
        if (webView != null) webView.destroy();
        super.onDestroy();
    }

    private String readAsset(String path) {
        try (InputStream in = getAssets().open(path)) {
            return readAll(in);
        } catch (IOException e) {
            return "";
        }
    }

    private static String readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        return out.toString(StandardCharsets.UTF_8.name());
    }

    // The Java side of the speech in eq-start.js: English words through the phone's text-to-speech engine.
    final class TtsBridge implements TextToSpeech.OnInitListener {
        private final TextToSpeech engine;
        private volatile boolean ready, voice;

        TtsBridge() {
            engine = new TextToSpeech(MainActivity.this, this);
        }

        @Override
        public void onInit(int status) {
            if (status != TextToSpeech.SUCCESS) return;
            voice = selectEnglish();
            engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { done(id); }
                @Override public void onError(String id) { done(id); }
            });
            ready = true;
            main.post(() -> { if (webView != null) webView.evaluateJavascript("window.__eqVoicesReady&&__eqVoicesReady()", null); });
        }

        // An American English voice on the phone if there is one, else any English one; the best quality wins.
        private boolean selectEnglish() {
            Voice best = null;
            int bestScore = -1;
            try {
                Set<Voice> voices = engine.getVoices();
                if (voices != null) for (Voice v : voices) {
                    if (v == null || v.getLocale() == null || !"en".equals(v.getLocale().getLanguage())) continue;
                    Set<String> f = v.getFeatures();
                    if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                    int score = ("US".equals(v.getLocale().getCountry()) ? 4000 : 0)
                            + (v.isNetworkConnectionRequired() ? 0 : 2000) + v.getQuality();
                    if (score > bestScore) { best = v; bestScore = score; }
                }
            } catch (Exception ignored) { }
            try {
                if (best != null && engine.setVoice(best) == TextToSpeech.SUCCESS) return true;
                return engine.setLanguage(Locale.US) >= TextToSpeech.LANG_AVAILABLE;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean hasVoice() {
            return ready && voice;
        }

        @JavascriptInterface
        public void speak(String text, float rate, float pitch, float volume, String id) {
            if (!ready || !voice || text == null || text.isEmpty()) { done(id); return; }
            engine.setSpeechRate(rate);
            engine.setPitch(pitch);
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.max(0f, Math.min(1f, volume)));
            engine.speak(text, TextToSpeech.QUEUE_ADD, params, id == null ? "" : id);
        }

        @JavascriptInterface
        public void stop() {
            if (ready) engine.stop();
        }

        private void done(String id) {
            final String safe = id == null ? "" : id.replaceAll("[^A-Za-z0-9_]", "");
            main.post(() -> { if (webView != null) webView.evaluateJavascript("window.__eqTtsDone&&__eqTtsDone('" + safe + "')", null); });
        }

        void shutdown() {
            engine.shutdown();
        }
    }
}
