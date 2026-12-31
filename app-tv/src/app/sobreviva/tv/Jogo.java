package app.sobreviva.tv;

import android.app.Activity;
import android.os.Bundle;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/* Janela que abre o Sobreviva em tela cheia. O jogo vem do site, então este aplicativo não precisa ser atualizado. */
public class Jogo extends Activity {
  static final String SITE = "https://sobreviva.sintrafmaraba454.workers.dev/";
  static final String CASA = "sobreviva.sintrafmaraba454.workers.dev";
  WebView w; boolean semRede; long saida;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    w = new WebView(this);
    w.setBackgroundColor(0xff12100d);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true);
    w.setWebChromeClient(new WebChromeClient());
    w.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !CASA.equals(android.net.Uri.parse(u).getHost()); }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (!r.isForMainFrame()) return; semRede = true;
        v.loadDataWithBaseURL(null, "<meta charset=utf-8><body style='background:#12100d;color:#f6e7bf;font:32px sans-serif;text-align:center;padding-top:30vh'>Sem internet<br><br><small>Confira o Wi-Fi da TV e aperte OK para tentar de novo.</small>", "text/html", "utf-8", null);
      }
    });
    setContentView(w); w.setFocusable(true); w.setFocusableInTouchMode(true); w.requestFocus();
    abre();
  }
  void abre() { semRede = false; w.loadUrl(SITE + "?tv=1"); }

  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    int k = e.getKeyCode(); boolean solta = e.getAction() == KeyEvent.ACTION_UP;
    if (semRede && (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER || k == KeyEvent.KEYCODE_BUTTON_A)) { if (solta) abre(); return true; }
    if (k == KeyEvent.KEYCODE_BACK) {
      boolean doJogo = (e.getSource() & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD || (e.getFlags() & KeyEvent.FLAG_FALLBACK) != 0;
      if (doJogo) return true; // a bolinha do controle já é tratada pelo jogo
      if (solta) volta(); return true;
    }
    return super.dispatchKeyEvent(e);
  }
  void volta() {
    if (semRede) { finish(); return; }
    w.evaluateJavascript("window.svVolta ? svVolta() : 'sai'", new ValueCallback<String>() {
      @Override public void onReceiveValue(String r) {
        if (r != null && r.contains("ok")) return; long n = System.currentTimeMillis();
        if (n - saida < 2500) finish(); else { saida = n; android.widget.Toast.makeText(Jogo.this, "Aperte Voltar de novo para sair", android.widget.Toast.LENGTH_SHORT).show(); }
      }
    });
  }
  void cheia() { w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) { cheia(); w.requestFocus(); } }
  @Override protected void onPause() { w.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); }
  @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
}
