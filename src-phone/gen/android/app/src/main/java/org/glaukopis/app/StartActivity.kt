package org.glaukopis.app

import android.content.ActivityNotFoundException
import android.content.ContentResolver
import android.content.Intent
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.Gravity
import android.view.ViewGroup
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ShareCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

/**
 * What the launcher starts (`docs/plans/an-app-for-android.md`, stage 1,
 * part C). It looks whether the device has a web view the page can run in
 * before anything of Glaukopis is loaded, and only then starts the page
 * (`MainActivity`). `MainActivity` cannot look itself: its parent starts
 * Rust and the window in its `onCreate`, which cannot be left uncalled, and
 * with no web view the app then stops with Android's own words.
 *
 * Where the web view will not do, it says so in a plain view of its own, in
 * the words of Android's string resources (the page and the core are not
 * running to say them), with a button to the app store where Android names
 * the package to update.
 *
 * It is also what another app starts (stage 3): Share, the menu over
 * selected words, and *New snippet* on the icon held down. What was handed
 * over is read here and put through the door before anything else is done,
 * since the leave to read another app's file is sure only while this
 * activity lives. It is kept silently (stage 5 of the plan for Snippets):
 * the door writes it into the notebook, or into the inbox where the page
 * runs, which is then told; Android's short message says it was added, and
 * this activity ends. Nothing of Glaukopis opens, and the writer stays in
 * the app they shared from: the activity is drawn as nothing. A file that
 * is no picture is not taken, and the message says so: a phone has no Files.
 */
class StartActivity : AppCompatActivity() {

  /** What was found of the web view. */
  private sealed class Found {
    object Fit : Found()
    object None : Found()
    class TooOld(val version: Int, val pkg: String?) : Found()
  }

  /** A share being put into the inbox: the page waits for it. */
  private var sharing = false

  /** Whether this activity is in front. */
  private var resumed = false

