package com.app.pakeplus

import android.Manifest
import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.Environment
import android.util.Log
import android.view.GestureDetector
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.view.Gravity
import android.webkit.PermissionRequest
import android.webkit.JavascriptInterface
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.GeolocationPermissions
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.MimeTypeMap
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
// import android.view.Menu
// import android.view.WindowInsets
// import com.google.android.material.snackbar.Snackbar
// import com.google.android.material.navigation.NavigationView
// import androidx.navigation.findNavController
// import androidx.navigation.ui.AppBarConfiguration
// import androidx.navigation.ui.navigateUp
// import androidx.navigation.ui.setupActionBarWithNavController
// import androidx.navigation.ui.setupWithNavController
// import androidx.drawerlayout.widget.DrawerLayout
// import com.app.pakeplus.databinding.ActivityMainBinding
import androidx.appcompat.app.AppCompatActivity
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import android.widget.Button
import android.widget.ProgressBar
import android.widget.TextView
import android.app.AlertDialog
import android.app.Dialog
import android.graphics.Color
import android.content.res.ColorStateList
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.widget.ImageView
import android.widget.LinearLayout
import android.view.Window
import android.content.ClipData
import android.content.ClipboardManager
import androidx.core.content.ContextCompat
import androidx.core.net.toUri
import androidx.core.view.GestureDetectorCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import java.net.URISyntaxException
import java.net.URLDecoder
import android.util.Base64
import java.io.File
import java.io.FileOutputStream
import java.nio.charset.StandardCharsets
import kotlin.math.abs

class MainActivity : AppCompatActivity() {

//    private lateinit var appBarConfiguration: AppBarConfiguration
//    private lateinit var binding: ActivityMainBinding

    private lateinit var webView: WebView
    private lateinit var swipeRefresh: SwipeRefreshLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var errorOverlay: View
    private lateinit var errorDesc: TextView
    private var lastBackAt: Long = 0L
    private var homeUrl: String = ""
    private var appVer: String = "1.0.0"
    private lateinit var gestureDetector: GestureDetectorCompat
    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null
    private lateinit var fileChooserLauncher: ActivityResultLauncher<Intent>
    private lateinit var permissionLauncher: ActivityResultLauncher<Array<String>>
    private var pendingPermissionRequest: PermissionRequest? = null

    private lateinit var locationPermissionLauncher: ActivityResultLauncher<Array<String>>
    private var pendingGeolocationOrigin: String? = null
    private var pendingGeolocationCallback: GeolocationPermissions.Callback? = null

    // 全屏视频相关
    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null
    private var originalOrientation: Int = 0

    /** 是否从配置启用了全屏（隐藏状态栏+导航栏） */
    private var isFullScreenMode: Boolean = false

    /** 当前主文档是否已出现加载错误；仅成功时隐藏启动遮罩 */
    private var mainFrameLoadError: Boolean = false

    /** app.json 中 launch 非空时才显示启动图遮罩 */
    private var showLaunchSplash: Boolean = false

    /** app.json 中 screenOn 为 true */
    private var keepScreenOnFromConfig: Boolean = false

    /** 仅当 app.json 中 callPhone 为 true 才允许跳转拨号器 */
    private var allowCallPhoneFromConfig: Boolean = false

    /** 壳功能开关（来自管控台 fzapp.php，存本机 SharedPreferences；没拉到就按上次缓存 / 默认） */
    private var feat: JSONObject = JSONObject()
    private lateinit var cfgPrefs: android.content.SharedPreferences
    private var appDark = false
    private val OLD_FEAT = setOf("splash", "progress", "swipe", "error", "back", "weburl", "update")
    private var drawerOpen = false
    private var guideShown = false
    private var cacheCleared = false
    private var zoomCfg = false
    private var appNameStr = ""
    private var edgeDownX = -1f
    private var edgeDownY = -1f

    /** 功能设置（fzapp.php 的 opts，存本机） */
    private var opts: JSONObject = JSONObject()
    private var popupShownThisRun = false
    private var botBackBtn: View? = null
    private var botFwdBtn: View? = null

    // ===== 层级（与 single_main.xml 顶部注释保持同一套数值） =====
    private val Z_APP_OVERLAY = 40f        // 公告弹窗 / 更新提示 / 确认弹窗 / 长按菜单 / 上传选择 / 下载进度 / 悬浮菜单面板
    private val Z_FULLSCREEN_VIDEO = 45f   // 视频全屏
    private val Z_GUIDE = 60f              // 引导页（启动页 50 在 XML 里；弹层 40 永远在两者下面）
    private var guideActive = false
    private val drawerRowViews = ArrayList<LinearLayout>()
    private var drawerActiveIdx = 0
    private var drawerFxWeb: WebView? = null
    private var popupQueued = false
    private var updateDialogShown = false
    private val startupQueue = ArrayList<() -> Unit>()
    private val ovStack = ArrayList<Pair<View, () -> Unit>>()
    // 同一时间只弹一个「应用弹窗」（公告弹窗 / 更新提示排队依次弹，不叠在一起）
    private var modalOpen = false
    private val modalQ = ArrayList<() -> Unit>()

    /** 下拉刷新：经典圆环走原生 SwipeRefreshLayout；其它样式由网页层（fz_tools.js）接管触摸 */
    private fun swipeStyle(): String = optStr("swipe", "style", "spinner")
    private fun swipeNativeOn(): Boolean = featOn("swipe") && swipeStyle() == "spinner"

    private fun featOn(k: String): Boolean {
        return try {
            if (!feat.has(k)) k in OLD_FEAT else feat.optInt(k, if (k in OLD_FEAT) 1 else 0) != 0
        } catch (_: Throwable) { k in OLD_FEAT }
    }

    /** 实用工具（勾了任意一项都在顶部标题栏右侧显示 ⋮ 按钮 → 打开工具面板） */
    private val TOOL_KEYS = listOf("memo", "bookmark", "dark", "fontsize", "find", "autorefresh", "history", "qr", "copyall", "cleardata", "alwaystop")
    private fun hasAnyTool(): Boolean = TOOL_KEYS.any { featOn(it) }
    private fun openToolsPanel() {
        try { webView.evaluateJavascript("(function(){if(window.__fzToolsOpen)window.__fzToolsOpen();})();", null) } catch (_: Throwable) { }
    }

    /** 注入 / 重注入工具箱脚本（书签、备忘录、夜间模式、字号、查找、定时刷新、返回顶部、浏览记录、二维码） */
    private fun injectTools() {
        if (!::webView.isInitialized) return
        try {
            val clean = "(function(){var ids=['fz-tools-mask','fz-tools-dlg','fz-find-bar','fz-dark-st','fz-gotop-btn','fz-tools-css'];ids.forEach(function(i){var e=document.getElementById(i);if(e&&e.parentNode)e.parentNode.removeChild(e);});window.__FZ_TOOLS_READY=0;window.__fzToolsOpen=null;})();"
            webView.evaluateJavascript(clean, null)
            val tjs = assets.open("fz_tools.js").bufferedReader().use { it.readText() }
            val cj = JSONObject().put("feat", feat).put("opts", opts).toString()
            webView.evaluateJavascript("window.__FZ_CFG__=" + cj + ";" + tjs, null)
        } catch (_: Throwable) { }
    }

    private var fabAllowed = false
    private var fabHiddenByJs = false
    private fun syncFabVisible() {
        val fm = findViewById<View>(R.id.float_menu) ?: return
        fm.visibility = if (fabAllowed && !fabHiddenByJs) View.VISIBLE else View.GONE
    }

    private fun applyFeat() {
        fabAllowed = featOn("menu")
        syncFabVisible()
        if (::progressBar.isInitialized && !featOn("progress")) progressBar.visibility = View.GONE
        if (::swipeRefresh.isInitialized) swipeRefresh.isEnabled = swipeNativeOn()
        if (::swipeRefresh.isInitialized) swipeRefresh.isEnabled = swipeNativeOn()
        if (!featOn("splash")) {
            val sp = findViewById<View>(R.id.splash_overlay)
            if (sp != null) sp.visibility = View.GONE
        }
        // 顶栏 / 底部工具栏 / 侧边栏（勾了实用工具也自动显示顶栏：工具按钮 ⋮ 在顶栏右侧）
        val showTop = featOn("topbar") || featOn("drawer") || hasAnyTool()
        findViewById<View>(R.id.top_bar)?.visibility = if (showTop) View.VISIBLE else View.GONE
        findViewById<View>(R.id.top_menu)?.visibility = if (featOn("drawer")) View.VISIBLE else View.GONE
        findViewById<View>(R.id.top_tools)?.visibility = if (hasAnyTool()) View.VISIBLE else View.GONE
        findViewById<View>(R.id.bottom_bar)?.visibility = if (featOn("bottombar")) View.VISIBLE else View.GONE
        if (!featOn("drawer")) {
            if (drawerOpen) closeDrawer()
            findViewById<View>(R.id.drawer_scrim)?.visibility = View.GONE
            findViewById<View>(R.id.drawer_panel)?.visibility = View.GONE
        }
        // 全屏 / 常亮 / 禁止截屏 / 锁定竖屏
        if (featOn("fullscreen")) {
            hideSystemUI()
        } else if (!isFullScreenMode && customView == null) {
            showSystemUI()
        }
        if (featOn("keepon")) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else if (!keepScreenOnFromConfig) window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        if (featOn("secure")) window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        else window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
        requestedOrientation = if (featOn("portrait")) android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        else android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
        // 手势缩放 / 启动清缓存
        if (::webView.isInitialized) {
            val z = featOn("zoom") || zoomCfg
            webView.settings.setSupportZoom(z)
            webView.settings.builtInZoomControls = z
            webView.settings.displayZoomControls = false
            if (featOn("cache") && !cacheCleared) {
                cacheCleared = true
                webView.clearCache(true)
            }
        }
        if (featOn("guide")) showGuideIfNeeded()
        updateNavButtons()
        if (::webView.isInitialized) injectTools()
    }

    private fun openDrawer() {
        if (!featOn("drawer")) return
        val p = findViewById<View>(R.id.drawer_panel) ?: return
        val s = findViewById<View>(R.id.drawer_scrim) ?: return
        if (drawerOpen) return
        drawerOpen = true
        val w = (272 * resources.displayMetrics.density).toInt()
        p.translationX = -w.toFloat()
        p.visibility = View.VISIBLE
        s.visibility = View.VISIBLE
        p.animate().translationX(0f).setDuration(180).start()
        playDrawerFx(p)
    }

    private fun removeDrawerFx() {
        try {
            drawerFxWeb?.let { w ->
                (w.parent as? ViewGroup)?.removeView(w)
                try { w.destroy() } catch (_: Throwable) { }
            }
        } catch (_: Throwable) { }
        drawerFxWeb = null
    }

    /** 侧边栏打开动效：用透明 WebView 盖在侧边栏上播 canvas 动画（assets/drawer_fx.js，与预览/网页壳同一份脚本） */
    private fun playDrawerFx(panel: View) {
        removeDrawerFx()
        val kind = optStr("drawer", "anim", "")
        if (kind.isBlank() || !featOn("drawer")) return
        if (kind != "whale" && kind != "deer" && kind != "ring" && kind != "dragon" && kind != "tiger") return
        panel.postDelayed({
            try {
                if (!drawerOpen || isFinishing) return@postDelayed
                val root = findViewById<ViewGroup>(R.id.ConstraintLayout) ?: return@postDelayed
                val pr = IntArray(2); panel.getLocationOnScreen(pr)
                val head = findViewById<View>(R.id.drawer_photo_box)
                val hr = IntArray(2); head?.getLocationOnScreen(hr)
                val hTop = (if (hr != null) hr[1] else 0) - pr[1]
                val hH = head?.height ?: 0
                val spots = StringBuilder()
                for (rv in drawerRowViews) {
                    val lr = IntArray(2); rv.getLocationOnScreen(lr)
                    val top = lr[1] - pr[1]
                    if (top >= 0 && rv.height > 0) spots.append("<div class='fxi' style='top:" + top + "px;height:" + rv.height + "px'></div>")
                }
                val fxjs = assets.open("drawer_fx.js").bufferedReader().use { it.readText() }
                val html = "<!doctype html><html><head><meta charset='utf-8'><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}#dr{position:relative;width:100%;height:100%}.fxh,.fxi{position:absolute;left:0;right:0}</style></head><body><div id='dr'><div id='hd' class='fxh' style='top:" + hTop + "px;height:" + hH + "px'></div><div id='its'>" + spots + "</div></div><script>" + fxjs + "</script><script>try{window.FzDrawerFx.play(document.getElementById('dr'),'" + kind + "',{header:'#hd',items:'#its .fxi',onDone:function(){try{FzFx.done();}catch(e){}}});}catch(e){try{FzFx.done();}catch(e2){}}</script></body></html>"
                val w = WebView(this)
                w.setBackgroundColor(Color.TRANSPARENT)
                w.settings.javaScriptEnabled = true
                w.settings.domStorageEnabled = false
                w.setLayerType(View.LAYER_TYPE_SOFTWARE, null)
                w.isClickable = false
                w.setOnTouchListener { _, _ -> true }
                w.addJavascriptInterface(object { @android.webkit.JavascriptInterface fun done() { runOnUiThread { removeDrawerFx() } } }, "FzFx")
                val lp = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams(dpf(272f), ViewGroup.LayoutParams.MATCH_PARENT)
                lp.startToStart = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.PARENT_ID
                lp.topToTop = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.PARENT_ID
                lp.bottomToBottom = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.PARENT_ID
                w.elevation = dpf(25f).toFloat()
                root.addView(w, lp)
                drawerFxWeb = w
                w.loadDataWithBaseURL(null, html, "text/html", "utf-8", null)
            } catch (_: Throwable) { }
        }, 200)
    }

    private fun closeDrawer() {
        removeDrawerFx()
        if (!drawerOpen) return
        val p = findViewById<View>(R.id.drawer_panel) ?: return
        val s = findViewById<View>(R.id.drawer_scrim) ?: return
        drawerOpen = false
        val w = (272 * resources.displayMetrics.density).toInt()
        p.animate().translationX(-w.toFloat()).setDuration(160).withEndAction {
            p.visibility = View.GONE
            s.visibility = View.GONE
        }.start()
    }

    private fun updateNavButtons() {
        try {
            if (!::webView.isInitialized) return
            val canB = webView.canGoBack()
            val canF = webView.canGoForward()
            botBackBtn?.alpha = if (canB) 1f else 0.35f
            botFwdBtn?.alpha = if (canF) 1f else 0.35f
        } catch (_: Throwable) { }
    }

