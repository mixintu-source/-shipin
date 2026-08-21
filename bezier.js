// ============================================
// bezier_plus.js - 基于 human_swipe 的贝塞尔 + 抖动引擎
// 兼容 Auto.js Pro v8 (Rhino)
// ============================================

/**
 * 正向贝塞尔曲线（无往返）
 * 完全来自 human_swipe.js
 */
function bezierCreateForward(x1, y1, x2, y2, x3, y3, x4, y4, numberOfPoints) {
    // console.log("numberOfPoints: ", numberOfPoints);
    if (numberOfPoints === undefined) numberOfPoints = 100;
    var cp = [{ x: x1, y: y1 }, { x: x2, y: y2 }, { x: x3, y: y3 }, { x: x4, y: y4 }];
    var dt = 1.0 / (numberOfPoints - 1);
    var points = [];
    for (var i = 0; i < numberOfPoints; i++) {
        var t = dt * i;
        var tSquared = t * t;
        var tCubed = tSquared * t;
        var cx = 3.0 * (cp[1].x - cp[0].x);
        var bx = 3.0 * (cp[2].x - cp[1].x) - cx;
        var ax = cp[3].x - cp[0].x - cx - bx;
        var x = ax * tCubed + bx * tSquared + cx * t + cp[0].x;
        var cy = 3.0 * (cp[1].y - cp[0].y);
        var by = 3.0 * (cp[2].y - cp[1].y) - cy;
        var ay = cp[3].y - cp[0].y - cy - by;
        var y = ay * tCubed + by * tSquared + cy * t + cp[0].y;
        if (isNaN(x) || isNaN(y)) {
            x = cp[0].x;
            y = cp[0].y;
        }
        points.push({ x: x, y: y });
    }
    return points;
}

/**
 * 对轨迹点添加抖动（随机偏移）
 * 完全来自 human_swipe.js
 */
function addJitter(points, maxOffset, mode) {
    if (maxOffset === undefined) maxOffset = 10;
    if (mode === undefined) mode = "randomWalk";

    if (maxOffset <= 0) {
        var result = [];
        for (var i = 0; i < points.length; i++) {
            result.push([Math.round(points[i].x), Math.round(points[i].y)]);
        }
        return result;
    }

    var jittered = [];
    var n = points.length;
    var prevOffsetX = 0, prevOffsetY = 0;

    for (var i = 0; i < n; i++) {
        var factor = 1.0;
        var offsetX = 0, offsetY = 0;

        switch (mode) {
            case "uniform":
                factor = 1.0;
                offsetX = (Math.random() - 0.5) * maxOffset * factor;
                offsetY = (Math.random() - 0.5) * maxOffset * factor;
                break;
            case "progressive":
                factor = Math.sin(Math.PI * i / (n - 1));
                offsetX = (Math.random() - 0.5) * maxOffset * factor;
                offsetY = (Math.random() - 0.5) * maxOffset * factor;
                break;
            case "randomWalk":
                var changeX = (Math.random() - 0.5) * maxOffset * 0.4;
                var changeY = (Math.random() - 0.5) * maxOffset * 0.4;
                prevOffsetX += changeX;
                prevOffsetY += changeY;
                prevOffsetX = Math.min(maxOffset, Math.max(-maxOffset, prevOffsetX));
                prevOffsetY = Math.min(maxOffset, Math.max(-maxOffset, prevOffsetY));
                offsetX = prevOffsetX;
                offsetY = prevOffsetY;
                break;
            case "smoothWave":
                var t = i / (n - 1);
                var wave = Math.sin(t * Math.PI * 4);
                factor = (Math.sin(t * Math.PI) * 0.8 + 0.2);
                offsetX = wave * maxOffset * factor * 0.8;
                offsetY = (Math.cos(t * Math.PI * 3) * maxOffset * factor * 0.6);
                break;
            case "segmented":
                var seg = 5;
                var segIndex = Math.floor(i / (n / seg));
                if (segIndex === 0) factor = i / (n / seg);
                else if (segIndex === 1) factor = 1.0;
                else factor = 1 - (i - n / seg * 2) / (n / seg);
                factor = Math.min(1.0, Math.max(0.2, factor));
                offsetX = (Math.random() - 0.5) * maxOffset * factor;
                offsetY = (Math.random() - 0.5) * maxOffset * factor;
                break;
            case "percussion":
                var impactPos = 0.3;
                var impactWidth = 0.1;
                var t2 = i / (n - 1);
                var distance = Math.abs(t2 - impactPos);
                var impactFactor = Math.exp(-Math.pow(distance / impactWidth, 2)) * 1.5;
                factor = 1.0 + impactFactor;
                offsetX = (Math.random() - 0.5) * maxOffset * factor;
                offsetY = (Math.random() - 0.5) * maxOffset * factor;
                break;
            case "tremor":
                var tremorAmp = maxOffset * 0.5;
                if (i % 2 === 0) {
                    offsetX = (Math.random() - 0.5) * tremorAmp;
                    offsetY = (Math.random() - 0.5) * tremorAmp;
                } else {
                    offsetX = 0;
                    offsetY = 0;
                }
                break;
            default:
                offsetX = (Math.random() - 0.5) * maxOffset;
                offsetY = (Math.random() - 0.5) * maxOffset;
        }

        var xi = points[i].x + offsetX;
        var yi = points[i].y + offsetY;
        if (isNaN(xi) || isNaN(yi)) {
            xi = points[i].x;
            yi = points[i].y;
        }
        jittered.push([Math.round(xi), Math.round(yi)]);
    }
    return jittered;
}

