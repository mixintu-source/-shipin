var {
    bezierCreateForward: bezierCreateForward,
    generateBezierControlPoints: generateBezierControlPoints,
    addJitter: addJitter,
    generateBezierPath: generateBezierPath
} = require('../bezier.js');


var screenWidth = device.width;
var screenHeight = device.height;
if (screenWidth === 0 || screenHeight === 0) {
    toastLog("无法获取屏幕尺寸，请检查权限");
    exit();
}


// ============================================
// 多指滑动（每个手指独立起点终点）
// 兼容 Auto.js Pro v8 (Rhino) 引擎
// ============================================

// ============================================
// 工具函数：生成直线轨迹点
// ============================================

/**
 * 安全生成直线轨迹点（严格校验）
 */
function generateLinePoints(sx, sy, ex, ey, steps) {
    // 1. 校验所有坐标是否为有效数字
    if (isNaN(sx) || isNaN(sy) || isNaN(ex) || isNaN(ey)) {
        console.error("generateLinePoints: 坐标包含 NaN", sx, sy, ex, ey);
        // 返回一个安全点（屏幕中心）
        var cx = device.width / 2;
        var cy = device.height / 2;
        return [[Math.round(cx), Math.round(cy)]];
    }

    if (steps === undefined) steps = 20;
    var points = [];
    var dx = ex - sx;
    var dy = ey - sy;
    var dist = Math.sqrt(dx * dx + dy * dy);

    // 距离太小则直接返回起点和终点（防止除以零）
    if (dist < 1) {
        points.push([Math.round(sx), Math.round(sy)]);
        points.push([Math.round(ex), Math.round(ey)]);
        return points;
    }

    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var x = sx + dx * t;
        var y = sy + dy * t;
        // 二次校验，防止意外 NaN
        if (isNaN(x) || isNaN(y)) {
            x = sx;
            y = sy;
        }
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}

/**
 * 安全生成弧线路径（二次贝塞尔）
 */
function generateCurvedPath(sx, sy, ex, ey, curveOffset, steps) {
    if (isNaN(sx) || isNaN(sy) || isNaN(ex) || isNaN(ey)) {
        console.error("generateCurvedPath: 坐标包含 NaN", sx, sy, ex, ey);
        var cx = device.width / 2;
        var cy = device.height / 2;
        return [[Math.round(cx), Math.round(cy)]];
    }
    if (curveOffset === undefined) curveOffset = 50;
    if (steps === undefined) steps = 25;
    var points = [];
    var dx = ex - sx;
    var dy = ey - sy;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 1) {
        points.push([Math.round(sx), Math.round(sy)]);
        points.push([Math.round(ex), Math.round(ey)]);
        return points;
    }
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var midX = (sx + ex) / 2 + curveOffset;
        var midY = (sy + ey) / 2;
        var mt = 1 - t;
        var x = mt * mt * sx + 2 * mt * t * midX + t * t * ex;
        var y = mt * mt * sy + 2 * mt * t * midY + t * t * ey;
        if (isNaN(x) || isNaN(y)) {
            x = sx + (ex - sx) * t;
            y = sy + (ey - sy) * t;
        }
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}

/**
 * 生成三次贝塞尔曲线路径
 */
function generateBezierPathPoints(sx, sy, ex, ey, cp1x, cp1y, cp2x, cp2y, steps) {
    if (steps === undefined) steps = 30;
    var points = [];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var mt = 1 - t;
        var mt2 = mt * mt;
        var t2 = t * t;
        var mt3 = mt2 * mt;
        var t3 = t2 * t;
        var x = mt3 * sx + 3 * mt2 * t * cp1x + 3 * mt * t2 * cp2x + t3 * ex;
        var y = mt3 * sy + 3 * mt2 * t * cp1y + 3 * mt * t2 * cp2y + t3 * ey;
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}

// ============================================
// 两指操作（两个独立的起点终点）
// ============================================

/**
 * 两指滑动 - 每个手指独立控制
 * @param {Object} finger1 - {sx, sy, ex, ey} 手指1的起点终点
 * @param {Object} finger2 - {sx, sy, ex, ey} 手指2的起点终点
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} steps - 轨迹点数（默认20）
 */
