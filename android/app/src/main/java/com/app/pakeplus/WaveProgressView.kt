package com.app.pakeplus

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.os.Handler
import android.os.Looper
import android.util.AttributeSet
import android.view.View
import kotlin.math.min
import kotlin.math.sin

/** 顶部进度条（形态：wave 波浪 / gradient 渐变 / dots 圆点 / segmented 分段 / glow 发光 / thick 粗条） */
class WaveProgressView @JvmOverloads constructor(
    context: Context, attrs: AttributeSet? = null, defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private var progress = 0
    private var color = Color.parseColor("#18B67A")
    private var style = "wave"
    private var phase = 0f
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val soft = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val track = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
        color = Color.parseColor("#E9EDF3")
    }
    private val lineTrack = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        color = Color.parseColor("#DCE4EE")
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    private val linePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    private val path = Path()
    private val rect = RectF()
    private var animating = false
    private val handler = Handler(Looper.getMainLooper())
    private val tick = object : Runnable {
        override fun run() {
            if (!animating) return
            phase += 0.16f
            invalidate()
            handler.postDelayed(this, 32)
        }
    }

    private fun dp(v: Float): Float = v * resources.displayMetrics.density

    fun setStyle(s: String) {
        style = s
        invalidate()
    }

    fun setProgressColor(c: Int) {
        color = c
        invalidate()
    }

    fun setProgress(p: Int) {
        progress = p.coerceIn(0, 100)
        if (!animating && isShown) {
            animating = true
            handler.post(tick)
        }
        invalidate()
    }

    override fun onDetachedFromWindow() {
        super.onDetachedFromWindow()
        animating = false
        handler.removeCallbacks(tick)
    }

    override fun onVisibilityChanged(changedView: View, visibility: Int) {
        super.onVisibilityChanged(changedView, visibility)
        if (visibility != VISIBLE) {
            animating = false
            handler.removeCallbacks(tick)
        }
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return
        val p = (progress.coerceIn(0, 100)) / 100f
        paint.color = color
        when (style) {
            "dots" -> drawDots(canvas, w, h, p)
            "segmented" -> drawSegmented(canvas, w, h, p)
            "glow" -> drawGlow(canvas, w, h, p)
            "gradient" -> drawGradient(canvas, w, h, p)
            "thick" -> drawThick(canvas, w, h, p)
            else -> drawWave(canvas, w, h, p)
        }
    }

    /** 细圆角条（thick / gradient 共用底） */
    private fun drawThick(canvas: Canvas, w: Float, h: Float, p: Float) {
        val r = h / 2f
        rect.set(0f, 0f, w, h)
        canvas.drawRoundRect(rect, r, r, track)
        if (p > 0f) {
            rect.set(0f, 0f, (w * p).coerceAtLeast(h), h)
            canvas.drawRoundRect(rect, r, r, paint)
        }
    }

    /** 渐变：填充从深到浅的横向渐变 */
    private fun drawGradient(canvas: Canvas, w: Float, h: Float, p: Float) {
        val r = h / 2f
        rect.set(0f, 0f, w, h)
        canvas.drawRoundRect(rect, r, r, track)
        if (p <= 0f) return
        val light = mix(Color.WHITE, color, 0.45f)
        val sh = LinearGradient(0f, 0f, w, 0f, color, light, Shader.TileMode.CLAMP)
        paint.shader = sh
        rect.set(0f, 0f, (w * p).coerceAtLeast(h), h)
        canvas.drawRoundRect(rect, r, r, paint)
        paint.shader = null
    }

    /** 发光：外圈柔光 + 实心圆角条 */
    private fun drawGlow(canvas: Canvas, w: Float, h: Float, p: Float) {
        val r = h / 2f
        rect.set(0f, 0f, w, h)
        canvas.drawRoundRect(rect, r, r, track)
        if (p <= 0f) return
        val end = (w * p).coerceAtLeast(h)
        soft.color = color
        soft.alpha = 70
        rect.set(0f, 0f, end, h)
        canvas.drawRoundRect(rect, r, r, soft)
        rect.set(0f, dp(1.5f), end, h - dp(1.5f))
        canvas.drawRoundRect(rect, (h - dp(3f)) / 2f, (h - dp(3f)) / 2f, paint)
    }

    /** 圆点：一排点按进度逐个点亮 */
    private fun drawDots(canvas: Canvas, w: Float, h: Float, p: Float) {
        val n = 14
        val step = w / n
        val r = min(step, h) * 0.30f
        val cy = h / 2f
        val on = p * n
        for (i in 0 until n) {
            val cx = step * i + step / 2f
            val t = (on - i).coerceIn(0f, 1f)
            if (t > 0f) {
                paint.color = color
                paint.alpha = (60 + 195 * t).toInt()
                canvas.drawCircle(cx, cy, r * (0.75f + 0.25f * t), paint)
                paint.alpha = 255
            } else {
                canvas.drawCircle(cx, cy, r * 0.8f, track)
            }
        }
    }

    /** 分段：8 段，按进度点亮 */
    private fun drawSegmented(canvas: Canvas, w: Float, h: Float, p: Float) {
        val n = 8
        val gap = dp(3f)
        val segW = (w - gap * (n - 1)) / n
        val r = h / 2f
        val on = p * n
        for (i in 0 until n) {
            val left = i * (segW + gap)
            rect.set(left, 0f, left + segW, h)
            canvas.drawRoundRect(rect, r, r, track)
            val t = (on - i).coerceIn(0f, 1f)
            if (t > 0f) {
                rect.set(left, 0f, left + segW * t, h)
                canvas.drawRoundRect(rect, r, r, paint)
            }
        }
    }

    /** 波浪：一条会抖动的波浪线，从左边按进度延伸（不是色块） */
    private fun drawWave(canvas: Canvas, w: Float, h: Float, p: Float) {
        val cy = h / 2f
        val amp = h * 0.30f
        val waveLen = dp(26f)
        val stroke = dp(2.2f)
        lineTrack.strokeWidth = stroke
        linePaint.strokeWidth = stroke
        linePaint.color = color
        path.reset()
        var x = 0f
        while (x <= w) {
            val y = cy + amp * sin((x / waveLen) * 2f * Math.PI.toFloat() + phase)
            if (x == 0f) path.moveTo(x, y) else path.lineTo(x, y)
            x += 1.5f
        }
        canvas.drawPath(path, lineTrack)
        if (p <= 0f) return
        val endX = w * p
        canvas.save()
        canvas.clipRect(0f, 0f, endX, h)
        canvas.drawPath(path, linePaint)
        canvas.restore()
    }

    private fun mix(a: Int, b: Int, t: Float): Int {
        val ar = Color.red(a); val ag = Color.green(a); val ab = Color.blue(a)
        val br = Color.red(b); val bg = Color.green(b); val bb = Color.blue(b)
        return Color.rgb(
            (ar + (br - ar) * t).toInt(),
            (ag + (bg - ag) * t).toInt(),
            (ab + (bb - ab) * t).toInt()
        )
    }
}