    /** 首次启动引导页（feature: guide）；有上传图片就显示图片，没有用默认图标；点完「开始使用」写本机标记 */
    private fun showGuideIfNeeded() {
        if (guideShown || !::cfgPrefs.isInitialized) return
        if (cfgPrefs.getBoolean("guide_done", false)) return
        val root = findViewById<ViewGroup>(R.id.ConstraintLayout) ?: return
        guideShown = true
        guideActive = true
        val d = resources.displayMetrics.density
        fun dp(v: Int) = (v * d).toInt()
        val name = appNameStr.ifBlank { applicationInfo.loadLabel(packageManager).toString() }
        var gidx = 0
        var gTotal = 0
        var btnHolder: TextView? = null
        var goPage: ((Int) -> Unit)? = null
        fun syncBtn() { btnHolder?.text = if (gTotal > 0 && gidx < gTotal - 1) "下一张" else "开始使用" }

        val box = android.widget.LinearLayout(this).apply {
            orientation = android.widget.LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.WHITE)
            isClickable = true
            isFocusable = true
            setPadding(dp(24), dp(24), dp(24), dp(24))
        }
        // 多图轮播引导（功能设置「引导页」传了图）：左右滑 / 小圆点 / 点「下一张 / 开始使用」
        val gimgs = ArrayList(optStrList("guide", "imgs"))
        if (gimgs.isEmpty() && optStr("guide", "img").isNotBlank()) { gimgs.add(optStr("guide", "img")) }
        val ico = ImageView(this).apply {
            setImageResource(R.mipmap.ic_launcher)
            layoutParams = android.widget.LinearLayout.LayoutParams(dp(88), dp(88))
        }
        if (gimgs.isEmpty()) {
            box.addView(ico)
        } else {
            val dpager = FrameLayout(this).apply {
                layoutParams = android.widget.LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(300))
            }
            box.addView(dpager)
            val pages = ArrayList<ImageView>()
            for (u in gimgs.take(5)) {
                val iv = ImageView(this).apply {
                    scaleType = ImageView.ScaleType.CENTER_CROP
                    setBackgroundColor(Color.parseColor("#F1F5F9"))
                    visibility = View.GONE
                }
                dpager.addView(iv, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
                pages.add(iv)
                Thread {
                    try {
                        val bmp = android.graphics.BitmapFactory.decodeStream(java.net.URL(u).openStream())
                        if (bmp != null) runOnUiThread { if (!isFinishing) iv.setImageBitmap(bmp) }
                    } catch (_: Throwable) { }
                }.start()
            }
            val dotsRow = android.widget.LinearLayout(this).apply {
                orientation = android.widget.LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER
                setPadding(0, dp(14), 0, dp(2))
            }
            box.addView(dotsRow)
            fun drawDots() {
                dotsRow.removeAllViews()
                for (i in pages.indices) {
                    val dot = View(this)
                    val lp = android.widget.LinearLayout.LayoutParams(if (i == gidx) dp(16) else dp(7), dp(7)).apply { leftMargin = dp(3); rightMargin = dp(3) }
                    dot.layoutParams = lp
                    dot.background = GradientDrawable().apply {
                        cornerRadius = dp(4).toFloat()
                        setColor(if (i == gidx) Color.parseColor("#18B67A") else Color.parseColor("#DCE4EE"))
                    }
                    dotsRow.addView(dot)
                }
            }
            fun showPage(i: Int) {
                gidx = i.coerceIn(0, pages.size - 1)
                for ((k, v) in pages.withIndex()) v.visibility = if (k == gidx) View.VISIBLE else View.GONE
                drawDots()
                syncBtn()
            }
            gTotal = pages.size
            goPage = { showPage(it) }
            showPage(0)
            // 左右滑动切图
            var downX = 0f
            dpager.setOnTouchListener { _, ev ->
                when (ev.action) {
                    MotionEvent.ACTION_DOWN -> { downX = ev.x; true }
                    MotionEvent.ACTION_UP -> {
                        val dx = ev.x - downX
                        if (dx < -dp(50)) showPage(gidx + 1) else if (dx > dp(50)) showPage(gidx - 1)
                        true
                    }
                    else -> true
                }
            }
            // 点小圆点切到下一张
            dotsRow.setOnClickListener { showPage((gidx + 1) % pages.size) }
        }
        val title = TextView(this).apply {
            textSize = 20f
            setTextColor(Color.parseColor("#1F2937"))
            gravity = Gravity.CENTER
            setPadding(0, dp(18), 0, 0)
        }
        box.addView(title)
        val desc = TextView(this).apply {
            textSize = 14f
            setTextColor(Color.parseColor("#59657A"))
            gravity = Gravity.CENTER
            setPadding(0, dp(10), 0, 0)
        }
        box.addView(desc)
        val btn = TextView(this).apply {
            textSize = 15f
            setTextColor(Color.WHITE)
            gravity = Gravity.CENTER
            background = GradientDrawable().apply { cornerRadius = dp(14).toFloat(); setColor(Color.parseColor("#18B67A")) }
        }
        val lp = android.widget.LinearLayout.LayoutParams(dp(180), dp(46)).apply { topMargin = dp(26) }
        box.addView(btn, lp)
        var step = 1
        fun render() {
            if (gimgs.isNotEmpty()) { title.visibility = View.GONE; desc.visibility = View.GONE; return }
            if (step == 1) {
                title.text = name
                desc.text = "欢迎使用，这是 $name 的安卓客户端"
                btn.text = "下一步"
            } else {
                title.text = "使用小提示"
                desc.text = "· 页面顶部往下拉可刷新\n· 长按图片或链接有菜单\n· 右下角 ≡ 有更多操作"
                btn.text = "开始使用"
            }
        }
        render()
        btnHolder = btn
        if (gimgs.isNotEmpty()) {
            title.visibility = View.GONE
            desc.visibility = View.GONE
            syncBtn()
        }
        fun finishGuide() {
            cfgPrefs.edit().putBoolean("guide_done", true).apply()
            guideActive = false
            try { root.removeView(box) } catch (_: Throwable) { }
            flushStartupQueue()
        }
        btn.setOnClickListener {
            if (gimgs.isNotEmpty()) {
                if (gidx < gTotal - 1) { goPage?.invoke(gidx + 1); return@setOnClickListener }
                finishGuide()
                return@setOnClickListener
            }
            if (step == 1) {
                step = 2
                render()
            } else {
                finishGuide()
            }
        }
        // 引导页在最顶层（60）：盖住启动页 50、应用弹层 40、标题栏/底栏/悬浮按钮/侧边栏
        box.elevation = dpf(Z_GUIDE).toFloat()
        root.addView(box, fullLp())
    }

    override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
        try {
            if (featOn("drawer") && !drawerOpen) {
                val d = resources.displayMetrics.density
                if (ev.action == MotionEvent.ACTION_DOWN) {
                    edgeDownX = ev.rawX
                    edgeDownY = ev.rawY
                } else if (ev.action == MotionEvent.ACTION_UP && edgeDownX >= 0f) {
                    val dx = ev.rawX - edgeDownX
                    val dy = Math.abs(ev.rawY - edgeDownY)
                    if (edgeDownX <= 24 * d && dx > 60 * d && dy < 150 * d) openDrawer()
                    edgeDownX = -1f
                } else if (ev.action == MotionEvent.ACTION_CANCEL) {
                    edgeDownX = -1f
                }
            }
        } catch (_: Throwable) { }
        return super.dispatchTouchEvent(ev)
    }

    @SuppressLint("SetJavaScriptEnabled", "ClickableViewAccessibility")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 初始化文件选择器
        fileChooserLauncher = registerForActivityResult(
            ActivityResultContracts.StartActivityForResult()
        ) { result ->
            val resultCode = result.resultCode
            val data = result.data

            if (fileUploadCallback == null) return@registerForActivityResult

            var results: Array<Uri>? = null

            if (resultCode == RESULT_OK && data != null) {
                val dataString = data.dataString
                val clipData = data.clipData

                if (clipData != null) {
                    // 多文件选择
                    results = Array(clipData.itemCount) { i ->
                        clipData.getItemAt(i).uri
                    }
                } else if (dataString != null) {
                    // 单文件选择
                    results = arrayOf(Uri.parse(dataString))
                }
            }

            fileUploadCallback?.onReceiveValue(results)
            fileUploadCallback = null
        }

        // 初始化运行时权限请求（摄像头 / 麦克风）
        permissionLauncher = registerForActivityResult(
            ActivityResultContracts.RequestMultiplePermissions()
        ) { permissions ->
            val request = pendingPermissionRequest
            if (request == null) {
                return@registerForActivityResult
            }

            // 所有相关权限都通过才允许 WebView 使用
            val allGranted = permissions.values.all { it }
            if (allGranted) {
                request.grant(request.resources)
            } else {
                request.deny()
            }
            pendingPermissionRequest = null
        }

        // 网页 HTML5 定位（navigator.geolocation）
        locationPermissionLauncher = registerForActivityResult(
            ActivityResultContracts.RequestMultiplePermissions()
        ) { results ->
            val origin = pendingGeolocationOrigin
            val geoCallback = pendingGeolocationCallback
            pendingGeolocationOrigin = null
            pendingGeolocationCallback = null
            if (origin != null && geoCallback != null) {
                val fine = results[Manifest.permission.ACCESS_FINE_LOCATION] == true
                val coarse = results[Manifest.permission.ACCESS_COARSE_LOCATION] == true
                geoCallback.invoke(origin, fine || coarse, false)
            }
        }

        // parseJsonWithNative
        val config = parseJsonWithNative(this, "app.json")
        val fullScreen = config?.get("fullScreen") as? Boolean ?: false
        val gesture = config?.get("gesture") as? Boolean ?: false
        val debug = config?.get("debug") as? Boolean ?: false
        val userAgent = config?.get("userAgent") as? String ?: ""
        val webUrl = config?.get("webUrl") as? String ?: "https://pakeplus.com/"
        val clearCache = config?.get("clearCache") as? Boolean ?: false
        val setZoom = config?.get("setZoom") as? Boolean ?: false
        allowCallPhoneFromConfig = config?.get("callPhone") as? Boolean ?: false
        val launchCfg = config?.get("launch") as? String
        showLaunchSplash = true
        homeUrl = webUrl
        appVer = (config?.get("version") as? String) ?: "1.0.0"
        zoomCfg = setZoom
        appNameStr = (config?.get("name") as? String) ?: ""
        keepScreenOnFromConfig = config?.get("screenOn") as? Boolean ?: false
        if (keepScreenOnFromConfig) {
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
        // enable debug by chrome://inspect
        WebView.setWebContentsDebuggingEnabled(debug)
        // config fullscreen
        isFullScreenMode = fullScreen
        if (fullScreen) {
            window.setFlags(
                WindowManager.LayoutParams.FLAG_FULLSCREEN,
                WindowManager.LayoutParams.FLAG_FULLSCREEN,
            )
            window.setFlags(
                WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION,
                WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION
            )
            window.navigationBarColor = android.graphics.Color.TRANSPARENT
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val lp = window.attributes
                lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                window.attributes = lp
            }
            // 低于 P 时在这里用旧 API 隐藏导航栏；P 及以上在 setContentView 后由 hideSystemUI() 统一处理
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
                @Suppress("DEPRECATION")
                window.decorView.systemUiVisibility = (
                        View.SYSTEM_UI_FLAG_FULLSCREEN or
                                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
                                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or
                                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
                                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or
                                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        )
            }
        }
        // 可以让内容视图的颜色延伸到屏幕边缘
        enableEdgeToEdge()
        setContentView(R.layout.single_main)
        // 启动图（图标+应用名）始终显示，页面加载完成后隐藏
        // set system safe area
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.ConstraintLayout))
        { view, insets ->
            val systemBar = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            // 底部同时让出输入法高度（edge-to-edge 下 adjustResize 不会自动缩，键盘弹起时内容/查找条要能露在键盘上面）
            view.setPadding(systemBar.left, systemBar.top, systemBar.right, maxOf(systemBar.bottom, ime.bottom))
            insets
        }
        // 全屏模式下隐藏状态栏和底部导航栏（Android 9+ 必须在这里调用，window 已就绪）
        if (isFullScreenMode) {
            window.decorView.post { hideSystemUI() }
        }
        webView = findViewById<WebView>(R.id.webview)
        swipeRefresh = findViewById(R.id.swipe_refresh)
        progressBar = findViewById(R.id.progress_bar)
        errorOverlay = findViewById(R.id.error_overlay)
        errorDesc = findViewById(R.id.error_desc)
        // 本机缓存：网址 + 功能开关（先在本地读出来，再用管控台的最新配置覆盖）
        cfgPrefs = getSharedPreferences("fz_shell_cfg", MODE_PRIVATE)
        try { feat = JSONObject(cfgPrefs.getString("feat", "{}") ?: "{}") } catch (_: Throwable) { feat = JSONObject() }
        try { opts = JSONObject(cfgPrefs.getString("opts", "{}") ?: "{}") } catch (_: Throwable) { opts = JSONObject() }
        appDark = try { cfgPrefs.getBoolean("app_dark", false) } catch (_: Throwable) { false }
        // 顶部标题栏 / 侧边栏遮罩 按钮（底栏 / 侧栏菜单项由 applyOpts() 动态生成）
        findViewById<View>(R.id.top_back)?.visibility = View.GONE   // 顶部标题栏不要返回按钮
        findViewById<View>(R.id.top_tools)?.setOnClickListener { openToolsPanel() }
        findViewById<View>(R.id.top_menu)?.setOnClickListener { if (drawerOpen) closeDrawer() else openDrawer() }
        findViewById<View>(R.id.drawer_scrim)?.setOnClickListener { closeDrawer() }
        swipeRefresh.setColorSchemeColors(android.graphics.Color.parseColor("#18B67A"))
        swipeRefresh.setOnChildScrollUpCallback { _, _ -> webView.scrollY > 0 }
        swipeRefresh.setOnRefreshListener {
            errorOverlay.visibility = View.GONE
            webView.reload()
        }
        findViewById<Button>(R.id.error_retry).setOnClickListener {
            errorOverlay.visibility = View.GONE
            progressBar.visibility = View.VISIBLE
            webView.reload()
        }
        findViewById<View>(R.id.float_menu).setOnClickListener {
            val custom = optItems("menu")
            val rows = ArrayList<Triple<Int, String, () -> Unit>>()
            if (custom.isNotEmpty()) {
                for ((idx, it) in custom.withIndex()) {
                    rows.add(Triple(iconRes(it.first), it.second) {
                        if (it.third.isNotBlank()) webView.loadUrl(it.third) else runDefault("menu", idx)
                    })
                }
            } else {
                rows.add(Triple(R.drawable.ic_fz_refresh, "刷新页面") { runDefault("menu", 0) })
                rows.add(Triple(R.drawable.ic_fz_home, "回到首页") { runDefault("menu", 1) })
                rows.add(Triple(R.drawable.ic_fz_copy, "复制当前链接") { runDefault("menu", 2) })
                rows.add(Triple(R.drawable.ic_fz_share, "分享当前链接") { runDefault("menu", 3) })
                rows.add(Triple(R.drawable.ic_fz_browser, "在浏览器打开") { runDefault("menu", 4) })
            }
            showFabMenu(rows)
        }
        webView.setOnLongClickListener {
            if (!featOn("longpress")) return@setOnLongClickListener false
            val hit = webView.hitTestResult
            val u = hit.extra
            when (hit.type) {
                WebView.HitTestResult.IMAGE_TYPE, WebView.HitTestResult.SRC_IMAGE_ANCHOR_TYPE -> {
                    if (u.isNullOrBlank()) return@setOnLongClickListener false
                    showSheet("图片", arrayListOf(
                        Triple(R.drawable.ic_fz_download, "保存图片") { startDownload(u, null, null, "image/*") },
                        Triple(R.drawable.ic_fz_copy, "复制图片链接") { copyText(u) },
                        Triple(R.drawable.ic_fz_share, "分享链接") { shareText(u) }
                    ))
                    true
                }
                WebView.HitTestResult.SRC_ANCHOR_TYPE -> {
                    if (u.isNullOrBlank()) return@setOnLongClickListener false
                    showSheet("链接", arrayListOf(
                        Triple(R.drawable.ic_fz_copy, "复制链接") { copyText(u) },
                        Triple(R.drawable.ic_fz_browser, "在浏览器打开") { try { startActivity(Intent(Intent.ACTION_VIEW, u.toUri())) } catch (_: Throwable) {} },
                        Triple(R.drawable.ic_fz_share, "分享链接") { shareText(u) }
                    ))
                    true
                }
                else -> false
            }
        }
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            setGeolocationEnabled(true)
            allowFileAccess = true
            useWideViewPort = true
            allowFileAccessFromFileURLs = true
            allowContentAccess = true
            allowUniversalAccessFromFileURLs = true
            loadWithOverviewMode = true
            mediaPlaybackRequiresUserGesture = false
            // setSupportMultipleWindows(true)
        }
        webView
        // set user agent
        if (userAgent.isNotEmpty()) {
            webView.settings.userAgentString = userAgent
        }

        webView.settings.loadWithOverviewMode = true
        webView.settings.setSupportZoom(setZoom)

        // clear cache
        if (clearCache) {
            webView.clearCache(true)
        }

        // 为 blob: 链接下载注入 JS 接口
        webView.addJavascriptInterface(JsInterface(this), "JsBridge")

        // inject js
        webView.webViewClient = MyWebViewClient(debug)

        // get web load progress
        webView.webChromeClient = MyChromeClient(this)

        // 网页内下载：点击下载链接时由 DownloadManager 保存到系统下载目录
        // blob:/data: 不能交给 DownloadManager，否则会抛异常甚至闪退（Canvas 导出常见）
        webView.setDownloadListener { url, userAgent, contentDisposition, mimetype, contentLength ->
            if (!featOn("transfer")) return@setDownloadListener
            if (tryHandleSpecialSchemeDownload(url, userAgent, contentDisposition, mimetype)) {
                return@setDownloadListener
            }
            startDownload(url, userAgent, contentDisposition, mimetype)
        }

        // Setup gesture detector
        gestureDetector =
            GestureDetectorCompat(this, object : GestureDetector.SimpleOnGestureListener() {
                override fun onFling(
                    e1: MotionEvent?,
                    e2: MotionEvent,
                    velocityX: Float,
                    velocityY: Float
                ): Boolean {
                    if (e1 == null) return false

                    val diffX = e2.x - e1.x
                    val diffY = e2.y - e1.y

                    // Only handle horizontal swipes
                    if (abs(diffX) > abs(diffY)) {
                        if (abs(diffX) > 100 && abs(velocityX) > 100) {
                            if (diffX > 0) {
                                // Swipe right - go back
                                if (webView.canGoBack()) {
                                    webView.goBack()
                                    return true
                                }
                            } else {
                                // Swipe left - go forward
                                if (webView.canGoForward()) {
                                    webView.goForward()
                                    return true
                                }
                            }
                        }
                    }
                    return false
                }
            })

        // Set touch listener for WebView
        webView.setOnTouchListener { _, event ->
            if (gesture) {
                gestureDetector.onTouchEvent(event)
            }
            false
        }

        // 应用一次功能开关和功能设置（本地缓存 / 刚拉到的配置）
        applyFeat()
        applyAppDark(appDark)
        maybeShowPopup()

        // 分站包：先用本机缓存的地址（没有就用 app.json 写死的）立刻打开；再从管控台拉最新配置，
        // 有变化才切新地址；拉不到就一直用本机缓存（管控台挂了也不影响 App）
        val cfgUrl = config?.get("cfgUrl") as? String ?: ""
        val cachedUrl = cfgPrefs.getString("web_url", "") ?: ""
        if (cachedUrl.startsWith("http://") || cachedUrl.startsWith("https://")) homeUrl = cachedUrl   // 首页 / 菜单「首页」都认管控台改过的新网址
        val startUrl = if (featOn("weburl") && (cachedUrl.startsWith("http://") || cachedUrl.startsWith("https://"))) cachedUrl else homeUrl
        if (cfgUrl.isNotBlank()) {
            webView.loadUrl(startUrl)
            Thread {
                var remoteUrl = ""
                var remoteVer = ""
                var remoteApk = ""
                var remoteDlPage = ""
                try {
                    val c = java.net.URL(cfgUrl).openConnection() as java.net.HttpURLConnection
                    c.connectTimeout = 2500
                    c.readTimeout = 3000
                    c.setRequestProperty("User-Agent", "fz-shell/1")
                    if (c.responseCode in 200..299) {
                        val t = c.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                        val j = JSONObject(t)
                        if (j.optInt("ok", 0) == 1) {
                            val u = j.optString("web_url", "")
                            // 网址 + 功能开关存本机，下次启动直接用；功能开关立刻生效
                            if (u.startsWith("http://") || u.startsWith("https://")) {
                                remoteUrl = u
                                cfgPrefs.edit().putString("web_url", u).putString("ver", j.optString("ver", "")).putString("apk", j.optString("apk", "")).apply()
                            }
                            val fj = j.optJSONObject("feat")
                            if (fj != null) {
                                cfgPrefs.edit().putString("feat", fj.toString()).apply()
                                runOnUiThread { if (!isFinishing) { feat = fj; applyFeat(); applyOpts() } }
                            }
                            val oj = j.optJSONObject("opts")
                            if (oj != null) {
                                cfgPrefs.edit().putString("opts", oj.toString()).apply()
                                runOnUiThread { if (!isFinishing) { opts = oj; applyOpts(); maybeShowPopup() } }
                            }
                            remoteVer = j.optString("ver", "")
                            remoteApk = j.optString("apk", "")
                            remoteDlPage = j.optString("dl_page", "")
                        }
                    }
                    c.disconnect()
                } catch (_: Throwable) { }
                runOnUiThread {
                    if (!isFinishing) {
                        if (remoteUrl.isNotBlank()) {
                            if (remoteUrl != homeUrl) homeUrl = remoteUrl   // 改了网址，默认首页跟着换成新网址
                            if (featOn("weburl") && remoteUrl != startUrl) webView.loadUrl(remoteUrl)
                        }
                        if (remoteVer.isNotBlank() && featOn("update") && isNewerVer(remoteVer, appVer)) {
                            val utxt = optStr("update", "text").ifBlank { "当前版本 $appVer，是否下载安装新版本？" }
                            enqueueStartup {
                                if (!updateDialogShown && !isFinishing) {
                                    updateDialogShown = true
                                    runModal {
                                        showUpdateDialog("发现新版本 $remoteVer", utxt, remoteApk, remoteDlPage, onDismiss = { endModal() })
                                    }
                                }
                            }
                        }
                    }
                }
            }.start()
        } else {
            webView.loadUrl(startUrl)
        }

