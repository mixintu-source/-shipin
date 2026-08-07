// ============================================
// Auto.js Pro v8 (Rhino) 增强智能点击函数
// 修复：所有日志添加 showLog 条件判断
// 兼容 Rhino 引擎：无箭头函数、无默认参数、无 let/const
// ============================================

// ============================================
// 第一部分：贝塞尔曲线工具函数
// ============================================

/**
 * 正向贝塞尔曲线（无往返）
 */
function bezierCreateForward(x1, y1, x2, y2, x3, y3, x4, y4) {
    var numberOfPoints = 60;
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
 * 对轨迹点添加全程抖动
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
 * 生成随机偏移量
 */
function randomOffset(range) {
    return (Math.random() - 0.5) * range * 2;
}

/**
 * 获取随机抖动模式
 */
function getRandomJitterMode() {
    var modes = ["progressive", "segmented", "percussion", "randomWalk", "smoothWave", "tremor"];
    return modes[Math.floor(Math.random() * modes.length)];
}

/**
 * 生成起点终点坐标（带随机偏移）
 * 确保起点和终点有一定距离
 */
function getStartEndPoints(targetX, targetY, slideDistance, direction) {
    var startX = targetX;
    var startY = targetY;
    var endX = targetX;
    var endY = targetY;

    // 确保滑动距离至少为3px
    var offset = Math.max(slideDistance, 3) + randomOffset(3);

    if (direction === 'random') {
        var dirs = ['top', 'bottom', 'left', 'right'];
        direction = dirs[Math.floor(Math.random() * dirs.length)];
    }

    switch (direction) {
        case 'top':
            startX = targetX + randomOffset(3);
            startY = targetY - offset;
            break;
        case 'bottom':
            startX = targetX + randomOffset(3);
            startY = targetY + offset;
            break;
        case 'left':
            startX = targetX - offset;
            startY = targetY + randomOffset(3);
            break;
        case 'right':
            startX = targetX + offset;
            startY = targetY + randomOffset(3);
            break;
        default:
            startX = targetX - offset;
            startY = targetY - offset;
    }

    var screenWidth = device.width;
    var screenHeight = device.height;
    startX = Math.max(10, Math.min(screenWidth - 10, startX));
    startY = Math.max(10, Math.min(screenHeight - 10, startY));
    endX = Math.max(10, Math.min(screenWidth - 10, endX));
    endY = Math.max(10, Math.min(screenHeight - 10, endY));

    return {
        sx: startX,
        sy: startY,
        ex: endX,
        ey: endY
    };
}

// ============================================
// 第二部分：纯滑动函数（所有日志添加 showLog 判断）
// ============================================

/**
 * 纯滑动函数 - 只负责滑动，不包含任何按下/点击操作
 * 使用贝塞尔曲线 + 抖动模拟人类滑动
 */
function humanSwipe(sx, sy, ex, ey, options) {
    // 参数有效性检查
    if (typeof sx !== 'number' || isNaN(sx) ||
        typeof sy !== 'number' || isNaN(sy) ||
        typeof ex !== 'number' || isNaN(ex) ||
        typeof ey !== 'number' || isNaN(ey)) {
        if (options && options.showLog) {
            console.log("humanSwipe: 坐标参数无效");
        }
        return false;
    }

    // 合并选项
    var opts = {
        durationMin: 80,
        durationMax: 200,
        offset: 15,
        jitter: 6,
        jitterMode: "randomWalk",
        showLog: true
    };
    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && opts.hasOwnProperty(key)) {
                opts[key] = options[key];
            }
        }
    }

    // 计算距离
    var distance = Math.sqrt(Math.pow(ex - sx, 2) + Math.pow(ey - sy, 2));
    if (opts.showLog) {
        console.log("humanSwipe: 滑动距离 = " + distance.toFixed(2) + "px");
    }

    // 如果距离小于2px，认为不需要滑动，返回false表示未执行滑动
    if (distance < 2) {
        if (opts.showLog) {
            console.log("humanSwipe: 距离太近，跳过滑动");
        }
        return false;
    }

    // 随机滑动时长
    var duration = Math.random() * (opts.durationMax - opts.durationMin) + opts.durationMin;

    // 生成贝塞尔控制点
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

    // 检查控制点有效性
    var checkPoints = [sx, sy, midX1, midY1, midX2, midY2, ex, ey];
    var valid = true;
    for (var i = 0; i < checkPoints.length; i++) {
        if (typeof checkPoints[i] !== 'number' || isNaN(checkPoints[i])) {
            valid = false;
            break;
        }
    }
    if (!valid) {
        if (opts.showLog) {
            console.log("humanSwipe: 控制点无效，使用普通滑动");
        }
        swipe(sx, sy, ex, ey, duration);
        return true;
    }

    // 生成轨迹点
    var smoothPoints = bezierCreateForward(sx, sy, midX1, midY1, midX2, midY2, ex, ey);
    var finalPoints = addJitter(smoothPoints, opts.jitter, opts.jitterMode);
    if (finalPoints.length > 0) {
        finalPoints[finalPoints.length - 1] = [Math.round(ex), Math.round(ey)];
    }

    // 构造gestures参数
    var gestureArgs = [duration];
    for (var i = 0; i < finalPoints.length; i++) {
        var px = finalPoints[i][0];
        var py = finalPoints[i][1];
        if (typeof px === 'number' && !isNaN(px) && typeof py === 'number' && !isNaN(py)) {
            gestureArgs.push([px, py]);
        }
    }

    if (gestureArgs.length < 2) {
        if (opts.showLog) {
            console.log("humanSwipe: 无有效轨迹点，使用普通滑动");
        }
        swipe(sx, sy, ex, ey, duration);
        return true;
    }

    // 执行滑动（纯滑动，不包含按下操作）
    try {
        gestures(gestureArgs);
        if (opts.showLog) {
            console.log("humanSwipe: 滑动成功，耗时 " + duration.toFixed(0) + "ms");
        }
        return true;
    } catch (e) {
        if (opts.showLog) {
            console.log("humanSwipe: gestures失败: " + e);
        }
        swipe(sx, sy, ex, ey, duration);
        return false;
    }
}

