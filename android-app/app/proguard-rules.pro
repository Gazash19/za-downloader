# Keep WebView JS interface methods
-keepclassmembers class com.zadownloader.app.MainActivity$AndroidDownloadBridge {
    @android.webkit.JavascriptInterface <methods>;
}
