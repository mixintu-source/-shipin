// ============================================
// bezier.js
// 基于 bezier.js 的多指手势示例库
// 兼容 Auto.js Pro v8 (Rhino)
// ============================================
var bezierPlus = require('./bezier.js');
var generateBezierPath = bezierPlus.generateBezierPath;
var multiFingerBezierSwipe = bezierPlus.multiFingerBezierSwipe;
var multiFingerStraightSwipe = bezierPlus.multiFingerStraightSwipe;
var cx = device.width / 2;
var cy = device.height / 2;


// ===================== 单指：大弧线 =====================
var path = generateBezierPath(600, cy, 700, cy, {
    offset: 100,      // 大偏移 → 明显弧线
    jitter: 5,        // 先不加抖动，看清弧线
    pointsCount: 100
});
var duration = 800;
var finger = [duration];
for (var i = 0; i < path.length; i++) finger.push(path[i]);
gestures(finger);
// 你会看到手指从左侧滑到右侧，轨迹是一个大大的弧线

// ===================== 两指：一上一下，各自弧线 =====================
// var finger1 = { sx: 100, sy: cy - 80, ex: 700, ey: cy - 80, offset: 150 };
// var finger2 = { sx: 100, sy: cy + 80, ex: 700, ey: cy + 80, offset: -150 };
// multiFingerBezierSwipe([finger1, finger2], 700, { jitter: 0, pointsCount: 40 });
// // 你会看到两根手指分别向上和向下弯曲

// ===================== 三指捏合（明显弧线） =====================
// var r = 200;
// var fingers = [
//     { sx: cx, sy: cy - r, ex: cx, ey: cy - 50, offset: 80 },
//     { sx: cx - r*0.866, sy: cy + r*0.5, ex: cx - 50, ey: cy + 25, offset: -80 },
//     { sx: cx + r*0.866, sy: cy + r*0.5, ex: cx + 50, ey: cy + 25, offset: 40 }
// ];
// multiFingerBezierSwipe(fingers, 600, { jitter: 5, pointsCount: 50 });
// // 三指从外围聚拢，每根手指走不同弧线，非常自然

// ===================== 四指捏合（弧线） =====================
// var r2 = 150;
// var f4 = [
//     { sx: cx - r2, sy: cy - r2, ex: cx - 40, ey: cy - 40, offset: 60 },
//     { sx: cx + r2, sy: cy - r2, ex: cx + 40, ey: cy - 40, offset: -60 },
//     { sx: cx - r2, sy: cy + r2, ex: cx - 40, ey: cy + 40, offset: 30 },
//     { sx: cx + r2, sy: cy + r2, ex: cx + 40, ey: cy + 40, offset: -30 }
// ];
// multiFingerBezierSwipe(f4, 700, { jitter: 4, pointsCount: 50 });



// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------



// ============================================
// 辅助工具：直线滑动（使用 offset=0, jitter=0 强制直线）
// ============================================



// ============================================
// 一、两指操作（全部为直线）
// ============================================

/**
 * 1. 两指平行滑动（直线）
 * 功能：两根手指水平向右平行移动
 * 使用贝塞尔：否（直线）
 * 参数：无特殊配置，默认 duration=500ms
 */
function example_twoFingerParallel() {
    var cy = device.height / 2;
    multiFingerStraightSwipe([
        { sx: 100, sy: cy - 60, ex: 700, ey: cy - 60 },
        { sx: 100, sy: cy + 60, ex: 700, ey: cy + 60 }
    ], 500);
}

/**
 * 2. 两指捏合/放大（直线）
 * 功能：先捏合（聚拢）后放大（展开），模拟图片缩放
 * 使用贝塞尔：否（直线）
 * 参数：duration=500ms，中间 sleep(1000)
 */
function example_twoFingerPinchZoom() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    // 捏合
    multiFingerStraightSwipe([
        { sx: cx - 150, sy: cy, ex: cx - 30, ey: cy },
        { sx: cx + 150, sy: cy, ex: cx + 30, ey: cy }
    ], 500);
    sleep(1000);
    // 放大
    multiFingerStraightSwipe([
        { sx: cx - 30, sy: cy, ex: cx - 150, ey: cy },
        { sx: cx + 30, sy: cy, ex: cx + 150, ey: cy }
    ], 500);
}

/**
 * 3. 两指从中间向两侧滑开（放大手势，直线）
 * 功能：两指从屏幕中心向左右两边分开
 * 使用贝塞尔：否（直线）
 * 参数：duration=400ms
 */
