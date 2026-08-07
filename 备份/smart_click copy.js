/**
 * 智能点击控件：确保控件可见后，优先使用原生 click，否则用坐标点击，失败则备选长按
 * @param {UiObject} uiObject - 通过选择器获取的控件对象
 * @param {Object} [options] - 可选参数
 * @param {number} [options.maxScrollAttempts=5] - 最大滚动尝试次数
 * @param {number} [options.scrollDistance=200] - 每次滚动的距离（像素）
 * @param {boolean} [options.fallbackLongClick=false] - 坐标点击失败后是否尝试长按
 * @returns {boolean} - 是否成功点击
 */
function smartClick(uiObject, options) {
    var opts = {
        maxScrollAttempts: 5,
        scrollDistance: 200,
        fallbackLongClick: false
    };
    if (options) {
        if (options.maxScrollAttempts !== undefined) opts.maxScrollAttempts = options.maxScrollAttempts;
        if (options.scrollDistance !== undefined) opts.scrollDistance = options.scrollDistance;
        if (options.fallbackLongClick !== undefined) opts.fallbackLongClick = options.fallbackLongClick;
    }

    if (!uiObject) {
        // toastLog("smartClick: 控件对象为空");
        return false;
    }

    // 1. 确保控件在屏幕可视区域内
    if (!isVisible(uiObject)) {
        toastLog("控件不在可视区域内，尝试滚动使其可见");
        var visible = scrollToVisible(uiObject, opts.maxScrollAttempts, opts.scrollDistance);
        if (!visible) {
            toastLog("滚动后控件仍然不可见，放弃点击");
            return false;
        }
        // 重新获取控件（滚动后可能同一对象引用已变化，需重新查找）
        // 这里假定调用前已经通过选择器找到控件并传入，滚动后 UI 可能刷新，建议外部重新获取。
        // 为避免复杂，此处仅警告。
        toastLog("控件已滚动到可视区域，但请外部刷新控件引用");
    }

    // 2. 尝试点击
    var clicked = false;
    if (uiObject.clickable()) {
        toastLog("控件可点击，使用原生 click()");
        clicked = uiObject.click();
        if (clicked) {
            toastLog("原生点击成功");
            return true;
        } else {
            toastLog("原生点击失败，尝试坐标点击");
        }
    }

    if (!clicked) {
        var bounds = uiObject.bounds();
        console.log("bounds: ",bounds)
        if (bounds) {
            var centerX = bounds.centerX();
            var centerY = bounds.centerY();
            clicked = click(centerX, centerY);
            if (clicked) {
                // toastLog("坐标点击成功");
                // toastLog("坐标点击: (" + centerX + ", " + centerY + ")");
                return true;
            } else {
                toastLog("坐标点击失败");
            }
        } else {
            toastLog("无法获取控件坐标");
        }
    }

    // 3. 备选方案：使用长按模拟（如果启用）
    if (opts.fallbackLongClick && !clicked) {
        var bounds = uiObject.bounds();
        if (bounds) {
            var centerX = bounds.centerX();
            var centerY = bounds.centerY();
            toastLog("备选长按: (" + centerX + ", " + centerY + ")");
            press(centerX, centerY, 500);  // 长按500ms
            clicked = true;  // 假设长按能触发点击效果（部分应用长按可选中）
            toastLog("已执行长按");
            return true;
        }
    }

    return false;
}

/**
 * 判断控件是否在屏幕可视区域内
 * @param {UiObject} uiObject
 * @returns {boolean}
 */
function isVisible(uiObject) {
    var bounds = uiObject.bounds();
    if (!bounds) return false;
    var w = bounds.right - bounds.left;
    var h = bounds.bottom - bounds.top;
    if (w <= 0 || h <= 0) return false;
    // 检查是否完全在屏幕内（可根据需要改为部分可见）
    var screenWidth = device.width;
    var screenHeight = device.height;
    return (bounds.left >= 0 && bounds.top >= 0 &&
            bounds.right <= screenWidth && bounds.bottom <= screenHeight);
}

/**
 * 通过向上/向下滑动尝试将控件滚动到可视区域
 * @param {UiObject} uiObject - 控件对象（可能不可见）
 * @param {number} maxAttempts - 最大尝试次数
 * @param {number} distance - 每次滑动的距离（像素）
 * @returns {boolean} - 最终是否可见
 */
function scrollToVisible(uiObject, maxAttempts, distance) {
    var originalBounds = uiObject.bounds();
    if (!originalBounds) return false;

    // 简单策略：如果控件在屏幕上方（top < 0），则向下滑动；如果在屏幕下方（bottom > device.height），则向上滑动。
    // 这里只做粗略判断，实际可能需考虑父滚动容器。
    var screenHeight = device.height;
    var originalTop = originalBounds.top;
    var originalBottom = originalBounds.bottom;

    for (var i = 0; i < maxAttempts; i++) {
        // 重新获取控件（因为滑动后布局可能变化，同一对象引用可能失效）
        // 注意：此函数内无法自动刷新外部传入的 uiObject，因此实际使用中应在外部循环重新获取。
        // 作为辅助，这里仅提示。
        if (isVisible(uiObject)) {
            return true;
        }
        var bounds = uiObject.bounds();
        if (!bounds) break;
        var top = bounds.top;
        var bottom = bounds.bottom;
        if (top < 0) {
            // 控件在上方，向下滑动（手指从屏幕中上部滑向中下部）
            var startY = screenHeight * 0.3;
            var endY = startY + distance;
            swipe(device.width/2, startY, device.width/2, endY, 200);
        } else if (bottom > screenHeight) {
            // 控件在下方，向上滑动
            var startY = screenHeight * 0.7;
            var endY = startY - distance;
            swipe(device.width/2, startY, device.width/2, endY, 200);
        } else {
            // 已在可视区内
            return true;
        }
        sleep(500);  // 等待滑动完成
        // 注意：滑动后 uiObject 可能已经无效，需要外部重新获取。这里无法重新获取，所以实际情况不可靠。
        // 建议调用方在滑动后重新查找控件再调用 smartClick。
    }
    return isVisible(uiObject);
}


/* // 假设我们通过某个选择器找到了新闻条目控件
var target = id("com.ss.android.article.news:id/jae").findOne(3000);
if (target) {
    // 调用智能点击
    var success = smartClick(target, {
        maxScrollAttempts: 3,
        scrollDistance: 250,
        fallbackLongClick: true
    });
    if (success) {
        toastLog("成功点击新闻");
    } else {
        toastLog("点击失败");
    }
} else {
    toastLog("未找到目标控件");
}
 */

// const SmartClick = require('./smart_click.js');

module.exports = {
    // Autojs-图色-通用滑块识别过验证
    // https://www.wuyunai.com/482.html
    smartClick,
};