// ============================================
// 第三部分：手指点击模拟（所有日志添加 showLog 判断）
// ============================================

/**
 * 模拟手指点击（带滑动动画）
 * 流程：手指滑入 -> 按下 -> 抬起滑动
 * 确保每个步骤都有足够的滑动距离
 */
function simulateFingerTap(targetX, targetY, options) {
    var opts = {
        preSlideDistance: 8,
        preSlideDuration: 100,
        preJitter: 4,
        preOffset: 10,
        pressDuration: 80,
        postSlideDistance: 5,
        postSlideDuration: 80,
        postJitter: 3,
        postOffset: 8,
        direction: 'random',
        jitterMode: 'randomWalk',
        showLog: true
    };

    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && opts.hasOwnProperty(key)) {
                opts[key] = options[key];
            }
        }
    }

    try {
        var screenWidth = device.width;
        var screenHeight = device.height;
        targetX = Math.max(10, Math.min(screenWidth - 10, targetX));
        targetY = Math.max(10, Math.min(screenHeight - 10, targetY));

        if (opts.showLog) {
            toastLog("点击位置: (" + targetX + ", " + targetY + ")");
            console.log("=== 手指点击开始 ===");
            console.log("目标位置: (" + targetX + ", " + targetY + ")");
        }

        // 获取抖动模式
        var jitterMode = opts.jitterMode;
        if (jitterMode === 'random') {
            jitterMode = getRandomJitterMode();
        }
        if (opts.showLog) {
            console.log("抖动模式: " + jitterMode);
        }

        // ===== 步骤1：手指滑入目标位置 =====
        if (opts.showLog) {
            console.log("手指滑入 (滑动距离: " + opts.preSlideDistance + "px)");
        }
        var prePoints = getStartEndPoints(targetX, targetY, opts.preSlideDistance, opts.direction);
        if (opts.showLog) {
            console.log("  起点: (" + prePoints.sx + ", " + prePoints.sy + ")");
            console.log("  终点: (" + prePoints.ex + ", " + prePoints.ey + ")");
        }

        var preSuccess = humanSwipe(prePoints.sx, prePoints.sy, prePoints.ex, prePoints.ey, {
            durationMin: opts.preSlideDuration * 0.8,
            durationMax: opts.preSlideDuration * 1.2,
            offset: opts.preOffset,
            jitter: opts.preJitter,
            jitterMode: jitterMode,
            showLog: opts.showLog
        });
        if (opts.showLog) {
            console.log("  滑入结果: " + (preSuccess ? "成功" : "跳过（距离太近）"));
        }

        sleep(500);

        // ===== 步骤2：按下点击 =====
        if (!preSuccess) {
            if (opts.showLog) {
                console.log("按下点击 (按压时长: " + opts.pressDuration + "ms)");
            }
            press(targetX, targetY, opts.pressDuration);
            if (opts.showLog) {
                console.log("  按下完成");
            }
            sleep(500);
        }


        // ===== 步骤3：手指抬起并轻微滑动 =====
        if (!preSuccess) {
            if (opts.showLog) {
                console.log("手指抬起滑动 (滑动距离: " + opts.postSlideDistance + "px)");
            }
            var postPoints = getStartEndPoints(targetX, targetY, opts.postSlideDistance, opts.direction);
            if (opts.showLog) {
                console.log("  起点: (" + targetX + ", " + targetY + ")");
                console.log("  终点: (" + postPoints.ex + ", " + postPoints.ey + ")");
            }

            var postSuccess = humanSwipe(targetX, targetY, postPoints.ex, postPoints.ey, {
                durationMin: opts.postSlideDuration * 0.8,
                durationMax: opts.postSlideDuration * 1.2,
                offset: opts.postOffset,
                jitter: opts.postJitter,
                jitterMode: jitterMode,
                showLog: opts.showLog
            });
            if (opts.showLog) {
                console.log("  抬起结果: " + (postSuccess ? "成功" : "跳过（距离太近）"));
                console.log("=== 手指点击完成 ===");
            }
        }
        return true;

    } catch (e) {
        if (opts.showLog) {
            console.error("模拟手指点击失败: " + e.message);
        }
        // 备用方案：直接点击
        try {
            if (opts.showLog) {
                console.log("使用备用方案：直接点击");
            }
            click(targetX, targetY);
            return true;
        } catch (e2) {
            return false;
        }
    }
}

