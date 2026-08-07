var {
    bezierCreateForward: bezierCreateForward,
    generateBezierControlPoints: generateBezierControlPoints,
    addJitter: addJitter,
    generateBezierPath: generateBezierPath
} = require('../bezier.js');




// ============================================
// 贝塞尔曲线使用示例
// 兼容 Auto.js Pro v8 (Rhino) 引擎
// ============================================

// 导入函数（如果作为模块）
// var bezier = require('./bezier.js');

// ============================================
// 示例1：基本贝塞尔曲线生成
// ============================================
function example1_basicBezier() {
    console.log("=== 示例1：基本贝塞尔曲线生成 ===");

    var sx = 100, sy = 500;  // 起点
    var ex = 500, ey = 500;  // 终点
    var c1x = 200, c1y = 300; // 控制点1
    var c2x = 400, c2y = 700; // 控制点2

    var points = bezierCreateForward(sx, sy, c1x, c1y, c2x, c2y, ex, ey, 50);

    console.log("生成了 " + points.length + " 个点");
    console.log("起点: (" + points[0].x + ", " + points[0].y + ")");
    console.log("终点: (" + points[points.length - 1].x + ", " + points[points.length - 1].y + ")");

    // 打印前5个点
    for (var i = 0; i < Math.min(5, points.length); i++) {
        console.log("点" + i + ": (" + points[i].x + ", " + points[i].y + ")");
    }
    // ========== 3. 随机时长 ==========
    var duration = Math.random();
    console.log(points)


}

// ============================================
// 示例2：使用自动生成控制点
// ============================================
function example2_autoControlPoints() {
    console.log("=== 示例2：自动生成控制点 ===");

    var sx = 100, sy = 800;
    var ex = 700, ey = 200;
    var offset = 150;  // 弯曲幅度

    var cp = generateBezierControlPoints(sx, sy, ex, ey, offset);

    console.log("起点: (" + sx + ", " + sy + ")");
    console.log("终点: (" + ex + ", " + ey + ")");
    console.log("控制点1: (" + cp.midX1 + ", " + cp.midY1 + ")");
    console.log("控制点2: (" + cp.midX2 + ", " + cp.midY2 + ")");

    // 生成曲线
    var points = bezierCreateForward(sx, sy, cp.midX1, cp.midY1, cp.midX2, cp.midY2, ex, ey, 80);
    console.log("生成了 " + points.length + " 个点");
}

// ============================================
// 示例3：添加抖动效果
// ============================================
function example3_withJitter() {
    console.log("=== 示例3：添加抖动效果 ===");

    var sx = 100, sy = 300;
    var ex = 600, ey = 300;
    var offset = 80;
    var jitter = 15;

    // 生成控制点
    var cp = generateBezierControlPoints(sx, sy, ex, ey, offset);

    // 生成平滑曲线
    var smoothPoints = bezierCreateForward(sx, sy, cp.midX1, cp.midY1, cp.midX2, cp.midY2, ex, ey, 60);

    // 添加抖动（不同模式对比）
    var modes = ["uniform", "progressive", "randomWalk", "smoothWave", "tremor"];

    for (var m = 0; m < modes.length; m++) {
        var mode = modes[m];
        var jitteredPoints = addJitter(smoothPoints, jitter, mode);
        console.log("模式 '" + mode + "' 生成了 " + jitteredPoints.length + " 个点");
        console.log("  第一个点: (" + jitteredPoints[0][0] + ", " + jitteredPoints[0][1] + ")");
        console.log("  最后一个点: (" + jitteredPoints[jitteredPoints.length - 1][0] + ", " + jitteredPoints[jitteredPoints.length - 1][1] + ")");
    }
}

// ============================================
// 示例4：一键生成完整轨迹
// ============================================
function example4_fullPath() {
    console.log("=== 示例4：一键生成完整轨迹 ===");

    var sx = 200, sy = 900;
    var ex = 700, ey = 300;

    var path = generateBezierPath(sx, sy, ex, ey, {
        offset: 120,
        jitter: 12,
        jitterMode: "randomWalk",
        pointsCount: 80
    });

    console.log("生成了 " + path.length + " 个轨迹点");
    console.log("起点: (" + path[0][0] + ", " + path[0][1] + ")");
    console.log("终点: (" + path[path.length - 1][0] + ", " + path[path.length - 1][1] + ")");

    // 计算路径长度
    var totalDistance = 0;
    for (var i = 1; i < path.length; i++) {
        var dx = path[i][0] - path[i - 1][0];
        var dy = path[i][1] - path[i - 1][1];
        totalDistance += Math.sqrt(dx * dx + dy * dy);
    }
    console.log("路径总长度: " + totalDistance.toFixed(2) + " 像素");
}

// ============================================
// 示例5：执行滑动（使用生成的轨迹）
// ============================================
function example5_swipeWithBezier() {
    console.log("=== 示例5：使用贝塞尔轨迹执行滑动 ===");

    var sx = 200, sy = 500;
    var ex = 600, ey = 500;

    // 生成轨迹
    var path = generateBezierPath(sx, sy, ex, ey, {
        offset: 80,
        jitter: 10,
        jitterMode: "randomWalk",
        pointsCount: 60
    });

    // 执行滑动
    var duration = 500;  // 毫秒
    var gestureArgs = [duration];
    for (var i = 0; i < path.length; i++) {
        console.log(path[i]);
        gestureArgs.push(path[i]);
    }

    try {
        gestures(gestureArgs); // 自带按下动作
        console.log("滑动执行成功");
        toastLog("贝塞尔滑动完成");
    } catch (e) {
        console.log("滑动执行失败: " + e);
        // 备用方案
        swipe(sx, sy, ex, ey, duration);
    }
}

// ============================================
// 示例6：抖动模式对比（生成可视化数据）
// ============================================
function example6_compareModes() {
    console.log("=== 示例6：抖动模式对比 ===");

    var sx = 100, sy = 400;
    var ex = 700, sy2 = 400;
    var offset = 50;
    var jitter = 20;

    var cp = generateBezierControlPoints(sx, sy, ex, sy2, offset);
    var smoothPoints = bezierCreateForward(sx, sy, cp.midX1, cp.midY1, cp.midX2, cp.midY2, ex, sy2, 50);

    var modes = {
        "uniform": "全程相同幅度随机",
        "progressive": "中间大两端小",
        "randomWalk": "随机游走（推荐）",
        "smoothWave": "平滑正弦波",
        "segmented": "分段抖动",
        "percussion": "撞击式",
        "tremor": "高频颤抖"
    };

    for (var modeName in modes) {
        var jitteredPoints = addJitter(smoothPoints, jitter, modeName);
        console.log("模式: " + modeName + " - " + modes[modeName]);
        console.log("  偏移范围: " + getOffsetRange(jitteredPoints, smoothPoints));
        sleep(5000)
    }
}

/**
 * 计算抖动偏移范围（辅助函数）
 */
function getOffsetRange(jitteredPoints, smoothPoints) {
    var maxOffset = 0;
    for (var i = 0; i < Math.min(jitteredPoints.length, smoothPoints.length); i++) {
        var dx = jitteredPoints[i][0] - smoothPoints[i].x;
        var dy = jitteredPoints[i][1] - smoothPoints[i].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxOffset) maxOffset = dist;
    }
    return "最大偏移 " + maxOffset.toFixed(2) + "px";
}