  /** Whether the page is started with a new snippet asked for. */
  private var newNote = false

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    // Read once: not where Android makes the activity again from what it kept, or a share would be taken twice.
    val again = savedInstanceState != null || intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0
    if (!again) startedFor(intent)
  }

  /** What another app started this for: a share taken in, or a new snippet asked for. */
  private fun startedFor(intent: Intent) {
    when (intent.action) {
      Intent.ACTION_PROCESS_TEXT -> {
        // Nothing is given back to the app the words were selected in.
        val words = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString() ?: ""
        share(words, "", emptyList())
      }
      Intent.ACTION_SEND -> {
        val words = intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString() ?: ""
        val subject = intent.getStringExtra(Intent.EXTRA_SUBJECT) ?: intent.getStringExtra(Intent.EXTRA_TITLE) ?: ""
        @Suppress("DEPRECATION")
        val file = intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)
        share(words, subject, listOfNotNull(file).filter { it.scheme == ContentResolver.SCHEME_CONTENT })
      }
      Intent.ACTION_SEND_MULTIPLE -> {
        val words = intent.getCharSequenceArrayListExtra(Intent.EXTRA_TEXT)?.joinToString("\n\n") { it.toString() }
          ?: intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString() ?: ""
        val subject = intent.getStringExtra(Intent.EXTRA_SUBJECT) ?: intent.getStringExtra(Intent.EXTRA_TITLE) ?: ""
        @Suppress("DEPRECATION")
        val files = intent.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM) ?: arrayListOf()
        share(words, subject, files.filter { it.scheme == ContentResolver.SCHEME_CONTENT })
      }
      NEW_NOTE -> newNote = true
    }
  }

  /**
   * Keeps what was handed over, on a thread of its own, with nothing drawn;
   * where it takes longer than half a second, a turning ring in the middle
   * of the screen. Only pictures and words are kept: the other files are
   * left where they are, and said in the message.
   */
  private fun share(words: String, subject: String, files: List<Uri>) {
    sharing = true
    val pictures = files.filter { isPicture(it) }
    val refused = files.size - pictures.size
    if (words.isBlank() && pictures.isEmpty()) {
      sharing = false
      val said = if (refused > 0) R.string.shared_only_pictures else R.string.shared_not_taken
      Toast.makeText(applicationContext, getString(said), Toast.LENGTH_LONG).show()
      finish()
      return
    }
    val ring = Handler(Looper.getMainLooper())
    ring.postDelayed({
      if (sharing && !isFinishing) {
        val turning = ProgressBar(this).apply { isIndeterminate = true }
        setContentView(FrameLayout(this).apply {
          addView(turning, FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER))
        })
      }
    }, 500)
    val app = sharedFrom()
    Thread {
      val answer = Sharing.put(applicationContext, words, subject, pictures, app)
      runOnUiThread { shared(answer, app, refused) }
    }.start()
  }

  /**
   * Whether a file handed over is a picture: by the kind the other app says
   * it is, else by the ending of its name.
   */
  private fun isPicture(uri: Uri): Boolean {
    val type = try {
      contentResolver.getType(uri)
    } catch (e: Exception) {
      null
    }
    if (type != null && type != "application/octet-stream") return type.startsWith("image/")
    val name = Sharing.nameOf(this, uri).lowercase()
    return PICTURE_ENDINGS.any { name.endsWith(".$it") }
  }

  /**
   * The app a thing was shared from, by its name, where Android says which
   * it was (the referrer), or the app says so itself as AndroidX's sharing
   * has it; nothing where neither does, or it is this app or the system.
   */
  private fun sharedFrom(): String {
    val pkg = referrer?.takeIf { it.scheme == "android-app" }?.host
      ?: ShareCompat.IntentReader(this).callingPackage
      ?: return ""
    if (pkg == packageName || pkg == "android") return ""
    return try {
      packageManager.getApplicationLabel(packageManager.getApplicationInfo(pkg, 0)).toString()
    } catch (e: Exception) {
      pkg
    }
  }

  /**
   * What came of a share, on the thread of the interface: said in Android's
   * short message, and the activity ended. Where it lies in the inbox, the
   * page that runs is told; a round is asked for, so that it goes to the
   * writer's other devices.
   */
  private fun shared(answer: Sharing.Answer, app: String, refused: Int) {
    sharing = false
    if (answer.id == null) {
      val why = answer.problem?.takeIf { it.isNotBlank() }
      val words = getString(R.string.shared_not_taken) + (if (why != null) ": $why" else "")
      // Asked of the application: the message is read when this activity is gone.
      Toast.makeText(applicationContext, words, Toast.LENGTH_LONG).show()
      finish()
      return
    }
    val lines = mutableListOf(getString(R.string.shared_added))
    if (refused > 0) lines.add(getString(R.string.shared_only_pictures))
    lines.addAll(answer.problems.take(3))
    Toast.makeText(applicationContext, lines.joinToString("\n"), if (lines.size > 1) Toast.LENGTH_LONG else Toast.LENGTH_SHORT).show()
    if (!answer.kept) MainActivity.kept(answer.id, app)
    Round.ask(applicationContext)
    finish()
    @Suppress("DEPRECATION")
    overridePendingTransition(0, 0)
  }

  override fun onPause() {
    resumed = false
    super.onPause()
  }

  /** In `onResume`, so that it looks again when one comes back from the app store. */
  override fun onResume() {
    super.onResume()
    resumed = true
    if (!sharing) proceed()
  }

  /** The web view looked at, and the page started where it will do, with what it is to show. */
  private fun proceed() {
    when (val found = look()) {
      is Found.Fit -> {
        val page = Intent(this, MainActivity::class.java)
        if (newNote) page.putExtra(NOTE, true)
        startActivity(page)
        finish()
        @Suppress("DEPRECATION")
        overridePendingTransition(0, 0)
      }
      is Found.None -> say(getString(R.string.web_view_none), packageName())
      is Found.TooOld -> say(getString(R.string.web_view_too_old, found.version, LEAST_WEB_VIEW), found.pkg)
    }
  }

  /** The package Android names as its web view, where it names one. */
  private fun packageName(): String? = WebView.getCurrentWebViewPackage()?.packageName

  /**
   * Whether the web view will do. Its version is read from the package
   * where the package is one whose version is Chromium's, with nothing of
   * the web view loaded; any other is asked for the user agent, within a
   * try, and what cannot be known is not refused.
   */
  private fun look(): Found {
    val pkg = WebView.getCurrentWebViewPackage() ?: return Found.None
    val name = pkg.packageName
    val chromium = name.startsWith("com.google.android.webview") || name == "com.android.webview" ||
      name.startsWith("com.android.chrome") || name.startsWith("com.chrome.")
    if (chromium) {
      val major = pkg.versionName?.substringBefore('.')?.toIntOrNull()
      if (major != null) return if (major < LEAST_WEB_VIEW) Found.TooOld(major, name) else Found.Fit
    }
    val agent = try {
      WebSettings.getDefaultUserAgent(this)
    } catch (e: Throwable) {
      return Found.None
    }
    val major = Regex("Chrome/(\\d+)").find(agent)?.groupValues?.get(1)?.toIntOrNull()
    return if (major != null && major < LEAST_WEB_VIEW) Found.TooOld(major, name) else Found.Fit
  }

  /** Shows why Glaukopis cannot start: a title, the words, and the button to the app store where there is a package to open. */
  private fun say(words: String, pkg: String?) {
    val gap = dp(24)
    val column = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setPadding(gap, gap, gap, gap)
    }
    column.addView(TextView(this).apply {
      text = getString(R.string.web_view_title)
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
      setTypeface(typeface, Typeface.BOLD)
    })
    column.addView(TextView(this).apply {
      text = words
      setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
      setPadding(0, gap, 0, gap)
    })
    if (pkg != null) {
      val button = Button(this).apply { text = getString(R.string.web_view_store) }
      button.setOnClickListener {
        try {
          startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$pkg")))
        } catch (e: ActivityNotFoundException) {
          column.removeView(button)
        }
      }
      column.addView(button, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT))
    }
    val scroll = ScrollView(this).apply { addView(column) }
    val ground = TypedValue()
    if (theme.resolveAttribute(android.R.attr.colorBackground, ground, true)) scroll.setBackgroundColor(ground.data)
    // Kept clear of the system's bars, as MainActivity keeps the page.
    ViewCompat.setOnApplyWindowInsetsListener(scroll) { view, insets ->
      val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
      view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
      WindowInsetsCompat.CONSUMED
    }
    setContentView(scroll)
  }

  private fun dp(value: Int): Int =
    TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()

  companion object {
    /**
     * The least version of the web view the page runs in: the newest of
     * what it uses came with 111. It stands in `vite.config.ts` too
     * (`chrome111`), and the two are changed together.
     */
    const val LEAST_WEB_VIEW = 111

    /** The action of *New snippet* on the icon held down (`res/xml/shortcuts.xml`). */
    const val NEW_NOTE = "org.glaukopis.app.NEW_NOTE"

    /** What the page is started with: that a new snippet is asked for. */
    const val NOTE = "org.glaukopis.app.note"

    /** How a picture is named, where the other app says nothing of its kind. */
    private val PICTURE_ENDINGS = listOf("png", "jpg", "jpeg", "jfif", "gif", "webp", "avif", "heic", "heif", "tif", "tiff", "bmp")
  }
}