// ============================================
// 第四部分：智能点击主函数
// ============================================

/**
 * 增强智能点击
 */
function smartClick(uiObject, options) {
    var opts = {
        maxScrollAttempts: 5,
        scrollDistance: 200,
        fallbackLongClick: false,
        forceParentClick: true,
        clickDelay: 100,
        useFingerAnimation: true,
        preSlideDistance: 8,
        preSlideDuration: 100,
        pressDuration: 80,
        postSlideDistance: 5,
        postSlideDuration: 80,
        direction: 'random',
        jitterMode: 'randomWalk',
        showLog: true
    };

    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && opts.hasOwnProperty(key)) {
                opts[key] = options[key];
            }
        }
    }

    if (!uiObject) {
        toastLog("smartClick: 控件对象为空");
        return false;
    }

    if (opts.showLog) {
        console.log("========================================");
        console.log("目标控件信息:");
        console.log("  className: " + uiObject.className());
        console.log("  clickable: " + uiObject.clickable());
        console.log("  bounds: " + uiObject.bounds());
        console.log("  desc: " + uiObject.desc());
        console.log("  text: " + uiObject.text());
        console.log("========================================");
    }

    // 确保控件在屏幕可视区域内
    if (!isVisible(uiObject)) {
        toastLog("控件不在可视区域内，尝试滚动使其可见");
        var visible = scrollToVisible(uiObject, opts.maxScrollAttempts, opts.scrollDistance);
        if (!visible) {
            toastLog("滚动后控件仍然不可见，放弃点击");
            return false;
        }
        toastLog("控件已滚动到可视区域");
    }

    var bounds = uiObject.bounds();
    if (!bounds) {
        toastLog("无法获取控件坐标");
        return false;
    }

    var centerX = bounds.centerX();
    var centerY = bounds.centerY();

    if (opts.showLog) {
        console.log("控件中心坐标: (" + centerX + ", " + centerY + ")");
    }

    var clicked = false;

    // 方式1: 原生click()
    if (uiObject.clickable()) {
        if (opts.showLog) {
            toastLog("方式1: 尝试原生click()");
        }
        clicked = uiObject.click();
        if (clicked) {
            // toastLog("原生点击成功");
            return true;
        } else {
            if (opts.showLog) {
                toastLog("原生点击失败");
            }
        }
    }

    // 方式2: 手指滑动点击
    if (!clicked && opts.useFingerAnimation) {
        if (opts.showLog) {
            toastLog("方式2: 尝试手指滑动点击 (" + centerX + ", " + centerY + ")");
        }
        try {
            var fingerResult = simulateFingerTap(centerX, centerY, {
                preSlideDistance: opts.preSlideDistance,
                preSlideDuration: opts.preSlideDuration,
                pressDuration: opts.pressDuration,
                postSlideDistance: opts.postSlideDistance,
                postSlideDuration: opts.postSlideDuration,
                direction: opts.direction,
                jitterMode: opts.jitterMode,
                showLog: opts.showLog
            });

            if (fingerResult) {
                sleep(opts.clickDelay);
                clicked = true;
                return true;
            }
        } catch (e) {
            if (opts.showLog) {
                toastLog("手指滑动点击失败: " + e.message);
            }
        }
    }

    // 方式3: 普通坐标点击
    if (!clicked) {
        if (opts.showLog) {
            toastLog("方式3: 尝试普通坐标点击 (" + centerX + ", " + centerY + ")");
        }
        clicked = click(centerX, centerY);
        if (clicked) {
            toastLog("普通坐标点击成功");
            return true;
        } else {
            if (opts.showLog) {
                toastLog("普通坐标点击失败");
            }
        }
    }

    // 方式4: 父控件点击
    if (!clicked && opts.forceParentClick) {
        if (opts.showLog) {
            toastLog("方式4: 尝试点击父控件");
        }
        try {
            var parent = uiObject.parent();
            if (parent) {
                var parentBounds = parent.bounds();
                if (parentBounds) {
                    var parentCenterX = parentBounds.centerX();
                    var parentCenterY = parentBounds.centerY();
                    if (opts.showLog) {
                        console.log("父控件中心: (" + parentCenterX + ", " + parentCenterY + ")");
                    }

                    if (parent.clickable()) {
                        clicked = parent.click();
                        if (clicked) {
                            // toastLog("父控件原生点击成功");
                            return true;
                        }
                    }

                    if (opts.useFingerAnimation) {
                        clicked = simulateFingerTap(parentCenterX, parentCenterY, {
                            preSlideDistance: opts.preSlideDistance * 0.5,
                            preSlideDuration: opts.preSlideDuration * 0.5,
                            pressDuration: opts.pressDuration,
                            postSlideDistance: opts.postSlideDistance * 0.5,
                            postSlideDuration: opts.postSlideDuration * 0.5,
                            direction: opts.direction,
                            jitterMode: opts.jitterMode,
                            showLog: false
                        });
                        if (clicked) {
                            toastLog("父控件手指点击成功");
                            return true;
                        }
                    }

                    clicked = click(parentCenterX, parentCenterY);
                    if (clicked) {
                        toastLog("父控件坐标点击成功");
                        return true;
                    }
                }
            }
        } catch (e) {
            if (opts.showLog) {
                toastLog("获取父控件失败: " + e.message);
            }
        }
    }

    // 方式5: 同级控件点击
    if (!clicked) {
        if (opts.showLog) {
            toastLog("方式5: 尝试查找同级的可点击控件");
        }
        try {
            var parent = uiObject.parent();
            if (parent) {
                var children = parent.children();
                if (children) {
                    for (var i = 0; i < children.length; i++) {
                        var child = children[i];
                        if (child && child !== uiObject && child.clickable()) {
                            var childBounds = child.bounds();
                            if (childBounds) {
                                var childCenterX = childBounds.centerX();
                                var childCenterY = childBounds.centerY();

                                if (opts.useFingerAnimation) {
                                    clicked = simulateFingerTap(childCenterX, childCenterY, {
                                        preSlideDistance: opts.preSlideDistance * 0.5,
                                        preSlideDuration: opts.preSlideDuration * 0.5,
                                        pressDuration: opts.pressDuration,
                                        postSlideDistance: opts.postSlideDistance * 0.5,
                                        postSlideDuration: opts.postSlideDuration * 0.5,
                                        direction: opts.direction,
                                        jitterMode: opts.jitterMode,
                                        showLog: false
                                    });
                                    if (clicked) {
                                        toastLog("同级控件手指点击成功");
                                        return true;
                                    }
                                }

                                clicked = click(childCenterX, childCenterY);
                                if (clicked) {
                                    toastLog("同级控件点击成功");
                                    return true;
                                }
                            }
                        }
                    }
                }
            }
        } catch (e) {
            if (opts.showLog) {
                toastLog("查找同级控件失败: " + e.message);
            }
        }
    }

    // 方式6: 备选长按
    if (opts.fallbackLongClick && !clicked) {
        if (opts.showLog) {
            toastLog("方式6: 尝试长按 (" + centerX + ", " + centerY + ")");
        }
        try {
            if (opts.useFingerAnimation) {
                simulateFingerTap(centerX, centerY, {
                    preSlideDistance: opts.preSlideDistance * 0.3,
                    preSlideDuration: opts.preSlideDuration * 0.3,
                    pressDuration: 100,
                    postSlideDistance: opts.postSlideDistance * 0.3,
                    postSlideDuration: opts.postSlideDuration * 0.3,
                    direction: opts.direction,
                    jitterMode: opts.jitterMode,
                    showLog: false
                });
                sleep(1000);
            }

            press(centerX, centerY, 800);
            sleep(opts.clickDelay);
            clicked = true;
            toastLog("长按已执行");
            return true;
        } catch (e) {
            if (opts.showLog) {
                toastLog("长按失败: " + e.message);
            }
        }
    }

    toastLog("所有点击方式均失败");
    return false;
}