function twoFingerSwipe(finger1, finger2, duration, steps) {
    if (duration === undefined) duration = 400;
    if (steps === undefined) steps = 20;

    console.log("两指滑动:");
    console.log("  手指1: (" + finger1.sx + "," + finger1.sy + ") -> (" + finger1.ex + "," + finger1.ey + ")");
    console.log("  手指2: (" + finger2.sx + "," + finger2.sy + ") -> (" + finger2.ex + "," + finger2.ey + ")");

    var f1 = [duration];
    var pts1 = generateLinePoints(finger1.sx, finger1.sy, finger1.ex, finger1.ey, steps);
    for (var i = 0; i < pts1.length; i++) f1.push(pts1[i]);

    var f2 = [duration];
    var pts2 = generateLinePoints(finger2.sx, finger2.sy, finger2.ex, finger2.ey, steps);
    for (var i = 0; i < pts2.length; i++) f2.push(pts2[i]);

    try {
        gestures(f1, f2);
        return true;
    } catch (e) {
        console.log("两指滑动失败: " + e);
        return false;
    }
}

/**
 * 贝塞尔两指滑动 - 每个手指独立控制（带弧线）
 */
function bezierTwoFingerSwipe(finger1, finger2, duration, steps, curveOffset) {
    if (duration === undefined) duration = 500;
    if (steps === undefined) steps = 25;
    if (curveOffset === undefined) curveOffset = 50;

    console.log("贝塞尔两指滑动:");
    console.log("  手指1: (" + finger1.sx + "," + finger1.sy + ") -> (" + finger1.ex + "," + finger1.ey + ")");
    console.log("  手指2: (" + finger2.sx + "," + finger2.sy + ") -> (" + finger2.ex + "," + finger2.ey + ")");

    var f1 = [duration];
    var pts1 = generateCurvedPath(finger1.sx, finger1.sy, finger1.ex, finger1.ey, curveOffset, steps);
    for (var i = 0; i < pts1.length; i++) f1.push(pts1[i]);

    var f2 = [duration];
    var pts2 = generateCurvedPath(finger2.sx, finger2.sy, finger2.ex, finger2.ey, -curveOffset, steps);
    for (var i = 0; i < pts2.length; i++) f2.push(pts2[i]);

    try {
        gestures(f1, f2);
        return true;
    } catch (e) {
        console.log("贝塞尔两指滑动失败: " + e);
        return false;
    }
}

// ============================================
// 三指操作（三个独立的起点终点）
// ============================================

/**
 * 三指滑动 - 每个手指独立控制
 * @param {Object} finger1 - {sx, sy, ex, ey}
 * @param {Object} finger2 - {sx, sy, ex, ey}
 * @param {Object} finger3 - {sx, sy, ex, ey}
 * @param {number} duration - 持续时间（毫秒）
 */
function threeFingerSwipe(finger1, finger2, finger3, duration, steps) {
    if (duration === undefined) duration = 400;
    if (steps === undefined) steps = 20;

    console.log("三指滑动:");
    console.log("  手指1: (" + finger1.sx + "," + finger1.sy + ") -> (" + finger1.ex + "," + finger1.ey + ")");
    console.log("  手指2: (" + finger2.sx + "," + finger2.sy + ") -> (" + finger2.ex + "," + finger2.ey + ")");
    console.log("  手指3: (" + finger3.sx + "," + finger3.sy + ") -> (" + finger3.ex + "," + finger3.ey + ")");

    var fingers = [];
    var allFingers = [finger1, finger2, finger3];

    for (var f = 0; f < allFingers.length; f++) {
        var finger = [duration];
        var pts = generateLinePoints(
            allFingers[f].sx, allFingers[f].sy,
            allFingers[f].ex, allFingers[f].ey,
            steps
        );
        for (var i = 0; i < pts.length; i++) finger.push(pts[i]);
        fingers.push(finger);
    }

    try {
        gestures.apply(null, fingers);
        return true;
    } catch (e) {
        console.log("三指滑动失败: " + e);
        return false;
    }
}

/**
 * 贝塞尔三指滑动 - 每个手指独立控制（带弧线）
 */
