/**
 * FloatWindowManager.js - 使用全局存储的单例
 */
"ui";

// ========== 检查全局是否已有实例 ==========
if (!global.__FloatWindowManager) {
    console.log("[FloatWindow] 首次加载，创建单例");
    
    // ========== 私有变量 ==========
    var floatWindow = null;
    var focus = true;
    var listeners = [];
    var isInitialized = false;
    
    var CONFIG = {
        WINDOW_WIDTH: '32dp',
        BG_COLOR: '#adb5bd',
        PADDING: '3',
        BUTTON_HEIGHT: '30dp',
        TEXT_SIZE: '20dp'
    };
    
    // ========== 创建悬浮窗UI ==========
    function createFloatWindow() {
        if (floatWindow !== null) {
            return floatWindow;
        }
        
        try {
            floatWindow = floaty.window(
                <vertical bg={CONFIG.BG_COLOR} w={CONFIG.WINDOW_WIDTH} padding={CONFIG.PADDING}>
                    <text id="focus" w="*" h={CONFIG.BUTTON_HEIGHT} gravity="center" textSize={CONFIG.TEXT_SIZE}>
                        焦
                    </text>
                    <View bg="#000000" h="1px"></View>
                    <text id="translate" w="*" h={CONFIG.BUTTON_HEIGHT} gravity="center" textSize={CONFIG.TEXT_SIZE}>
                        译
                    </text>
                    <View bg="#000000" h="1px"></View>
                    <text id="exit" w="*" h={CONFIG.BUTTON_HEIGHT} gravity="center" textSize={CONFIG.TEXT_SIZE}>
                        退
                    </text>
                </vertical>
            );
            
            bindEvents();
            initFocus();
            
            console.log("[FloatWindow] 悬浮窗创建成功");
            return floatWindow;
            
        } catch (e) {
            console.error("[FloatWindow] 创建悬浮窗失败: " + e.message);
            return null;
        }
    }
    
    // ========== 初始化焦点 ==========
    function initFocus() {
        ui.post(function() {
            if (floatWindow) {
                floatWindow.requestFocus();
                setTimeout(function() {
                    try {
                        floatWindow.disableFocus();
                        focus = false;
                    } catch (e) {}
                }, 600);
            }
        });
    }
    
    // ========== 绑定事件 ==========
    function bindEvents() {
        if (!floatWindow) return;
        
        floatWindow.focus.click(function() {
            focus = !focus;
            if (focus) {
                try {
                    floatWindow.requestFocus();
                    floatWindow.focus.attr("textColor", "#ffffff");
                } catch (e) {}
            } else {
                try {
                    floatWindow.disableFocus();
                    floatWindow.focus.attr("textColor", "#000000");
                } catch (e) {}
            }
        });
        
        floatWindow.translate.click(function() {
            var clip = getClip();
            if (!clip || clip.trim() === "") {
                toast("剪贴板为空");
                return;
            }
            
            console.log("[FloatWindow] 剪贴板内容长度: " + clip.length);
            triggerListeners('translate', {
                content: clip,
                length: clip.length
            });
        });
        
        floatWindow.exit.click(function() {
            if (floatWindow) {
                try {
                    floatWindow.close();
                    floatWindow = null;
                } catch (e) {}
            }
            engines.myEngine().forceStop();
        });
    }
    
    // ========== 事件监听系统 ==========
    function triggerListeners(event, data) {
        for (var i = 0; i < listeners.length; i++) {
            try {
                if (listeners[i].event === event) {
                    listeners[i].callback(data);
                }
            } catch (e) {
                console.error("[FloatWindow] 监听器执行失败: " + e.message);
            }
        }
    }
    
    // ========== 公共接口 ==========
    global.__FloatWindowManager = {
        // 获取悬浮窗对象
        getWindow: function() {
            if (!floatWindow) {
                createFloatWindow();
            }
            return floatWindow;
        },
        
        // 更新翻译按钮文本
        updateTranslateText: function(text) {
            if (floatWindow && floatWindow.translate) {
                ui.post(function() {
                    try {
                        floatWindow.translate.attr("text", text);
                    } catch (e) {
                        console.error("[FloatWindow] 更新文本失败: " + e.message);
                    }
                });
                return true;
            }
            return false;
        },
        
        // 更新焦点按钮文本
        updateFocusText: function(text) {
            if (floatWindow && floatWindow.focus) {
                ui.post(function() {
                    try {
                        floatWindow.focus.attr("text", text);
                    } catch (e) {
                        console.error("[FloatWindow] 更新文本失败: " + e.message);
                    }
                });
                return true;
            }
            return false;
        },
        getClipContent: function (text) {
            if (floatWindow && floatWindow.focus && floatWindow.translate) {
                ui.post(function () { // 获取剪贴板内容
                    floatWindow.focus.click();  // 切换一次焦点
                    // 如果需要延迟再点译，可以用 setTimeout
                    setTimeout(function () {
                        floatWindow.translate.click(); // 读取并翻译
                        floatWindow.focus.click();  // 切换一次焦点
                    }, 100);
                });

            }
            return false;
        },
        // 显示Toast
        showToast: function(message) {
            ui.post(function() {
                toast(message);
            });
        },
        
        // 关闭悬浮窗
        close: function() {
            if (floatWindow) {
                try {
                    floatWindow.close();
                    floatWindow = null;
                    console.log("[FloatWindow] 悬浮窗已关闭");
                } catch (e) {
                    console.error("[FloatWindow] 关闭悬浮窗失败: " + e.message);
                }
            }
        },
        
        // 检查是否可见
        isVisible: function() {
            return floatWindow !== null;
        },
        
        // 注册事件监听
        on: function(event, callback) {
            if (typeof callback === 'function') {
                listeners.push({
                    event: event,
                    callback: callback
                });
                console.log("[FloatWindow] 注册监听器: " + event);
            }
        },
        
        // 移除事件监听
        off: function(event, callback) {
            for (var i = listeners.length - 1; i >= 0; i--) {
                if (listeners[i].event === event && listeners[i].callback === callback) {
                    listeners.splice(i, 1);
                }
            }
        },
        
        // 获取配置
        getConfig: function() {
            return CONFIG;
        },
        
        /**
         * 更新配置（需要重新创建窗口）
         */
        setConfig: function (newConfig) {
            for (var key in newConfig) {
                if (CONFIG.hasOwnProperty(key)) {
                    CONFIG[key] = newConfig[key];
                }
            }
            // 如果窗口已创建，重新创建
            if (floatWindow) {
                this.close();
                createFloatWindow();
            }
        },
        // 获取实例ID（用于调试）
        getInstanceId: function() {
            return "singleton_" + Date.now();
        }
    };
    
    // 创建悬浮窗
    global.__FloatWindowManager.getWindow();
    
} else {
    console.log("[FloatWindow] 使用已存在的单例");
}

// ========== 导出全局单例 ==========
module.exports = global.__FloatWindowManager;