// ============================================
// 第五部分：辅助函数
// ============================================

/**
 * 判断控件是否在屏幕可视区域内
 * @param {UiObject} uiObject - 控件对象
 * @param {Object} options - 可选参数
 * @param {boolean} options.partialVisible - 是否允许部分可见（默认false，要求完全可见）
 * @returns {boolean} - 是否可见
 */
function isVisible(uiObject, options) {
    try {
        var opts = {
            partialVisible: false
        };
        if (options) {
            if (options.partialVisible !== undefined) opts.partialVisible = options.partialVisible;
        }
        
        var bounds = uiObject.bounds();
        if (!bounds) return false;

        var w = bounds.right - bounds.left;
        var h = bounds.bottom - bounds.top;
        if (w <= 0 || h <= 0) return false;

        var screenWidth = device.width;
        var screenHeight = device.height;

        if (opts.partialVisible) {
            // 部分可见：只要有部分在屏幕内即可
            return (bounds.right > 0 && bounds.left < screenWidth &&
                    bounds.bottom > 0 && bounds.top < screenHeight);
        } else {
            // 完全可见：必须全部在屏幕内
            return (bounds.left >= 0 && bounds.top >= 0 &&
                    bounds.right <= screenWidth && bounds.bottom <= screenHeight);
        }
    } catch (e) {
        return false;
    }
}