function bezierThreeFingerSwipe(finger1, finger2, finger3, duration, steps, curveOffset) {
    if (duration === undefined) duration = 500;
    if (steps === undefined) steps = 25;
    if (curveOffset === undefined) curveOffset = 50;

    console.log("贝塞尔三指滑动:");
    console.log("  手指1: (" + finger1.sx + "," + finger1.sy + ") -> (" + finger1.ex + "," + finger1.ey + ")");
    console.log("  手指2: (" + finger2.sx + "," + finger2.sy + ") -> (" + finger2.ex + "," + finger2.ey + ")");
    console.log("  手指3: (" + finger3.sx + "," + finger3.sy + ") -> (" + finger3.ex + "," + finger3.ey + ")");

    var offsets = [curveOffset, 0, -curveOffset];
    var allFingers = [finger1, finger2, finger3];
    var fingers = [];

    for (var f = 0; f < allFingers.length; f++) {
        var finger = [duration];
        var pts = generateCurvedPath(
            allFingers[f].sx, allFingers[f].sy,
            allFingers[f].ex, allFingers[f].ey,
            offsets[f],
            steps
        );
        for (var i = 0; i < pts.length; i++) finger.push(pts[i]);
        fingers.push(finger);
    }

    try {
        gestures.apply(null, fingers);
        return true;
    } catch (e) {
        console.log("贝塞尔三指滑动失败: " + e);
        return false;
    }
}

// ============================================
// 四指操作（四个独立的起点终点）
// ============================================

/**
 * 四指滑动 - 每个手指独立控制
 * @param {Object} finger1 - {sx, sy, ex, ey}
 * @param {Object} finger2 - {sx, sy, ex, ey}
 * @param {Object} finger3 - {sx, sy, ex, ey}
 * @param {Object} finger4 - {sx, sy, ex, ey}
 * @param {number} duration - 持续时间（毫秒）
 */
function fourFingerSwipe(finger1, finger2, finger3, finger4, duration, steps) {
    if (duration === undefined) duration = 400;
    if (steps === undefined) steps = 20;

    console.log("四指滑动:");
    console.log("  手指1: (" + finger1.sx + "," + finger1.sy + ") -> (" + finger1.ex + "," + finger1.ey + ")");
    console.log("  手指2: (" + finger2.sx + "," + finger2.sy + ") -> (" + finger2.ex + "," + finger2.ey + ")");
    console.log("  手指3: (" + finger3.sx + "," + finger3.sy + ") -> (" + finger3.ex + "," + finger3.ey + ")");
    console.log("  手指4: (" + finger4.sx + "," + finger4.sy + ") -> (" + finger4.ex + "," + finger4.ey + ")");

    var allFingers = [finger1, finger2, finger3, finger4];
    var fingers = [];

    for (var f = 0; f < allFingers.length; f++) {
        var finger = [duration];
        var pts = generateLinePoints(
            allFingers[f].sx, allFingers[f].sy,
            allFingers[f].ex, allFingers[f].ey,
            steps
        );
        for (var i = 0; i < pts.length; i++) finger.push(pts[i]);
        fingers.push(finger);
    }

    try {
        gestures.apply(null, fingers);
        return true;
    } catch (e) {
        console.log("四指滑动失败: " + e);
        return false;
    }
}

/**
 * 贝塞尔四指滑动 - 每个手指独立控制（带弧线）
 */
function bezierFourFingerSwipe(finger1, finger2, finger3, finger4, duration, steps, curveOffset) {
    if (duration === undefined) duration = 500;
    if (steps === undefined) steps = 25;
    if (curveOffset === undefined) curveOffset = 40;

    console.log("贝塞尔四指滑动:");
    console.log("  手指1: (" + finger1.sx + "," + finger1.sy + ") -> (" + finger1.ex + "," + finger1.ey + ")");
    console.log("  手指2: (" + finger2.sx + "," + finger2.sy + ") -> (" + finger2.ex + "," + finger2.ey + ")");
    console.log("  手指3: (" + finger3.sx + "," + finger3.sy + ") -> (" + finger3.ex + "," + finger3.ey + ")");
    console.log("  手指4: (" + finger4.sx + "," + finger4.sy + ") -> (" + finger4.ex + "," + finger4.ey + ")");

    var offsets = [curveOffset, curveOffset * 0.3, -curveOffset * 0.3, -curveOffset];
    var allFingers = [finger1, finger2, finger3, finger4];
    var fingers = [];

    for (var f = 0; f < allFingers.length; f++) {
        var finger = [duration];
        var pts = generateCurvedPath(
            allFingers[f].sx, allFingers[f].sy,
            allFingers[f].ex, allFingers[f].ey,
            offsets[f],
            steps
        );
        for (var i = 0; i < pts.length; i++) finger.push(pts[i]);
        fingers.push(finger);
    }

    try {
        gestures.apply(null, fingers);
        return true;
    } catch (e) {
        console.log("贝塞尔四指滑动失败: " + e);
        return false;
    }
}

