/**
 * 正向贝塞尔曲线（无往返）
 */
function bezierCreateForward(x1, y1, x2, y2, x3, y3, x4, y4) {
    var numberOfPoints = 100;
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
        // 防止 NaN
        if (isNaN(x) || isNaN(y)) {
            x = cp[0].x;
            y = cp[0].y;
        }
        points.push({ x: x, y: y });
    }
    return points;
}

/**
 * 对轨迹点添加全程抖动（随机偏移）- 增强版，包含多种人类化模式
 * @param {Array} points 原始平滑点数组 {x, y}
 * @param {number} maxOffset 最大抖动偏移量（像素）
 * @param {string} mode 抖动模式：
 *   "uniform" - 全程相同幅度随机
 *   "progressive" - 中间大两端小
 *   "randomWalk" - 随机游走（自然连续）
 *   "smoothWave" - 平滑正弦波周期摆动
 *   "segmented" - 分段抖动（3段递增再递减）
 *   "percussion" - 撞击式（中间一个突然大抖动）
 *   "tremor" - 高频低幅颤抖
 * @returns {Array} 抖动后的点数组 [[x,y], ...]
 */
function addJitter(points, maxOffset, mode) {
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
                // 中间大两端小：正弦形状
                factor = Math.sin(Math.PI * i / (n - 1));
                offsetX = (Math.random() - 0.5) * maxOffset * factor;
                offsetY = (Math.random() - 0.5) * maxOffset * factor;
                break;
            case "randomWalk":
                // 随机游走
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
                // 正弦波周期摆动：振幅随位置变化，频率2个完整周期
                var t = i / (n - 1);  // 0..1
                var wave = Math.sin(t * Math.PI * 4);  // 两个完整周期
                factor = (Math.sin(t * Math.PI) * 0.8 + 0.2); // 中间稍大
                offsetX = wave * maxOffset * factor * 0.8;
                offsetY = (Math.cos(t * Math.PI * 3) * maxOffset * factor * 0.6);
                break;
            case "segmented":
                // 分段：前1/3逐渐增大，中1/3保持较大，后1/3逐渐减小
                var seg = 5;
                var segIndex = Math.floor(i / (n / seg));
                if (segIndex === 0) factor = i / (n / seg);           // 上升段
                else if (segIndex === 1) factor = 1.0;                 // 平台段
                else factor = 1 - (i - n / seg * 2) / (n / seg);            // 下降段
                factor = Math.min(1.0, Math.max(0.2, factor));
                offsetX = (Math.random() - 0.5) * maxOffset * factor;
                offsetY = (Math.random() - 0.5) * maxOffset * factor;
                break;
            case "percussion":
                // 撞击点在中部偏前（30%位置）产生一个大抖动
                var impactPos = 0.3;
                var impactWidth = 0.1;
                var t2 = i / (n - 1);
                var distance = Math.abs(t2 - impactPos);
                var impactFactor = Math.exp(-Math.pow(distance / impactWidth, 2)) * 1.5;
                factor = 1.0 + impactFactor;  // 最大可达 2.5
                offsetX = (Math.random() - 0.5) * maxOffset * factor;
                offsetY = (Math.random() - 0.5) * maxOffset * factor;
                break;
            case "tremor":
                // 高频颤抖：每2-3个点一个微小抖动，幅度恒定且较小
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
                // 默认 uniform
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
 * 智能滑动（带贝塞尔曲线 + 抖动）
 * @param {number} sx, sy 起点坐标
 * @param {number} ex, ey 终点坐标
 * @param {Object} options 可选参数
 */
function humanSwipe(sx, sy, ex, ey, options) {
    // ========== 1. 参数有效性检查 ==========
    if (typeof sx !== 'number' || isNaN(sx) ||
        typeof sy !== 'number' || isNaN(sy) ||
        typeof ex !== 'number' || isNaN(ex) ||
        typeof ey !== 'number' || isNaN(ey)) {
        log("humanSwipe: 坐标参数无效", sx, sy, ex, ey);
        return false;
    }

    // ========== 2. 合并选项 ==========
    var opts = {
        durationMin: 300,
        durationMax: 800,
        offset: 200,
        jitter: 15,
        jitterMode: "randomWalk"
    };
    if (options) {
        if (options.durationMin !== undefined) opts.durationMin = options.durationMin;
        if (options.durationMax !== undefined) opts.durationMax = options.durationMax;
        if (options.offset !== undefined) opts.offset = options.offset;
        if (options.jitter !== undefined) opts.jitter = options.jitter;
        if (options.jitterMode !== undefined) opts.jitterMode = options.jitterMode;
    }

    // 如果起点终点相同，不滑动
    if (sx === ex && sy === ey) {
        log("起点终点相同，不滑动");
        return false;
    }

    // ========== 3. 随机时长 ==========
    var duration = Math.random() * (opts.durationMax - opts.durationMin) + opts.durationMin;

    // ========== 4. 生成贝塞尔控制点 ==========
    var dx = ex - sx;
    var dy = ey - sy;
    var midX1, midY1, midX2, midY2;

    if (Math.abs(dx) > Math.abs(dy)) {
        var lx = Math.abs(dx) / 3;
        midX1 = sx + dx / 3 + (Math.random() - 0.5) * lx;
        midX2 = sx + dx * 2 / 3 + (Math.random() - 0.5) * lx;
        var offsetY = (Math.random() - 0.5) * opts.offset;
        midY1 = (sy + ey) / 2 + offsetY;
        midY2 = (sy + ey) / 2 + offsetY;
    } else {
        var ly = Math.abs(dy) / 3;
        midY1 = sy + dy / 3 + (Math.random() - 0.5) * ly;
        midY2 = sy + dy * 2 / 3 + (Math.random() - 0.5) * ly;
        var offsetX = (Math.random() - 0.5) * opts.offset;
        midX1 = (sx + ex) / 2 + offsetX;
        midX2 = (sx + ex) / 2 + offsetX;
    }

    // ========== 5. 检查控制点有效性 ==========
    var checkPoints = [sx, sy, midX1, midY1, midX2, midY2, ex, ey];
    var valid = true;
    for (var i = 0; i < checkPoints.length; i++) {
        if (typeof checkPoints[i] !== 'number' || isNaN(checkPoints[i])) {
            valid = false;
            break;
        }
    }
    if (!valid) {
        log("控制点无效，使用普通滑动");
        swipe(sx, sy, ex, ey, duration);
        return true;
    }

    // ========== 6. 生成轨迹 ==========
    var smoothPoints = bezierCreateForward(sx, sy, midX1, midY1, midX2, midY2, ex, ey);
    var finalPoints = addJitter(smoothPoints, opts.jitter, opts.jitterMode);
    if (finalPoints.length > 0) {
        finalPoints[finalPoints.length - 1] = [Math.round(ex), Math.round(ey)];
    }

    // ========== 7. 构造gestures参数 ==========
    var gestureArgs = [duration];
    for (var i = 0; i < finalPoints.length; i++) {
        var px = finalPoints[i][0];
        var py = finalPoints[i][1];
        if (typeof px === 'number' && !isNaN(px) && typeof py === 'number' && !isNaN(py)) {
            gestureArgs.push([px, py]);
        }
    }

    if (gestureArgs.length < 2) {
        log("无有效轨迹点，使用普通滑动");
        swipe(sx, sy, ex, ey, duration);
        return true;
    }

    // ========== 8. 执行滑动 ==========
    try {
        gestures(gestureArgs);
        return true;
    } catch (e) {
        log("gestures失败: " + e);
        swipe(sx, sy, ex, ey, duration);
        return false;
    }
}

/**
 * left:   矩形左上角的 X 坐标
 * top:    矩形左上角的 Y 坐标
 * right:  矩形右下角的 X 坐标
 * bottom: 矩形右下角的 Y 坐标 
 * */
function get_sx_sy_ex_ey(left, top, right, bottom) {
    var duration = random(80, 180);
    sx = left + duration + random()
    sy = top + duration + random()
    ex = right + duration + random()
    ey = bottom + duration + random()
    // toastLog("left: " + left)
    // toastLog("top: " + top)
    // toastLog("right: " + right)
    // toastLog("bottom: " + bottom)
    // log("+++++++++++++++++++++++++++++++")
    // toastLog("sx: " + sx)
    // toastLog("sy: " + sy)
    // toastLog("ex: " + ex)
    // toastLog("ey: " + ey)
    // log("+++++++++++++++++++++++++++++++")
    // toastLog("sx: " + durations["sx"])
    // toastLog("sy: " + durations["sy"])
    // toastLog("ex: " + durations["ex"])
    // toastLog("ey: " + durations["ey"])
    return {
        sx
        , sy
        , ex
        , ey
    }
}



// *   "uniform" - 全程相同幅度随机
// *   "progressive" - 中间大两端小
// *   "randomWalk" - 随机游走（自然连续）
// *   "smoothWave" - 平滑正弦波周期摆动
// *   "segmented" - 分段抖动（3段递增再递减）
// *   "percussion" - 撞击式（中间一个突然大抖动）
// *   "tremor" - 高频低幅颤抖
// var startX = device.width / 1.55;
// var startY = device.height * 0.55;
// var endX = device.width / 2.35;
// var endY = device.height * 0.25;
// var durations = get_sx_sy_ex_ey(startX, startY, endX, endY);
// humanSwipe(durations["sx"], durations["sy"], durations["ex"], durations["ey"], {
//     durationMin: 350,
//     durationMax: 700,
//     offset: 18,        // 贝塞尔曲线弯曲幅度
//     jitter: 15,         // 全程抖动幅度 ±20 像素
//     jitterMode: "tremor"
// });
// ["randomWalk","smoothWave","tremor"]

// var startX = device.width / 3;
// var startY = device.height * 0.68;
// var endX = device.width / 1.5;
// var endY = device.height * 0.318;
// var startX = 432;
// var startY = 1560;
// var endX = 720;
// var endY = 840;
// var sx, sy, ex, ey = get_sx_sy_ex_ey(startX, startY, endX, endY);
// humanSwipe(sx, sy, ex, ey, {
//     durationMin: 350,
//     durationMax: 888,
//     offset: 18,        // 贝塞尔曲线弯曲幅度
//     jitter: 12,         // 全程抖动幅度 ±20 像素
//     jitterMode: "randomWalk"
// });

// humanSwipe(577, 1465, 865, 985, {
//     durationMin: 350,
//     durationMax: 888,
//     offset: 18,        // 贝塞尔曲线弯曲幅度
//     jitter: 12,         // 全程抖动幅度 ±20 像素
//     jitterMode: "randomWalk"
// });



// const HumanSwipe = require('./human_swipe.js');

// *   "uniform" - 全程相同幅度随机
// *   "progressive" - 中间大两端小
// *   "randomWalk" - 随机游走（自然连续）
// *   "smoothWave" - 平滑正弦波周期摆动
// *   "segmented" - 分段抖动（3段递增再递减）
// *   "percussion" - 撞击式（中间一个突然大抖动）
// *   "tremor" - 高频低幅颤抖
function randomSwipe(startX, startY, endX, endY) {
    var jitterModeList = ["progressive","segmented","percussion","randomWalk", "smoothWave", "tremor"];
    var jitterMode = jitterModeList[Math.floor(Math.random() * jitterModeList.length)];
    // log("滑动模式: ",jitterMode);
    // console.log("滑动模式: ",jitterMode);
    var durations = get_sx_sy_ex_ey(startX, startY, endX, endY);
    humanSwipe(durations["sx"], durations["sy"], durations["ex"], durations["ey"], {
        durationMin: 250,
        durationMax: 700,
        offset: 15,        // 贝塞尔曲线弯曲幅度
        jitter: 12,         // 全程抖动幅度 ±20 像素
        jitterMode: jitterMode
    });
}


module.exports = {
    // Autojs-图色-通用滑块识别过验证
    // https://www.wuyunai.com/482.html
    randomSwipe,
};






// log(startX)
// log(startY)
// log(endX)
// log(endY)
// log("+++++++++++++++++++++++++++++")
/**
 * sx,sy 起点
 * ex,ey 终点
 *
 * 抖动模式说明
 * "uniform"	    全程抖动幅度相同（完全随机）
 * "progressive"	中间幅度大，两端幅度小（模拟手指加速时更不稳）
 * "randomWalk"	    推荐。基于随机游走，前后点偏移连续变化，轨迹更自然
 * "smoothWave"	平滑正弦波抖动	周期性左右摆动，模拟手指自然地轻微画弧
 * "segmented"	分段抖动（3段递增再递减）	模仿手指滑动时阶段性发力，不同段落抖动幅度不同
 * "percussion"	撞击式抖动	中间某点突然一个大抖动然后恢复，模拟碰到不平整屏幕或加速
 * "tremor"	高频低幅颤抖	模拟微小震颤（如手轻微抖动），频率高但幅度小
 *
 * 参数调优
 * jitter: 抖动幅度（像素）。建议 10~25，太大可能导致滑动偏离预期方向。
 * offset: 贝塞尔曲线控制点偏移，影响整体弯曲程度。刷视频建议 100~200。
 * durationMin/Max: 滑动耗时。刷视频建议 350~700 毫秒。
 *
 * */
// 示例1：使用随机游走抖动（最自然）
// humanSwipe(startX, startY, startX, endY, {
//     durationMin: 400,
//     durationMax: 800,
//     offset: 180,        // 贝塞尔曲线弯曲幅度
//     jitter: 18,         // 全程抖动幅度 ±20 像素
//     jitterMode: "randomWalk"
// });

// // 示例1：平滑正弦波抖动（周期性摆动，很自然）
// humanSwipe(540, 1800, 540, 600, {
//     durationMin: 500,
//     durationMax: 700,
//     offset: 150,
//     jitter: 25,
//     jitterMode: "smoothWave"
// });

// // 示例2：分段抖动（模仿手指滑动中调整压力）
// humanSwipe(540, 1800, 540, 600, {
//     jitter: 20,
//     jitterMode: "segmented"
// });

// // 示例3：撞击式抖动（模拟碰到屏幕不平整）
// humanSwipe(540, 1800, 540, 600, {
//     jitter: 30,
//     jitterMode: "percussion"
// });

// // 示例4：高频颤抖（手抖人士专用）
// humanSwipe(540, 1800, 540, 600, {
//     jitter: 15,
//     jitterMode: "tremor"
// });

// // 示例5：随机游走（之前已有，最自然连续）
// humanSwipe(540, 1800, 540, 600, {
//     jitter: 18,
//     jitterMode: "randomWalk"
// });