function example_twoFingerZoomOut() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    multiFingerStraightSwipe([
        { sx: cx, sy: cy, ex: 150, ey: cy },
        { sx: cx, sy: cy, ex: device.width - 150, ey: cy }
    ], 400);
}

/**
 * 4. 两指从两侧向中间滑动（捏合手势，直线）
 * 功能：两指从屏幕左右两侧向中心靠拢
 * 使用贝塞尔：否（直线）
 * 参数：duration=400ms
 */
function example_twoFingerZoomIn() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    multiFingerStraightSwipe([
        { sx: 150, sy: cy, ex: cx, ey: cy },
        { sx: device.width - 150, sy: cy, ex: cx, ey: cy }
    ], 400);
}

// ============================================
// 二、贝塞尔两指操作（全部使用贝塞尔弧线）
// ============================================

/**
 * 5. 贝塞尔两指滑动（轻微弧线）
 * 功能：两指平行向右滑动，但轨迹带有轻微弧度（模拟真实手指）
 * 使用贝塞尔：是（弧线）
 * 参数：offset=±60（手指1上弯，手指2下弯），jitter=5，pointsCount=40
 */
function example_bezierTwoFingerSwipe() {
    var cy = device.height / 2;
    multiFingerBezierSwipe([
        { sx: 100, sy: cy - 60, ex: 700, ey: cy - 60, offset: 60, jitter: 5 },
        { sx: 100, sy: cy + 60, ex: 700, ey: cy + 60, offset: -60, jitter: 5 }
    ], 600, { pointsCount: 40 });
}

/**
 * 6. 贝塞尔两指画弧线（更自然）
 * 功能：两指平行向右滑动，弧线幅度大，轨迹更明显弯曲
 * 使用贝塞尔：是（弧线）
 * 参数：offset=±150，jitter=8，pointsCount=50，duration=700ms
 */
function example_bezierTwoFingerArc() {
    var cy = device.height / 2;
    multiFingerBezierSwipe([
        { sx: 100, sy: cy - 80, ex: 700, ey: cy - 80, offset: 150, jitter: 8 },
        { sx: 100, sy: cy + 80, ex: 700, ey: cy + 80, offset: -150, jitter: 8 }
    ], 700, { pointsCount: 50 });
}

/**
 * 7. 两指捏合 - 贝塞尔弧线（聚拢时带弧线）
 * 功能：两指从分开到聚拢，轨迹呈弧线而非直线，更自然
 * 使用贝塞尔：是（弧线）
 * 参数：offset=±60，jitter=4，pointsCount=35，duration=500ms
 */
function example_bezierTwoFingerPinch() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    multiFingerBezierSwipe([
        { sx: cx - 160, sy: cy, ex: cx - 30, ey: cy, offset: 60, jitter: 4 },
        { sx: cx + 160, sy: cy, ex: cx + 30, ey: cy, offset: -60, jitter: 4 }
    ], 500, { pointsCount: 35 });
}

/**
 * 8. 两指展开 - 贝塞尔弧线（展开时带弧线）
 * 功能：两指从聚拢到分开，轨迹呈弧线
 * 使用贝塞尔：是（弧线）
 * 参数：offset=±60，jitter=4，pointsCount=35，duration=500ms
 */
function example_bezierTwoFingerExpand() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    multiFingerBezierSwipe([
        { sx: cx - 30, sy: cy, ex: cx - 160, ey: cy, offset: 60, jitter: 4 },
        { sx: cx + 30, sy: cy, ex: cx + 160, ey: cy, offset: -60, jitter: 4 }
    ], 500, { pointsCount: 35 });
}

// ============================================
// 三、三指操作（全部为直线）
// ============================================

/**
 * 9. 三指滑动（通用，直线）
 * 功能：三根手指呈斜线排列，同时向右下方滑动
 * 使用贝塞尔：否（直线）
 * 参数：默认 duration=400ms
 */
function example_threeFingerSwipe() {
    multiFingerStraightSwipe([
        { sx: 100, sy: 400, ex: 700, ey: 400 },
        { sx: 150, sy: 500, ex: 750, ey: 500 },
        { sx: 200, sy: 600, ex: 800, ey: 600 }
    ], 400);
}

/**
 * 10. 三指水平滑动（安全，直线）
 * 功能：三指水平向右滑动，居中排列，适合通用场景
 * 使用贝塞尔：否（直线）
 * 参数：duration=400ms
 */
