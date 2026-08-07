// ============================================
// Auto.js Pro v8 (Rhino) 增强智能点击函数
// 专门处理 clickable=false 的控件
// 兼容 Rhino 引擎：无箭头函数、无默认参数、无 let/const
// ============================================

/**
 * 增强智能点击：支持不可点击控件的多种点击方式
 * @param {UiObject} uiObject - 通过选择器获取的控件对象
 * @param {Object} options - 可选参数
 * @param {number} options.maxScrollAttempts - 最大滚动尝试次数
 * @param {number} options.scrollDistance - 每次滚动的距离（像素）
 * @param {boolean} options.fallbackLongClick - 坐标点击失败后是否尝试长按
 * @param {boolean} options.forceParentClick - 是否尝试点击父控件
 * @param {number} options.clickDelay - 点击后延迟（毫秒）
 * @returns {boolean} - 是否成功点击
 */
function smartClick(uiObject, options) {
    var opts = {
        maxScrollAttempts: 5,
        scrollDistance: 200,
        fallbackLongClick: false,
        forceParentClick: true,
        clickDelay: 100
    };
    
    // 合并选项
    if (options) {
        if (options.maxScrollAttempts !== undefined) opts.maxScrollAttempts = options.maxScrollAttempts;
        if (options.scrollDistance !== undefined) opts.scrollDistance = options.scrollDistance;
        if (options.fallbackLongClick !== undefined) opts.fallbackLongClick = options.fallbackLongClick;
        if (options.forceParentClick !== undefined) opts.forceParentClick = options.forceParentClick;
        if (options.clickDelay !== undefined) opts.clickDelay = options.clickDelay;
    }

    if (!uiObject) {
        toastLog("smartClick: 控件对象为空");
        return false;
    }

    // 打印控件信息用于调试
    console.log("目标控件信息:");
    console.log("  className: " + uiObject.className());
    console.log("  clickable: " + uiObject.clickable());
    console.log("  desc: " + uiObject.desc());
    console.log("  text: " + uiObject.text());
    console.log("  bounds: " + JSON.stringify(uiObject.bounds()));

    // 1. 确保控件在屏幕可视区域内
    if (!isVisible(uiObject)) {
        toastLog("控件不在可视区域内，尝试滚动使其可见");
        var visible = scrollToVisible(uiObject, opts.maxScrollAttempts, opts.scrollDistance);
        if (!visible) {
            toastLog("滚动后控件仍然不可见，放弃点击");
            return false;
        }
        toastLog("控件已滚动到可视区域");
    }

    // 重新获取bounds（确保最新）
    var bounds = uiObject.bounds();
    if (!bounds) {
        toastLog("无法获取控件坐标");
        return false;
    }

    var centerX = bounds.centerX();
    var centerY = bounds.centerY();
    
    console.log("控件中心坐标: (" + centerX + ", " + centerY + ")");

    // 2. 尝试多种点击方式
    var clicked = false;
    
    // 方式1: 原生click()（如果可点击）
    if (uiObject.clickable()) {
        toastLog("方式1: 尝试原生click()");
        clicked = uiObject.click();
        if (clicked) {
            toastLog("原生点击成功");
            return true;
        } else {
            toastLog("原生点击失败");
        }
    }

    // 方式2: 坐标点击（最常用）
    if (!clicked) {
        toastLog("方式2: 尝试坐标点击 (" + centerX + ", " + centerY + ")");
        clicked = click(centerX, centerY);
        if (clicked) {
            toastLog("坐标点击成功");
            return true;
        } else {
            toastLog("坐标点击失败");
        }
    }

    // 方式3: 尝试点击父控件（针对不可点击的子控件）
    if (!clicked && opts.forceParentClick) {
        toastLog("方式3: 尝试点击父控件");
        try {
            var parent = uiObject.parent();
            if (parent) {
                console.log("父控件信息:");
                console.log("  className: " + parent.className());
                console.log("  clickable: " + parent.clickable());
                
                var parentBounds = parent.bounds();
                if (parentBounds) {
                    var parentCenterX = parentBounds.centerX();
                    var parentCenterY = parentBounds.centerY();
                    console.log("父控件中心: (" + parentCenterX + ", " + parentCenterY + ")");
                    
                    // 先尝试父控件原生点击
                    if (parent.clickable()) {
                        clicked = parent.click();
                        if (clicked) {
                            toastLog("父控件原生点击成功");
                            return true;
                        }
                    }
                    
                    // 父控件坐标点击
                    clicked = click(parentCenterX, parentCenterY);
                    if (clicked) {
                        toastLog("父控件坐标点击成功");
                        return true;
                    }
                }
            }
        } catch (e) {
            toastLog("获取父控件失败: " + e.message);
        }
    }

    // 方式4: 尝试点击附近的文本或描述
    if (!clicked) {
        toastLog("方式4: 尝试查找同级的可点击控件");
        try {
            var parent = uiObject.parent();
            if (parent) {
                var children = parent.children();
                if (children) {
                    for (var i = 0; i < children.length; i++) {
                        var child = children[i];
                        if (child && child.clickable()) {
                            var childBounds = child.bounds();
                            if (childBounds) {
                                var childCenterX = childBounds.centerX();
                                var childCenterY = childBounds.centerY();
                                console.log("找到可点击同级控件: " + child.className());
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
            toastLog("查找同级控件失败: " + e.message);
        }
    }

    // 方式5: 使用手势点击（模拟真实点击）
    if (!clicked) {
        toastLog("方式5: 尝试手势点击 (" + centerX + ", " + centerY + ")");
        try {
            // 使用gesture模拟更真实的点击
            gesture(100, [
                [centerX, centerY],
                [centerX + 10, centerY + 10]
            ]);
            sleep(opts.clickDelay);
            clicked = true;
            toastLog("手势点击已执行");
            return true;
        } catch (e) {
            toastLog("手势点击失败: " + e.message);
        }
    }

    // 方式6: 备选长按（如果启用）
    if (opts.fallbackLongClick && !clicked) {
        toastLog("方式6: 尝试长按 (" + centerX + ", " + centerY + ")");
        try {
            press(centerX, centerY, 800);
            sleep(opts.clickDelay);
            toastLog("长按已执行");
            return true;
        } catch (e) {
            toastLog("长按失败: " + e.message);
        }
    }

    toastLog("所有点击方式均失败");
    return false;
}

/**
 * 判断控件是否在屏幕可视区域内
 * @param {UiObject} uiObject
 * @returns {boolean}
 */
function isVisible(uiObject) {
    try {
        var bounds = uiObject.bounds();
        if (!bounds) return false;
        
        var w = bounds.right - bounds.left;
        var h = bounds.bottom - bounds.top;
        if (w <= 0 || h <= 0) return false;
        
        var screenWidth = device.width;
        var screenHeight = device.height;
        
        // 检查是否完全在屏幕内
        return (bounds.left >= 0 && bounds.top >= 0 &&
                bounds.right <= screenWidth && bounds.bottom <= screenHeight);
    } catch (e) {
        return false;
    }
}

/**
 * 通过滑动尝试将控件滚动到可视区域
 * @param {UiObject} uiObject - 控件对象
 * @param {number} maxAttempts - 最大尝试次数
 * @param {number} distance - 每次滑动的距离（像素）
 * @returns {boolean} - 最终是否可见
 */
function scrollToVisible(uiObject, maxAttempts, distance) {
    try {
        var screenHeight = device.height;
        var screenWidth = device.width;
        
        for (var i = 0; i < maxAttempts; i++) {
            if (isVisible(uiObject)) {
                return true;
            }
            
            var bounds = uiObject.bounds();
            if (!bounds) break;
            
            var top = bounds.top;
            var bottom = bounds.bottom;
            
            if (top < 0) {
                // 控件在上方，向下滑动
                var startY = screenHeight * 0.3;
                var endY = startY + distance;
                swipe(screenWidth/2, startY, screenWidth/2, endY, 300);
                toastLog("向下滑动第" + (i + 1) + "次");
            } else if (bottom > screenHeight) {
                // 控件在下方，向上滑动
                var startY = screenHeight * 0.7;
                var endY = startY - distance;
                swipe(screenWidth/2, startY, screenWidth/2, endY, 300);
                toastLog("向上滑动第" + (i + 1) + "次");
            } else {
                return true;
            }
            
            sleep(800);
        }
        
        return isVisible(uiObject);
    } catch (e) {
        toastLog("滚动时出错: " + e.message);
        return false;
    }
}

/**
 * 专门针对腾讯混元应用的点击函数
 * @param {string} targetDesc - 目标控件的描述文本
 * @returns {boolean} - 是否成功点击
 */
function clickHunyuanButton(targetDesc) {
    try {
        toastLog("正在查找腾讯混元按钮: " + targetDesc);
        
        // 多种方式查找控件
        var target = null;
        
        // 方式1: 通过描述查找
        target = desc(targetDesc).findOne(2000);
        if (target) {
            toastLog("通过描述找到控件");
            return smartClick(target, {
                maxScrollAttempts: 3,
                scrollDistance: 200,
                fallbackLongClick: true,
                forceParentClick: true
            });
        }
        
        // 方式2: 通过ID查找
        target = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay").findOne(2000);
        if (target) {
            toastLog("通过ID找到控件");
            return smartClick(target, {
                maxScrollAttempts: 3,
                scrollDistance: 200,
                fallbackLongClick: true,
                forceParentClick: true
            });
        }
        
        // 方式3: 通过className和描述组合查找
        target = className("android.widget.ImageView")
                .desc(targetDesc)
                .findOne(2000);
        if (target) {
            toastLog("通过className+描述找到控件");
            return smartClick(target, {
                maxScrollAttempts: 3,
                scrollDistance: 200,
                fallbackLongClick: true,
                forceParentClick: true
            });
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

// 示例1: 直接使用智能点击（针对您提供的控件）
function example1() {
    toastLog("=== 示例1: 直接智能点击 ===");
    
    var target = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay")
                 .findOne(3000);
    
    if (target) {
        var success = smartClick(target, {
            maxScrollAttempts: 3,
            scrollDistance: 200,
            fallbackLongClick: true,
            forceParentClick: true,
            clickDelay: 200
        });
        
        if (success) {
            toastLog("点击成功！");
        } else {
            toastLog("点击失败，请检查控件");
        }
    } else {
        toastLog("未找到目标控件");
    }
}

// 示例2: 使用专用函数（腾讯混元专用）
function example2() {
    toastLog("=== 示例2: 腾讯混元专用点击 ===");
    
    var success = clickHunyuanButton("切换成语音输入");
    if (success) {
        toastLog("成功点击语音输入按钮");
    } else {
        toastLog("点击语音输入按钮失败");
    }
}

// 示例3: 遍历查找并点击所有匹配的控件
function example3() {
    toastLog("=== 示例3: 批量查找并点击 ===");
    
    var targets = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay")
                  .find();
    
    if (targets && targets.length > 0) {
        toastLog("找到 " + targets.length + " 个匹配控件");
        
        for (var i = 0; i < targets.length; i++) {
            toastLog("尝试点击第 " + (i + 1) + " 个控件");
            var success = smartClick(targets[i], {
                fallbackLongClick: true,
                forceParentClick: true
            });
            
            if (success) {
                toastLog("第 " + (i + 1) + " 个控件点击成功");
                return true;
            }
        }
    } else {
        toastLog("未找到任何匹配控件");
    }
    
    return false;
}

// ============================================
// 主执行流程 - 取消注释执行对应示例
// ============================================

// 运行示例1
// example1();

// 或运行示例2
// example2();

// 或运行示例3
// example3();

// 保持脚本运行
// toastLog("脚本执行完毕，5秒后退出");
// sleep(5000);

module.exports = {
    // Autojs-图色-通用滑块识别过验证
    // https://www.wuyunai.com/482.html
    smartClick,
    clickHunyuanButton,
};

// ============================================
// 可调参数区域
// ============================================
/* 
// 1. 点击策略参数
var config = {
    maxScrollAttempts: 5,        // 最大滚动尝试次数
    scrollDistance: 200,         // 滚动距离（像素）
    fallbackLongClick: true,     // 是否启用长按备选
    forceParentClick: true,      // 是否尝试点击父控件
    clickDelay: 200              // 点击后延迟（毫秒）
};

// 2. 控件查找参数
var FIND_TIMEOUT = 3000;         // 查找超时时间（毫秒）
var SCROLL_INTERVAL = 800;       // 滚动后等待时间（毫秒）

// 3. 坐标调整
var CLICK_OFFSET_X = 0;          // X轴偏移量（像素）
var CLICK_OFFSET_Y = 0;          // Y轴偏移量（像素）

// 4. 手势参数
var GESTURE_DURATION = 100;      // 手势持续时间（毫秒）
var LONG_PRESS_DURATION = 800;   // 长按持续时间（毫秒）
 */