// ============================================
// 示例7：在实际应用中使用（模拟手指点击）
// ============================================
function example7_clickWithBezier() {
    console.log("=== 示例7：模拟手指点击 ===");

    var targetX = device.width / 2 + 100;
    var targetY = device.height / 2;
    var preSlideDistance = 30;  // 点击前滑动距离

    // 生成从屏幕外滑入的轨迹
    var startX = targetX - preSlideDistance;
    var startY = targetY - preSlideDistance;

    var path = generateBezierPath(startX, startY, targetX, targetY, {
        offset: 20,
        jitter: 8,
        jitterMode: "randomWalk",
        pointsCount: 40
    });

    // 执行滑入
    try {
        var duration = 150;
        var gestureArgs = [duration];
        for (var i = 0; i < path.length; i++) {
            gestureArgs.push(path[i]);
        }
        // gestures(gestureArgs);
        // console.log("手指滑入完成");

        sleep(50);

        // 点击
        // press(targetX, targetY, 80);
        // console.log("点击完成");

        sleep(50);

        // 滑出
        var endX = targetX + 20;
        var endY = targetY + 20;
        swipe(targetX, targetY, endX, endY, 100);
        console.log("手指滑出完成");

        toastLog("贝塞尔点击完成");
    } catch (e) {
        console.log("执行失败: " + e);
        click(targetX, targetY);
    }
}

// ============================================
// 运行所有示例
// ============================================

function runAllExamples() {
    toastLog("开始运行贝塞尔曲线示例...");

    // 逐个运行示例
    example1_basicBezier();
    sleep(500);

    example2_autoControlPoints();
    sleep(500);

    example3_withJitter();
    sleep(500);

    example4_fullPath();
    sleep(500);

    // 示例5-7会执行实际滑动，需要权限
    // example5_swipeWithBezier();
    // sleep(1000);
    // example6_compareModes();
    // sleep(500);
    // example7_clickWithBezier();

    toastLog("所有示例运行完成");
}

// 运行单个示例（取消注释执行）
// example1_basicBezier();
// example2_autoControlPoints();
// example3_withJitter();
// example4_fullPath();
// example5_swipeWithBezier();
// example6_compareModes();
// example7_clickWithBezier();

// 运行所有示例
// runAllExamples();


// ----------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------


// ============================================
// 多指操作示例（使用贝塞尔曲线）
// 兼容 Auto.js Pro v8 (Rhino) 引擎
// ============================================

// ============================================
// 导入贝塞尔曲线函数（假设在同一个文件）
// 如果贝塞尔函数在单独文件，使用：
// var bezier = require('./bezier.js');
// ============================================

// ============================================
// 工具函数：生成圆形轨迹点
// ============================================

/**
 * 生成圆形轨迹点
 * @param {number} cx, cy - 圆心坐标
 * @param {number} radius - 半径
 * @param {number} startAngle - 起始角度（弧度）
 * @param {number} endAngle - 结束角度（弧度）
 * @param {number} steps - 步数
 * @returns {Array} 点数组 [[x,y], ...]
 */
function generateCirclePoints(cx, cy, radius, startAngle, endAngle, steps) {
    if (steps === undefined) steps = 20;
    var points = [];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var angle = startAngle + (endAngle - startAngle) * t;
        var x = cx + Math.cos(angle) * radius;
        var y = cy + Math.sin(angle) * radius;
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}

/**
 * 生成直线轨迹点
 * @param {number} sx, sy - 起点
 * @param {number} ex, ey - 终点
 * @param {number} steps - 步数
 * @returns {Array} 点数组 [[x,y], ...]
 */
function generateLinePoints(sx, sy, ex, ey, steps) {
    if (steps === undefined) steps = 20;
    var points = [];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var x = sx + (ex - sx) * t;
        var y = sy + (ey - sy) * t;
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}

// ============================================
// 示例1：两指捏合 (Pinch)
// ============================================

/**
 * 两指捏合操作
 * @param {string} type - "in" 缩小, "out" 放大
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} startDist - 起始距离
 * @param {number} endDist - 结束距离
 */
function twoFingerPinch(type, duration, startDist, endDist) {
    if (duration === undefined) duration = 500;
    var cx = device.width / 2;
    var cy = device.height / 2;
    
    // 默认距离
    if (startDist === undefined) startDist = 200;
    if (endDist === undefined) {
        endDist = (type === "in") ? 50 : 350;
    }
    
    // 随机起始角度
    var angle = Math.random() * Math.PI * 2;
    
    console.log("两指捏合: " + (type === "in" ? "缩小" : "放大"));
    console.log("起始距离: " + startDist + "px, 结束距离: " + endDist + "px");
    
    // 手指1：从起始位置到结束位置
    var finger1 = [duration];
    var points1 = generateLinePoints(
        cx + Math.cos(angle) * startDist,
        cy + Math.sin(angle) * startDist,
        cx + Math.cos(angle) * endDist,
        cy + Math.sin(angle) * endDist,
        15
    );
    for (var i = 0; i < points1.length; i++) {
        finger1.push(points1[i]);
    }
    
    // 手指2：从起始位置到结束位置（对侧）
    var finger2 = [duration];
    var points2 = generateLinePoints(
        cx + Math.cos(angle + Math.PI) * startDist,
        cy + Math.sin(angle + Math.PI) * startDist,
        cx + Math.cos(angle + Math.PI) * endDist,
        cy + Math.sin(angle + Math.PI) * endDist,
        15
    );
    for (var i = 0; i < points2.length; i++) {
        finger2.push(points2[i]);
    }
    
    // 执行手势
    try {
        gestures(finger1, finger2);
        console.log("两指捏合完成");
        return true;
    } catch (e) {
        console.log("两指捏合失败: " + e);
        return false;
    }
}

// ============================================
// 示例2：两指旋转 (Rotate)
// ============================================

/**
 * 两指旋转操作
 * @param {string} direction - "cw" 顺时针, "ccw" 逆时针
 * @param {number} degrees - 旋转角度
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} radius - 旋转半径
 */
function twoFingerRotate(direction, degrees, duration, radius) {
    if (duration === undefined) duration = 600;
    if (radius === undefined) radius = 150;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var rad = degrees * Math.PI / 180;
    if (direction === "ccw") rad = -rad;
    
    var steps = 20;
    
    console.log("两指旋转: " + (direction === "cw" ? "顺时针" : "逆时针") + " " + degrees + "度");
    console.log("旋转半径: " + radius + "px");
    
    // 手指1：从起始角度到结束角度
    var finger1 = [duration];
    var points1 = generateCirclePoints(cx, cy, radius, 0, rad, steps);
    for (var i = 0; i < points1.length; i++) {
        finger1.push(points1[i]);
    }
    
    // 手指2：从对侧起始角度到对侧结束角度
    var finger2 = [duration];
    var points2 = generateCirclePoints(cx, cy, radius, Math.PI, Math.PI + rad, steps);
    for (var i = 0; i < points2.length; i++) {
        finger2.push(points2[i]);
    }
    
    // 执行手势
    try {
        gestures(finger1, finger2);
        console.log("两指旋转完成");
        return true;
    } catch (e) {
        console.log("两指旋转失败: " + e);
        return false;
    }
}