/**
 * 通过滑动尝试将控件滚动到可视区域（优化版）
 * @param {UiObject} uiObject - 控件对象（注意：此函数不会修改原对象，需通过返回值获取新对象）
 * @param {number} maxAttempts - 最大尝试次数
 * @param {number} distance - 每次滑动的距离（像素）
 * @param {Object} options - 可选参数
 * @param {string} options.id - 控件ID（用于重新查找）
 * @param {string} options.desc - 控件描述（用于重新查找）
 * @param {string} options.className - 控件类名（用于重新查找）
 * @param {boolean} options.partialVisible - 是否允许部分可见
 * @returns {Object} - { visible: boolean, uiObject: UiObject|null } 
 *                     返回是否可见和更新后的控件对象
 */
function scrollToVisible(uiObject, maxAttempts, distance, options) {
    var opts = {
        id: null,
        desc: null,
        className: null,
        partialVisible: false,
        showLog: true
    };
    
    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && opts.hasOwnProperty(key)) {
                opts[key] = options[key];
            }
        }
    }
    
    try {
        var screenHeight = device.height;
        var screenWidth = device.width;
        var currentObject = uiObject;
        
        // 日志函数
        function log(msg) {
            if (opts.showLog) {
                toastLog(msg);
            }
        }
        
        // 重新查找控件的函数
        function findControl() {
            if (!opts.id && !opts.desc && !opts.className) {
                // 如果没有提供查找条件，返回当前对象
                return currentObject;
            }
            
            try {
                var selector = null;
                if (opts.id) {
                    selector = id(opts.id);
                } else if (opts.desc) {
                    selector = desc(opts.desc);
                } else if (opts.className) {
                    selector = className(opts.className);
                }
                
                if (selector) {
                    var found = selector.findOne(500);
                    if (found) {
                        return found;
                    }
                }
            } catch (e) {
                // 忽略查找错误
            }
            
            // 如果查找失败，尝试使用当前对象
            return currentObject;
        }
        
        for (var i = 0; i < maxAttempts; i++) {
            // 重新获取控件（滑动后布局可能变化，控件引用可能失效）
            currentObject = findControl();
            if (!currentObject) {
                log("控件已不存在，停止滚动");
                return { visible: false, uiObject: null };
            }
            
            // 检查是否可见
            if (isVisible(currentObject, { partialVisible: opts.partialVisible })) {
                return { visible: true, uiObject: currentObject };
            }
            
            var bounds = currentObject.bounds();
            if (!bounds) {
                log("无法获取控件bounds，尝试重新查找");
                currentObject = findControl();
                if (currentObject) {
                    bounds = currentObject.bounds();
                }
                if (!bounds) {
                    return { visible: false, uiObject: currentObject };
                }
            }
            
            var top = bounds.top;
            var bottom = bounds.bottom;
            
            // 计算控件中心X坐标，用于滚动
            var centerX = (bounds.left + bounds.right) / 2;
            if (isNaN(centerX) || centerX < 0 || centerX > screenWidth) {
                centerX = screenWidth / 2;
            }
            
            if (top < 0) {
                // 控件在上方，向下滑动
                var startY = screenHeight * 0.3;
                var endY = startY + distance;
                log("向下滑动第" + (i + 1) + "次 (控件顶部超出: " + Math.abs(top) + "px)");
                swipe(centerX, startY, centerX, endY, 300);
            } else if (bottom > screenHeight) {
                // 控件在下方，向上滑动
                var startY = screenHeight * 0.7;
                var endY = startY - distance;
                log("向上滑动第" + (i + 1) + "次 (控件底部超出: " + (bottom - screenHeight) + "px)");
                swipe(centerX, startY, centerX, endY, 300);
            } else {
                return { visible: true, uiObject: currentObject };
            }
            
            // 等待滑动完成
            sleep(900 + Math.random() * 400);
        }
        
        // 最后一次检查
        currentObject = findControl();
        if (currentObject) {
            var finalVisible = isVisible(currentObject, { partialVisible: opts.partialVisible });
            return { visible: finalVisible, uiObject: currentObject };
        }
        
        return { visible: false, uiObject: currentObject };
        
    } catch (e) {
        toastLog("滚动时出错: " + e.message);
        return { visible: false, uiObject: uiObject };
    }
}