//        binding = ActivityMainBinding.inflate(layoutInflater)
//        setContentView(R.layout.single_main)

//        setSupportActionBar(binding.appBarMain.toolbar)

//        binding.appBarMain.fab.setOnClickListener { view ->
//            Snackbar.make(view, "Replace with your own action", Snackbar.LENGTH_LONG)
//                .setAction("Action", null)
//                .setAnchorView(R.id.fab).show()
//        }

//        val drawerLayout: DrawerLayout = binding.drawerLayout
//        val navView: NavigationView = binding.navView
//        val navController = findNavController(R.id.nav_host_fragment_content_main)

        // Passing each menu ID as a set of Ids because each
        // menu should be considered as top level destinations.
//        appBarConfiguration = AppBarConfiguration(
//            setOf(
//                R.id.nav_home, R.id.nav_gallery, R.id.nav_slideshow
//            ), drawerLayout
//        )
//        setupActionBarWithNavController(navController, appBarConfiguration)
//        navView.setupWithNavController(navController)
    }


    override fun onPause() {
        super.onPause()
        webView.onPause()
        // 如果正在全屏播放视频，暂停播放
        if (customView != null) {
            webView.pauseTimers()
        }
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        // 恢复 WebView 的定时器
        webView.resumeTimers()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        // 全屏模式下窗口重新获得焦点时再次隐藏导航栏（用户从边缘滑出后会自动再隐藏）
        if (hasFocus && isFullScreenMode && customView == null) {
            hideSystemUI()
        }
    }

    override fun onDestroy() {
        // 清理全屏视图
        if (customView != null) {
            hideCustomView()
        }
        webView.destroy()
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        // 应用弹层优先：先关最上层的弹层（公告弹窗/更新提示/长按菜单/下载进度/悬浮菜单面板）
        if (closeTopOverlay()) return
        if (drawerOpen) { closeDrawer(); return }
        // 如果正在全屏播放视频，先退出全屏
        if (customView != null) {
            hideCustomView()
            return
        }

        if (webView.canGoBack() && featOn("back")) {
            webView.goBack()
            return
        }
        if (!featOn("back")) {
            super.onBackPressed()
            return
        }
        val now = System.currentTimeMillis()
        if (now - lastBackAt < 2000L) {
            super.onBackPressed()
        } else {
            lastBackAt = now
            Toast.makeText(this, "再按一次退出", Toast.LENGTH_SHORT).show()
        }
    }

    private fun isNewerVer(remote: String, local: String): Boolean {
        val a = remote.split(".").map { it.toIntOrNull() ?: 0 }
        val b = local.split(".").map { it.toIntOrNull() ?: 0 }
        val n = maxOf(a.size, b.size)
        for (i in 0 until n) {
            val x = a.getOrElse(i) { 0 }
            val y = b.getOrElse(i) { 0 }
            if (x != y) return x > y
        }
        return false
    }

    private fun copyText(t: String) {
        val cm = getSystemService(ClipboardManager::class.java)
        cm.setPrimaryClip(ClipData.newPlainText("link", t))
        showTopToast(this, "已复制", Toast.LENGTH_SHORT)
    }

    private fun shareText(t: String) {
        try {
            val i = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, t)
            }
            startActivity(Intent.createChooser(i, "分享"))
        } catch (_: Throwable) { }
    }

    private fun showErrorPage(desc: String) {
        errorDesc.text = desc
        hideSplashOverlay()
        errorOverlay.visibility = View.VISIBLE
        progressBar.visibility = View.GONE
        if (::swipeRefresh.isInitialized) swipeRefresh.isRefreshing = false
    }

    // 显示全屏视频
    private fun showCustomView(view: View, callback: WebChromeClient.CustomViewCallback) {
        // 如果已经有全屏视图，先隐藏它
        if (customView != null) {
            hideCustomView()
            return
        }

        customView = view
        customViewCallback = callback

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        // 保存当前屏幕方向
        originalOrientation = requestedOrientation

        // 获取根布局（与启动页/引导页同一层级栈，按 elevation 排：全屏视频 45，压住标题栏/弹层）
        val rootView = findViewById<ViewGroup>(R.id.ConstraintLayout) ?: return

        // 创建全屏容器
        val fullscreenContainer = FrameLayout(this).apply {
            setBackgroundColor(android.graphics.Color.BLACK)
            elevation = dpf(Z_FULLSCREEN_VIDEO).toFloat()
        }

        // 将全屏视图添加到容器
        fullscreenContainer.addView(view)

        // 将容器添加到根布局
        rootView.addView(fullscreenContainer, fullLp())

        // 隐藏系统UI
        hideSystemUI()

        // 隐藏WebView
        webView.visibility = View.GONE
    }

    // 隐藏全屏视频
    private fun hideCustomView() {
        if (customView == null) return

        // 恢复系统UI
        showSystemUI()

        // 显示WebView
        webView.visibility = View.VISIBLE

        // 移除全屏容器（它的父布局就是 single_main 根布局）
        val fullscreenContainer = customView?.parent as? ViewGroup
        fullscreenContainer?.let {
            (it.parent as? ViewGroup)?.removeView(it)
        }

        // 调用回调
        customViewCallback?.onCustomViewHidden()

        // 清理
        customView = null
        customViewCallback = null

        // 恢复屏幕方向
        requestedOrientation = originalOrientation

        if (!keepScreenOnFromConfig) {
            window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }

    // 隐藏系统UI（全屏模式）
    private fun hideSystemUI() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.insetsController?.let {
                it.hide(android.view.WindowInsets.Type.systemBars())
                // 设置系统栏行为：通过滑动显示临时栏
                try {
                    @Suppress("NewApi")
                    it.systemBarsBehavior =
                        android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                } catch (e: Exception) {
                    // 如果常量不可用，忽略此设置
                    Log.w("MainActivity", "BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE not available", e)
                }
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                    View.SYSTEM_UI_FLAG_FULLSCREEN
                            or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    )
        }
    }

    // 显示系统UI
    private fun showSystemUI() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.insetsController?.show(android.view.WindowInsets.Type.systemBars())
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_VISIBLE
        }
    }

    /** ===== 功能设置（opts）相关 ===== */
    private fun optStr(section: String, key: String, def: String = ""): String {
        return try { opts.optJSONObject(section)?.optString(key, def) ?: def } catch (_: Throwable) { def }
    }
    private fun optStrList(section: String, key: String): List<String> {
        val out = ArrayList<String>()
        try {
            val arr = opts.optJSONObject(section)?.optJSONArray(key) ?: return out
            for (i in 0 until arr.length()) {
                val u = arr.optString(i, "")
                if (u.isNotBlank()) out.add(u)
            }
        } catch (_: Throwable) { }
        return out
    }
    private fun optItems(section: String): List<Triple<String, String, String>> {
        val out = ArrayList<Triple<String, String, String>>()
        try {
            val arr = opts.optJSONObject(section)?.optJSONArray("items") ?: return out
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                val ic = o.optString("icon", "link"); val nm = o.optString("name", ""); val u = o.optString("url", "")
                if (nm.isBlank() && u.isBlank()) continue
                out.add(Triple(ic, nm, u))
            }
        } catch (_: Throwable) { }
        return out
    }
    data class OptItem(val icon: String, val name: String, val url: String, val icolor: String, val tcolor: String)

    private fun optItemsFull(section: String): List<OptItem> {
        val out = ArrayList<OptItem>()
        try {
            val arr = opts.optJSONObject(section)?.optJSONArray("items") ?: return out
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                val ic = o.optString("icon", "link"); val nm = o.optString("name", ""); val u = o.optString("url", "")
                if (nm.isBlank() && u.isBlank()) continue
                out.add(OptItem(ic, nm, u, o.optString("icolor", ""), o.optString("tcolor", "")))
            }
        } catch (_: Throwable) { }
        return out
    }

    private fun hexColor(s: String): Int? {
        if (!Regex("^#[0-9a-fA-F]{6}$").matches(s)) return null
        return try { Color.parseColor(s) } catch (_: Throwable) { null }
    }

    /** 图标 key → 矢量图标（共用图标库：drawable/ic_fz_<key>.xml，按名字查，不写死清单） */
    private fun iconRes(k: String): Int {
        if (k.isBlank()) return R.drawable.ic_fz_link
        val id = try { resources.getIdentifier("ic_fz_" + k, "drawable", packageName) } catch (_: Throwable) { 0 }
        return if (id != 0) id else R.drawable.ic_fz_link
    }
    private fun dpf(v: Float): Int = (v * resources.displayMetrics.density).toInt()

    private fun runDefault(section: String, idx: Int) {
        val cur = try { webView.url ?: homeUrl } catch (_: Throwable) { homeUrl }
        when (section) {
            "bottombar" -> when (idx) {
                0 -> if (webView.canGoBack()) webView.goBack()
                1 -> if (webView.canGoForward()) webView.goForward()
                2 -> webView.reload()
                else -> webView.loadUrl(homeUrl)
            }
            "drawer" -> when (idx) {
                0 -> webView.loadUrl(homeUrl)
                1 -> webView.reload()
                2 -> copyText(cur)
                3 -> shareText(cur)
                4 -> try { startActivity(Intent(Intent.ACTION_VIEW, cur.toUri())) } catch (_: Throwable) { }
                else -> { webView.clearCache(true); showTopToast(this, "缓存已清除", Toast.LENGTH_SHORT) }
            }
            else -> when (idx) {
                0 -> webView.reload()
                1 -> webView.loadUrl(homeUrl)
                2 -> copyText(cur)
                3 -> shareText(cur)
                else -> try { startActivity(Intent(Intent.ACTION_VIEW, cur.toUri())) } catch (_: Throwable) { }
            }
        }
    }

    // ===== 启动层与应用弹层（同一层级栈：启动页 50 / 引导页 60 永远压住弹层 40） =====

    /** 启动页或引导页还在显示 → 公告弹窗 / 更新提示先排队，等它们结束后再弹 */
    private fun onboardingBusy(): Boolean {
        if (guideActive) return true
        val sp = findViewById<View>(R.id.splash_overlay)
        return sp != null && sp.visibility == View.VISIBLE
    }

    private fun enqueueStartup(fn: () -> Unit) {
        if (onboardingBusy()) startupQueue.add(fn) else fn()
    }

    private fun flushStartupQueue() {
        if (onboardingBusy()) return
        val q = ArrayList(startupQueue)
        startupQueue.clear()
        for (f in q) { try { f() } catch (_: Throwable) { } }
    }

    /** 铺满 single_main 根布局的约束参数（ConstraintLayout 里别用 MATCH_PARENT 裸加，显式四边贴父最稳） */
    private fun fullLp(): androidx.constraintlayout.widget.ConstraintLayout.LayoutParams {
        val lp = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams(0, 0)
        lp.startToStart = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.PARENT_ID
        lp.endToEnd = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.PARENT_ID
        lp.topToTop = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.PARENT_ID
        lp.bottomToBottom = androidx.constraintlayout.widget.ConstraintLayout.LayoutParams.PARENT_ID
        return lp
    }

    private fun closeTopOverlay(): Boolean {
        val top = ovStack.lastOrNull() ?: return false
        try { top.second() } catch (_: Throwable) { }
        return true
    }

    /** 应用弹窗互斥排队：当前弹窗关掉后再弹下一个 */
    private fun runModal(show: () -> Unit) {
        if (modalOpen) { modalQ.add(show); return }
        modalOpen = true
        try { show() } catch (_: Throwable) { endModal() }
    }

    private fun endModal() {
        modalOpen = false
        if (modalQ.isNotEmpty()) {
            val next = modalQ.removeAt(0)
            modalOpen = true
            try { next() } catch (_: Throwable) { endModal() }
        }
    }

    /**
     * 应用弹层统一入口：挂在 single_main 根布局（R.id.ConstraintLayout）里，按 elevation 排层级。
     * 不用系统 Dialog：Dialog 是独立窗口，永远盖在整个 Activity 上面（包括启动页 50、引导页 60），
     * 这就是「启动时公告弹窗把启动页/引导页遮住」的根因。
     */
    private fun showAppOverlay(
        box: View,
        widthPx: Int,
        dim: Int = 0x99000000.toInt(),
        gravity: Int = Gravity.CENTER,
        layer: Float = Z_APP_OVERLAY,
        cancelable: Boolean = true,
        onClose: () -> Unit = {}
    ): (() -> Unit)? {
        if (isFinishing) return null
        val root = findViewById<ViewGroup>(R.id.ConstraintLayout) ?: return null
        val container = FrameLayout(this).apply {
            setBackgroundColor(dim)
            isClickable = true
            isFocusable = true
        }
        container.addView(box, FrameLayout.LayoutParams(widthPx, ViewGroup.LayoutParams.WRAP_CONTENT, gravity))
        box.isClickable = true
        var closed = false
        var close: () -> Unit = {}
        close = {
            if (!closed) {
                closed = true
                ovStack.removeAll { it.first === container }
                try { (container.parent as? ViewGroup)?.removeView(container) } catch (_: Throwable) { }
                try { onClose() } catch (_: Throwable) { }
            }
        }
        if (cancelable) container.setOnClickListener { close() }
        try {
            container.elevation = dpf(layer).toFloat()
            root.addView(container, fullLp())
        } catch (_: Throwable) { return null }
        ovStack.add(container to close)
        return close
    }

    private fun makeMenuRow(icon: Int, label: String, color: Int = Color.parseColor("#1F2937"), onClick: () -> Unit): View {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dpf(18f), 0, dpf(16f), 0)
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dpf(48f))
            isClickable = true
            setOnClickListener { onClick() }
        }
        val iv = ImageView(this).apply {
            setImageResource(icon)
            setColorFilter(color)
        }
        row.addView(iv, LinearLayout.LayoutParams(dpf(19f), dpf(19f)))
        val tv = TextView(this).apply {
            text = label
            textSize = 14.5f
            setTextColor(color)
            setPadding(dpf(12f), 0, 0, 0)
            maxLines = 1
            ellipsize = android.text.TextUtils.TruncateAt.END
        }
        row.addView(tv, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        return row
    }

    private var fabOverlay: FrameLayout? = null
    private fun closeFabMenu() {
        val ov = fabOverlay ?: return
        fabOverlay = null
        ovStack.removeAll { it.first === ov }
        try { (ov.parent as? ViewGroup)?.removeView(ov) } catch (_: Throwable) { }
    }

    /** 悬浮菜单：用页面内（同一窗口）的透明遮罩 + 面板，面板固定在悬浮按钮正上方，绝不会遮住按钮 */
    private fun showFabMenu(rows: List<Triple<Int, String, () -> Unit>>) {
        if (isFinishing) return
        try {
            closeFabMenu()
            val fab = findViewById<View>(R.id.float_menu) ?: return
            val content = findViewById<ViewGroup>(R.id.ConstraintLayout) ?: return
            val box = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dpf(4f), dpf(6f), dpf(4f), dpf(6f))
                background = GradientDrawable().apply {
                    cornerRadius = dpf(16f).toFloat()
                    setColor(Color.WHITE)
                }
                elevation = dpf(12f).toFloat()
            }
            for (r in rows) {
                box.addView(makeMenuRow(r.first, r.second, Color.parseColor("#1F2937")) { closeFabMenu(); r.third() })
            }
            val menuW = dpf(196f)
            box.measure(
                View.MeasureSpec.makeMeasureSpec(menuW, View.MeasureSpec.EXACTLY),
                View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED)
            )
            val menuH = box.measuredHeight
            val overlay = FrameLayout(this)
            overlay.isClickable = true
            overlay.setOnClickListener { closeFabMenu() }
            overlay.elevation = dpf(Z_APP_OVERLAY).toFloat()
            content.addView(overlay, fullLp())
            overlay.addView(box, FrameLayout.LayoutParams(menuW, ViewGroup.LayoutParams.WRAP_CONTENT))
            fabOverlay = overlay
            ovStack.add(overlay to { closeFabMenu() })
            box.post {
                try {
                    val fl = IntArray(2); fab.getLocationOnScreen(fl)
                    val ol = IntArray(2); overlay.getLocationOnScreen(ol)
                    val fx = fl[0] - ol[0]
                    val fy = fl[1] - ol[1]
                    val mh = if (box.height > 0) box.height else menuH
                    val lp = box.layoutParams as FrameLayout.LayoutParams
                    lp.leftMargin = ((fx + fab.width) - menuW).coerceAtLeast(dpf(10f))
                    lp.topMargin = (fy - mh - dpf(10f)).coerceAtLeast(dpf(10f))   // 面板底边在按钮上方 10dp
                    box.layoutParams = lp
                } catch (_: Throwable) { }
            }
        } catch (_: Throwable) { }
    }

    /** 自绘底部弹层（长按菜单 / 上传选择 都用它，不用系统 AlertDialog） */
    private fun showSheet(title: String, rows: List<Triple<Int, String, () -> Unit>>) {
        if (isFinishing) return
        try {
            val box = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dpf(6f), dpf(10f), dpf(6f), dpf(10f))
                background = GradientDrawable().apply { cornerRadius = dpf(22f).toFloat(); setColor(Color.WHITE) }
            }
            var closeDlg: (() -> Unit)? = null
            if (title.isNotBlank()) {
                val tv = TextView(this).apply {
                    text = title; textSize = 12.5f; setTextColor(Color.parseColor("#8A919E"))
                    gravity = Gravity.CENTER; setPadding(0, dpf(8f), 0, dpf(6f))
                }
                box.addView(tv)
            }
            for (r in rows) {
                box.addView(makeMenuRow(r.first, r.second, Color.parseColor("#1F2937")) { closeDlg?.invoke(); r.third() })
            }
            box.addView(View(this).apply {
                setBackgroundColor(Color.parseColor("#EEF0F4"))
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dpf(1f))
            })
            val cancel = TextView(this).apply {
                text = "取消"; textSize = 15f; setTextColor(Color.parseColor("#64748B")); gravity = Gravity.CENTER
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dpf(46f))
                isClickable = true
                setOnClickListener { closeDlg?.invoke() }
            }
            box.addView(cancel)
            closeDlg = showAppOverlay(box, (resources.displayMetrics.widthPixels * 0.92).toInt(), gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL)
        } catch (_: Throwable) { }
    }

    /** 自绘弹窗（更新提示 / 公告弹窗） */

    // ================= 应用内更新（弹窗两种方式 + 下载进度 + 自动安装） =================

    /** 发现新版本弹窗：应用内更新（带进度）/ 浏览器下载 / 以后再说 */
    private fun showUpdateDialog(title: String, msg: String, apkUrl: String, dlPage: String = "", onDismiss: () -> Unit = {}) {
        if (isFinishing) { onDismiss(); return }
        try {
            val box = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dpf(22f), dpf(22f), dpf(22f), dpf(16f))
                background = GradientDrawable().apply { cornerRadius = dpf(18f).toFloat(); setColor(Color.WHITE) }
                gravity = Gravity.CENTER_HORIZONTAL
            }
            var closeDlg: (() -> Unit)? = null
            box.addView(TextView(this).apply {
                text = title; textSize = 19f; setTextColor(Color.parseColor("#111827")); gravity = Gravity.CENTER
                setTypeface(typeface, android.graphics.Typeface.BOLD)
            })
            box.addView(TextView(this).apply {
                text = richHtml(msg, Gravity.CENTER)
                textSize = 14f; setTextColor(Color.parseColor("#59657A")); gravity = Gravity.CENTER
                setPadding(0, dpf(12f), 0, dpf(4f)); setLineSpacing(dpf(2f).toFloat(), 1f)
            }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
            val canInApp = apkUrl.startsWith("http://") || apkUrl.startsWith("https://")
            val bIn = TextView(this).apply {
                text = "立即更新（应用内下载安装）"; textSize = 14.5f; setTextColor(Color.WHITE); gravity = Gravity.CENTER
                background = GradientDrawable().apply { cornerRadius = dpf(12f).toFloat(); setColor(Color.parseColor("#18B67A")) }
            }
            box.addView(bIn, LinearLayout.LayoutParams(MATCH_PARENT_LP(), dpf(44f)).apply { topMargin = dpf(16f) })
            bIn.setOnClickListener {
                closeDlg?.invoke()
                if (canInApp) startInAppUpdate(apkUrl) else showTopToast(this, "暂无下载地址", Toast.LENGTH_SHORT)
            }
            val bOut = TextView(this).apply {
                text = "用浏览器打开下载页"; textSize = 14.5f; setTextColor(Color.parseColor("#374151")); gravity = Gravity.CENTER
                background = GradientDrawable().apply { cornerRadius = dpf(12f).toFloat(); setColor(Color.WHITE); setStroke(dpf(1f), Color.parseColor("#DCE4EE")) }
            }
            box.addView(bOut, LinearLayout.LayoutParams(MATCH_PARENT_LP(), dpf(44f)).apply { topMargin = dpf(10f) })
            bOut.setOnClickListener {
                val target = if (dlPage.isNotBlank()) dlPage else apkUrl
                if (target.isBlank()) { showTopToast(this, "暂无下载地址", Toast.LENGTH_SHORT); return@setOnClickListener }
                closeDlg?.invoke()
                try { startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(target))) } catch (_: Throwable) { showTopToast(this, "打不开浏览器", Toast.LENGTH_SHORT) }
            }
            val bNo = TextView(this).apply {
                text = "以后再说"; textSize = 13.5f; setTextColor(Color.parseColor("#8A919E")); gravity = Gravity.CENTER
            }
            box.addView(bNo, LinearLayout.LayoutParams(MATCH_PARENT_LP(), dpf(40f)).apply { topMargin = dpf(4f) })
            bNo.setOnClickListener { closeDlg?.invoke() }
            closeDlg = showAppOverlay(box, (resources.displayMetrics.widthPixels * 0.86).toInt(), onClose = onDismiss)
            if (closeDlg == null) onDismiss()
        } catch (_: Throwable) { onDismiss() }
    }

    private fun MATCH_PARENT_LP(): Int = ViewGroup.LayoutParams.MATCH_PARENT

    /** 应用内更新：复用网页下载那条通道（DownloadManager 下到公共下载目录 → 弹进度卡 → 下完自动调起安装） */
    private fun startInAppUpdate(url: String) {
        try {
            val fn = "app-update.apk"
            val req = DownloadManager.Request(Uri.parse(url))
                .setTitle("新版本下载")
                .setDescription("正在下载新版本")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setMimeType("application/vnd.android.package-archive")
                .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fn)
            val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val id = dm.enqueue(req)
            watchDownload(dm, id, fn)
        } catch (e: Throwable) {
            showTopToast(this, "下载失败：" + e.message, Toast.LENGTH_LONG)
        }
    }

    /** 富文本渲染：<p align="center|right">按段落对齐</p> + b/i/u/font color/big/small/br（安卓 Html.fromHtml 支持） */
    private fun richHtml(html: String, fallbackGravity: Int): CharSequence {
        if (html.isBlank()) return ""
        val ms = Regex("<p([^>]*)>(.*?)</p>", setOf(RegexOption.DOT_MATCHES_ALL)).findAll(html).toList()
        if (ms.isEmpty()) return android.text.Html.fromHtml(html, android.text.Html.FROM_HTML_MODE_LEGACY)
        val sb = android.text.SpannableStringBuilder()
        for ((idx, m) in ms.withIndex()) {
            val attrs = m.groupValues[1]
            val inner = m.groupValues[2].trim()
            val al = Regex("align\\s*=\\s*\"?(left|center|right)", RegexOption.IGNORE_CASE).find(attrs)?.groupValues?.get(1)?.lowercase() ?: ""
            val la = when (al) { "center" -> android.text.Layout.Alignment.ALIGN_CENTER; "right" -> android.text.Layout.Alignment.ALIGN_OPPOSITE; "left" -> android.text.Layout.Alignment.ALIGN_NORMAL; else -> if (fallbackGravity == Gravity.CENTER || fallbackGravity == Gravity.CENTER_HORIZONTAL) android.text.Layout.Alignment.ALIGN_CENTER else if (fallbackGravity == Gravity.END || fallbackGravity == Gravity.RIGHT) android.text.Layout.Alignment.ALIGN_OPPOSITE else android.text.Layout.Alignment.ALIGN_NORMAL }
            val st = sb.length
            if (inner.isNotEmpty() && inner != "<br>" && inner != "<br/>" && inner != "<br />") {
                sb.append(android.text.Html.fromHtml(inner, android.text.Html.FROM_HTML_MODE_LEGACY))
            }
            val en = sb.length
            if (en > st) sb.setSpan(android.text.style.AlignmentSpan.Standard(la), st, en, android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
            if (idx < ms.size - 1) sb.append("\n")
        }
        return sb
    }

    private fun showCardDialog(title: String, msg: String, okText: String, cancelText: String?, msgGravity: Int = Gravity.CENTER, onOk: () -> Unit, onDismiss: () -> Unit = {}) {
        if (isFinishing) { onDismiss(); return }
        try {
            // 弹窗外壳（圆角白底）→ 标题独立一层（浅灰底 + 分隔线）→ 内容区
            val box = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                background = GradientDrawable().apply { cornerRadius = dpf(18f).toFloat(); setColor(Color.WHITE) }
            }
            var closeDlg: (() -> Unit)? = null
            val head = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER
                setPadding(dpf(22f), dpf(18f), dpf(22f), dpf(15f))
                background = GradientDrawable().apply {
                    cornerRadii = floatArrayOf(dpf(18f).toFloat(), dpf(18f).toFloat(), dpf(18f).toFloat(), dpf(18f).toFloat(), 0f, 0f, 0f, 0f)
                    setColor(Color.parseColor("#F7F9FC"))
                }
            }
            val tvTitle = TextView(this).apply {
                text = title; textSize = 19f; setTextColor(Color.parseColor("#111827")); gravity = Gravity.CENTER
                setTypeface(typeface, android.graphics.Typeface.BOLD)
            }
            head.addView(tvTitle)
            box.addView(head, LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT))
            box.addView(View(this).apply {
                setBackgroundColor(Color.parseColor("#E8EDF4"))
                layoutParams = LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, dpf(1f))
            })
            val bodyWrap = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dpf(22f), dpf(16f), dpf(22f), dpf(18f))
                gravity = Gravity.CENTER_HORIZONTAL
            }
            if (msg.isNotBlank()) {
                val tvMsg = TextView(this).apply {
                    text = richHtml(msg, msgGravity)
                    textSize = 14f; setTextColor(Color.parseColor("#59657A")); gravity = msgGravity or Gravity.CENTER_VERTICAL
                    setPadding(0, 0, 0, dpf(2f))
                    setLineSpacing(dpf(2f).toFloat(), 1f)
                }
                bodyWrap.addView(tvMsg, LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT))
            }
            val btnRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER
                setPadding(0, dpf(16f), 0, 0)
            }
            if (!cancelText.isNullOrBlank()) {
                val bneg = TextView(this).apply {
                    text = cancelText; textSize = 14.5f; setTextColor(Color.parseColor("#64748B")); gravity = Gravity.CENTER
                    background = GradientDrawable().apply {
                        cornerRadius = dpf(12f).toFloat(); setColor(Color.WHITE); setStroke(dpf(1f), Color.parseColor("#E2E8F0"))
                    }
                    layoutParams = LinearLayout.LayoutParams(0, dpf(44f), 1f).apply { marginEnd = dpf(10f) }
                    isClickable = true; setOnClickListener { closeDlg?.invoke() }
                }
                btnRow.addView(bneg)
            }
            val bok = TextView(this).apply {
                text = okText; textSize = 14.5f; setTextColor(Color.WHITE); gravity = Gravity.CENTER
                background = GradientDrawable().apply { cornerRadius = dpf(12f).toFloat(); setColor(Color.parseColor("#18B67A")) }
                layoutParams = LinearLayout.LayoutParams(0, dpf(44f), 1f)
                isClickable = true; setOnClickListener { closeDlg?.invoke(); onOk() }
            }
            btnRow.addView(bok)
            bodyWrap.addView(btnRow)
            box.addView(bodyWrap, LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT))
            closeDlg = showAppOverlay(box, (resources.displayMetrics.widthPixels * 0.86).toInt(), onClose = onDismiss)
            if (closeDlg == null) onDismiss()
        } catch (_: Throwable) { onDismiss() }
    }

    private val bottomCells = ArrayList<Triple<LinearLayout, ImageView, TextView>>()
    private var bottomActiveIdx = 0
    private fun buildBottomBar() {
        val bar = findViewById<LinearLayout>(R.id.bottom_bar) ?: return
        bar.removeAllViews()
        bottomCells.clear()
        botBackBtn = null
        botFwdBtn = null
        val custom = optItemsFull("bottombar")
        val items: List<OptItem> = if (custom.isNotEmpty()) custom else listOf(OptItem("home", "首页", "", "", ""))
        val bcol = optStr("bottombar", "color")
        val bfgCol = optStr("bottombar", "fgcolor")
        var bfg = Color.parseColor("#374151")
        var bfg2 = Color.parseColor("#4B5563")
        var darkBar = false
        if (bcol.startsWith("#")) {
            try {
                val c = Color.parseColor(bcol)
                bar.setBackgroundColor(c)
                if (isDarkColor(c)) { darkBar = true; bfg = Color.WHITE; bfg2 = Color.parseColor("#E5E7EB") }
                else { bfg = Color.parseColor("#1F2937"); bfg2 = Color.parseColor("#4B5563") }
            } catch (_: Throwable) { }
        } else {
            bar.setBackgroundColor(Color.WHITE)
        }
        if (bfgCol.startsWith("#")) {
            try { val fc = Color.parseColor(bfgCol); bfg = fc; bfg2 = fc } catch (_: Throwable) { }
        }
        if (appDark) {
            bar.setBackgroundColor(Color.parseColor("#15171C"))
            bfg = Color.parseColor("#8B95A5"); bfg2 = Color.parseColor("#8B95A5"); darkBar = true
        }
        val anim = optStr("bottombar", "anim", "dot")
        val accent = Color.parseColor("#18B67A")
        fun applyCellState(idx: Int, active: Boolean) {
            val t = bottomCells.getOrNull(idx) ?: return
            val cell = t.first; val iv = t.second; val tv = t.third
            val it = items[idx]
            val itemCol = hexColor(it.tcolor) ?: hexColor(it.icolor)
            val icBase = itemCol ?: bfg
            val tcBase = itemCol ?: bfg2
            val icAct = itemCol ?: accent
            val tcAct = itemCol ?: accent
            iv.setColorFilter(if (active) icAct else icBase)
            tv.setTextColor(if (active) tcAct else tcBase)
            tv.paintFlags = if (active && anim == "underline")
                (tv.paintFlags or android.graphics.Paint.UNDERLINE_TEXT_FLAG)
            else
                (tv.paintFlags and android.graphics.Paint.UNDERLINE_TEXT_FLAG.inv())
            tv.setTypeface(null, if (active) android.graphics.Typeface.BOLD else android.graphics.Typeface.NORMAL)
            if (anim == "island") {
                cell.background = if (active) GradientDrawable().apply {
                    cornerRadius = dpf(14f).toFloat()
                    setColor(if (darkBar) Color.parseColor("#33FFFFFF") else Color.parseColor("#EAF7F1"))
                } else null
                cell.translationY = if (active) -dpf(3f).toFloat() else 0f
            } else if (anim == "spot") {
                cell.background = if (active) GradientDrawable().apply {
                    cornerRadius = dpf(14f).toFloat()
                    setColor(if (darkBar) Color.parseColor("#22FFFFFF") else Color.parseColor("#1018B67A"))
                } else null
            } else {
                cell.background = null
            }
        }
        for ((idx, t) in items.withIndex()) {
            val cell = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER
                layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f)
                isClickable = true
            }
            val iv = ImageView(this).apply { setImageResource(iconRes(t.icon)) }
            cell.addView(iv, LinearLayout.LayoutParams(dpf(21f), dpf(21f)))
            val tv = TextView(this).apply {
                text = t.name; textSize = 10f
                setPadding(0, dpf(2f), 0, 0); maxLines = 1
                ellipsize = android.text.TextUtils.TruncateAt.END
            }
            cell.addView(tv, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT))
            bottomCells.add(Triple(cell, iv, tv))
            cell.setOnClickListener {
                val prev = bottomActiveIdx
                bottomActiveIdx = idx
                if (prev in items.indices) { if (prev != idx) applyCellState(prev, false) }
                applyCellState(idx, true)
                playBottomAnim(cell, iv, tv, anim, darkBar)
                if (t.url.isNotBlank()) webView.loadUrl(t.url) else runDefault("bottombar", idx)
            }
            bar.addView(cell)
        }
        bottomActiveIdx = 0
        if (items.isNotEmpty()) applyCellState(0, true)
    }

    private fun buildDrawerItems() {
        val box = findViewById<LinearLayout>(R.id.drawer_items) ?: return
        box.removeAllViews()
        drawerRowViews.clear()
        val custom = optItemsFull("drawer")
        val items: List<OptItem> = if (custom.isNotEmpty()) custom else listOf(OptItem("home", "首页", "", "", ""))
        val accent = Color.parseColor(if (appDark) "#4ADE80" else "#0F7A54")
        val baseIcon = Color.parseColor(if (appDark) "#7FD4AF" else "#129A68")
        val baseText = Color.parseColor(if (appDark) "#E5E7EB" else "#1F2937")
        fun makeRow(t: OptItem, isExit: Boolean = false): LinearLayout {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dpf(18f), 0, dpf(16f), 0)
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dpf(48f))
                isClickable = true
            }
            val rowCol = hexColor(t.tcolor) ?: hexColor(t.icolor)
            val iv = ImageView(this).apply {
                setImageResource(iconRes(t.icon))
                setColorFilter(if (isExit) Color.parseColor("#B42318") else (rowCol ?: baseIcon))
                layoutParams = LinearLayout.LayoutParams(dpf(19f), dpf(19f))
            }
            row.addView(iv)
            val tv = TextView(this).apply {
                text = t.name; textSize = 14.5f
                setTextColor(if (isExit) Color.parseColor("#B42318") else (rowCol ?: baseText))
                setPadding(dpf(12f), 0, 0, 0); maxLines = 1
                ellipsize = android.text.TextUtils.TruncateAt.END
            }
            row.addView(tv, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
            row.tag = Pair(iv, tv)
            return row
        }
        fun setRowActive(idx: Int, active: Boolean) {
            val row = drawerRowViews.getOrNull(idx) ?: return
            val pair = row.tag as? Pair<ImageView, TextView> ?: return
            val it = items[idx]
            val rowCol = hexColor(it.tcolor) ?: hexColor(it.icolor)
            val actCol = rowCol ?: accent
            pair.first.setColorFilter(if (active) actCol else (rowCol ?: baseIcon))
            pair.second.setTextColor(if (active) actCol else (rowCol ?: baseText))
            pair.second.setTypeface(null, if (active) android.graphics.Typeface.BOLD else android.graphics.Typeface.NORMAL)
            row.background = if (active) GradientDrawable().apply {
                cornerRadius = dpf(10f).toFloat()
                setColor(Color.parseColor(if (appDark) "#1F2A24" else "#EEF7F2"))
            } else null
        }
        for ((idx, t) in items.withIndex()) {
            val row = makeRow(t)
            row.setOnClickListener {
                val prev = drawerActiveIdx
                drawerActiveIdx = idx
                if (prev in items.indices) { if (prev != idx) setRowActive(prev, false) }
                setRowActive(idx, true)
                closeDrawer()
                if (t.url.isNotBlank()) webView.loadUrl(t.url) else runDefault("drawer", idx)
            }
            drawerRowViews.add(row)
            box.addView(row)
        }
        val exitRow = makeRow(OptItem("exit", "退出 App", "", "", ""), true)
        exitRow.setOnClickListener { finish() }
        box.addView(exitRow)
        drawerActiveIdx = 0
        if (items.isNotEmpty()) setRowActive(0, true)
    }

    private var bottomSelCell: LinearLayout? = null
    private fun isDarkColor(c: Int): Boolean {
        val r = Color.red(c); val g = Color.green(c); val b = Color.blue(c)
        return (r * 299 + g * 587 + b * 114) / 1000 < 150
    }
    /** 底栏点击动效：11 种（名称与效果一一对应） */
    private fun playBottomAnim(cell: LinearLayout, iv: ImageView, tv: TextView, style: String, darkBar: Boolean) {
        try {
            when (style) {
                "island" -> {
                    cell.translationY = dpf(4f).toFloat()
                    cell.animate().translationY(-dpf(3f).toFloat()).setDuration(240).setInterpolator(android.view.animation.OvershootInterpolator()).start()
                }
                "flip" -> { iv.rotationY = 0f; iv.animate().rotationY(360f).setDuration(380).start() }
                "spot" -> {
                    cell.animate().scaleX(1.14f).scaleY(1.14f).setDuration(140).withEndAction {
                        cell.animate().scaleX(1f).scaleY(1f).setDuration(180).start()
                    }.start()
                }
                "twin" -> {
                    iv.animate().translationX(-dpf(4f).toFloat()).setDuration(80).withEndAction {
                        iv.animate().translationX(dpf(4f).toFloat()).setDuration(90).withEndAction {
                            iv.animate().translationX(0f).setDuration(90).start()
                        }.start()
                    }.start()
                }
                "ripple" -> {
                    cell.background = GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(Color.parseColor("#3318B67A")) }
                    cell.animate().scaleX(1.16f).scaleY(1.16f).setDuration(150).withEndAction {
                        cell.animate().scaleX(1f).scaleY(1f).setDuration(200).start()
                    }.start()
                    cell.postDelayed({ try { if (optStr("bottombar", "anim", "dot") == "ripple") cell.background = null } catch (_: Throwable) { } }, 520)
                }
                "spring" -> {
                    cell.scaleX = 1.1f; cell.scaleY = 0.8f
                    cell.animate().scaleX(1f).scaleY(1f).setDuration(380).setInterpolator(android.view.animation.OvershootInterpolator(1.8f)).start()
                }
                "underline" -> { tv.alpha = 0.2f; tv.animate().alpha(1f).setDuration(280).start() }
                "bounce" -> {
                    iv.translationY = 0f
                    iv.animate().translationY(-dpf(9f).toFloat()).setDuration(150).withEndAction {
                        iv.animate().translationY(0f).setDuration(240).setInterpolator(android.view.animation.BounceInterpolator()).start()
                    }.start()
                }
                "glow" -> {
                    iv.animate().scaleX(1.22f).scaleY(1.22f).setDuration(220).withEndAction {
                        iv.animate().scaleX(1f).scaleY(1f).setDuration(260).start()
                    }.start()
                }
                "spin" -> {
                    iv.rotation = -200f; iv.scaleX = 0.2f; iv.scaleY = 0.2f
                    iv.animate().rotation(0f).scaleX(1f).scaleY(1f).setDuration(380).setInterpolator(android.view.animation.OvershootInterpolator()).start()
                }
                else -> {
                    iv.translationY = 0f
                    iv.animate().translationY(-dpf(6f).toFloat()).setDuration(110).withEndAction {
                        iv.animate().translationY(0f).setDuration(170).setInterpolator(android.view.animation.OvershootInterpolator()).start()
                    }.start()
                }
            }
        } catch (_: Throwable) { }
    }

        private fun applyProgressStyle() {
        if (!::progressBar.isInitialized) return
        val color = try { Color.parseColor(optStr("progress", "color", "#18B67A")) } catch (_: Throwable) { Color.parseColor("#18B67A") }
        val style = optStr("progress", "style", "line")
        progressBar.progressTintList = ColorStateList.valueOf(color)
        val lp = progressBar.layoutParams
        lp.height = if (style == "thick") dpf(6f) else dpf(3f)
        progressBar.layoutParams = lp
        val wv = findViewById<WaveProgressView>(R.id.wave_bar)
        if (wv != null) {
            wv.setProgressColor(color)
            wv.setStyle(style)
            val wlp = wv.layoutParams
            wlp.height = dpf(when (style) {
                "dots" -> 14f
                "glow" -> 12f
                "segmented" -> 10f
                "wave" -> 10f
                "gradient" -> 8f
                "thick" -> 6f
                else -> 10f
            })
            wv.layoutParams = wlp
            if (style == "line") wv.visibility = View.GONE
        }
    }

    /** 夜间模式（全软件）：网页层调 JsBridge.setDark → 原生壳顶栏/底栏/侧边栏/背景一起变暗 */
    private fun applyAppDark(on: Boolean) {
        appDark = on
        try { cfgPrefs.edit().putBoolean("app_dark", on).apply() } catch (_: Throwable) { }
        try {
            val darkBg = Color.parseColor("#0F1115")
            findViewById<View>(R.id.ConstraintLayout)?.setBackgroundColor(if (on) darkBg else Color.WHITE)
            if (::webView.isInitialized) webView.setBackgroundColor(if (on) darkBg else Color.WHITE)
            if (::swipeRefresh.isInitialized) swipeRefresh.setBackgroundColor(if (on) darkBg else Color.WHITE)
            if (android.os.Build.VERSION.SDK_INT >= 23) {
                var flags = window.decorView.systemUiVisibility
                flags = if (on) (flags and android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv())
                        else (flags or android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR)
                window.decorView.systemUiVisibility = flags
            }
        } catch (_: Throwable) { }
        applyOpts()
    }

    private fun applyOpts() {
        if (!::webView.isInitialized) return
        try {
            val customTitle = optStr("topbar", "title")
            val tt = findViewById<TextView>(R.id.top_title)
            if (tt != null) {
                val wtt = try { webView.title ?: "" } catch (_: Throwable) { "" }
                tt.text = if (customTitle.isNotBlank()) customTitle else if (wtt.isNotBlank()) wtt else appNameStr
            }
            // 顶部标题栏颜色（空白 = 默认白）
            val bar = findViewById<LinearLayout>(R.id.top_bar)
            val tcol = optStr("topbar", "color")
            val tfgCol = optStr("topbar", "fgcolor")
            if (bar != null) {
                if (tcol.startsWith("#")) {
                    try {
                        val c = Color.parseColor(tcol)
                        bar.setBackgroundColor(c)
                        val fg = if (tfgCol.startsWith("#")) (try { Color.parseColor(tfgCol) } catch (_: Throwable) { Color.parseColor("#1F2937") }) else if (isDarkColor(c)) Color.WHITE else Color.parseColor("#1F2937")
                        tt?.setTextColor(fg)
                        findViewById<TextView>(R.id.top_menu)?.setTextColor(fg)
                        findViewById<TextView>(R.id.top_tools)?.setTextColor(fg)
                    } catch (_: Throwable) { }
                } else {
                    bar.setBackgroundColor(Color.WHITE)
                    val fg = if (tfgCol.startsWith("#")) (try { Color.parseColor(tfgCol) } catch (_: Throwable) { Color.parseColor("#1F2937") }) else Color.parseColor("#1F2937")
                    tt?.setTextColor(fg)
                    findViewById<TextView>(R.id.top_menu)?.setTextColor(fg)
                    findViewById<TextView>(R.id.top_tools)?.setTextColor(fg)
                }
            }
            if (appDark && bar != null) {
                bar.setBackgroundColor(Color.parseColor("#15171C"))
                tt?.setTextColor(Color.parseColor("#E5E7EB"))
                findViewById<TextView>(R.id.top_menu)?.setTextColor(Color.parseColor("#E5E7EB"))
                findViewById<TextView>(R.id.top_tools)?.setTextColor(Color.parseColor("#E5E7EB"))
            }
            buildBottomBar()
            buildDrawerItems()
            applyProgressStyle()
            applyDrawerPhoto()
            try {
                val dpv = findViewById<View>(R.id.drawer_panel)
                dpv?.setBackgroundColor(if (appDark) Color.parseColor("#15171C") else Color.WHITE)
                val dib = findViewById<View>(R.id.drawer_photo_box)
                if (appDark) dib?.setBackgroundColor(Color.parseColor("#1B1F26"))
                val di = findViewById<LinearLayout>(R.id.drawer_items)
                di?.setBackgroundColor(if (appDark) Color.parseColor("#15171C") else Color.WHITE)
            } catch (_: Throwable) { }
            // 悬浮按钮颜色
            val fabV = findViewById<TextView>(R.id.float_menu)
            val mcol = optStr("menu", "color")
            if (fabV != null) {
                try {
                    val c = if (mcol.startsWith("#")) Color.parseColor(mcol) else Color.parseColor("#CC1F2937")
                    val gd = GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(c) }
                    fabV.background = gd
                    fabV.setTextColor(if (mcol.startsWith("#") && isDarkColor(c)) Color.WHITE else if (mcol.startsWith("#")) Color.parseColor("#111827") else Color.WHITE)
                } catch (_: Throwable) { }
            }
            val du = findViewById<TextView>(R.id.drawer_title)
            if (du != null) {
                if (appNameStr.isNotBlank()) du.text = appNameStr
                du.setTextColor(Color.parseColor(if (appDark) "#E5E7EB" else "#1F2937"))
            }
        } catch (_: Throwable) { }
    }

    /** 侧边栏顶部图：区域固定 132dp 不变；有图 = 模糊铺底 + 整图 contain 居中；没图 = 启动图标居中 */
    private var drawerPhotoUrl = ""
    private fun applyDrawerPhoto() {
        val box = findViewById<View>(R.id.drawer_photo_box) ?: return
        val fg = findViewById<ImageView>(R.id.drawer_photo) ?: return
        val bg = findViewById<ImageView>(R.id.drawer_photo_bg)
        fun showLauncherIcon() {
            try { bg?.visibility = View.GONE; bg?.setImageDrawable(null) } catch (_: Throwable) { }
            fg.visibility = View.VISIBLE
            fg.setPadding(dpf(28f), dpf(20f), dpf(28f), dpf(20f))
            fg.scaleType = ImageView.ScaleType.CENTER_INSIDE
            fg.setBackgroundColor(Color.parseColor("#F1F5F9"))
            fg.setImageResource(R.mipmap.ic_launcher)
        }
        val u = optStr("drawer", "img")
        if (u.isBlank()) {
            drawerPhotoUrl = ""
            showLauncherIcon()
            return
        }
        if (u == drawerPhotoUrl && fg.drawable != null) return
        drawerPhotoUrl = u
        fg.setPadding(0, 0, 0, 0)
        fg.scaleType = ImageView.ScaleType.FIT_CENTER
        fg.setBackgroundColor(Color.TRANSPARENT)
        box.setBackgroundColor(Color.parseColor("#F1F5F9"))
        Thread {
            try {
                val bmp = android.graphics.BitmapFactory.decodeStream(java.net.URL(u).openStream())
                if (bmp != null) runOnUiThread {
                    if (!isFinishing && drawerPhotoUrl == u) {
                        fg.setImageBitmap(bmp)
                        try {
                            bg?.visibility = View.VISIBLE
                            bg?.scaleType = ImageView.ScaleType.CENTER_CROP
                            bg?.alpha = 0.42f
                            bg?.setImageBitmap(bmp)
                        } catch (_: Throwable) { }
                    }
                } else runOnUiThread {
                    if (!isFinishing && drawerPhotoUrl == u) { drawerPhotoUrl = ""; showLauncherIcon() }
                }
            } catch (_: Throwable) {
                runOnUiThread { if (!isFinishing && drawerPhotoUrl == u) { drawerPhotoUrl = ""; showLauncherIcon() } }
            }
        }.start()
    }

    private fun maybeShowPopup() {
        if (popupShownThisRun) return
        // 启动页 / 引导页还在显示：先排队，等它们结束后再弹（否则会把启动页、引导页盖住）
        if (onboardingBusy()) {
            if (!popupQueued) {
                popupQueued = true
                startupQueue.add { popupQueued = false; maybeShowPopup() }
            }
            return
        }
        if (!featOn("popup")) return
        val title = optStr("popup", "title")
        val body = optStr("popup", "body")
        if (title.isBlank() && body.isBlank()) return
        val freq = optStr("popup", "freq", "once")
        if (freq != "always" && cfgPrefs.getBoolean("popup_done", false)) return
        popupShownThisRun = true
        val btn = optStr("popup", "btn").ifBlank { "知道了" }
        val url = optStr("popup", "url")
        val al = optStr("popup", "align", "left")
        val g = when (al) { "center" -> Gravity.CENTER; "right" -> Gravity.END; else -> Gravity.START }
        runModal {
            showCardDialog(title.ifBlank { appNameStr.ifBlank { "提示" } }, body, btn, null, g, onOk = {
                cfgPrefs.edit().putBoolean("popup_done", true).apply()
                if (url.startsWith("http://") || url.startsWith("https://")) webView.loadUrl(url)
            }, onDismiss = { endModal() })
        }
    }

    private fun showFileSheet(imagesOnly: Boolean, params: WebChromeClient.FileChooserParams?) {
        if (isFinishing) return
        val rows = ArrayList<Triple<Int, String, () -> Unit>>()
        rows.add(Triple(R.drawable.ic_fz_image, "图片") { launchChooser(true, params) })
        rows.add(Triple(R.drawable.ic_fz_download, "文件") { launchChooser(false, params) })
        showSheet("上传文件", rows)
    }

    private fun launchChooser(imagesOnly: Boolean, params: WebChromeClient.FileChooserParams?) {
        try {
            val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                addCategory(Intent.CATEGORY_OPENABLE)
                if (imagesOnly) {
                    type = "image/*"
                } else {
                    val acceptTypes = params?.acceptTypes
                    if (acceptTypes != null && acceptTypes.isNotEmpty()) {
                        if (acceptTypes.size == 1) type = acceptTypes[0] else {
                            type = "*/*"
                            putExtra(Intent.EXTRA_MIME_TYPES, acceptTypes)
                        }
                    } else type = "*/*"
                }
                if (!imagesOnly && params?.mode == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) {
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                }
            }
            fileChooserLauncher.launch(Intent.createChooser(intent, "选择文件"))
        } catch (_: Throwable) {
            fileUploadCallback?.onReceiveValue(null)
            fileUploadCallback = null
        }
    }

    fun parseJsonWithNative(context: Context, jsonFilePath: String): Map<String, Any>? {
        val jsonString = assets.open(jsonFilePath).bufferedReader().use { it.readText() }
        return try {
            val jsonObject = JSONObject(jsonString)
            // 提取字段
            val name = jsonObject.getString("name")
            val webUrl = jsonObject.getString("webUrl")
            val debug = jsonObject.getBoolean("debug")
            val userAgent = jsonObject.getString("userAgent")
            val fullScreen = jsonObject.getBoolean("fullScreen")
            val launch = jsonObject.getString("launch")
            val screenOn = jsonObject.optBoolean("screenOn", false)
            val gesture = jsonObject.optBoolean("gesture", false)
            val clearCache = jsonObject.optBoolean("clearCache", false)
            val setZoom = jsonObject.optBoolean("setZoom", false)
            val callPhone = jsonObject.optBoolean("callPhone", false)
            val version = jsonObject.optString("version", "1.0.0")
            val cfgUrl = jsonObject.optString("cfgUrl", "")
            // 返回键值对
            mapOf(
                "name" to name,
                "version" to version,
                "cfgUrl" to cfgUrl,
                "webUrl" to webUrl,
                "debug" to debug,
                "userAgent" to userAgent,
                "fullScreen" to fullScreen,
                "launch" to launch,
                "screenOn" to screenOn,
                "gesture" to gesture,
                "clearCache" to clearCache,
                "setZoom" to setZoom,
                "callPhone" to callPhone
            )
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    /**
     * JS 调用的接口
     */
    inner class JsInterface(private val context: Context) {

        // 接收 base64 数据并保存为文件
        @JavascriptInterface
        fun downloadBase64File(base64Data: String, mimeType: String?, fileName: String?) {
            (context as? MainActivity)?.runOnUiThread {
                try {
                    val bytes = Base64.decode(base64Data, Base64.DEFAULT)
                    saveDecodedDownload(bytes, mimeType, fileName)
                } catch (e: Exception) {
                    Log.e("BlobDownload", "save error", e)
                    showTopToast(context, "保存失败: ${e.message}", Toast.LENGTH_LONG)
                }
            }
        }

        // 接收一个url，用默认浏览器打开
        @JavascriptInterface
        fun openUrl(url: String) {
            val intent = Intent(Intent.ACTION_VIEW, url.toUri())
            context.startActivity(intent)
        }

        // 判断是不是安卓客户端
        @JavascriptInterface
        fun isAndroid(): Boolean {
            return true
        }

        // is app
        @JavascriptInterface
        fun isApp(): Boolean {
            return true
        }

        // 把右下角悬浮菜单按钮往上抬（px = 设备像素），避免遮住底部查找条/工具栏；传 0 还原
        @JavascriptInterface
        fun setFabLift(px: Int) {
            (context as? MainActivity)?.runOnUiThread {
                try {
                    val v = findViewById<View>(R.id.float_menu)
                    v?.translationY = -px.toFloat()
                } catch (_: Throwable) { }
            }
        }

        // 弹层打开时临时禁用下拉刷新（不然在弹层里往下滚会触发 SwipeRefreshLayout）
        @JavascriptInterface
        fun setDark(on: Boolean) {
            (context as? MainActivity)?.runOnUiThread { try { applyAppDark(on) } catch (_: Throwable) { } }
        }

        @JavascriptInterface
        fun setSwipeEnabled(enabled: Boolean) {
            (context as? MainActivity)?.runOnUiThread {
                try {
                    if (::swipeRefresh.isInitialized) swipeRefresh.isEnabled = enabled && swipeNativeOn()
                } catch (_: Throwable) { }
            }
        }

        // 工具面板/弹窗打开时藏起悬浮菜单按钮（原生按钮浮在 WebView 上面，会盖住底部弹层），关闭再显示
        @JavascriptInterface
        fun setFabHidden(hidden: Boolean) {
            (context as? MainActivity)?.runOnUiThread {
                try {
                    fabHiddenByJs = hidden
                    syncFabVisible()
                } catch (_: Throwable) { }
            }
        }
    }

    /** 将解码后的文件写入公共 Download 目录（与 JsBridge / data: 下载共用） */
    private fun saveDecodedDownload(bytes: ByteArray, mimeType: String?, fileName: String?) {
        val downloadsDir =
            Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
        if (!downloadsDir.exists()) {
            downloadsDir.mkdirs()
        }

        val safeName = when {
            !fileName.isNullOrBlank() -> fileName
            !mimeType.isNullOrBlank() -> {
                val ext = MimeTypeMap.getSingleton()
                    .getExtensionFromMimeType(mimeType) ?: "bin"
                "download_${System.currentTimeMillis()}.$ext"
            }

            else -> "download_${System.currentTimeMillis()}.bin"
        }

        val outFile = File(downloadsDir, safeName)
        FileOutputStream(outFile).use { it.write(bytes) }

        showTopToast(this, "已保存到下载目录: ${outFile.name}", Toast.LENGTH_LONG)
        Log.d("BlobDownload", "File saved: ${outFile.absolutePath}")
    }

    /**
     * Canvas 等生成的 data:/blob: 链接不能走 DownloadManager。
     * @return true 表示已处理或已主动放弃（切勿再 enqueue）
     */
    private fun tryHandleSpecialSchemeDownload(
        url: String,
        userAgent: String?,
        contentDisposition: String?,
        mimetype: String?
    ): Boolean {
        when {
            url.startsWith("data:", ignoreCase = true) -> {
                if (!trySaveDataUrlToDownloads(url, contentDisposition, mimetype)) {
                    showTopToast(this, "无法保存此链接（data URL 解析失败）", Toast.LENGTH_SHORT)
                }
                return true
            }

            url.startsWith("blob:", ignoreCase = true) -> {
                saveBlobUrlViaJavaScript(url, contentDisposition, mimetype)
                return true
            }

            else -> return false
        }
    }

    private fun trySaveDataUrlToDownloads(
        dataUrl: String,
        contentDisposition: String?,
        mimetype: String?
    ): Boolean {
        return try {
            val comma = dataUrl.indexOf(',')
            if (comma < 0) return false
            val meta = dataUrl.substring(5, comma)
            val payload = dataUrl.substring(comma + 1)
            val isBase64 = meta.contains(";base64", ignoreCase = true)
            val mimeFromMeta = meta.substringBefore(';').trim().takeIf { it.isNotEmpty() }
            val effectiveMime = mimetype?.takeIf { it.isNotBlank() } ?: mimeFromMeta
            val bytes = if (isBase64) {
                Base64.decode(payload, Base64.DEFAULT)
            } else {
                URLDecoder.decode(payload, StandardCharsets.UTF_8.name())
                    .toByteArray(StandardCharsets.UTF_8)
            }
            val name = URLUtil.guessFileName(dataUrl, contentDisposition, effectiveMime)
            saveDecodedDownload(bytes, effectiveMime, name)
            true
        } catch (e: Exception) {
            Log.e("WebViewDownload", "data URL save failed", e)
            false
        }
    }

    /** DownloadListener 收到 blob: 时走 WebView 内 fetch + JsBridge（与页面注入逻辑一致） */
    private fun saveBlobUrlViaJavaScript(
        blobUrl: String,
        contentDisposition: String?,
        mimetype: String?
    ) {
        val quotedUrl = JSONObject.quote(blobUrl)
        val guessed = URLUtil.guessFileName(blobUrl, contentDisposition, mimetype)
        val quotedName = JSONObject.quote(guessed)
        val script = """
            (function(){
              try {
                var u = $quotedUrl;
                var defaultName = $quotedName;
                fetch(u).then(function(r){ return r.blob(); }).then(function(blob){
                  var reader = new FileReader();
                  reader.onloadend = function() {
                    try {
                      var dataUrl = reader.result || '';
                      var i = dataUrl.indexOf(',');
                      var b64 = i >= 0 ? dataUrl.substring(i + 1) : dataUrl;
                      var mime = blob.type || 'application/octet-stream';
                      if (window.JsBridge && window.JsBridge.downloadBase64File) {
                        window.JsBridge.downloadBase64File(b64, mime, defaultName);
                      }
                    } catch (e) { console.error(e); }
                  };
                  reader.readAsDataURL(blob);
                }).catch(function(e){ console.error('blob fetch', e); });
              } catch (e2) { console.error(e2); }
            })();
        """.trimIndent()
        webView.post {
            if (::webView.isInitialized) {
                webView.evaluateJavascript(script, null)
            }
        }
    }

    /**
     * 根据 URL / Content-Disposition / MIME 开始一个系统下载任务
     * - 对常见的 mp4 纠正被识别成 .bin 的问题
     * - 供 WebView DownloadListener 和 shouldOverrideUrlLoading 共用
     */
    private fun startDownload(
        url: String,
        userAgent: String?,
        contentDisposition: String?,
        mimetype: String?
    ) {
        // 1. 先根据 URL / Content-Disposition / MIME 推测文件名
        var fileName = URLUtil.guessFileName(url, contentDisposition, mimetype)

        // 2. 处理 mp4 被识别成 .bin 的场景
        val lowerMime = mimetype?.lowercase() ?: ""
        val lowerName = fileName.lowercase()

        val isVideoMp4 = lowerMime.contains("video/mp4") ||
                (lowerMime.contains("application/octet-stream") && url.contains(
                    ".mp4",
                    ignoreCase = true
                ))

        if (isVideoMp4) {
            fileName = when {
                lowerName.endsWith(".mp4") -> fileName
                lowerName.endsWith(".bin") -> fileName.replace(
                    Regex(
                        "\\.bin$",
                        RegexOption.IGNORE_CASE
                    ), ".mp4"
                )

                !fileName.contains('.') -> "$fileName.mp4"
                else -> fileName
            }
        }

        val request = DownloadManager.Request(Uri.parse(url)).apply {
            // 对于 mp4 强制使用正确的 MIME，避免部分 ROM 再次误判
            if (isVideoMp4) {
                setMimeType("video/mp4")
            } else if (!mimetype.isNullOrEmpty()) {
                setMimeType(mimetype)
            }

            if (!userAgent.isNullOrEmpty()) {
                addRequestHeader("User-Agent", userAgent)
            }
            setDescription(getString(R.string.downloading))
            setTitle(fileName)
            setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
        }

        val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        try {
            val id = dm.enqueue(request)
            showTopToast(this, getString(R.string.download_started), Toast.LENGTH_SHORT)
            watchDownload(dm, id, fileName)
        } catch (e: Exception) {
            Log.e("WebViewDownload", "DownloadManager.enqueue failed: $url", e)
            showTopToast(this, "下载失败: ${e.message}", Toast.LENGTH_LONG)
        }
    }

    // ===== 网页下载：自绘进度条卡片（下完提示保存位置；APK 直接调起安装） =====
    private var dlDlg: (() -> Unit)? = null
    private var dlBar: ProgressBar? = null
    private var dlTxt: TextView? = null

    private fun watchDownload(dm: DownloadManager, id: Long, fileName: String) {
        val isApk = fileName.endsWith(".apk", ignoreCase = true)
        showDlProgress(fileName, 0)
        val h = Handler(Looper.getMainLooper())
        val run = object : Runnable {
            override fun run() {
                var done = false
                try {
                    val c = dm.query(DownloadManager.Query().setFilterById(id))
                    if (c != null && c.moveToFirst()) {
                        val st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
                        val total = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
                        val sofar = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
                        val pct = if (total > 0) ((sofar * 100) / total).toInt() else 0
                        c.close()
                        when (st) {
                            DownloadManager.STATUS_SUCCESSFUL -> {
                                closeDlProgress(); done = true
                                if (isApk) installDownloadedApk(dm, id) else showTopToast(this@MainActivity, "已保存到手机「下载」目录：$fileName", Toast.LENGTH_LONG)
                            }
                            DownloadManager.STATUS_FAILED -> {
                                closeDlProgress(); done = true
                                showTopToast(this@MainActivity, "下载失败：$fileName", Toast.LENGTH_LONG)
                            }
                            else -> updateDlProgress(pct)
                        }
                    }
                } catch (_: Throwable) { }
                if (!done) h.postDelayed(this, 300)
            }
        }
        h.postDelayed(run, 300)
    }

    private fun showDlProgress(name: String, pct: Int) {
        try {
            if (dlDlg != null) { updateDlProgress(pct); return }
            val box = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dpf(22f), dpf(20f), dpf(22f), dpf(18f))
                background = GradientDrawable().apply { cornerRadius = dpf(18f).toFloat(); setColor(Color.WHITE) }
            }
            box.addView(TextView(this).apply {
                text = "正在下载"; textSize = 15.5f; setTextColor(Color.parseColor("#1F2937"))
            })
            box.addView(TextView(this).apply {
                text = name; textSize = 12f; setTextColor(Color.parseColor("#8A919E")); maxLines = 1
                ellipsize = android.text.TextUtils.TruncateAt.MIDDLE
            }, LinearLayout.LayoutParams(MATCH_PARENT_LP(), ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dpf(4f) })
            val bar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
                max = 100; progress = pct
                progressTintList = ColorStateList.valueOf(Color.parseColor("#18B67A"))
            }
            box.addView(bar, LinearLayout.LayoutParams(MATCH_PARENT_LP(), dpf(10f)).apply { topMargin = dpf(14f) })
            val tv = TextView(this).apply {
                text = "0%"; textSize = 12.5f; setTextColor(Color.parseColor("#64748B")); gravity = Gravity.END
            }
            box.addView(tv, LinearLayout.LayoutParams(MATCH_PARENT_LP(), ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dpf(8f) })
            dlBar = bar; dlTxt = tv
            dlDlg = showAppOverlay(box, (resources.displayMetrics.widthPixels * 0.78).toInt(), cancelable = true) {
                dlBar = null; dlTxt = null; dlDlg = null
            }
        } catch (_: Throwable) { }
    }

    private fun updateDlProgress(pct: Int) {
        try { dlBar?.progress = pct; dlTxt?.text = "$pct%" } catch (_: Throwable) { }
    }

    private fun closeDlProgress() {
        val c = dlDlg
        dlDlg = null
        try { c?.invoke() } catch (_: Throwable) { }
        dlBar = null; dlTxt = null
    }

    /** 下载好的 APK 用 DownloadManager 的 content uri 调起安装 */
    private fun installDownloadedApk(dm: DownloadManager, id: Long) {
        try {
            if (Build.VERSION.SDK_INT >= 26 && !packageManager.canRequestPackageInstalls()) {
                showTopToast(this, "请先允许「安装未知应用」", Toast.LENGTH_LONG)
                try { startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName"))) } catch (_: Throwable) { }
                return
            }
            val uri = dm.getUriForDownloadedFile(id)
            if (uri == null) { showTopToast(this, "找不到安装包", Toast.LENGTH_SHORT); return }
            val i = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(i)
        } catch (e: Throwable) {
            showTopToast(this, "安装失败：" + e.message, Toast.LENGTH_LONG)
        }
    }

    /**
     * 将 Toast 显示在屏幕顶部
     */
    private fun showTopToast(context: Context, message: String, duration: Int) {
        val toast = Toast.makeText(context, message, duration)
        toast.setGravity(Gravity.TOP or Gravity.CENTER_HORIZONTAL, 0, 120)
        toast.show()
    }

    /**
     * 判断一个 URL 是否是“常见文件类型”，用于自动触发下载
     */
    private fun isDownloadableFileUrl(url: String): Boolean {
        val checkUrl = url.substringBefore("?").substringBefore("#").lowercase()
        // 可按需要继续扩展
        val exts = listOf(
            "mp4", "mov", "mkv", "avi",
            "mp3", "aac", "wav", "flac",
            "jpg", "jpeg", "png", "gif", "webp", "bmp",
            "txt", "pdf",
            "doc", "docx", "xls", "xlsx", "ppt", "pptx",
            "zip", "rar", "7z"
        )
        return exts.any { checkUrl.endsWith(".$it") }
    }

//    override fun onCreateOptionsMenu(menu: Menu): Boolean {
//        // Inflate the menu; this adds items to the action bar if it is present.
//        menuInflater.inflate(R.menu.main, menu)
//        return true
//    }

//    override fun onSupportNavigateUp(): Boolean {
//        val navController = findNavController(R.id.nav_host_fragment_content_main)
//        return navController.navigateUp(appBarConfiguration) || super.onSupportNavigateUp()
//    }

    private fun hideSplashOverlay() {
        val overlay = findViewById<View>(R.id.splash_overlay)
        if (overlay.visibility != View.VISIBLE) return
        overlay.animate()
            .alpha(0f)
            .setDuration(200L)
            .withEndAction {
                overlay.visibility = View.GONE
                overlay.alpha = 1f
                flushStartupQueue()
            }
            .start()
    }

    inner class MyWebViewClient(val debug: Boolean) : WebViewClient() {

        private fun handleOverrideUrl(view: WebView?, rawUrl: String?, method: String = "GET"): Boolean {
            if (rawUrl.isNullOrBlank()) return false
            val fixedUrl = rawUrl.toString()

            // tel: 用系统拨号器打开（ACTION_DIAL 不需要 CALL_PHONE 权限）
            if (fixedUrl.startsWith("tel:", ignoreCase = true)) {
                if (!allowCallPhoneFromConfig && !featOn("callphone")) {
                    showTopToast(this@MainActivity, "已禁用拨打电话功能", Toast.LENGTH_SHORT)
                    return true
                }
                // Android 11+ 上 resolveActivity 可能因“包可见性”返回 null，即使系统存在拨号器；
                // 这里直接尝试启动并捕获异常更可靠。
                return try {
                    val intent = Intent(Intent.ACTION_DIAL, fixedUrl.toUri())
                    view?.context?.startActivity(intent)
                    true
                } catch (e: ActivityNotFoundException) {
                    showTopToast(this@MainActivity, "未找到可拨号的应用", Toast.LENGTH_SHORT)
                    true
                } catch (e: Exception) {
                    Log.e("WebViewClient", "Error handling tel url: $fixedUrl", e)
                    true
                }
            }

            // 对常见文件类型的 HTTP/HTTPS 链接，直接拦截为下载，不在 WebView 内打开
            if (fixedUrl.startsWith("http://") || fixedUrl.startsWith("https://")) {
                if (isDownloadableFileUrl(fixedUrl)) {
                    val ua = view?.settings?.userAgentString ?: ""
                    // 根据扩展名推断 MIME
                    val ext = MimeTypeMap.getFileExtensionFromUrl(fixedUrl)
                    val mime = ext?.let {
                        MimeTypeMap.getSingleton().getMimeTypeFromExtension(it.lowercase())
                    }
                        ?: "application/octet-stream"
                    this@MainActivity.startDownload(fixedUrl, ua, null, mime)
                    return true
                }
                // 非本站链接：GET 跳转用外部浏览器打开（POST 表单如支付提交仍留在壳内，避免丢登录态）
                val h1 = Uri.parse(fixedUrl).host ?: ""
                val curHost = Uri.parse(view?.url ?: homeUrl).host ?: ""
                val own = h1 != "" && (h1 == curHost || h1 == Uri.parse(homeUrl).host || h1.endsWith("." + Uri.parse(homeUrl).host))
                if (!own && featOn("extlink") && method.equals("GET", true)) {
                    try {
                        view?.context?.startActivity(Intent(Intent.ACTION_VIEW, fixedUrl.toUri()))
                        return true
                    } catch (_: Throwable) { }
                }
                // 普通网页，交给 WebView 处理
                return false
            }

            // file:// 链接仍交给 WebView 处理
            if (fixedUrl.startsWith("file://")) {
                return false
            }

            // --- 处理外部应用链接 ---
            // 1. 检查是否是 Intent URI (e.g., intent://...)
            if (fixedUrl.startsWith("intent://")) {
                try {
                    // 解析 Intent URI
                    val intent = Intent.parseUri(fixedUrl, Intent.URI_INTENT_SCHEME)

                    val pm = view?.context?.packageManager
                    if (pm != null && intent.resolveActivity(pm) != null) {
                        view.context.startActivity(intent)
                        return true // 已经处理，阻止 WebView 加载
                    }

                    // 如果找不到能处理的应用，可以尝试打开备用 URL (如果 Intent 中有定义 fallback URL)
                    val fallbackUrl = intent.getStringExtra("browser_fallback_url")
                    if (!fallbackUrl.isNullOrEmpty()) {
                        view?.loadUrl(fallbackUrl)
                        return true // 加载备用 URL
                    }

                } catch (e: URISyntaxException) {
                    // 解析 Intent URI 失败
                    Log.e("WebViewClient", "Bad Intent URI: $fixedUrl", e)
                } catch (e: ActivityNotFoundException) {
                    // 找不到匹配的 Activity (外部应用未安装)，此情况通常在 `resolveActivity` 后捕获
                    Log.e("WebViewClient", "No activity found to handle Intent: $fixedUrl", e)
                }
                // 如果是 Intent 但无法处理，继续执行下面的 Scheme 检查
            }

            // 3. 检查是否是其他自定义 Scheme (e.g., weixin://, zhihu://, mailto://, sms://)
            return try {
                val intent = Intent(Intent.ACTION_VIEW, fixedUrl.toUri())
                val pm = view?.context?.packageManager
                if (pm != null && intent.resolveActivity(pm) != null) {
                    view.context.startActivity(intent)
                    true // 已经处理，阻止 WebView 加载
                } else {
                    Log.w("WebViewClient", "No activity to handle: $fixedUrl")
                    // 拦截掉未知 scheme，避免 WebView 报 UNKNOWN_URL_SCHEME
                    !fixedUrl.startsWith("about:", ignoreCase = true) &&
                        !fixedUrl.startsWith("javascript:", ignoreCase = true)
                }
            } catch (e: Exception) {
                Log.e("WebViewClient", "Error starting external app: $fixedUrl", e)
                // 拦截掉异常的 scheme，避免 WebView 报 UNKNOWN_URL_SCHEME
                true
            }
        }

        @Deprecated("Deprecated in Java", ReplaceWith("false"))
        override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
            return handleOverrideUrl(view, url, "GET")
        }

        override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
            val url = request?.url?.toString()
            return handleOverrideUrl(view, url, request?.method ?: "GET")
        }

        override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
            super.doUpdateVisitedHistory(view, url, isReload)
            updateNavButtons()
        }


        override fun onReceivedError(
            view: WebView?,
            request: WebResourceRequest?,
            error: WebResourceError?
        ) {
            super.onReceivedError(view, request, error)
            println("webView onReceivedError: ${error?.description}")
            if (request?.isForMainFrame == true) {
                mainFrameLoadError = true
                if (!featOn("error")) { hideSplashOverlay(); return }
                val d = error?.description?.toString() ?: ""
                showErrorPage(if (d.isNotBlank()) d else "请检查网络后重试")
            }
        }

        override fun onReceivedHttpError(
            view: WebView?,
            request: WebResourceRequest?,
            errorResponse: WebResourceResponse?
        ) {
            super.onReceivedHttpError(view, request, errorResponse)
            if (showLaunchSplash && request?.isForMainFrame == true) {
                val code = errorResponse?.statusCode ?: 0
                if (code >= 400) mainFrameLoadError = true
            }
        }

        override fun onPageFinished(view: WebView?, url: String?) {
            super.onPageFinished(view, url)
            updateNavButtons()
            if (::swipeRefresh.isInitialized) swipeRefresh.isRefreshing = false
            if (::progressBar.isInitialized) progressBar.visibility = View.GONE
            // post 一次，尽量避免与 onReceivedError / onReceivedHttpError 的时序竞态
            view?.post {
                if (!mainFrameLoadError) hideSplashOverlay()
            }
            // 注入脚本，拦截 blob:/data: 链接并通过 JsBridge 保存到本地（避免走 DownloadManager 闪退）
            val blobInterceptor = """
                (function () {
                  if (window.__blobDownloadInjected) return;
                  window.__blobDownloadInjected = true;
                  
                  document.addEventListener('click', function (e) {
                    try {
                      var target = e.target;
                      // 寻找最近的 <a> 标签
                      while (target && target.tagName && target.tagName.toLowerCase() !== 'a') {
                        target = target.parentElement;
                      }
                      if (!target) return;
                      
                      var href = target.getAttribute('href');
                      if (!href) return;
                      var isBlob = href.indexOf('blob:') === 0;
                      var isData = href.indexOf('data:') === 0;
                      if (!isBlob && !isData) return;
                      
                      e.preventDefault();
                      e.stopPropagation();
                      
                      var fileName = target.getAttribute('download') || 'download-' + Date.now();
                      
                      if (isData) {
                        try {
                          var comma = href.indexOf(',');
                          if (comma < 0) return;
                          var meta = href.substring(5, comma);
                          var payload = href.substring(comma + 1);
                          if (meta.indexOf(';base64') === -1) return;
                          var mime = (meta.split(';')[0] || 'application/octet-stream').trim();
                          if (window.JsBridge && window.JsBridge.downloadBase64File) {
                            window.JsBridge.downloadBase64File(payload, mime, fileName);
                          }
                        } catch (errD) {
                          console.error('data: download error', errD);
                        }
                        return;
                      }
                      
                      fetch(href)
                        .then(function (res) { return res.blob(); })
                        .then(function (blob) {
                          var reader = new FileReader();
                          reader.onloadend = function () {
                            try {
                              var dataUrl = reader.result || '';
                              var commaIndex = dataUrl.indexOf(',');
                              var base64 = commaIndex >= 0 ? dataUrl.substring(commaIndex + 1) : dataUrl;
                              var mime = blob.type || 'application/octet-stream';
                              if (window.JsBridge && window.JsBridge.downloadBase64File) {
                                window.JsBridge.downloadBase64File(base64, mime, fileName);
                              } else {
                                console.error('JsBridge not found on window');
                              }
                            } catch (err) {
                              console.error('Blob download convert error', err);
                            }
                          };
                          reader.readAsDataURL(blob);
                        })
                        .catch(function (err) {
                          console.error('Blob download fetch error', err);
                        });
                    } catch (e2) {
                      console.error('Blob download interceptor error', e2);
                    }
                  }, true);
                })();
            """.trimIndent()

            view?.evaluateJavascript(blobInterceptor, null)
            // 工具箱（书签/备忘录/夜间模式/字号/页内查找/定时刷新/返回顶部/浏览记录/二维码）：只在打开对应功能时启用
            injectTools()
        }

        override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
            super.onPageStarted(view, url, favicon)
            updateNavButtons()
            mainFrameLoadError = false
            if (::errorOverlay.isInitialized) errorOverlay.visibility = View.GONE
            if (debug) {
                // vConsole
                val vConsole = assets.open("vConsole.js").bufferedReader().use { it.readText() }
                val openDebug = """var vConsole = new window.VConsole()"""
                view?.evaluateJavascript(vConsole + openDebug, null)
            }
            // inject js
            val injectJs = assets.open("custom.js").bufferedReader().use { it.readText() }
            view?.evaluateJavascript(injectJs, null)
        }
    }

    inner class MyChromeClient(private val activity: MainActivity) : WebChromeClient() {
        override fun onReceivedTitle(view: WebView?, title: String?) {
            super.onReceivedTitle(view, title)
            if (optStr("topbar", "title").isBlank() && !title.isNullOrBlank()) {
                findViewById<TextView>(R.id.top_title)?.text = title
            }
        }

        override fun onProgressChanged(view: WebView?, newProgress: Int) {
            super.onProgressChanged(view, newProgress)
            if (::progressBar.isInitialized) {
                val wv = findViewById<WaveProgressView>(R.id.wave_bar)
                val pstyle = optStr("progress", "style", "line")
                val useCustom = pstyle != "line"
                if (newProgress >= 100) {
                    progressBar.visibility = View.GONE
                    if (wv != null) wv.visibility = View.GONE
                    if (::swipeRefresh.isInitialized) swipeRefresh.isRefreshing = false
                } else if (featOn("progress")) {
                    if (useCustom && wv != null) {
                        wv.visibility = View.VISIBLE
                        wv.setProgress(newProgress)
                        progressBar.visibility = View.GONE
                    } else {
                        progressBar.visibility = View.VISIBLE
                        progressBar.progress = newProgress
                        if (wv != null) wv.visibility = View.GONE
                    }
                }
            }
        }

        // 处理 getUserMedia 权限请求（摄像头 / 麦克风）
        override fun onPermissionRequest(request: PermissionRequest?) {
            if (request == null) return

            activity.runOnUiThread {
                val resources = request.resources

                // 需要对应的原生权限
                val needPermissions = mutableListOf<String>()
                if (resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) {
                    needPermissions.add(Manifest.permission.CAMERA)
                }
                if (resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) {
                    needPermissions.add(Manifest.permission.RECORD_AUDIO)
                }

                if (needPermissions.isEmpty()) {
                    // 不涉及摄像头/麦克风，直接允许
                    request.grant(resources)
                    return@runOnUiThread
                }

                // 检查是否已经有原生权限
                val notGranted = needPermissions.filter {
                    ContextCompat.checkSelfPermission(
                        activity,
                        it
                    ) != PackageManager.PERMISSION_GRANTED
                }

                if (notGranted.isEmpty()) {
                    // 已经有权限，直接授予给 WebView
                    request.grant(resources)
                } else {
                    // 先请求原生权限，保存 WebView 的请求
                    activity.pendingPermissionRequest?.deny()
                    activity.pendingPermissionRequest = request
                    activity.permissionLauncher.launch(notGranted.toTypedArray())
                }
            }
        }

        override fun onPermissionRequestCanceled(request: PermissionRequest?) {
            super.onPermissionRequestCanceled(request)
            if (activity.pendingPermissionRequest == request) {
                activity.pendingPermissionRequest = null
            }
        }

        override fun onGeolocationPermissionsShowPrompt(
            origin: String?,
            callback: GeolocationPermissions.Callback?
        ) {
            if (origin == null || callback == null) {
                super.onGeolocationPermissionsShowPrompt(origin, callback)
                return
            }
            if (!activity.featOn("geoloc")) { callback.invoke(origin, false, false); return }
            activity.runOnUiThread {
                val fineOk = ContextCompat.checkSelfPermission(
                    activity,
                    Manifest.permission.ACCESS_FINE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED
                val coarseOk = ContextCompat.checkSelfPermission(
                    activity,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED
                if (fineOk || coarseOk) {
                    callback.invoke(origin, true, false)
                    return@runOnUiThread
                }
                val need = buildList {
                    if (!fineOk) add(Manifest.permission.ACCESS_FINE_LOCATION)
                    if (!coarseOk) add(Manifest.permission.ACCESS_COARSE_LOCATION)
                }.toTypedArray()
                activity.pendingGeolocationCallback?.let { prevCb ->
                    activity.pendingGeolocationOrigin?.let { prevOrigin ->
                        prevCb.invoke(prevOrigin, false, false)
                    }
                }
                activity.pendingGeolocationOrigin = origin
                activity.pendingGeolocationCallback = callback
                activity.locationPermissionLauncher.launch(need)
            }
        }

        override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
            if (!activity.featOn("video")) { callback?.onCustomViewHidden(); return }
            if (view != null && callback != null) {
                activity.showCustomView(view, callback)
            } else {
                super.onShowCustomView(view, callback)
            }
        }

        override fun onHideCustomView() {
            activity.hideCustomView()
            super.onHideCustomView()
        }

        // 处理文件选择（Android 5.0+）：自定义底部弹层（图片 / 文件），不用系统选择菜单
        override fun onShowFileChooser(
            webView: WebView?,
            filePathCallback: ValueCallback<Array<Uri>>?,
            fileChooserParams: FileChooserParams?
        ): Boolean {
            if (!activity.featOn("transfer")) { filePathCallback?.onReceiveValue(null); return false }
            if (activity.fileUploadCallback != null) {
                activity.fileUploadCallback?.onReceiveValue(null)
            }
            activity.fileUploadCallback = filePathCallback
            activity.showFileSheet(false, fileChooserParams)
            return true
        }
    }
}