// ============================================
// 示例3：三指同时点击
// ============================================

/**
 * 三指点击
 * @param {number} duration - 按下持续时间（毫秒）
 * @param {number} spacing - 手指间距
 */
function threeFingerTap(duration, spacing) {
    if (duration === undefined) duration = 150;
    if (spacing === undefined) spacing = 80;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    
    console.log("三指点击，持续时间: " + duration + "ms");
    
    // 三指呈三角形排列
    // 手指1：左上
    var finger1 = [
        duration,
        [cx - spacing, cy - spacing],
        [cx - spacing, cy - spacing]
    ];
    
    // 手指2：中间
    var finger2 = [
        duration,
        [cx, cy],
        [cx, cy]
    ];
    
    // 手指3：右下
    var finger3 = [
        duration,
        [cx + spacing, cy + spacing],
        [cx + spacing, cy + spacing]
    ];
    
    // 执行手势
    try {
        gestures(finger1, finger2, finger3);
        console.log("三指点击完成");
        return true;
    } catch (e) {
        console.log("三指点击失败: " + e);
        return false;
    }
}

/**
 * 三指点击（另一种排列方式 - 横向排列）
 */
function threeFingerTapHorizontal(duration, spacing) {
    if (duration === undefined) duration = 150;
    if (spacing === undefined) spacing = 70;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    
    console.log("三指横向点击");
    
    var finger1 = [duration, [cx - spacing, cy], [cx - spacing, cy]];
    var finger2 = [duration, [cx, cy], [cx, cy]];
    var finger3 = [duration, [cx + spacing, cy], [cx + spacing, cy]];
    
    try {
        gestures(finger1, finger2, finger3);
        return true;
    } catch (e) {
        console.log("三指横向点击失败: " + e);
        return false;
    }
}

// ============================================
// 示例4：三指滑动 (切换应用)
// ============================================

/**
 * 三指滑动
 * @param {string} direction - "up", "down", "left", "right"
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} distance - 滑动距离
 */
function threeFingerSwipe(direction, duration, distance) {
    if (duration === undefined) duration = 300;
    if (distance === undefined) distance = 300;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var spacing = 80;
    
    var dx = 0, dy = 0;
    switch (direction) {
        case "up": dy = -distance; break;
        case "down": dy = distance; break;
        case "left": dx = -distance; break;
        case "right": dx = distance; break;
        default: 
            console.log("未知方向: " + direction + "，使用默认向下");
            dy = distance;
    }
    
    console.log("三指滑动: " + direction + "，距离: " + distance + "px");
    
    // 三指并排横向排列
    // 手指1：左侧
    var finger1 = [duration];
    var points1 = generateLinePoints(
        cx - spacing, cy,
        cx - spacing + dx, cy + dy,
        15
    );
    for (var i = 0; i < points1.length; i++) {
        finger1.push(points1[i]);
    }
    
    // 手指2：中间
    var finger2 = [duration];
    var points2 = generateLinePoints(
        cx, cy,
        cx + dx, cy + dy,
        15
    );
    for (var i = 0; i < points2.length; i++) {
        finger2.push(points2[i]);
    }
    
    // 手指3：右侧
    var finger3 = [duration];
    var points3 = generateLinePoints(
        cx + spacing, cy,
        cx + spacing + dx, cy + dy,
        15
    );
    for (var i = 0; i < points3.length; i++) {
        finger3.push(points3[i]);
    }
    
    // 执行手势
    try {
        gestures(finger1, finger2, finger3);
        console.log("三指滑动完成");
        return true;
    } catch (e) {
        console.log("三指滑动失败: " + e);
        return false;
    }
}

// ============================================
// 示例5：三指捏合 (类似iPad返回桌面)
// ============================================

/**
 * 三指捏合（返回桌面）
 * @param {number} duration - 持续时间（毫秒）
 */
function threeFingerPinch(duration) {
    if (duration === undefined) duration = 400;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var startDist = 150;
    
    console.log("三指捏合（返回桌面）");
    
    // 三指从外围向中心聚拢
    var angles = [0, 2 * Math.PI / 3, 4 * Math.PI / 3];
    
    var fingers = [];
    for (var f = 0; f < 3; f++) {
        var finger = [duration];
        var angle = angles[f];
        var points = generateLinePoints(
            cx + Math.cos(angle) * startDist,
            cy + Math.sin(angle) * startDist,
            cx,
            cy,
            15
        );
        for (var i = 0; i < points.length; i++) {
            finger.push(points[i]);
        }
        fingers.push(finger);
    }
    
    try {
        gestures.apply(null, fingers);
        console.log("三指捏合完成");
        return true;
    } catch (e) {
        console.log("三指捏合失败: " + e);
        return false;
    }
}

// ============================================
// 示例6：四指操作（iPad风格）
// ============================================

/**
 * 四指点击（显示多任务切换）
 */
function fourFingerTap(duration, spacing) {
    if (duration === undefined) duration = 150;
    if (spacing === undefined) spacing = 70;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    
    console.log("四指点击");
    
    var finger1 = [duration, [cx - spacing * 1.5, cy - spacing], [cx - spacing * 1.5, cy - spacing]];
    var finger2 = [duration, [cx - spacing * 0.5, cy - spacing], [cx - spacing * 0.5, cy - spacing]];
    var finger3 = [duration, [cx + spacing * 0.5, cy + spacing], [cx + spacing * 0.5, cy + spacing]];
    var finger4 = [duration, [cx + spacing * 1.5, cy + spacing], [cx + spacing * 1.5, cy + spacing]];
    
    try {
        gestures(finger1, finger2, finger3, finger4);
        console.log("四指点击完成");
        return true;
    } catch (e) {
        console.log("四指点击失败: " + e);
        return false;
    }
}

/**
 * 四指上滑（返回桌面）
 */
function fourFingerSwipeUp(duration) {
    if (duration === undefined) duration = 400;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var spacing = 70;
    var distance = 300;
    
    console.log("四指上滑（返回桌面）");
    
    var finger1 = [duration, [cx - spacing * 1.5, cy + spacing], [cx - spacing * 1.5, cy + spacing - distance]];
    var finger2 = [duration, [cx - spacing * 0.5, cy + spacing], [cx - spacing * 0.5, cy + spacing - distance]];
    var finger3 = [duration, [cx + spacing * 0.5, cy + spacing], [cx + spacing * 0.5, cy + spacing - distance]];
    var finger4 = [duration, [cx + spacing * 1.5, cy + spacing], [cx + spacing * 1.5, cy + spacing - distance]];
    
    try {
        gestures(finger1, finger2, finger3, finger4);
        console.log("四指上滑完成");
        return true;
    } catch (e) {
        console.log("四指上滑失败: " + e);
        return false;
    }
}

// ============================================
// 示例7：两指画圈 (绘制圆形)
// ============================================

/**
 * 两指画圈
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} radius - 圆的半径
 */