function example_threeFingerHorizontal() {
    var cy = device.height / 2;
    multiFingerStraightSwipe([
        { sx: 100, sy: cy - 80, ex: 700, ey: cy - 80 },
        { sx: 100, sy: cy, ex: 700, ey: cy },
        { sx: 100, sy: cy + 80, ex: 700, ey: cy + 80 }
    ], 400);
}

/**
 * 11. 三指水平向右滑动（切换应用，直线）
 * 功能：三指水平向右快速滑动，模拟应用切换
 * 使用贝塞尔：否（直线）
 * 参数：duration=500ms
 */
function example_threeFingerSwipeRight() {
    multiFingerStraightSwipe([
        { sx: 100, sy: 400, ex: 700, ey: 400 },
        { sx: 150, sy: 500, ex: 750, ey: 500 },
        { sx: 200, sy: 600, ex: 800, ey: 600 }
    ], 500);
}

/**
 * 12. 三指呈三角形排列，同时向下滑动（直线）
 * 功能：三指位于等边三角形的三个顶点，垂直向下滑动
 * 使用贝塞尔：否（直线）
 * 参数：三角形半径 r=150，duration=500ms
 */
function example_threeFingerTriangleDown() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    var r = 150;
    multiFingerStraightSwipe([
        { sx: cx, sy: cy - r, ex: cx, ey: cy - r + 400 },
        { sx: cx - r * 0.866, sy: cy + r * 0.5, ex: cx - r * 0.866, ey: cy + r * 0.5 + 400 },
        { sx: cx + r * 0.866, sy: cy + r * 0.5, ex: cx + r * 0.866, ey: cy + r * 0.5 + 400 }
    ], 500);
}

/**
 * 13. 三指捏合（直线）
 * 功能：三指从外围向中心聚拢
 * 使用贝塞尔：否（直线）
 * 参数：半径 r=180，duration=500ms
 */
function example_threeFingerPinch() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    var r = 180;
    multiFingerStraightSwipe([
        { sx: cx, sy: cy - r, ex: cx, ey: cy - 40 },
        { sx: cx - r * 0.866, sy: cy + r * 0.5, ex: cx - 40, ey: cy + 20 },
        { sx: cx + r * 0.866, sy: cy + r * 0.5, ex: cx + 40, ey: cy + 20 }
    ], 500);
}

/**
 * 14. 三指垂直向上滑动（返回桌面，直线）
 * 功能：三指垂直向上快速滑动，常用于安卓返回桌面
 * 使用贝塞尔：否（直线）
 * 参数：duration=400ms
 */
function example_threeFingerSwipeUp() {
    var cx = device.width / 2;
    multiFingerStraightSwipe([
        { sx: cx - 80, sy: 800, ex: cx - 80, ey: 200 },
        { sx: cx, sy: 800, ex: cx, ey: 200 },
        { sx: cx + 80, sy: 800, ex: cx + 80, ey: 200 }
    ], 400);
}

/**
 * 15. 三指垂直滑动（安全，直线）
 * 功能：三指垂直向上滑动，居中排列，适合通用场景
 * 使用贝塞尔：否（直线）
 * 参数：duration=400ms
 */
function example_threeFingerVertical() {
    var cx = device.width / 2;
    multiFingerStraightSwipe([
        { sx: cx - 80, sy: 800, ex: cx - 80, ey: 200 },
        { sx: cx, sy: 800, ex: cx, ey: 200 },
        { sx: cx + 80, sy: 800, ex: cx + 80, ey: 200 }
    ], 400);
}

/**
 * 16. 三指斜向滑动（对角线，直线）
 * 功能：三指从左上到右下斜向滑动
 * 使用贝塞尔：否（直线）
 * 参数：duration=600ms
 */
function example_threeFingerDiagonal() {
    multiFingerStraightSwipe([
        { sx: 100, sy: 800, ex: 700, ey: 200 },
        { sx: 200, sy: 800, ex: 800, ey: 200 },
        { sx: 300, sy: 800, ex: 900, ey: 200 }
    ], 600);
}

/**
 * 17. 三指捏合（从外围向中心聚拢）- 带边界检查（直线）
 * 功能：三指捏合，坐标自动裁剪在屏幕内，防止越界
 * 使用贝塞尔：否（直线）
 * 参数：半径动态 r = 屏幕较小边 * 0.22，duration=500ms
 */
