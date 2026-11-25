package org.glaukopis.app

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.os.Environment
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import java.io.File

class MainActivity : TauriActivity() {
  /** Whether a new snippet was asked for, kept until the page asks (`asked`). */
  private val kept = Any()
  private var note = false

  /** The page's web view, by which it is told that something was asked. */
  private var webView: WebView? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    live = java.lang.ref.WeakReference(this)
    keepClear()
    // Not where Android makes the activity again from what it kept: what it
    // was started for then comes, if at all, by `onNewIntent` (found on the
    // emulator), and is taken once.
    if (savedInstanceState == null) startedFor(intent)
    // Made anew or again: a photograph taken while the process was ended lies there then.
    Thread { takeCameraLeavings() }.start()
  }

  override fun onDestroy() {
    if (live?.get() === this) live = null
    super.onDestroy()
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    startedFor(intent)
    tell()
  }

  /** What an intent of our own may hold (`StartActivity`): that a new snippet is asked for, kept until the page asks. */
  private fun startedFor(intent: Intent) {
    synchronized(kept) {
      if (intent.getBooleanExtra(StartActivity.NOTE, false)) note = true
    }
  }

  /** Tells the page that something was asked of it; where there is no page yet, it asks when it starts. */
  private fun tell() {
    runOnUiThread { webView?.evaluateJavascript("window.dispatchEvent(new Event('glaukopis-asked'))", null) }
  }

  companion object {
    /** The page that runs, where one does: told of what was shared into the inbox. */
    @Volatile private var live: java.lang.ref.WeakReference<MainActivity>? = null

    /** The things shared into the inbox while the page ran, by name, each with the app it came from, until the page asks. */
    private val things = mutableMapOf<String, String>()

    /**
     * A thing shared lies in the inbox, the page being there to take it in
     * (`StartActivity`): kept with the app it came from until the page asks,
     * and the page told, where its activity is there; else it asks when it
     * next starts in this process.
     */
    fun kept(id: String, app: String) {
      synchronized(things) { things[id] = app }
      live?.get()?.tell()
    }
  }

  /** Where wry makes the file the camera app writes into, and leaves it. */
  private fun cameraFolder(): File? = getExternalFilesDir(Environment.DIRECTORY_PICTURES)

  /**
   * What the camera left: Android may end the app while the camera is in
   * front, and the page that asked is then gone when the photograph comes.
   * A file that holds nothing is removed; every other is put into the inbox
   * as a thing shared, a note of its own, not looked at. The page is told,
   * with nothing asked, so that it takes the inbox in.
   */
  private fun takeCameraLeavings() {
    val left = cameraFolder()?.listFiles()?.filter { it.isFile } ?: return
    left.filter { it.length() == 0L }.forEach { it.delete() }
    val photographs = left.filter { it.exists() }
    if (photographs.isEmpty()) return
    Sharing.putFiles(applicationContext, photographs)
    tell()
  }

  /** Whenever the page leaves the front, Android is asked for a round when there is a network. */
  override fun onStop() {
    super.onStop()
    Round.ask(applicationContext)
  }

  /** What the page is given of the Android part: `window.glaukopisAndroid` (`src/lib/phone/android.d.ts`). */
  override fun onWebViewCreate(webView: WebView) {
    this.webView = webView
    webView.addJavascriptInterface(ForThePage(), "glaukopisAndroid")
  }

  /**
   * What the page asks of the Android part. The page is the app's
   * own, read from the app's file; each function takes what it says and
   * nothing else, and does its work on the thread of the interface.
   */
  inner class ForThePage {
    /** The ground behind the system's bars, `#rrggbb`, with their signs light on a dark ground and dark on a light one. */
    @JavascriptInterface
    fun ground(colour: String, dark: Boolean) {
      val parsed = try {
        Color.parseColor(colour)
      } catch (e: IllegalArgumentException) {
        return
      }
      runOnUiThread {
        findViewById<View>(android.R.id.content).setBackgroundColor(parsed)
        val bars = WindowCompat.getInsetsController(window, window.decorView)
        bars.isAppearanceLightStatusBars = !dark
        bars.isAppearanceLightNavigationBars = !dark
      }
    }

    /** Puts the app behind the others, as the system's Back does where nobody listens, its process kept. */
    @JavascriptInterface
    fun leave() {
      runOnUiThread { moveTaskToBack(true) }
    }

    /**
     * What was asked since the page last asked, as JSON, each thing told
     * once: `{"kept": {"<a thing in the inbox>": "<the app it came from>"}, "note": true}`.
     */
    @JavascriptInterface
    fun asked(): String {
      val said = JSONObject()
      synchronized(kept) {
        if (note) said.put("note", true)
        note = false
      }
      synchronized(things) {
        if (things.isNotEmpty()) said.put("kept", JSONObject(things as Map<*, *>))
        things.clear()
      }
      return said.toString()
    }

    /**
     * The keyboard brought up for what the page has given the cursor: Android
     * shows it by itself only after a touch, and a new snippet asked for from
     * the icon has had none.
     */
    @JavascriptInterface
    fun keyboard() {
      runOnUiThread {
        val view = webView ?: return@runOnUiThread
        view.requestFocus()
        val keys = getSystemService(INPUT_METHOD_SERVICE) as android.view.inputmethod.InputMethodManager
        keys.showSoftInput(view, android.view.inputmethod.InputMethodManager.SHOW_IMPLICIT)
      }
    }

    /** The photograph the camera left for the page has been taken in: its file is removed. */
    @JavascriptInterface
    fun photographed() {
      cameraFolder()?.listFiles()?.filter { it.isFile && it.name.startsWith("JPEG_") }?.forEach { it.delete() }
    }
  }

  /**
   * Android draws an app behind the system's bars, and lays the keyboard
   * over it. The page is kept clear of both: what holds it is made smaller
   * by as much as the bars and the keyboard take, so that the page itself
   * needs to know of neither. Without this a tap on what lies under the
   * bar at the top never reaches the page, and what is written at the foot
   * of a long note is written under the keyboard.
   */
  private fun keepClear() {
    val content = findViewById<View>(android.R.id.content)
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val bars = insets.getInsets(
        WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
      )
      val keyboard = insets.getInsets(WindowInsetsCompat.Type.ime())
      view.setPadding(bars.left, bars.top, bars.right, maxOf(bars.bottom, keyboard.bottom))
      WindowInsetsCompat.CONSUMED
    }
  }
}