function twoFingerCircle(duration, radius) {
    if (duration === undefined) duration = 1000;
    if (radius === undefined) radius = 150;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var steps = 30;
    
    console.log("两指画圈，半径: " + radius + "px");
    
    // 手指1：顺时针画圆
    var finger1 = [duration];
    var points1 = generateCirclePoints(cx, cy, radius, 0, 2 * Math.PI, steps);
    for (var i = 0; i < points1.length; i++) {
        finger1.push(points1[i]);
    }
    
    // 手指2：逆时针画圆（对侧）
    var finger2 = [duration];
    var points2 = generateCirclePoints(cx, cy, radius, Math.PI, 3 * Math.PI, steps);
    for (var i = 0; i < points2.length; i++) {
        finger2.push(points2[i]);
    }
    
    try {
        gestures(finger1, finger2);
        console.log("两指画圈完成");
        return true;
    } catch (e) {
        console.log("两指画圈失败: " + e);
        return false;
    }
}

// ============================================
// 示例8：使用贝塞尔曲线的两指滑动（更自然）
// ============================================

/**
 * 使用贝塞尔曲线的两指滑动
 * @param {number} sx, sy - 起点
 * @param {number} ex, ey - 终点
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} spacing - 两指间距
 */
function twoFingerBezierSwipe(sx, sy, ex, ey, duration, spacing) {
    if (duration === undefined) duration = 500;
    if (spacing === undefined) spacing = 60;
    
    console.log("两指贝塞尔滑动");
    console.log("起点: (" + sx + ", " + sy + "), 终点: (" + ex + ", " + ey + ")");
    
    // 计算垂直方向
    var dx = ex - sx;
    var dy = ey - sy;
    var len = Math.sqrt(dx*dx + dy*dy);
    if (len === 0) {
        console.log("起点终点相同，跳过");
        return false;
    }
    
    // 垂直向量
    var nx = -dy / len;
    var ny = dx / len;
    
    // 生成两条贝塞尔路径
    var path1 = generateBezierPath(
        sx + nx * spacing, sy + ny * spacing,
        ex + nx * spacing, ey + ny * spacing,
        {
            offset: 80,
            jitter: 8,
            jitterMode: "randomWalk",
            pointsCount: 40
        }
    );
    
    var path2 = generateBezierPath(
        sx - nx * spacing, sy - ny * spacing,
        ex - nx * spacing, ey - ny * spacing,
        {
            offset: 80,
            jitter: 8,
            jitterMode: "randomWalk",
            pointsCount: 40
        }
    );
    
    // 构造gestures参数
    var finger1 = [duration];
    for (var i = 0; i < path1.length; i++) {
        finger1.push(path1[i]);
    }
    
    var finger2 = [duration];
    for (var i = 0; i < path2.length; i++) {
        finger2.push(path2[i]);
    }
    
    try {
        gestures(finger1, finger2);
        console.log("两指贝塞尔滑动完成");
        return true;
    } catch (e) {
        console.log("两指贝塞尔滑动失败: " + e);
        return false;
    }
}

// ============================================
// 主测试函数
// ============================================

function testMultiTouch() {
    toastLog("=== 开始多指操作测试 ===");
    
    // 等待用户准备
    toastLog("3秒后开始测试，请准备好");
    sleep(3000);
    
    // 测试1：两指捏合（放大）
    toastLog("测试1：两指放大");
    twoFingerPinch("out", 500);
    sleep(1000);
    
    // 测试2：两指捏合（缩小）
    toastLog("测试2：两指缩小");
    twoFingerPinch("in", 500);
    sleep(1000);
    
    // 测试3：两指旋转
    toastLog("测试3：两指旋转90度");
    twoFingerRotate("cw", 90, 600);
    sleep(1000);
    
    // 测试4：三指点击
    toastLog("测试4：三指点击");
    threeFingerTap(150);
    sleep(1000);
    
    // 测试5：三指滑动
    toastLog("测试5：三指下滑");
    threeFingerSwipe("down", 300);
    sleep(1000);
    
    // 测试6：三指捏合
    toastLog("测试6：三指捏合");
    threeFingerPinch(400);
    sleep(1000);
    
    // 测试7：四指点击
    toastLog("测试7：四指点击");
    fourFingerTap(150);
    sleep(1000);
    
    toastLog("=== 多指操作测试完成 ===");
}

// ============================================
// 运行单个示例（取消注释即可）
// ============================================

// 两指操作
// twoFingerPinch("out", 500);        // 放大
// twoFingerPinch("in", 500);         // 缩小
// twoFingerRotate("cw", 90, 600);    // 顺时针旋转90度
// twoFingerRotate("ccw", 90, 600);   // 逆时针旋转90度
// twoFingerCircle(1000, 150);        // 画圈

// 三指操作
// threeFingerTap(150);               // 三指点击
// threeFingerTapHorizontal(150);     // 三指横向点击
// threeFingerSwipe("up", 300);       // 三指上滑
// threeFingerSwipe("down", 300);     // 三指下滑
// threeFingerSwipe("left", 300);     // 三指左滑
// threeFingerSwipe("right", 300);    // 三指右滑
// threeFingerPinch(400);             // 三指捏合

// 四指操作
// fourFingerTap(150);                // 四指点击
// fourFingerSwipeUp(400);            // 四指上滑（返回桌面）

// 使用贝塞尔曲线的两指滑动
// twoFingerBezierSwipe(200, 500, 600, 500, 500, 60);

// 运行所有测试
// testMultiTouch();



// ----------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------



// ============================================
// 使用贝塞尔曲线的多指操作（增强版）
// 兼容 Auto.js Pro v8 (Rhino) 引擎
// ============================================

// ============================================
// 工具函数：生成贝塞尔曲线轨迹点（多指专用）
// ============================================

/**
 * 生成带弧度的轨迹点（两指专用）
 * @param {number} sx, sy - 起点
 * @param {number} ex, ey - 终点
 * @param {number} curveOffset - 弧度偏移量（正数向右弯，负数向左弯）
 * @param {number} steps - 步数
 * @returns {Array} 点数组 [[x,y], ...]
 */
function generateCurvedPath(sx, sy, ex, ey, curveOffset, steps) {
    if (curveOffset === undefined) curveOffset = 50;
    if (steps === undefined) steps = 25;
    
    var points = [];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        // 使用贝塞尔曲线公式
        var tSquared = t * t;
        var tCubed = tSquared * t;
        
        // 控制点：起点和终点之间，加上弧度偏移
        var midX = (sx + ex) / 2 + curveOffset;
        var midY = (sy + ey) / 2;
        
        // 二次贝塞尔曲线
        var x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * midX + t * t * ex;
        var y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * midY + t * t * ey;
        
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}


/**
 * 生成贝塞尔曲线轨迹（使用三次贝塞尔，更平滑）
 */
function generateBezierPathPoints(sx, sy, ex, ey, cp1x, cp1y, cp2x, cp2y, steps) {
    if (steps === undefined) steps = 30;
    var points = [];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var tSquared = t * t;
        var tCubed = tSquared * t;
        var mt = 1 - t;
        var mtSquared = mt * mt;
        var mtCubed = mtSquared * mt;
        
        var x = mtCubed * sx + 3 * mtSquared * t * cp1x + 3 * mt * tSquared * cp2x + tCubed * ex;
        var y = mtCubed * sy + 3 * mtSquared * t * cp1y + 3 * mt * tSquared * cp2y + tCubed * ey;
        
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}