/**
 * 专门针对腾讯混元应用的点击函数
 */
function clickHunyuanButton(targetDesc, options) {
    var defaultOpts = {
        maxScrollAttempts: 3,
        scrollDistance: 200,
        fallbackLongClick: true,
        forceParentClick: true,
        useFingerAnimation: true,
        preSlideDistance: 8,
        preSlideDuration: 100,
        pressDuration: 80,
        postSlideDistance: 5,
        postSlideDuration: 80,
        direction: 'random',
        jitterMode: 'randomWalk',
        showLog: true
    };

    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && defaultOpts.hasOwnProperty(key)) {
                defaultOpts[key] = options[key];
            }
        }
    }

    try {

        var target = null;

        target = desc(targetDesc).findOne(2000);
        if (target) {
            return smartClick(target, defaultOpts);
        }

        target = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay").findOne(2000);
        if (target) {
            toastLog("通过ID找到控件");
            return smartClick(target, defaultOpts);
        }

        target = className("android.widget.ImageView")
            .desc(targetDesc)
            .findOne(2000);
        if (target) {
            toastLog("通过className+描述找到控件");
            return smartClick(target, defaultOpts);
        }

        toastLog("未找到目标控件");
        return false;

    } catch (e) {
        toastLog("点击腾讯混元按钮失败: " + e.message);
        return false;
    }
}