/**
 * 生成贝塞尔曲线控制点（基于 human_swipe 的生成逻辑）
 */
function generateBezierControlPoints(sx, sy, ex, ey, offset) {
    if (offset === undefined) offset = 100;
    var dx = ex - sx;
    var dy = ey - sy;
    var midX1, midY1, midX2, midY2;

    if (Math.abs(dx) > Math.abs(dy)) {
        var lx = Math.abs(dx) / 3;
        midX1 = sx + dx / 3 + (Math.random() - 0.5) * lx;
        midX2 = sx + dx * 2 / 3 + (Math.random() - 0.5) * lx;
        var offsetY = (Math.random() - 0.5) * offset;
        midY1 = (sy + ey) / 2 + offsetY;
        midY2 = (sy + ey) / 2 + offsetY;
    } else {
        var ly = Math.abs(dy) / 3;
        midY1 = sy + dy / 3 + (Math.random() - 0.5) * ly;
        midY2 = sy + dy * 2 / 3 + (Math.random() - 0.5) * ly;
        var offsetX = (Math.random() - 0.5) * offset;
        midX1 = (sx + ex) / 2 + offsetX;
        midX2 = (sx + ex) / 2 + offsetX;
    }

    return {
        midX1: midX1,
        midY1: midY1,
        midX2: midX2,
        midY2: midY2
    };
}

/**
 * 生成完整贝塞尔路径（包含控制点生成 + 曲线生成 + 抖动）
 * @param {number} sx, sy - 起点
 * @param {number} ex, ey - 终点
 * @param {Object} options - 配置
 *   @param {number} offset - 控制点偏移（弯曲幅度），默认 100
 *   @param {number} jitter - 抖动幅度，默认 10
 *   @param {string} jitterMode - 抖动模式，默认 "randomWalk"
 *   @param {number} pointsCount - 曲线点数，默认 100
 * @returns {Array} 轨迹点数组 [[x,y], ...]
 */
function generateBezierPath(sx, sy, ex, ey, options) {
    var jitterModeList = ["progressive", "segmented", "percussion", "randomWalk", "smoothWave", "tremor"];
    var jitterMode = jitterModeList[Math.floor(Math.random() * jitterModeList.length)];
    var opts = {
        offset: 100,
        jitter: 10,
        // jitterMode: "randomWalk",
        jitterMode: jitterMode,
        pointsCount: 100,
    };
    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && opts.hasOwnProperty(key)) {
                opts[key] = options[key];
                // console.log("opts: ", key, opts[key]);
            }
        }
    }

    // 生成控制点
    var cp = generateBezierControlPoints(sx, sy, ex, ey, opts.offset);
    // 生成平滑曲线
    var smoothPoints = bezierCreateForward(sx, sy, cp.midX1, cp.midY1, cp.midX2, cp.midY2, ex, ey, opts.pointsCount);
    // 添加抖动
    var finalPoints = addJitter(smoothPoints, opts.jitter, opts.jitterMode);
    // 确保终点准确
    if (finalPoints.length > 0) {
        finalPoints[finalPoints.length - 1] = [Math.round(ex), Math.round(ey)];
    }
    return finalPoints;
}