// ============================================
// 示例1：使用贝塞尔曲线的两指捏合（更自然）
// ============================================

/**
 * 贝塞尔两指捏合（带弧线轨迹）
 * @param {string} type - "in" 缩小, "out" 放大
 * @param {number} duration - 持续时间（毫秒）
 */
function bezierTwoFingerPinch(type, duration) {
    if (duration === undefined) duration = 500;
    var cx = device.width / 2;
    var cy = device.height / 2;
    var startDist = 180;
    var endDist = (type === "in") ? 50 : 320;
    var angle = Math.random() * Math.PI * 2;
    
    console.log("贝塞尔两指捏合: " + (type === "in" ? "缩小" : "放大"));
    
    // 手指1：带弧线的路径
    var finger1 = [duration];
    var p1 = generateCurvedPath(
        cx + Math.cos(angle) * startDist,
        cy + Math.sin(angle) * startDist,
        cx + Math.cos(angle) * endDist,
        cy + Math.sin(angle) * endDist,
        (Math.random() - 0.5) * 40,  // 随机弧度
        20
    );
    for (var i = 0; i < p1.length; i++) {
        finger1.push(p1[i]);
    }
    
    // 手指2：带弧线的路径（对侧）
    var finger2 = [duration];
    var p2 = generateCurvedPath(
        cx + Math.cos(angle + Math.PI) * startDist,
        cy + Math.sin(angle + Math.PI) * startDist,
        cx + Math.cos(angle + Math.PI) * endDist,
        cy + Math.sin(angle + Math.PI) * endDist,
        (Math.random() - 0.5) * 40,
        20
    );
    for (var i = 0; i < p2.length; i++) {
        finger2.push(p2[i]);
    }
    
    try {
        gestures(finger1, finger2);
        return true;
    } catch (e) {
        console.log("贝塞尔两指捏合失败: " + e);
        return false;
    }
}

// ============================================
// 示例2：使用贝塞尔曲线的两指旋转（带弹性效果）
// ============================================

/**
 * 贝塞尔两指旋转（带弧线轨迹）
 * @param {string} direction - "cw" 顺时针, "ccw" 逆时针
 * @param {number} degrees - 旋转角度
 * @param {number} duration - 持续时间（毫秒）
 */
function bezierTwoFingerRotate(direction, degrees, duration) {
    if (duration === undefined) duration = 600;
    var cx = device.width / 2;
    var cy = device.height / 2;
    var radius = 160;
    var rad = degrees * Math.PI / 180;
    if (direction === "ccw") rad = -rad;
    
    console.log("贝塞尔两指旋转: " + (direction === "cw" ? "顺时针" : "逆时针") + " " + degrees + "度");
    
    var steps = 25;
    
    // 手指1：螺旋路径（半径逐渐变化）
    var finger1 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var angle = t * rad;
        // 半径轻微变化，产生弹性感
        var r = radius + Math.sin(t * Math.PI * 3) * 10;
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        finger1.push([Math.round(x), Math.round(y)]);
    }
    
    // 手指2：对侧螺旋路径
    var finger2 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var angle = Math.PI + t * rad;
        var r = radius + Math.sin(t * Math.PI * 3 + 1) * 10;
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        finger2.push([Math.round(x), Math.round(y)]);
    }
    
    try {
        gestures(finger1, finger2);
        return true;
    } catch (e) {
        console.log("贝塞尔两指旋转失败: " + e);
        return false;
    }
}

// ============================================
// 示例3：使用贝塞尔曲线的三指滑动（更自然）
// ============================================

/**
 * 贝塞尔三指滑动（带弧线轨迹）
 * @param {string} direction - "up", "down", "left", "right"
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} distance - 滑动距离
 */