// ============================================
// 通用多指滑动（支持任意数量手指）
// ============================================

/**
 * 通用多指滑动 - 支持2-5指
 * @param {Array} fingers - 手指数组 [{sx, sy, ex, ey}, ...]
 * @param {number} duration - 持续时间（毫秒）
 * @param {boolean} useBezier - 是否使用贝塞尔曲线
 */
function multiFingerSwipe(fingers, duration, useBezier, steps, curveOffset) {
    if (duration === undefined) duration = 400;
    if (useBezier === undefined) useBezier = false;
    if (steps === undefined) steps = 20;
    if (curveOffset === undefined) curveOffset = 50;

    // 校验每个手指的坐标
    for (var f = 0; f < fingers.length; f++) {
        var fg = fingers[f];
        if (isNaN(fg.sx) || isNaN(fg.sy) || isNaN(fg.ex) || isNaN(fg.ey)) {
            console.error("手指 " + f + " 坐标无效:", fg);
            return false;
        }
    }

    var count = fingers.length;
    console.log(count + "指滑动:");
    for (var f = 0; f < count; f++) {
        console.log("  手指" + (f + 1) + ": (" + fingers[f].sx + "," + fingers[f].sy +
            ") -> (" + fingers[f].ex + "," + fingers[f].ey + ")");
    }

    var resultFingers = [];
    for (var f = 0; f < count; f++) {
        var finger = [duration];
        var pts;
        if (useBezier) {
            var offset = (f / (count - 1) - 0.5) * curveOffset * 2;
            if (count === 1) offset = 0;
            pts = generateCurvedPath(
                fingers[f].sx, fingers[f].sy,
                fingers[f].ex, fingers[f].ey,
                offset,
                steps
            );
        } else {
            pts = generateLinePoints(
                fingers[f].sx, fingers[f].sy,
                fingers[f].ex, fingers[f].ey,
                steps
            );
        }
        for (var i = 0; i < pts.length; i++) finger.push(pts[i]);
        resultFingers.push(finger);
    }

    try {
        gestures.apply(null, resultFingers);
        return true;
    } catch (e) {
        console.log("多指滑动失败: " + e);
        return false;
    }
}

// ============================================
// 使用示例
// ============================================

// === 两指示例 ===
function exampleTwoFinger() {
    toastLog("=== 两指滑动示例 ===");

    // 两指从左上向右下平行滑动
    twoFingerSwipe(
        { sx: 100, sy: 300, ex: 500, ey: 600 },   // 手指1
        { sx: 100, sy: 400, ex: 500, ey: 700 },   // 手指2
        500
    );
}

// === 两指捏合示例 ===
function exampleTwoFingerPinch() {
    toastLog("=== 两指捏合示例 ===");
    var cx = device.width / 2;
    var cy = device.height / 2;

    // 两指从分开到聚拢（捏合）
    twoFingerSwipe(
        { sx: cx - 150, sy: cy, ex: cx - 30, ey: cy },
        { sx: cx + 150, sy: cy, ex: cx + 30, ey: cy },
        500
    );

    sleep(1000);

    // 两指从聚拢到分开（放大）
    twoFingerSwipe(
        { sx: cx - 30, sy: cy, ex: cx - 150, ey: cy },
        { sx: cx + 30, sy: cy, ex: cx + 150, ey: cy },
        500
    );
}