function example_threeFingerPinchSafe() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    var r = Math.min(device.width, device.height) * 0.22;
    function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
    multiFingerStraightSwipe([
        {
            sx: clamp(cx, 10, device.width - 10), sy: clamp(cy - r, 10, device.height - 10),
            ex: clamp(cx, 10, device.width - 10), ey: clamp(cy - 40, 10, device.height - 10)
        },
        {
            sx: clamp(cx - r * 0.866, 10, device.width - 10), sy: clamp(cy + r * 0.5, 10, device.height - 10),
            ex: clamp(cx - 40, 10, device.width - 10), ey: clamp(cy + 20, 10, device.height - 10)
        },
        {
            sx: clamp(cx + r * 0.866, 10, device.width - 10), sy: clamp(cy + r * 0.5, 10, device.height - 10),
            ex: clamp(cx + 40, 10, device.width - 10), ey: clamp(cy + 20, 10, device.height - 10)
        }
    ], 500);
}

/**
 * 18. 三指展开（从中心向外散开，直线）
 * 功能：三指从中心向外扩散
 * 使用贝塞尔：否（直线）
 * 参数：半径 r=180，duration=500ms
 */
function example_threeFingerExpand() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    var r = 180;
    multiFingerStraightSwipe([
        { sx: cx, sy: cy - 40, ex: cx, ey: cy - r },
        { sx: cx - 40, sy: cy + 20, ex: cx - r * 0.866, ey: cy + r * 0.5 },
        { sx: cx + 40, sy: cy + 20, ex: cx + r * 0.866, ey: cy + r * 0.5 }
    ], 500);
}

/**
 * 19. 三指旋转（顺时针绕中心旋转，直线）
 * 功能：三指围绕屏幕中心顺时针旋转90度
 * 使用贝塞尔：否（直线）
 * 参数：半径 radius=150，旋转角 90°，duration=800ms
 */
function example_threeFingerRotate() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    var radius = 150;
    var angleStart = 0;
    var angleEnd = Math.PI / 2;
    multiFingerStraightSwipe([
        {
            sx: cx + radius * Math.cos(angleStart), sy: cy + radius * Math.sin(angleStart),
            ex: cx + radius * Math.cos(angleEnd), ey: cy + radius * Math.sin(angleEnd)
        },
        {
            sx: cx + radius * Math.cos(angleStart + 2 * Math.PI / 3), sy: cy + radius * Math.sin(angleStart + 2 * Math.PI / 3),
            ex: cx + radius * Math.cos(angleEnd + 2 * Math.PI / 3), ey: cy + radius * Math.sin(angleEnd + 2 * Math.PI / 3)
        },
        {
            sx: cx + radius * Math.cos(angleStart + 4 * Math.PI / 3), sy: cy + radius * Math.sin(angleStart + 4 * Math.PI / 3),
            ex: cx + radius * Math.cos(angleEnd + 4 * Math.PI / 3), ey: cy + radius * Math.sin(angleEnd + 4 * Math.PI / 3)
        }
    ], 800);
}

// ============================================
// 四、三指贝塞尔操作（全部使用贝塞尔弧线）
// ============================================

/**
 * 20. 贝塞尔三指弧形滑动（安全）
 * 功能：三指水平向右滑动，每根手指弧度不同（中间直，两侧弯曲），更真实
 * 使用贝塞尔：是（弧线）
 * 参数：offset 分别为 80, 0, -80，jitter=6，pointsCount=40，duration=600ms
 */
function example_bezierThreeFingerArc() {
    multiFingerBezierSwipe([
        { sx: 100, sy: 400, ex: 700, ey: 400, offset: 80, jitter: 6 },
        { sx: 150, sy: 500, ex: 750, ey: 500, offset: 0, jitter: 6 },
        { sx: 200, sy: 600, ex: 800, ey: 600, offset: -80, jitter: 6 }
    ], 600, { pointsCount: 40 });
}

/**
 * 21. 贝塞尔三指波浪滑动（高级效果）
 * 功能：三指水平向右滑动，弧度交替更大，形成波浪效果
 * 使用贝塞尔：是（弧线）
 * 参数：offset 分别为 120, 0, -120，jitter=8，pointsCount=50，duration=700ms
 */
function example_bezierThreeFingerWave() {
    multiFingerBezierSwipe([
        { sx: 100, sy: 350, ex: 700, ey: 350, offset: 120, jitter: 8 },
        { sx: 150, sy: 450, ex: 750, ey: 450, offset: 0, jitter: 8 },
        { sx: 200, sy: 550, ex: 800, ey: 550, offset: -120, jitter: 8 }
    ], 700, { pointsCount: 50 });
}