/**
 * 多指贝塞尔滑动（每个手指独立起点终点）
 * @param {Array} fingers - [{sx, sy, ex, ey, offset?, jitter?, jitterMode?}, ...]
 * @param {number} duration - 持续时间（毫秒）
 * @param {Object} globalOpts - 全局配置（将被每个手指的单独配置覆盖）
 */
function multiFingerBezierSwipe(fingers, duration, globalOpts) {
    if (duration === undefined) duration = 500;
    var defaultOpts = {
        offset: 100,
        jitter: 8,
        jitterMode: "randomWalk",
        pointsCount: 60
    };
    if (globalOpts) {
        for (var key in globalOpts) {
            if (globalOpts.hasOwnProperty(key) && defaultOpts.hasOwnProperty(key)) {
                defaultOpts[key] = globalOpts[key];
            }
        }
    }

    var resultFingers = [];
    for (var f = 0; f < fingers.length; f++) {
        var fg = fingers[f];
        // 合并手指特有配置
        var opts = {};
        for (var k in defaultOpts) opts[k] = defaultOpts[k];
        if (fg.offset !== undefined) opts.offset = fg.offset;
        if (fg.jitter !== undefined) opts.jitter = fg.jitter;
        if (fg.jitterMode !== undefined) opts.jitterMode = fg.jitterMode;
        if (fg.pointsCount !== undefined) opts.pointsCount = fg.pointsCount;

        // console.log("jitterMode: ",opts.jitterMode)
        var path = generateBezierPath(fg.sx, fg.sy, fg.ex, fg.ey, opts);
        var finger = [duration];
        for (var i = 0; i < path.length; i++) finger.push(path[i]);
        resultFingers.push(finger);
    }

    try {
        gestures.apply(null, resultFingers);
        return true;
    } catch (e) {
        console.error("多指贝塞尔滑动失败: " + e);
        return false;
    }
}


/**
 * 生成随机偏移量
 */
function randomOffset(range) {
    return (Math.random() - 0.5) * range * 2;
}
/**
 * 生成起点终点坐标（带随机偏移）
 * 确保起点和终点有一定距离
 */
function getStartEndPoints(bounds) {
    var centerX = bounds.centerX();
    var centerY = bounds.centerY();
    // console.log("控件中心坐标: (" + centerX + ", " + centerY + ")");

    var left = bounds.left;
    var top = bounds.top;
    var right = bounds.right;
    var bottom = bounds.bottom;
    // 校验有效性
    if (left >= right || top >= bottom) {
        // console.log("bounds 无效（宽度或高度为0）");
        return {
            sx: centerX + randomOffset(3),
            sy: centerY + randomOffset(3),
            ex: centerX + randomOffset(3),
            ey: centerY + randomOffset(3),
        };
    }
    // 生成随机坐标（包含小数，取整）
    var sx = left + Math.random() * (right - left);
    var sy = top + Math.random() * (bottom - top);
    // console.log("sx: ", sx);
    // console.log("sy: ", sy);
    return {
        sx: sx,
        sy: sy,
        ex: centerX + randomOffset(3),
        ey: centerY + randomOffset(3)
    };
}


/**
 * 增强智能点击
 */