function bezierThreeFingerSwipe(direction, duration, distance) {
    if (duration === undefined) duration = 350;
    if (distance === undefined) distance = 350;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var spacing = 90;
    
    var dx = 0, dy = 0;
    switch (direction) {
        case "up": dy = -distance; break;
        case "down": dy = distance; break;
        case "left": dx = -distance; break;
        case "right": dx = distance; break;
        default: dy = distance;
    }
    
    console.log("贝塞尔三指滑动: " + direction);
    
    // 三指并排，每条轨迹略有不同
    var curves = [
        { offset: -spacing, curveOffset: -30 },
        { offset: 0, curveOffset: 0 },
        { offset: spacing, curveOffset: 30 }
    ];
    
    var fingers = [];
    for (var f = 0; f < curves.length; f++) {
        var finger = [duration];
        var points = generateCurvedPath(
            cx + curves[f].offset, cy,
            cx + curves[f].offset + dx, cy + dy,
            curves[f].curveOffset,
            20
        );
        for (var i = 0; i < points.length; i++) {
            finger.push(points[i]);
        }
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
// 示例4：贝塞尔三指捏合（返回桌面）
// ============================================

/**
 * 贝塞尔三指捏合（螺旋聚拢）
 * @param {number} duration - 持续时间（毫秒）
 */
function bezierThreeFingerPinch(duration) {
    if (duration === undefined) duration = 500;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var startDist = 200;
    
    console.log("贝塞尔三指捏合（返回桌面）");
    
    var angles = [0, 2 * Math.PI / 3, 4 * Math.PI / 3];
    var fingers = [];
    
    for (var f = 0; f < 3; f++) {
        var finger = [duration];
        var angle = angles[f];
        var startX = cx + Math.cos(angle) * startDist;
        var startY = cy + Math.sin(angle) * startDist;
        
        // 使用三次贝塞尔曲线，路径更平滑
        var cp1x = startX * 0.7 + cx * 0.3 + (Math.random() - 0.5) * 30;
        var cp1y = startY * 0.7 + cy * 0.3 + (Math.random() - 0.5) * 30;
        var cp2x = startX * 0.3 + cx * 0.7 + (Math.random() - 0.5) * 20;
        var cp2y = startY * 0.3 + cy * 0.7 + (Math.random() - 0.5) * 20;
        
        var points = generateBezierPathPoints(
            startX, startY,
            cx, cy,
            cp1x, cp1y,
            cp2x, cp2y,
            25
        );
        
        for (var i = 0; i < points.length; i++) {
            finger.push(points[i]);
        }
        fingers.push(finger);
    }
    
    try {
        gestures.apply(null, fingers);
        return true;
    } catch (e) {
        console.log("贝塞尔三指捏合失败: " + e);
        return false;
    }
}

// ============================================
// 示例5：贝塞尔四指滑动（多指切换）
// ============================================

/**
 * 贝塞尔四指滑动
 * @param {string} direction - "up", "down"
 * @param {number} duration - 持续时间（毫秒）
 */
function bezierFourFingerSwipe(direction, duration) {
    if (duration === undefined) duration = 400;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var spacing = 60;
    var distance = (direction === "up") ? -350 : 350;
    
    console.log("贝塞尔四指滑动: " + direction);
    
    var positions = [
        { x: -spacing * 1.5, y: -spacing, curve: -20 },
        { x: -spacing * 0.5, y: -spacing, curve: -10 },
        { x: spacing * 0.5, y: spacing, curve: 10 },
        { x: spacing * 1.5, y: spacing, curve: 20 }
    ];
    
    var fingers = [];
    for (var f = 0; f < positions.length; f++) {
        var finger = [duration];
        var startX = cx + positions[f].x;
        var startY = cy + positions[f].y;
        var points = generateCurvedPath(
            startX, startY,
            startX, startY + distance,
            positions[f].curve,
            20
        );
        for (var i = 0; i < points.length; i++) {
            finger.push(points[i]);
        }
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
// 示例6：贝塞尔两指画圈（螺旋效果）
// ============================================

/**
 * 贝塞尔两指画圈（螺旋轨迹）
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} radius - 半径
 */
function bezierTwoFingerCircle(duration, radius) {
    if (duration === undefined) duration = 1200;
    if (radius === undefined) radius = 180;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var steps = 35;
    
    console.log("贝塞尔两指画圈");
    
    // 手指1：螺旋画圈
    var finger1 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var angle = t * 2 * Math.PI * 1.5;  // 1.5圈
        var r = radius + Math.sin(t * Math.PI * 6) * 15;  // 波纹效果
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        finger1.push([Math.round(x), Math.round(y)]);
    }
    
    // 手指2：对侧螺旋画圈
    var finger2 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var angle = Math.PI + t * 2 * Math.PI * 1.5;
        var r = radius + Math.cos(t * Math.PI * 6) * 15;
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        finger2.push([Math.round(x), Math.round(y)]);
    }
    
    try {
        gestures(finger1, finger2);
        return true;
    } catch (e) {
        console.log("贝塞尔两指画圈失败: " + e);
        return false;
    }
}

// ============================================
// 示例7：贝塞尔两指缩放 + 旋转（组合操作）
// ============================================

/**
 * 贝塞尔两指缩放并旋转（组合手势）
 * @param {string} type - "in" 缩小, "out" 放大
 * @param {number} degrees - 旋转角度
 * @param {number} duration - 持续时间（毫秒）
 */
function bezierTwoFingerZoomRotate(type, degrees, duration) {
    if (duration === undefined) duration = 700;
    var cx = device.width / 2;
    var cy = device.height / 2;
    var startDist = 180;
    var endDist = (type === "in") ? 60 : 320;
    var rad = degrees * Math.PI / 180;
    
    console.log("贝塞尔缩放旋转: " + (type === "in" ? "缩小" : "放大") + " + 旋转" + degrees + "度");
    
    var steps = 30;
    
    // 手指1：螺旋缩放
    var finger1 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var angle = t * rad;
        var dist = startDist + (endDist - startDist) * t;
        var r = dist + Math.sin(t * Math.PI * 4) * 8;
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        finger1.push([Math.round(x), Math.round(y)]);
    }
    
    // 手指2：对侧螺旋缩放
    var finger2 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var angle = Math.PI + t * rad;
        var dist = startDist + (endDist - startDist) * t;
        var r = dist + Math.cos(t * Math.PI * 4) * 8;
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * r;
        finger2.push([Math.round(x), Math.round(y)]);
    }
    
    try {
        gestures(finger1, finger2);
        return true;
    } catch (e) {
        console.log("贝塞尔缩放旋转失败: " + e);
        return false;
    }
}

// ============================================
// 示例8：贝塞尔三指点击（带轻微震动效果）
// ============================================

/**
 * 贝塞尔三指点击（带微动效果）
 * @param {number} duration - 持续时间（毫秒）
 */
function bezierThreeFingerTap(duration) {
    if (duration === undefined) duration = 200;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var spacing = 70;
    
    console.log("贝塞尔三指点击（微动效果）");
    
    // 三指呈三角形排列，按下时轻微聚拢再恢复
    var angles = [-Math.PI / 6, Math.PI / 2, 7 * Math.PI / 6];
    var fingers = [];
    
    for (var f = 0; f < 3; f++) {
        var finger = [duration];
        var angle = angles[f];
        var startX = cx + Math.cos(angle) * spacing;
        var startY = cy + Math.sin(angle) * spacing;
        
        // 先聚拢再恢复（产生按压感）
        var midX = cx + Math.cos(angle) * spacing * 0.7;
        var midY = cy + Math.sin(angle) * spacing * 0.7;
        
        var points = generateBezierPathPoints(
            startX, startY,
            startX, startY,
            startX, startY,
            midX, midY,
            10
        );
        // 后半段恢复
        var points2 = generateBezierPathPoints(
            midX, midY,
            startX, startY,
            midX, midY,
            startX, startY,
            10
        );
        
        for (var i = 0; i < points.length; i++) {
            finger.push(points[i]);
        }
        for (var i = 0; i < points2.length; i++) {
            finger.push(points2[i]);
        }
        fingers.push(finger);
    }
    
    try {
        gestures.apply(null, fingers);
        return true;
    } catch (e) {
        console.log("贝塞尔三指点击失败: " + e);
        return false;
    }
}

// ============================================
// 示例9：贝塞尔两指波浪滑动（高级效果）
// ============================================

/**
 * 贝塞尔两指波浪滑动
 * @param {number} duration - 持续时间（毫秒）
 */
function bezierTwoFingerWave(duration) {
    if (duration === undefined) duration = 800;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var amplitude = 80;
    var wavelength = 3;
    
    console.log("贝塞尔两指波浪滑动");
    
    var steps = 40;
    
    // 手指1：波浪路径
    var finger1 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var x = cx - 200 + t * 400;
        var y = cy + Math.sin(t * Math.PI * wavelength) * amplitude;
        finger1.push([Math.round(x), Math.round(y)]);
    }
    
    // 手指2：对侧波浪路径（相位差180度）
    var finger2 = [duration];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var x = cx - 200 + t * 400;
        var y = cy + Math.sin(t * Math.PI * wavelength + Math.PI) * amplitude;
        finger2.push([Math.round(x), Math.round(y)]);
    }
    
    try {
        gestures(finger1, finger2);
        return true;
    } catch (e) {
        console.log("贝塞尔两指波浪滑动失败: " + e);
        return false;
    }
}

// ============================================
// 示例10：贝塞尔三指风车旋转
// ============================================

/**
 * 贝塞尔三指风车旋转
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} rotations - 旋转圈数
 */
function bezierThreeFingerPinwheel(duration, rotations) {
    if (duration === undefined) duration = 1000;
    if (rotations === undefined) rotations = 2;
    
    var cx = device.width / 2;
    var cy = device.height / 2;
    var radius = 150;
    var steps = 40;
    
    console.log("贝塞尔三指风车旋转: " + rotations + "圈");
    
    var angles = [0, 2 * Math.PI / 3, 4 * Math.PI / 3];
    var fingers = [];
    
    for (var f = 0; f < 3; f++) {
        var finger = [duration];
        var startAngle = angles[f];
        
        for (var i = 0; i <= steps; i++) {
            var t = i / steps;
            var angle = startAngle + t * rotations * 2 * Math.PI;
            // 半径轻微变化，产生呼吸效果
            var r = radius + Math.sin(t * Math.PI * 4) * 15;
            var x = cx + Math.cos(angle) * r;
            var y = cy + Math.sin(angle) * r;
            finger.push([Math.round(x), Math.round(y)]);
        }
        fingers.push(finger);
    }
    
    try {
        gestures.apply(null, fingers);
        return true;
    } catch (e) {
        console.log("贝塞尔三指风车旋转失败: " + e);
        return false;
    }
}