// === 三指示例 ===
function exampleThreeFinger() {
    toastLog("=== 三指滑动示例 ===");

    // 三指横向排列，同时向右滑动
    threeFingerSwipe(
        { sx: 100, sy: 300, ex: 600, ey: 300 },   // 手指1
        { sx: 200, sy: 400, ex: 700, ey: 400 },   // 手指2
        { sx: 300, sy: 500, ex: 800, ey: 500 },   // 手指3
        400
    );
}

// === 三指捏合示例 ===
function exampleThreeFingerPinch() {
    toastLog("=== 三指捏合示例 ===");
    var cx = device.width / 2;
    var cy = device.height / 2;
    var r = 180;

    threeFingerSwipe(
        { sx: cx, sy: cy, ex: cx, sy: cy - 30 },
        { sx: cx - r * 0.866, sy: cy + r * 0.5, ex: cx - 30, sy: cy + 15 },
        { sx: cx + r * 0.866, sy: cy + r * 0.5, ex: cx + 30, sy: cy + 15 },
        500
    );
}

// === 四指示例 ===
function exampleFourFinger() {
    toastLog("=== 四指滑动示例 ===");

    // 四指2x2排列，同时向右滑动
    fourFingerSwipe(
        { sx: 100, sy: 350, ex: 600, ey: 350 },   // 手指1
        { sx: 100, sy: 450, ex: 600, ey: 450 },   // 手指2
        { sx: 200, sy: 350, ex: 700, ey: 350 },   // 手指3
        { sx: 200, sy: 450, ex: 700, ey: 450 },   // 手指4
        500
    );
}

// === 贝塞尔两指示例（更自然） ===
function exampleBezierTwoFinger() {
    toastLog("=== 贝塞尔两指滑动示例 ===");

    bezierTwoFingerSwipe(
        { sx: 100, sy: 300, ex: 500, ey: 600 },
        { sx: 100, sy: 400, ex: 500, ey: 700 },
        500, 25, 60
    );
}

// === 通用多指示例 ===
function exampleMultiFinger() {
    toastLog("=== 通用多指滑动示例 ===");

    // 三指使用贝塞尔
    multiFingerSwipe([
        { sx: 100, sy: 300, ex: 500, ey: 500 },
        { sx: 200, sy: 400, ex: 600, ey: 600 },
        { sx: 300, sy: 500, ex: 700, ey: 700 }
    ], 500, true, 25, 50);
}

// ============================================
// 完整使用示例
// ============================================

// 运行示例（取消注释即可执行）
// exampleTwoFinger();          // 两指平行滑动
// exampleTwoFingerPinch();     // 两指捏合/放大
// exampleThreeFinger();        // 三指滑动
// exampleThreeFingerPinch();   // 三指捏合
// exampleFourFinger();         // 四指滑动
// exampleBezierTwoFinger();    // 贝塞尔两指滑动
// exampleMultiFinger();        // 通用多指滑动

// ===== 自定义示例 =====

// 1. 两指从中间向两侧滑开（放大手势）
// twoFingerSwipe(
//     { sx: 400, sy: 500, ex: 150, ey: 500 },
//     { sx: 400, sy: 500, ex: 650, ey: 500 },
//     400
// );

// 2. 两指从两侧向中间滑动（捏合手势）
// twoFingerSwipe(
//     { sx: 150, sy: 500, ex: 400, ey: 500 },
//     { sx: 650, sy: 500, ex: 400, ey: 500 },
//     400
// );

// 3. 三指呈三角形排列，同时向下滑动
// threeFingerSwipe(
//     { sx: 400, sy: 200, ex: 400, ey: 600 },
//     { sx: 250, sy: 400, ex: 250, ey: 800 },
//     { sx: 550, sy: 400, ex: 550, ey: 800 },
//     500
// );

// 4. 四指呈2x2排列，同时向右滑动
// fourFingerSwipe(
//     { sx: 100, sy: 200, ex: 500, ey: 300 },
//     { sx: 100, sy: 300, ex: 500, ey: 500 },
//     { sx: 200, sy: 400, ex: 600, ey: 300 },
//     { sx: 200, sy: 500, ex: 600, ey: 500 },
//     500
// );

