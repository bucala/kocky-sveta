package sk.bucala.kockysveta;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Čítanie nahlas cez systémový hlas – WebView speechSynthesis nepodporuje.
 * Hlas sa spustí až pri prvom použití. Zariadenie bez hlasu (staršie TV)
 * vráti available=false a hra pokračuje bez čítania.
 */
@CapacitorPlugin(name = "KsSpeech")
public class SpeechPlugin extends Plugin {
    private final Object lock = new Object();
    private final List<Runnable> waiting = new ArrayList<>();
    private TextToSpeech tts;
    private boolean started = false;
    private boolean finished = false;
    private boolean working = false;

    private void whenReady(Runnable action) {
        boolean start = false;
        synchronized (lock) {
            if (!finished) {
                waiting.add(action);
                if (started) return;
                started = true;
                start = true;
            }
        }
        if (!start) { action.run(); return; }
        try {
            tts = new TextToSpeech(getContext().getApplicationContext(), status -> finish(status == TextToSpeech.SUCCESS));
        } catch (RuntimeException e) {
            finish(false);
        }
    }

    private void finish(boolean ok) {
        // Bez nainštalovaného hlasu zavolá systém onInit ešte počas konštruktora,
        // preto sa čakajúce volania spustia až v ďalšom kroku hlavného vlákna.
        getBridge().executeOnMainThread(() -> {
            List<Runnable> actions;
            synchronized (lock) {
                if (finished) return;
                finished = true;
                working = ok;
                actions = new ArrayList<>(waiting);
                waiting.clear();
            }
            for (Runnable action : actions) action.run();
        });
    }

    private boolean supports(Locale locale) {
        try {
            return working && tts != null && tts.isLanguageAvailable(locale) >= TextToSpeech.LANG_AVAILABLE;
        } catch (RuntimeException e) {
            return false;
        }
    }

    @PluginMethod
    public void status(PluginCall call) {
        Locale locale = Locale.forLanguageTag(call.getString("lang", "sk-SK"));
        whenReady(() -> {
            JSObject result = new JSObject();
            result.put("available", supports(locale));
            call.resolve(result);
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");
        Locale locale = Locale.forLanguageTag(call.getString("lang", "sk-SK"));
        float volume = Math.max(0f, Math.min(1f, call.getFloat("volume", 1f)));
        int queue = Boolean.TRUE.equals(call.getBoolean("append", false)) ? TextToSpeech.QUEUE_ADD : TextToSpeech.QUEUE_FLUSH;
        whenReady(() -> {
            if (supports(locale) && !text.isEmpty()) {
                Bundle params = new Bundle();
                params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volume);
                tts.setLanguage(locale);
                tts.speak(text, queue, params, "ks");
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) tts.stop();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) tts.shutdown();
    }
}