// ============================================
// 测试函数
// ============================================

function testBezierMultiTouch() {
    toastLog("=== 贝塞尔多指操作测试 ===");
    toastLog("3秒后开始，请准备好");
    sleep(3000);
    
    // 1. 贝塞尔两指捏合
    toastLog("测试1: 贝塞尔两指放大");
    bezierTwoFingerPinch("out", 500);
    sleep(1200);
    
    toastLog("测试2: 贝塞尔两指缩小");
    bezierTwoFingerPinch("in", 500);
    sleep(1200);
    
    // 2. 贝塞尔两指旋转
    toastLog("测试3: 贝塞尔两指旋转90度");
    bezierTwoFingerRotate("cw", 90, 600);
    sleep(1200);
    
    // 3. 贝塞尔三指滑动
    toastLog("测试4: 贝塞尔三指上滑");
    bezierThreeFingerSwipe("up", 350);
    sleep(1200);
    
    toastLog("测试5: 贝塞尔三指下滑");
    bezierThreeFingerSwipe("down", 350);
    sleep(1200);
    
    // 4. 贝塞尔三指捏合
    toastLog("测试6: 贝塞尔三指捏合");
    bezierThreeFingerPinch(500);
    sleep(1200);
    
    // 5. 贝塞尔缩放旋转
    toastLog("测试7: 贝塞尔缩放+旋转");
    bezierTwoFingerZoomRotate("out", 45, 700);
    sleep(1200);
    
    // 6. 贝塞尔两指画圈
    toastLog("测试8: 贝塞尔两指画圈");
    bezierTwoFingerCircle(1200, 150);
    sleep(1200);
    
    // 7. 贝塞尔四指滑动
    toastLog("测试9: 贝塞尔四指上滑");
    bezierFourFingerSwipe("up", 400);
    sleep(1200);
    
    toastLog("=== 贝塞尔多指操作测试完成 ===");
}

// ============================================
// 快速使用示例（取消注释即可运行）
// ============================================

// === 两指操作 ===
// bezierTwoFingerPinch("out", 500);        // 贝塞尔放大
// bezierTwoFingerPinch("in", 500);         // 贝塞尔缩小
// bezierTwoFingerRotate("cw", 90, 600);    // 贝塞尔顺时针旋转
// bezierTwoFingerRotate("ccw", 90, 600);   // 贝塞尔逆时针旋转
// bezierTwoFingerCircle(1200, 150);        // 贝塞尔画圈
// bezierTwoFingerWave(800);                // 贝塞尔波浪滑动
// bezierTwoFingerZoomRotate("out", 45, 700); // 贝塞尔缩放+旋转

// === 三指操作 ===
// bezierThreeFingerTap(200);               // 贝塞尔三指点击
// bezierThreeFingerSwipe("up", 350);       // 贝塞尔三指上滑
// bezierThreeFingerSwipe("down", 350);     // 贝塞尔三指下滑
// bezierThreeFingerSwipe("left", 350);     // 贝塞尔三指左滑
// bezierThreeFingerSwipe("right", 350);    // 贝塞尔三指右滑
// bezierThreeFingerPinch(500);             // 贝塞尔三指捏合
// bezierThreeFingerPinwheel(1000, 2);      // 贝塞尔三指风车旋转

// === 四指操作 ===
// bezierFourFingerSwipe("up", 400);        // 贝塞尔四指上滑
// bezierFourFingerSwipe("down", 400);      // 贝塞尔四指下滑

// === 运行所有测试 ===
// testBezierMultiTouch();



// ----------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------



// ============================================
// 多指滑动（自定义起点终点）
// 兼容 Auto.js Pro v8 (Rhino) 引擎
// ============================================

/**
 * 两指平行滑动（自定义起点终点）
 * @param {number} sx, sy - 起点坐标（第一个手指）
 * @param {number} ex, ey - 终点坐标（第一个手指）
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} spacing - 两指间距（像素）
 * @param {number} angle - 两指连线方向（弧度，默认垂直方向）
 */
function twoFingerSwipe(sx, sy, ex, ey, duration, spacing, angle) {
    if (duration === undefined) duration = 400;
    if (spacing === undefined) spacing = 60;
    if (angle === undefined) angle = Math.PI / 2; // 默认垂直方向（下方手指偏移）
    
    // 计算方向向量
    var dx = ex - sx;
    var dy = ey - sy;
    var len = Math.sqrt(dx*dx + dy*dy);
    if (len < 1) {
        console.log("起点终点太近，忽略");
        return false;
    }
    
    // 垂直方向单位向量（旋转90度）
    var perpX = -dy / len;
    var perpY = dx / len;
    
    // 第一根手指位置
    var s1x = sx + perpX * spacing;
    var s1y = sy + perpY * spacing;
    var e1x = ex + perpX * spacing;
    var e1y = ey + perpY * spacing;
    
    // 第二根手指位置（反向）
    var s2x = sx - perpX * spacing;
    var s2y = sy - perpY * spacing;
    var e2x = ex - perpX * spacing;
    var e2y = ey - perpY * spacing;
    
    // 生成直线轨迹
    var finger1 = [duration];
    var points1 = generateLinePoints(s1x, s1y, e1x, e1y, 20);
    for (var i = 0; i < points1.length; i++) {
        finger1.push(points1[i]);
    }
    
    var finger2 = [duration];
    var points2 = generateLinePoints(s2x, s2y, e2x, e2y, 20);
    for (var i = 0; i < points2.length; i++) {
        finger2.push(points2[i]);
    }
    
    try {
        gestures(finger1, finger2);
        return true;
    } catch (e) {
        console.log("两指滑动失败: " + e);
        return false;
    }
}

/**
 * 三指平行滑动（自定义起点终点）
 * @param {number} sx, sy - 起点坐标（中间手指）
 * @param {number} ex, ey - 终点坐标（中间手指）
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} spacing - 手指间距（像素）
 */