// ============================================
// 五、四指操作（全部为直线）
// ============================================

/**
 * 22. 四指滑动（通用，直线）
 * 功能：四指斜线排列，水平向右滑动
 * 使用贝塞尔：否（直线）
 * 参数：duration=500ms
 */
function example_fourFingerSwipe() {
    multiFingerStraightSwipe([
        { sx: 100, sy: 300, ex: 700, ey: 300 },
        { sx: 150, sy: 400, ex: 750, ey: 400 },
        { sx: 200, sy: 500, ex: 800, ey: 500 },
        { sx: 250, sy: 600, ex: 850, ey: 600 }
    ], 500);
}

/**
 * 23. 四指呈2x2排列，同时向右滑动（直线）
 * 功能：四指呈2x2矩阵，水平向右滑动
 * 使用贝塞尔：否（直线）
 * 参数：duration=500ms
 */
function example_fourFinger2x2() {
    multiFingerStraightSwipe([
        { sx: 100, sy: 350, ex: 600, ey: 350 },
        { sx: 100, sy: 450, ex: 600, ey: 450 },
        { sx: 200, sy: 350, ex: 700, ey: 350 },
        { sx: 200, sy: 450, ex: 700, ey: 450 }
    ], 500);
}

/**
 * 24. 四指水平向右滑动（iPad 多任务切换，直线）
 * 功能：四指水平向右滑动，模拟iPad多任务切换
 * 使用贝塞尔：否（直线）
 * 参数：duration=500ms
 */
function example_fourFingerRight() {
    multiFingerStraightSwipe([
        { sx: 100, sy: 350, ex: 700, ey: 350 },
        { sx: 150, sy: 450, ex: 750, ey: 450 },
        { sx: 200, sy: 550, ex: 800, ey: 550 },
        { sx: 250, sy: 650, ex: 850, ey: 650 }
    ], 500);
}

/**
 * 25. 四指垂直向上滑动（返回桌面，直线）
 * 功能：四指垂直向上滑动，模拟返回桌面
 * 使用贝塞尔：否（直线）
 * 参数：duration=500ms
 */
function example_fourFingerUp() {
    var cx = device.width / 2;
    multiFingerStraightSwipe([
        { sx: cx - 120, sy: 800, ex: cx - 120, ey: 200 },
        { sx: cx - 40, sy: 800, ex: cx - 40, ey: 200 },
        { sx: cx + 40, sy: 800, ex: cx + 40, ey: 200 },
        { sx: cx + 120, sy: 800, ex: cx + 120, ey: 200 }
    ], 500);
}

// ============================================
// 六、五指操作（直线）
// ============================================

/**
 * 26. 五指张开（模拟触控板手势，直线）
 * 功能：五指从中心向外扩散，模拟触控板手势
 * 使用贝塞尔：否（直线）
 * 参数：扩散距离由起始点和终点控制，duration=600ms
 */
function example_fiveFingerSpread() {
    var cx = device.width / 2;
    var cy = device.height / 2;
    multiFingerStraightSwipe([
        { sx: cx - 200, sy: cy - 200, ex: cx - 100, ey: cy - 100 },
        { sx: cx + 200, sy: cy - 200, ex: cx + 100, ey: cy - 100 },
        { sx: cx, sy: cy, ex: cx, ey: cy },
        { sx: cx - 200, sy: cy + 200, ex: cx - 100, ey: cy + 100 },
        { sx: cx + 200, sy: cy + 200, ex: cx + 100, ey: cy + 100 }
    ], 600);
}

// ============================================
// 七、通用多指（贝塞尔）
// ============================================

/**
 * 27. 通用多指：三个手指各自不同的起点终点（贝塞尔）
 * 功能：三个手指从不同起点滑向不同终点，每指独立弧线，灵活自定义
 * 使用贝塞尔：是（弧线）
 * 参数：每指独立配置 offset（60, 0, -60），jitter=5，pointsCount=35，duration=500ms
 */
function example_multiFingerCustom() {
    multiFingerBezierSwipe([
        { sx: 100, sy: 200, ex: 300, ey: 400, offset: 60, jitter: 5 },
        { sx: 200, sy: 300, ex: 400, ey: 500, offset: 0, jitter: 5 },
        { sx: 300, sy: 400, ex: 500, ey: 600, offset: -60, jitter: 5 }
    ], 500, { pointsCount: 35 });
}

// ============================================
// 批量运行所有示例（用于测试）
// ============================================