function smartClick(uiObject, options) {
    var opts = {
        duration: 100, // 延迟时间
        useFingerAnimation: true, // 模拟手指抖动点击方式
    };
    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && opts.hasOwnProperty(key)) {
                opts[key] = options[key];
                // console.log("opts: ", key, opts[key]);
            }
        }
    }
    // ===================== 单指：大弧线 =====================
    var { sx, sy, ex, ey } = getStartEndPoints(uiObject.bounds());
    var path = generateBezierPath(sx, sy, ex, ey, options);
    if (opts.useFingerAnimation) { // 模拟手指抖动
        var finger = [opts.duration]; // 延迟时间
        for (var i = 0; i < path.length; i++) finger.push(path[i]);
        // console.log("finger: ", finger, finger.length)
        gestures(finger);
    }

    var clicked = false;
    // 方式1: 原生click()
    if (uiObject.clickable()) {
        clicked = uiObject.click();
        if (clicked) {
            return true;
        } else {
            // console.log("原生点击失败");
            clicked = false;
        }
    }

    // 方式2: 手指滑动点击
    if (!clicked && opts.useFingerAnimation) {
        press(sx, sy, 80);
    }

    // 方式3: 普通坐标点击
    if (!clicked) {
        // toastLog("方式3: 尝试普通坐标点击 (" + ex + ", " + ey + ")");
        clicked = click(ex, ey);
        if (clicked) {
            return true;
        } else {
            console.log("普通坐标点击失败");
        }
    }
    return false;
}

// ============================================
// 辅助工具：直线滑动（使用 offset=0, jitter=0 强制直线）
// ============================================

/**
 * 直线多指滑动（本质是通过贝塞尔引擎但强制直线）
 * 所有手指均为直线轨迹，无弧线、无抖动
 * @param {Array} fingers - 手指数组 [{sx, sy, ex, ey}, ...]
 * @param {number} duration - 持续时间（毫秒）
 * @returns {boolean} 执行结果
 */
function multiFingerStraightSwipe(fingers, duration) {
    var fgs = [];
    for (var i = 0; i < fingers.length; i++) {
        var f = fingers[i];
        fgs.push({
            sx: f.sx, sy: f.sy, ex: f.ex, ey: f.ey,
            offset: 0,      // 无弯曲
            jitter: 0,      // 无抖动
            pointsCount: 20 // 较少点，直线
        });
    }
    return multiFingerBezierSwipe(fgs, duration, { offset: 0, jitter: 0 });
}

/**
 * 生成心形轨迹点
 * @param {number} cx - 屏幕中心 x
 * @param {number} cy - 屏幕中心 y
 * @param {number} scale - 缩放倍数（决定心形大小）
 * @param {number} numPoints - 采样点数（越多越平滑）
 * @returns {Array} 点数组，每个元素是 [x, y]
 */
function generateHeartPoints(cx, cy, scale, numPoints) {
    var points = [];
    for (var i = 0; i < numPoints; i++) {
        var t = (i / numPoints) * 2 * Math.PI; // 0 ~ 2π
        // 标准心形公式
        var x = 16 * Math.pow(Math.sin(t), 3);
        var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        // 缩放并平移到屏幕
        var screenX = cx + scale * x;
        var screenY = cy - scale * y; // 翻转 Y
        points.push([Math.round(screenX), Math.round(screenY)]);
    }
    // 首尾闭合（可选，让手势平滑回到起点）
    points.push(points[0]);
    return points;
}

/**
 * 在屏幕上画心形（单指滑动）
 * @param {number} duration - 绘制持续时间（毫秒）
 * @param {number} scale - 心形大小
 */
function drawHeart(duration, scale, cx, cy) {
    cx = cx || device.width / 2;
    cy = cy || device.height / 2;
    scale = scale || 20; // 默认缩放 20
    duration = duration || 2000;
    var numPoints = 80;

    var heartPoints = generateHeartPoints(cx, cy, scale, numPoints);

    // 构造手势参数
    var finger = [duration];
    for (var i = 0; i < heartPoints.length; i++) {
        finger.push(heartPoints[i]);
    }

    // 执行手势（仅单指）
    try {
        gestures(finger);
        toastLog("心形绘制完成");
    } catch (e) {
        toastLog("绘制失败：" + e);
    }
}



module.exports = {
    drawHeart: drawHeart,
    bezierCreateForward: bezierCreateForward,
    addJitter: addJitter,
    getStartEndPoints: getStartEndPoints,
    smartClick: smartClick,
    generateBezierControlPoints: generateBezierControlPoints,
    generateBezierPath: generateBezierPath,
    multiFingerBezierSwipe: multiFingerBezierSwipe,
    multiFingerStraightSwipe: multiFingerStraightSwipe,
};