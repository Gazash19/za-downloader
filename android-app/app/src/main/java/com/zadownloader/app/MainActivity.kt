package com.zadownloader.app

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Message
import android.provider.MediaStore
import android.util.Base64
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.DownloadListener
import android.webkit.JavascriptInterface
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import java.io.File
import java.io.FileOutputStream

class MainActivity : AppCompatActivity() {

    companion object {
        private const val APP_URL = "https://za-downloader.vercel.app"
        private const val APP_HOST = "za-downloader.vercel.app"
    }

    private lateinit var swipeRefresh: SwipeRefreshLayout
    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }

        swipeRefresh = SwipeRefreshLayout(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#080C15"))
            setProgressBackgroundColorSchemeColor(Color.parseColor("#0F172A"))
            setColorSchemeColors(
                Color.parseColor("#06D6F0"),
                Color.parseColor("#3EF59B"),
                Color.parseColor("#2563EB")
            )
        }

        webView = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#080C15"))
        }

        swipeRefresh.addView(webView)
        setContentView(swipeRefresh)

        ViewCompat.setOnApplyWindowInsetsListener(swipeRefresh) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        configureWebView()

        swipeRefresh.setOnRefreshListener {
            webView.reload()
        }

        webView.setOnScrollChangeListener { _, _, scrollY, _, _ ->
            swipeRefresh.isEnabled = scrollY == 0
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    finish()
                }
            }
        })

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl(APP_URL)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = true
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        settings.setSupportMultipleWindows(true)
        settings.javaScriptCanOpenWindowsAutomatically = true
        settings.mediaPlaybackRequiresUserGesture = false

        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.addJavascriptInterface(AndroidDownloadBridge(), "AndroidDownloader")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val host = uri.host ?: return false
                if (host == APP_HOST || host.endsWith(".$APP_HOST")) {
                    return false
                }
                openExternalUrl(uri)
                return true
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                swipeRefresh.isRefreshing = false
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame == true) {
                    swipeRefresh.isRefreshing = false
                    showOfflinePage()
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onCreateWindow(
                view: WebView?,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message?
            ): Boolean {
                val href = view?.hitTestResult?.extra
                if (!href.isNullOrBlank()) {
                    openExternalUrl(Uri.parse(href))
                    return false
                }
                val tempWebView = WebView(this@MainActivity)
                tempWebView.webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        v: WebView?,
                        req: WebResourceRequest?
                    ): Boolean {
                        req?.url?.let { openExternalUrl(it) }
                        tempWebView.destroy()
                        return true
                    }
                }
                val transport = resultMsg?.obj as? WebView.WebViewTransport
                transport?.webView = tempWebView
                resultMsg?.sendToTarget()
                return true
            }
        }

        webView.setDownloadListener(DownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            if (url.startsWith("blob:")) {
                val safeName = URLUtil.guessFileName(url, contentDisposition, mimeType)
                    .replace("'", "")
                val safeMime = (mimeType ?: "application/octet-stream").replace("'", "")
                val js = """
                    (function() {
                        fetch('$url')
                          .then(function(r) { return r.blob(); })
                          .then(function(blob) {
                            var reader = new FileReader();
                            reader.onloadend = function() {
                              if (window.AndroidDownloader) {
                                window.AndroidDownloader.saveBase64File(reader.result, '$safeName', '$safeMime');
                              }
                            };
                            reader.readAsDataURL(blob);
                          });
                    })();
                """.trimIndent()
                webView.evaluateJavascript(js, null)
            } else {
                val fileName = URLUtil.guessFileName(url, contentDisposition, mimeType)
                enqueueNativeDownload(url, fileName, mimeType ?: "application/octet-stream", userAgent)
            }
        })
    }

    private fun openExternalUrl(uri: Uri) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, uri)
            startActivity(intent)
        } catch (_: Exception) {
            Toast.makeText(this, "Tidak dapat membuka link eksternal", Toast.LENGTH_SHORT).show()
        }
    }

    private fun enqueueNativeDownload(
        url: String,
        fileName: String,
        mimeType: String,
        userAgent: String? = null
    ) {
        try {
            val cleanName = fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
            val request = DownloadManager.Request(Uri.parse(url)).apply {
                setTitle(cleanName)
                setDescription("Mengunduh lewat Za_Downloader...")
                setMimeType(mimeType)
                setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                )
                setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, cleanName)
                addRequestHeader("User-Agent", userAgent ?: webView.settings.userAgentString)
                val cookies = CookieManager.getInstance().getCookie(url)
                if (!cookies.isNullOrEmpty()) {
                    addRequestHeader("Cookie", cookies)
                }
            }
            val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            dm.enqueue(request)
            runOnUiThread {
                Toast.makeText(this, "Mengunduh: $cleanName", Toast.LENGTH_SHORT).show()
            }
        } catch (_: Exception) {
            openExternalUrl(Uri.parse(url))
        }
    }

    private fun showOfflinePage() {
        val html = """
            <!DOCTYPE html>
            <html lang="id">
            <head>
              <meta charset="utf-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1" />
              <style>
                body {
                  margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
                  background: radial-gradient(85% 55% at 50% 0%, #152036 0%, #080c15 100%);
                  color: #e2e8f0; font-family: sans-serif; text-align: center; padding: 24px;
                }
                .card {
                  background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(6, 214, 240, 0.3);
                  border-radius: 16px; padding: 28px 24px; max-width: 320px; width: 100%;
                }
                h2 { margin: 0 0 8px; font-size: 20px; color: #fff; }
                p { margin: 0 0 20px; font-size: 14px; color: #94a3b8; line-height: 1.5; }
                button {
                  width: 100%; border: 0; border-radius: 12px; padding: 12px 18px;
                  font-weight: 700; font-size: 14px; color: #fff;
                  background: linear-gradient(90deg, #2563eb, #06b6d4, #22c55e);
                }
              </style>
            </head>
            <body>
              <div class="card">
                <h2>Koneksi Terputus</h2>
                <p>Pastikan internet aktif lalu coba muat ulang Za_Downloader.</p>
                <button onclick="window.location.href='$APP_URL'">Coba Lagi</button>
              </div>
            </body>
            </html>
        """.trimIndent()
        webView.loadDataWithBaseURL(APP_URL, html, "text/html", "utf-8", null)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    inner class AndroidDownloadBridge {
        @JavascriptInterface
        fun downloadUrl(url: String, fileName: String, mimeType: String) {
            enqueueNativeDownload(url, fileName, mimeType)
        }

        @JavascriptInterface
        fun saveBase64File(dataUri: String, fileName: String, mimeType: String) {
            try {
                val base64Content = dataUri.substringAfter("base64,", dataUri)
                val bytes = Base64.decode(base64Content, Base64.DEFAULT)
                val cleanName = fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_")

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val values = ContentValues().apply {
                        put(MediaStore.Downloads.DISPLAY_NAME, cleanName)
                        put(MediaStore.Downloads.MIME_TYPE, mimeType)
                        put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                    }
                    val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    if (uri != null) {
                        contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                    }
                } else {
                    val dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                    dir.mkdirs()
                    FileOutputStream(File(dir, cleanName)).use { it.write(bytes) }
                }

                runOnUiThread {
                    Toast.makeText(
                        this@MainActivity,
                        "Tersimpan di Download: $cleanName",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            } catch (_: Exception) {
                runOnUiThread {
                    Toast.makeText(
                        this@MainActivity,
                        "Gagal menyimpan file",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        }
    }
}