// ============================================
// 使用示例
// ============================================

function example1() {
    toastLog("=== 示例1: 智能点击（带手指滑动动画） ===");

    var target = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay")
        .findOne(3000);

    if (target) {
        var success = smartClick(target, {
            maxScrollAttempts: 3,
            scrollDistance: 200,
            fallbackLongClick: true,
            forceParentClick: true,
            clickDelay: 200,
            useFingerAnimation: true,
            preSlideDistance: 8,
            preSlideDuration: 100,
            pressDuration: 80,
            postSlideDistance: 5,
            postSlideDuration: 80,
            direction: 'random',
            jitterMode: 'randomWalk',
            showLog: false
        });

        if (success) {
            // toastLog("点击成功！");
        } else {
            toastLog("点击失败，请检查控件");
        }
    } else {
        toastLog("未找到目标控件");
    }
}

function example2() {
    toastLog("=== 示例2: 腾讯混元专用点击 ===");

    var success = clickHunyuanButton("切换成语音输入", {
        useFingerAnimation: true,
        preSlideDistance: 6,
        preSlideDuration: 120,
        pressDuration: 100,
        postSlideDistance: 4,
        postSlideDuration: 60,
        direction: 'bottom',
        jitterMode: 'smoothWave',
        showLog: false
    });

    if (success) {
        // toastLog("成功点击语音输入按钮");
    } else {
        toastLog("点击语音输入按钮失败");
    }
}

// ============================================
// 主执行流程
// ============================================

// 运行示例2
// example1();

// 保持脚本运行
// toastLog("脚本执行完毕，5秒后退出");
// sleep(5000);

// ============================================
// 导出函数
// ============================================

module.exports = {
    smartClick: smartClick,
    clickHunyuanButton: clickHunyuanButton,
    simulateFingerTap: simulateFingerTap,
    humanSwipe: humanSwipe
};