// 5. 贝塞尔两指画弧线（更自然）
// bezierTwoFingerSwipe(
//     { sx: 100, sy: 400, ex: 500, ey: 400 },
//     { sx: 100, sy: 500, ex: 500, ey: 500 },
//     600, 30, 80
// );

// 6. 通用多指：三个手指各自不同的起点终点
// multiFingerSwipe([
//     { sx: 100, sy: 100, ex: 200, ey: 300 },
//     { sx: 200, sy: 200, ex: 300, ey: 500 },
//     { sx: 300, sy: 400, ex: 500, ey: 600 }
// ], 500, true, 25, 60);



// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------


// ============================================
// multiFingerSwipe 多场景示例
// ============================================

// 1. 三指水平向右滑动（切换应用）
// multiFingerSwipe([
//     { sx: 100, sy: 400, ex: 700, ey: 400 },
//     { sx: 200, sy: 500, ex: 800, ey: 500 },
//     { sx: 300, sy: 600, ex: 900, ey: 600 }
// ], 500, false, 20, 0);

// 三指水平滑动（安全）
// multiFingerSwipe([
//     { sx: 100, sy: 400, ex: 600, ey: 400 },
//     { sx: 150, sy: 500, ex: 650, ey: 500 },
//     { sx: 200, sy: 600, ex: 700, ey: 600 }
// ], 400, false, 20, 0);

// 2. 三指垂直向上滑动（返回桌面）
// multiFingerSwipe([
//     { sx: 400, sy: 800, ex: 400, ey: 200 },
//     { sx: 500, sy: 800, ex: 500, ey: 200 },
//     { sx: 600, sy: 800, ex: 600, ey: 200 }
// ], 500, false, 20, 0);

// 三指垂直滑动（安全）
// multiFingerSwipe([
//     { sx: 400, sy: 800, ex: 400, ey: 200 },
//     { sx: 500, sy: 800, ex: 500, ey: 200 },
//     { sx: 600, sy: 800, ex: 600, ey: 200 }
// ], 400, false, 20, 0);

// 3. 三指斜向滑动（对角线）
// multiFingerSwipe([
//     { sx: 100, sy: 800, ex: 700, ey: 200 },
//     { sx: 200, sy: 800, ex: 800, ey: 200 },
//     { sx: 300, sy: 800, ex: 900, ey: 200 }
// ], 600, false, 20, 0);

// 贝塞尔三指弧形滑动（安全）
// multiFingerSwipe([
//     { sx: 100, sy: 400, ex: 600, ey: 400 },
//     { sx: 150, sy: 500, ex: 650, ey: 500 },
//     { sx: 200, sy: 600, ex: 700, ey: 600 }
// ], 600, true, 30, 60);


// 4. 三指捏合（从外围向中心聚拢）【坐标无效】
// var cx = device.width / 2;
// var cy = device.height / 2;
// var r = 200;
// multiFingerSwipe([
//     { sx: cx, sy: cy - r, ex: cx, sy: cy - 40 },
//     { sx: cx - r * 0.866, sy: cy + r * 0.5, ex: cx - 40, sy: cy + 20 },
//     { sx: cx + r * 0.866, sy: cy + r * 0.5, ex: cx + 40, sy: cy + 20 }
// ], 500, false, 20, 0);

// 三指捏合（带边界检查）
// var cx = device.width / 2;
// var cy = device.height / 2;
// var r = Math.min(device.width, device.height) * 0.25; // 动态半径，避免超出屏幕
// // 确保所有坐标在屏幕范围内
// function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
// multiFingerSwipe([
//     {
//         sx: clamp(cx, 10, device.width - 10),
//         sy: clamp(cy - r, 10, device.height - 10),
//         ex: clamp(cx, 10, device.width - 10),
//         ey: clamp(cy - 40, 10, device.height - 10)
//     },
//     {
//         sx: clamp(cx - r * 0.866, 10, device.width - 10),
//         sy: clamp(cy + r * 0.5, 10, device.height - 10),
//         ex: clamp(cx - 40, 10, device.width - 10),
//         ey: clamp(cy + 20, 10, device.height - 10)
//     },
//     {
//         sx: clamp(cx + r * 0.866, 10, device.width - 10),
//         sy: clamp(cy + r * 0.5, 10, device.height - 10),
//         ex: clamp(cx + 40, 10, device.width - 10),
//         ey: clamp(cy + 20, 10, device.height - 10)
//     }
// ], 500, false, 20, 0);