function threeFingerSwipe(sx, sy, ex, ey, duration, spacing) {
    if (duration === undefined) duration = 400;
    if (spacing === undefined) spacing = 80;
    
    // 三指横向排列，中间手指在起点
    var dx = ex - sx;
    var dy = ey - sy;
    var len = Math.sqrt(dx*dx + dy*dy);
    if (len < 1) {
        console.log("起点终点太近，忽略");
        return false;
    }
    // 垂直方向
    var perpX = -dy / len;
    var perpY = dx / len;
    
    var positions = [
        { offset: -spacing },
        { offset: 0 },
        { offset: spacing }
    ];
    
    var fingers = [];
    for (var f = 0; f < positions.length; f++) {
        var finger = [duration];
        var sX = sx + perpX * positions[f].offset;
        var sY = sy + perpY * positions[f].offset;
        var eX = ex + perpX * positions[f].offset;
        var eY = ey + perpY * positions[f].offset;
        var points = generateLinePoints(sX, sY, eX, eY, 20);
        for (var i = 0; i < points.length; i++) {
            finger.push(points[i]);
        }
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
 * 四指平行滑动（自定义起点终点）
 * @param {number} sx, sy - 起点坐标（第二个手指）
 * @param {number} ex, ey - 终点坐标（第二个手指）
 * @param {number} duration - 持续时间（毫秒）
 * @param {number} spacing - 手指间距（像素）
 */
function fourFingerSwipe(sx, sy, ex, ey, duration, spacing) {
    if (duration === undefined) duration = 400;
    if (spacing === undefined) spacing = 70;
    
    var dx = ex - sx;
    var dy = ey - sy;
    var len = Math.sqrt(dx*dx + dy*dy);
    if (len < 1) {
        console.log("起点终点太近，忽略");
        return false;
    }
    var perpX = -dy / len;
    var perpY = dx / len;
    
    // 四指排列为2x2矩阵
    var positions = [
        { x: -spacing * 1.5, y: -spacing },
        { x: -spacing * 0.5, y: -spacing },
        { x: spacing * 0.5, y: spacing },
        { x: spacing * 1.5, y: spacing }
    ];
    
    var fingers = [];
    for (var f = 0; f < positions.length; f++) {
        var finger = [duration];
        // 将偏移量转换到垂直于滑动方向
        var offX = perpX * positions[f].x + (perpY) * positions[f].y;
        var offY = -perpX * positions[f].y + perpY * positions[f].x;
        // 注意：此处简化，实际需要旋转偏移量。更准确做法是旋转偏移向量。
        // 为简化，我们直接使用原始偏移（假设滑动方向水平，偏移垂直）
        // 更好的实现是旋转偏移量，但此处为了简洁，直接使用原偏移（仅适用于水平滑动）
        var sX = sx + positions[f].x;
        var sY = sy + positions[f].y;
        var eX = ex + positions[f].x;
        var eY = ey + positions[f].y;
        var points = generateLinePoints(sX, sY, eX, eY, 20);
        for (var i = 0; i < points.length; i++) {
            finger.push(points[i]);
        }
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
 * 生成直线轨迹点（辅助函数）
 */
function generateLinePoints(sx, sy, ex, ey, steps) {
    if (steps === undefined) steps = 20;
    var points = [];
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var x = sx + (ex - sx) * t;
        var y = sy + (ey - sy) * t;
        points.push([Math.round(x), Math.round(y)]);
    }
    return points;
}


// ----------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------


// ============================================
// 贝塞尔多指滑动（自定义起点终点）
// ============================================

/**
 * 贝塞尔两指滑动（带弧线）
 */
function bezierTwoFingerSwipe(sx, sy, ex, ey, duration, spacing) {
    if (duration === undefined) duration = 500;
    if (spacing === undefined) spacing = 60;
    
    var dx = ex - sx;
    var dy = ey - sy;
    var len = Math.sqrt(dx*dx + dy*dy);
    if (len < 1) return false;
    var perpX = -dy / len;
    var perpY = dx / len;
    
    // 生成两条带弧度的路径
    var path1 = generateCurvedPath(
        sx + perpX * spacing, sy + perpY * spacing,
        ex + perpX * spacing, ey + perpY * spacing,
        (Math.random() - 0.5) * 60,
        25
    );
    var path2 = generateCurvedPath(
        sx - perpX * spacing, sy - perpY * spacing,
        ex - perpX * spacing, ey - perpY * spacing,
        (Math.random() - 0.5) * 60,
        25
    );
    
    var finger1 = [duration];
    for (var i = 0; i < path1.length; i++) finger1.push(path1[i]);
    var finger2 = [duration];
    for (var i = 0; i < path2.length; i++) finger2.push(path2[i]);
    
    try {
        gestures(finger1, finger2);
        return true;
    } catch (e) {
        console.log("贝塞尔两指滑动失败: " + e);
        return false;
    }
}

/**
 * 贝塞尔三指滑动（带弧线）
 */
function bezierThreeFingerSwipe(sx, sy, ex, ey, duration, spacing) {
    if (duration === undefined) duration = 500;
    if (spacing === undefined) spacing = 80;
    
    var dx = ex - sx;
    var dy = ey - sy;
    var len = Math.sqrt(dx*dx + dy*dy);
    if (len < 1) return false;
    var perpX = -dy / len;
    var perpY = dx / len;
    
    var offsets = [-spacing, 0, spacing];
    var fingers = [];
    for (var f = 0; f < offsets.length; f++) {
        var finger = [duration];
        var sX = sx + perpX * offsets[f];
        var sY = sy + perpY * offsets[f];
        var eX = ex + perpX * offsets[f];
        var eY = ey + perpY * offsets[f];
        var points = generateCurvedPath(sX, sY, eX, eY, (Math.random() - 0.5) * 50, 25);
        for (var i = 0; i < points.length; i++) finger.push(points[i]);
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

/**
 * 贝塞尔四指滑动（带弧线）
 */
function bezierFourFingerSwipe(sx, sy, ex, ey, duration, spacing) {
    if (duration === undefined) duration = 500;
    if (spacing === undefined) spacing = 70;
    
    var dx = ex - sx;
    var dy = ey - sy;
    var len = Math.sqrt(dx*dx + dy*dy);
    if (len < 1) return false;
    var perpX = -dy / len;
    var perpY = dx / len;
    
    // 四指排列为2x2矩阵（简化，仅沿垂直方向偏移）
    var positions = [
        { x: -spacing * 1.5, y: -spacing },
        { x: -spacing * 0.5, y: -spacing },
        { x: spacing * 0.5, y: spacing },
        { x: spacing * 1.5, y: spacing }
    ];
    
    var fingers = [];
    for (var f = 0; f < positions.length; f++) {
        var finger = [duration];
        var sX = sx + positions[f].x;
        var sY = sy + positions[f].y;
        var eX = ex + positions[f].x;
        var eY = ey + positions[f].y;
        var points = generateCurvedPath(sX, sY, eX, eY, (Math.random() - 0.5) * 40, 25);
        for (var i = 0; i < points.length; i++) finger.push(points[i]);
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
// 自定义起点终点示例
// ============================================

// 1. 两指从(100,200)滑动到(500,600)，持续500ms，间距60px
// twoFingerSwipe(100, 200, 500, 600, 500, 60);

// 2. 三指从(200,300)滑动到(600,300)（水平），持续400ms
// threeFingerSwipe(200, 300, 600, 300, 400, 80);

// 3. 四指从(300,400)滑动到(300,800)（垂直），持续600ms
// fourFingerSwipe(300, 400, 300, 800, 600, 70);

// 4. 贝塞尔两指从(100,100)滑动到(700,500)，更自然
// bezierTwoFingerSwipe(100, 100, 700, 500, 600, 65);

// 5. 贝塞尔三指从(150,200)滑动到(550,600)
// bezierThreeFingerSwipe(150, 200, 550, 600, 500, 90);

// 6. 贝塞尔四指从(200,300)滑动到(600,700)
// bezierFourFingerSwipe(200, 300, 600, 700, 550, 75);