/**
 * 批量运行所有示例，逐个执行并间隔1.2秒
 * 用于验证所有手势是否正常工作
 */
function runAllExamples() {
    var examples = [
        { name: "两指平行滑动 [直线]", fn: example_twoFingerParallel },
        { name: "两指捏合/放大 [直线]", fn: example_twoFingerPinchZoom },
        { name: "两指从中间向两侧滑开 [直线]", fn: example_twoFingerZoomOut },
        { name: "两指从两侧向中间滑动 [直线]", fn: example_twoFingerZoomIn },
        { name: "贝塞尔两指滑动 [贝塞尔]", fn: example_bezierTwoFingerSwipe },
        { name: "贝塞尔两指画弧线 [贝塞尔]", fn: example_bezierTwoFingerArc },
        { name: "两指捏合-贝塞尔弧线 [贝塞尔]", fn: example_bezierTwoFingerPinch },
        { name: "两指展开-贝塞尔弧线 [贝塞尔]", fn: example_bezierTwoFingerExpand },
        { name: "三指滑动 [直线]", fn: example_threeFingerSwipe },
        { name: "三指水平滑动（安全）[直线]", fn: example_threeFingerHorizontal },
        { name: "三指水平向右滑动 [直线]", fn: example_threeFingerSwipeRight },
        { name: "三指三角形向下滑动 [直线]", fn: example_threeFingerTriangleDown },
        { name: "三指捏合 [直线]", fn: example_threeFingerPinch },
        { name: "三指垂直向上滑动 [直线]", fn: example_threeFingerSwipeUp },
        { name: "三指垂直滑动（安全）[直线]", fn: example_threeFingerVertical },
        { name: "三指斜向滑动 [直线]", fn: example_threeFingerDiagonal },
        { name: "三指捏合（带边界检查）[直线]", fn: example_threeFingerPinchSafe },
        { name: "三指展开 [直线]", fn: example_threeFingerExpand },
        { name: "三指旋转 [直线]", fn: example_threeFingerRotate },
        { name: "贝塞尔三指弧形滑动 [贝塞尔]", fn: example_bezierThreeFingerArc },
        { name: "贝塞尔三指波浪滑动 [贝塞尔]", fn: example_bezierThreeFingerWave },
        { name: "四指滑动 [直线]", fn: example_fourFingerSwipe },
        { name: "四指2x2向右滑动 [直线]", fn: example_fourFinger2x2 },
        { name: "四指水平向右滑动 [直线]", fn: example_fourFingerRight },
        { name: "四指垂直向上滑动 [直线]", fn: example_fourFingerUp },
        { name: "五指张开 [直线]", fn: example_fiveFingerSpread },
        { name: "通用多指自定义 [贝塞尔]", fn: example_multiFingerCustom }
    ];

    toastLog("开始运行所有示例，共 " + examples.length + " 个");
    for (var i = 0; i < examples.length; i++) {
        toastLog("运行: " + examples[i].name);
        console.log("=== " + (i + 1) + "/" + examples.length + " " + examples[i].name + " ===");
        try {
            examples[i].fn();
            sleep(2200);
        } catch (e) {
            console.error(examples[i].name + " 执行失败: " + e);
        }
    }
    toastLog("所有示例运行完成！");
}

// ============================================
// 单独调用（取消注释即可运行）
// ============================================

// 两指
// example_twoFingerParallel();
// example_twoFingerPinchZoom();
// example_twoFingerZoomOut();
// example_twoFingerZoomIn();

// 贝塞尔两指
// example_bezierTwoFingerSwipe();
// example_bezierTwoFingerArc();
// example_bezierTwoFingerPinch();
// example_bezierTwoFingerExpand();

// 三指
// example_threeFingerSwipe();
// example_threeFingerHorizontal();
// example_threeFingerSwipeRight();
// example_threeFingerTriangleDown();
// example_threeFingerPinch();
// example_threeFingerSwipeUp();
// example_threeFingerVertical();
// example_threeFingerDiagonal();
// example_threeFingerPinchSafe();
// example_threeFingerExpand();
// example_threeFingerRotate();

// 贝塞尔三指
// example_bezierThreeFingerArc();
// example_bezierThreeFingerWave();

// 四指
// example_fourFingerSwipe();
// example_fourFinger2x2();
// example_fourFingerRight();
// example_fourFingerUp();

// 五指
// example_fiveFingerSpread();

// 通用
// example_multiFingerCustom();

// 批量运行
// runAllExamples();