// 5. 三指展开（从中心向外散开）【坐标无效】
// var cx = device.width / 2;
// var cy = device.height / 2;
// var r = 200;
// multiFingerSwipe([
//     { sx: cx, sy: cy - 40, ex: cx, sy: cy - r },
//     { sx: cx - 40, sy: cy + 20, ex: cx - r * 0.866, sy: cy + r * 0.5 },
//     { sx: cx + 40, sy: cy + 20, ex: cx + r * 0.866, sy: cy + r * 0.5 }
// ], 500, false, 20, 0);

// 6. 三指旋转（顺时针绕中心旋转）【坐标无效】
// 通过三个手指沿圆弧移动模拟旋转
// var cx = device.width / 2;
// var cy = device.height / 2;
// var angleStart = 0;
// var angleEnd = Math.PI / 2; // 90度
// var radius = 150;
// var steps = 30;
// // 构造三指圆弧轨迹（使用贝塞尔曲线，更自然）
// // 这里直接使用贝塞尔版本，通过 curveOffset 产生弧线
// multiFingerSwipe([
//     {
//         sx: cx + radius * Math.cos(angleStart), sy: cy + radius * Math.sin(angleStart),
//         ex: cx + radius * Math.cos(angleEnd), sy: cy + radius * Math.sin(angleEnd)
//     },
//     {
//         sx: cx + radius * Math.cos(angleStart + 2 * Math.PI / 3), sy: cy + radius * Math.sin(angleStart + 2 * Math.PI / 3),
//         ex: cx + radius * Math.cos(angleEnd + 2 * Math.PI / 3), sy: cy + radius * Math.sin(angleEnd + 2 * Math.PI / 3)
//     },
//     {
//         sx: cx + radius * Math.cos(angleStart + 4 * Math.PI / 3), sy: cy + radius * Math.sin(angleStart + 4 * Math.PI / 3),
//         ex: cx + radius * Math.cos(angleEnd + 4 * Math.PI / 3), sy: cy + radius * Math.sin(angleEnd + 4 * Math.PI / 3)
//     }
// ], 800, true, 30, 20);

// 7. 四指水平向右滑动（iPad 多任务切换）
// multiFingerSwipe([
//     { sx: 100, sy: 250, ex: 700, ey: 250 },
//     { sx: 150, sy: 350, ex: 700, ey: 350 },
//     { sx: 200, sy: 450, ex: 800, ey: 450 },
//     { sx: 250, sy: 550, ex: 800, ey: 550 }
// ], 500, false, 20, 0);

// 8. 四指垂直向上滑动（返回桌面）
// multiFingerSwipe([
//     { sx: 300, sy: 800, ex: 300, ey: 200 },
//     { sx: 400, sy: 800, ex: 400, ey: 200 },
//     { sx: 500, sy: 800, ex: 500, ey: 200 },
//     { sx: 600, sy: 800, ex: 600, ey: 200 }
// ], 500, false, 20, 0);

// 9. 五指张开（模拟触控板手势）【坐标无效】
// var cx = device.width / 2;
// var cy = device.height / 2;
// multiFingerSwipe([
//     { sx: cx - 200, sy: cy - 200, ex: cx - 100, sy: cy - 100 },
//     { sx: cx + 200, sy: cy - 200, ex: cx + 100, sy: cy - 100 },
//     { sx: cx, sy: cy, ex: cx, sy: cy },
//     { sx: cx - 200, sy: cy + 200, ex: cx - 100, sy: cy + 100 },
//     { sx: cx + 200, sy: cy + 200, ex: cx + 100, sy: cy + 100 }
// ], 600, false, 20, 0);

// 10. 贝塞尔三指波浪滑动（高级效果）
// multiFingerSwipe([
//     { sx: 100, sy: 400, ex: 700, ey: 400 },
//     { sx: 150, sy: 500, ex: 750, ey: 500 },
//     { sx: 200, sy: 600, ex: 800, ey: 600 }
// ], 700, true, 30, 60);



// ============================================
// 修复后的多指手势示例（所有坐标有效）
// ============================================

var cx = device.width / 2;
var cy = device.height / 2;
var r = 200;

// 1. 三指捏合（从外围向中心聚拢）✅
// multiFingerSwipe([
//     { sx: cx, sy: cy - r, ex: cx, ey: cy - 40 },
//     { sx: cx - r * 0.866, sy: cy + r * 0.5, ex: cx - 40, ey: cy + 20 },
//     { sx: cx + r * 0.866, sy: cy + r * 0.5, ex: cx + 40, ey: cy + 20 }
// ], 500, false, 20, 0);

// 2. 三指展开（从中心向外散开）✅
// multiFingerSwipe([
//     { sx: cx, sy: cy - 40, ex: cx, ey: cy - r },
//     { sx: cx - 40, sy: cy + 20, ex: cx - r * 0.866, ey: cy + r * 0.5 },
//     { sx: cx + 40, sy: cy + 20, ex: cx + r * 0.866, ey: cy + r * 0.5 }
// ], 500, false, 20, 0);

// 3. 三指旋转（顺时针绕中心旋转）✅
// var angleStart = 0;
// var angleEnd = Math.PI / 2; // 90度
// var radius = 150;
// multiFingerSwipe([
//     {
//         sx: cx + radius * Math.cos(angleStart),
//         sy: cy + radius * Math.sin(angleStart),
//         ex: cx + radius * Math.cos(angleEnd),
//         ey: cy + radius * Math.sin(angleEnd)
//     },
//     {
//         sx: cx + radius * Math.cos(angleStart + 2 * Math.PI / 3),
//         sy: cy + radius * Math.sin(angleStart + 2 * Math.PI / 3),
//         ex: cx + radius * Math.cos(angleEnd + 2 * Math.PI / 3),
//         ey: cy + radius * Math.sin(angleEnd + 2 * Math.PI / 3)
//     },
//     {
//         sx: cx + radius * Math.cos(angleStart + 4 * Math.PI / 3),
//         sy: cy + radius * Math.sin(angleStart + 4 * Math.PI / 3),
//         ex: cx + radius * Math.cos(angleEnd + 4 * Math.PI / 3),
//         ey: cy + radius * Math.sin(angleEnd + 4 * Math.PI / 3)
//     }
// ], 800, true, 30, 20);

// 4. 五指张开（模拟触控板手势）✅
// multiFingerSwipe([
//     { sx: cx - 200, sy: cy - 200, ex: cx - 100, ey: cy - 100 },
//     { sx: cx + 200, sy: cy - 200, ex: cx + 100, ey: cy - 100 },
//     { sx: cx, sy: cy, ex: cx, ey: cy },
//     { sx: cx - 200, sy: cy + 200, ex: cx - 100, ey: cy + 100 },
//     { sx: cx + 200, sy: cy + 200, ex: cx + 100, ey: cy + 100 }
// ], 600, false, 20, 0);


// 两指捏合 - 贝塞尔弧线（比直线更自然）
// var cx = device.width / 2;
// var cy = device.height / 2;
// multiFingerSwipe([
//     { sx: cx - 160, sy: cy, ex: cx - 30, ey: cy },
//     { sx: cx + 260, sy: cy, ex: cx + 30, ey: cy }
// ], 500, true, 25, 60);  // useBezier: true, curveOffset: 60


// 两指展开 - 贝塞尔弧线
// multiFingerSwipe([
//     { sx: cx - 30, sy: cy, ex: cx - 160, ey: cy },
//     { sx: cx + 30, sy: cy, ex: cx + 160, ey: cy }
// ], 500, true, 25, -60); // 负偏移使弧线反向


var cx = device.width / 2;
var cy = device.height / 2;
var r = 200;
multiFingerSwipe([
    { sx: cx, sy: cy - r, ex: cx, ey: cy - 40 },
    { sx: cx - r * 0.866, sy: cy + r * 0.5, ex: cx - 40, ey: cy + 20 },
    { sx: cx + r * 0.866, sy: cy + r * 0.5, ex: cx + 40, ey: cy + 20 }
], 600, true, 35, 80);  // 弧线效果明显