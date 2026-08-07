/**
 * main.js - 完全修复退出问题
 */
var STORAGE_NAME = 'scriptQueue';
var KEY_PATHS = 'paths';
var KEY_INDEX = 'index';

// ========== 全局控制变量 ==========
var isRunning = false;
var isPaused = false;
var currentEngine = null;
var scriptTimer = null;
var isStarting = false;
var isExiting = false;
var currentScriptPath = "";

// ========== 1. 创建悬浮窗 ==========
var floatWindow = floaty.window(
    <vertical bg="#adb5bd" w="48dp" padding="3">
        <text id="focus" w="*" h="26dp" gravity="center" textSize="16dp">焦</text>
        <View bg="#000000" h="1px"></View>
        <text id="translate" w="*" h="26dp" gravity="center" textSize="16dp">译</text>
        <View bg="#000000" h="1px"></View>
        <text id="startBtn" w="*" h="26dp" gravity="center" textSize="16dp" textColor="#00ff00">▶</text>
        <View bg="#000000" h="1px"></View>
        <text id="stopBtn" w="*" h="26dp" gravity="center" textSize="16dp" textColor="#ff4444">⏹</text>
        <View bg="#000000" h="1px"></View>
        <text id="exit" w="*" h="26dp" gravity="center" textSize="16dp">退</text>
    </vertical>
);

console.log("[主脚本] 悬浮窗创建成功");

// ========== 2. 消息队列系统 ==========
var MESSAGE_STORAGE = "float_window_messages";
var messageStorage = storages.create(MESSAGE_STORAGE);
messageStorage.put("messages", []);

function startMessageProcessor() {
    setInterval(function () {
        try {
            var messages = messageStorage.get("messages", []);
            if (messages.length > 0) {
                var msg = messages.shift();
                messageStorage.put("messages", messages);

                ui.post(function () {
                    try {
                        switch (msg.action) {
                            case "updateTranslate":
                                if (floatWindow.translate) {
                                    floatWindow.translate.attr("text", msg.text);
                                }
                                break;
                            case "updateFocus":
                                if (floatWindow.focus) {
                                    floatWindow.focus.attr("text", msg.text);
                                }
                                break;
                            case "showToast":
                                toast(msg.text);
                                break;
                            case "log":
                                console.log("[子脚本] " + msg.text);
                                break;
                            case "clip":
                                if (floatWindow && floatWindow.focus && floatWindow.translate) {
                                    floatWindow.focus.click();
                                    setTimeout(function () {
                                        floatWindow.translate.click();
                                        floatWindow.focus.click();
                                    }, 100);
                                }
                                break;
                            default:
                                console.log("[消息] 未知操作:", msg.action);
                        }
                    } catch (e) {
                        console.error("[消息处理错误]", e.message);
                    }
                });
            }
        } catch (e) {
            // 保持轮询
        }
    }, 200);
}

// ========== 3. 窗口焦点初始化 ==========
var focus = true;
ui.post(function () {
    floatWindow.requestFocus();
    setTimeout(function () {
        try {
            floatWindow.disableFocus();
            focus = false;
        } catch (e) { }
    }, 600);
});

// ========== 4. 按钮事件 ==========

// 4.1 焦点切换
floatWindow.focus.click(function () {
    focus = !focus;
    if (focus) {
        try {
            floatWindow.requestFocus();
            floatWindow.focus.attr("textColor", "#ffffff");
        } catch (e) { }
    } else {
        try {
            floatWindow.disableFocus();
            floatWindow.focus.attr("textColor", "#000000");
        } catch (e) { }
    }
});

// 4.2 翻译按钮
floatWindow.translate.click(function () {
    var clip = getClip();
    if (!clip || clip.trim() === "") {
        toast("剪贴板为空");
        return;
    }
    clip = clip.replace(/`/g, '');

    var sharedStorage = storages.create("shared_data");
    sharedStorage.put("clipboard", clip);
    sharedStorage.put("clipboard_time", Date.now());

    var eventStorage = storages.create("translate_events");
    eventStorage.put("triggered", true);
    eventStorage.put("content", clip);

    toast("已读取剪贴板");
    updateWindowText("📋");
    setTimeout(function () {
        updateWindowText("译");
    }, 1500);
});

// 4.3 启动按钮
floatWindow.startBtn.click(function () {
    if (isExiting) return;

    setTimeout(function () {
        if (isStarting) {
            toast("正在启动中，请稍候...");
            return;
        }

        if (isRunning) {
            toast("重新启动脚本");
            stopAllScripts();
            setTimeout(function () {
                startAllScripts();
            }, 500);
        } else {
            toast("启动脚本");
            startAllScripts();
        }
    }, 100);
});

// 4.4 停止按钮
floatWindow.stopBtn.click(function () {
    if (isExiting) return;

    setTimeout(function () {
        if (isRunning) {
            if (isPaused) {
                isPaused = false;
                ui.post(function () {
                    floatWindow.stopBtn.attr("text", "⏹");
                    floatWindow.stopBtn.attr("textColor", "#ff4444");
                });
                toast("恢复运行");
                resumeAllScripts();
            } else {
                isPaused = true;
                ui.post(function () {
                    floatWindow.stopBtn.attr("text", "▶");
                    floatWindow.stopBtn.attr("textColor", "#ffaa00");
                });
                toast("暂停运行");
                pauseAllScripts();
            }
        } else {
            toast("没有正在运行的脚本");
        }
    }, 100);
});

// 4.5 退出按钮 - 完全在非UI线程执行
floatWindow.exit.click(function () {
    if (isExiting) return;
    isExiting = true;

    // 禁用所有按钮（UI操作）
    ui.post(function () {
        floatWindow.startBtn.attr("enabled", false);
        floatWindow.stopBtn.attr("enabled", false);
        floatWindow.translate.attr("enabled", false);
        floatWindow.exit.attr("text", "⏳");
    });

    // 使用 setTimeout 在非UI线程执行退出逻辑
    setTimeout(function () {
        // 在新线程中执行退出
        threads.start(function () {
            try {
                console.log("[退出] 开始清理...");

                // 发送停止信号
                try {
                    var sharedStorage = storages.create("shared_data");
                    sharedStorage.put("stop_signal", true);
                    sharedStorage.put("pause_signal", false);
                } catch (e) {
                    console.error("[退出] 发送停止信号失败:", e.message);
                }

                // 停止所有脚本
                try {
                    stopAllScripts();
                } catch (e) {
                    console.error("[退出] 停止脚本失败:", e.message);
                }

                // 清理 storages
                try {
                    var storage = storages.create(STORAGE_NAME);
                    storage.clear();
                } catch (e) {
                    console.error("[退出] 清理队列失败:", e.message);
                }

                try {
                    var msgStorage = storages.create(MESSAGE_STORAGE);
                    msgStorage.clear();
                } catch (e) {
                    console.error("[退出] 清理消息失败:", e.message);
                }

                try {
                    var sharedStorage = storages.create("shared_data");
                    sharedStorage.clear();
                } catch (e) {
                    console.error("[退出] 清理共享数据失败:", e.message);
                }

                try {
                    var eventStorage = storages.create("translate_events");
                    eventStorage.clear();
                } catch (e) {
                    console.error("[退出] 清理事件失败:", e.message);
                }

                try {
                    var mainStorage = storages.create("main_control");
                    mainStorage.clear();
                } catch (e) {
                    console.error("[退出] 清理主控制失败:", e.message);
                }

                // 等待清理完成（使用循环而不是sleep避免阻塞）
                var waitCount = 0;
                while (waitCount < 20) {
                    waitCount++;
                    // 不执行任何操作，等待系统调度
                    // 使用 busy-wait 但让出 CPU
                    java.lang.Thread.yield();
                }

                // 关闭悬浮窗（UI操作）
                ui.post(function () {
                    try {
                        floatWindow.close();
                    } catch (e) {
                        console.error("[退出] 关闭悬浮窗失败:", e.message);
                    }
                });

                // 再等待一下让UI更新
                var waitCount2 = 0;
                while (waitCount2 < 10) {
                    waitCount2++;
                    java.lang.Thread.yield();
                }

                console.log("[退出] 清理完成，强制停止引擎");

                // 强制停止引擎
                try {
                    engines.myEngine().forceStop();
                } catch (e) {
                    console.error("[退出] 强制停止失败:", e.message);
                    // 如果 forceStop 失败，使用 exit()
                    try {
                        exit();
                    } catch (e2) {
                        console.error("[退出] exit() 也失败:", e2.message);
                    }
                }

            } catch (e) {
                console.error("[退出] 退出过程出错:", e.message);
                // 最后的备用方案
                try {
                    exit();
                } catch (e2) { }
            }
        });
    }, 200);
});

// ========== 5. 窗口操作辅助函数 ==========
function updateWindowText(text) {
    ui.post(function () {
        if (floatWindow.translate) {
            floatWindow.translate.attr("text", text);
        }
    });
}

// ========== 6. 脚本控制函数 ==========

// 停止所有脚本
function stopAllScripts() {
    isRunning = false;
    isPaused = false;
    isStarting = false;

    // 清除定时器
    if (scriptTimer) {
        try {
            clearInterval(scriptTimer);
        } catch (e) { }
        scriptTimer = null;
    }

    // 停止当前引擎
    if (currentEngine) {
        try {
            // 尝试多种停止方法
            if (typeof currentEngine.forceStop === 'function') {
                currentEngine.forceStop();
            } else if (typeof currentEngine.stop === 'function') {
                currentEngine.stop();
            } else if (typeof currentEngine.destroy === 'function') {
                currentEngine.destroy();
            } else {
                try {
                    var execution = currentEngine.getExecution();
                    if (execution && typeof execution.stop === 'function') {
                        execution.stop();
                    }
                } catch (e) { }
            }
        } catch (e) {
            console.error("停止引擎失败:", e.message);
        }
        currentEngine = null;
    }

    // 清除队列状态
    try {
        var storage = storages.create(STORAGE_NAME);
        storage.remove(KEY_PATHS);
        storage.remove(KEY_INDEX);
        storage.remove("exit_template");
        storage.clear()
    } catch (e) { }

    // 发送停止信号
    try {
        var sharedStorage = storages.create("shared_data");
        sharedStorage.clear();
        sharedStorage.put("stop_signal", true);
        sharedStorage.put("pause_signal", false);
    } catch (e) { }

    // 更新按钮状态
    ui.post(function () {
        if (floatWindow.startBtn) {
            floatWindow.startBtn.attr("text", "▶");
            floatWindow.startBtn.attr("textColor", "#00ff00");
        }
        if (floatWindow.stopBtn) {
            floatWindow.stopBtn.attr("text", "⏹");
            floatWindow.stopBtn.attr("textColor", "#ff4444");
        }
        if (floatWindow.translate) {
            floatWindow.translate.attr("text", "译");
        }
    });

    console.log("[主脚本] 所有脚本已停止");
}

// 暂停所有脚本
function pauseAllScripts() {
    try {
        var storage = storages.create("shared_data");
        storage.put("pause_signal", true);
    } catch (e) { }
    console.log("[主脚本] 已发送暂停信号");
}

// 恢复所有脚本
function resumeAllScripts() {
    try {
        var storage = storages.create("shared_data");
        storage.put("pause_signal", false);
    } catch (e) { }
    console.log("[主脚本] 已发送恢复信号");
}

// 启动所有脚本
function startAllScripts() {
    if (isStarting || isExiting) return;

    if (isRunning) {
        console.log("[主脚本] 脚本已在运行");
        return;
    }

    isStarting = true;
    isRunning = true;
    isPaused = false;

    ui.post(function () {
        floatWindow.startBtn.attr("text", "🔄");
        floatWindow.startBtn.attr("textColor", "#ffaa00");
        floatWindow.stopBtn.attr("text", "⏹");
        floatWindow.stopBtn.attr("textColor", "#ff4444");
    });

    setTimeout(function () {
        try {
            var SCRIPT_PATHS = [
                './article.js',
                './translate.js',
                './tzeditor.js'
            ];

            var storage = storages.create(STORAGE_NAME);
            storage.clear();
            storage.put(KEY_PATHS, SCRIPT_PATHS);
            storage.put(KEY_INDEX, 0);
            storage.put("exit_template", getExitTemplate());

            var sharedStorage = storages.create("shared_data");
            sharedStorage.clear();
            sharedStorage.put("pause_signal", false);
            sharedStorage.put("stop_signal", false);

            var firstPath = SCRIPT_PATHS[0];
            var content = files.read(firstPath);
            if (!content) {
                throw new Error("读取脚本失败: " + firstPath);
            }

            var helpers = getChildHelpers();
            var template = getExitTemplate();
            var fullContent = helpers + content + "\n" + template;

            currentEngine = engines.execScript(firstPath, fullContent);
            currentScriptPath = firstPath;
            storage.put(KEY_INDEX, 1);
            console.log("[主脚本] 启动:", firstPath);

            ui.post(function () {
                toast("启动: " + firstPath);
                floatWindow.startBtn.attr("text", "▶");
                floatWindow.startBtn.attr("textColor", "#00ff00");
            });

            isStarting = false;

        } catch (e) {
            console.error("[主脚本] 启动失败:", e.message);
            ui.post(function () {
                toast("启动失败: " + e.message);
                floatWindow.startBtn.attr("text", "▶");
                floatWindow.startBtn.attr("textColor", "#00ff00");
                floatWindow.stopBtn.attr("text", "⏹");
                floatWindow.stopBtn.attr("textColor", "#ff4444");
            });
            isRunning = false;
            isStarting = false;
        }
    }, 200);
}

// ========== 7. 生成子脚本辅助代码 ==========
function getChildHelpers() {
    return [
        '',
        '// ===== 子脚本辅助函数 =====',
        'var MESSAGE_STORAGE = "float_window_messages";',
        '',
        'function updateWindow(text) {',
        '    var storage = storages.create(MESSAGE_STORAGE);',
        '    var messages = storage.get("messages", []);',
        '    messages.push({action: "updateTranslate", text: text});',
        '    storage.put("messages", messages);',
        '}',
        '',
        'function getClipContent() {',
        '    var storage = storages.create(MESSAGE_STORAGE);',
        '    var messages = storage.get("messages", []);',
        '    messages.push({action: "clip", text: ""});',
        '    storage.put("messages", messages);',
        '}',
        '',
        'function updateFocus(text) {',
        '    var storage = storages.create(MESSAGE_STORAGE);',
        '    var messages = storage.get("messages", []);',
        '    messages.push({action: "updateFocus", text: text});',
        '    storage.put("messages", messages);',
        '}',
        '',
        'function showToast(msg) {',
        '    var storage = storages.create(MESSAGE_STORAGE);',
        '    var messages = storage.get("messages", []);',
        '    messages.push({action: "showToast", text: msg});',
        '    storage.put("messages", messages);',
        '}',
        '',
        'function childLog(msg) {',
        '    var storage = storages.create(MESSAGE_STORAGE);',
        '    var messages = storage.get("messages", []);',
        '    messages.push({action: "log", text: msg});',
        '    storage.put("messages", messages);',
        '}',
        '',
        'function getSharedData(key) {',
        '    var storage = storages.create("shared_data");',
        '    return storage.get(key, "");',
        '}',
        '',
        'function setSharedData(key, value) {',
        '    var storage = storages.create("shared_data");',
        '    storage.put(key, value);',
        '}',
        '',
        'function waitForClipboard(timeout) {',
        '    timeout = timeout || 10000;',
        '    var eventStorage = storages.create("translate_events");',
        '    var startTime = Date.now();',
        '    while (Date.now() - startTime < timeout) {',
        '        var sharedStorage = storages.create("shared_data");',
        '        if (sharedStorage.get("stop_signal", false)) {',
        '            childLog("收到停止信号");',
        '            return null;',
        '        }',
        '        while (sharedStorage.get("pause_signal", false)) {',
        '            childLog("暂停中...");',
        '            sleep(1000);',
        '            if (sharedStorage.get("stop_signal", false)) {',
        '                return null;',
        '            }',
        '        }',
        '        if (eventStorage.get("triggered", false)) {',
        '            var content = eventStorage.get("content", "");',
        '            eventStorage.put("triggered", false);',
        '            return content;',
        '        }',
        '        sleep(500);',
        '    }',
        '    return null;',
        '}',
        '',
        'function checkControlSignal() {',
        '    var sharedStorage = storages.create("shared_data");',
        '    if (sharedStorage.get("stop_signal", false)) {',
        '        childLog("收到停止信号");',
        '        return "stop";',
        '    }',
        '    while (sharedStorage.get("pause_signal", false)) {',
        '        childLog("暂停中...");',
        '        sleep(1000);',
        '        if (sharedStorage.get("stop_signal", false)) {',
        '            return "stop";',
        '        }',
        '    }',
        '    return "running";',
        '}',
        ''
    ].join('\n');
}

// ========== 8. 退出模板 ==========
function getExitTemplate() {
    return [
        '',
        '// ===== 退出回调 =====',
        'events.on("exit", function() {',
        '    try {',
        '        updateWindow("✅");',
        '        var sharedStorage = storages.create("shared_data");',
        '        if (sharedStorage.get("stop_signal", false)) {',
        '            childLog("收到停止信号，终止队列");',
        '            return;',
        '        }',
        '        var storage = storages.create("' + STORAGE_NAME + '");',
        '        var paths = storage.get("' + KEY_PATHS + '", []);',
        '        var index = storage.get("' + KEY_INDEX + '", 0);',
        '        if (index >= paths.length) {',
        '            childLog("全部完成");',
        '            storage.remove("' + KEY_PATHS + '");',
        '            storage.remove("' + KEY_INDEX + '");',
        '            updateWindow("译");',
        '            var mainStorage = storages.create("main_control");',
        '            mainStorage.put("queue_finished", true);',
        '            return;',
        '        }',
        '        var nextPath = paths[index];',
        '        storage.put("' + KEY_INDEX + '", index + 1);',
        '        var content = files.read(nextPath);',
        '        var helpers = ' + JSON.stringify(getChildHelpers()) + ';',
        '        var template = storage.get("exit_template", "");',
        '        var fullContent = helpers + content + "\\n" + template;',
        '        engines.execScript(nextPath, fullContent);',
        '    } catch (e) {',
        '        console.error("[退出回调错误]", e.message);',
        '    }',
        '});'
    ].join('\n');
}

// ========== 9. 监控队列完成状态 ==========
function monitorQueueStatus() {
    setInterval(function () {
        if (isExiting) return;

        try {
            var mainStorage = storages.create("main_control");
            if (mainStorage.get("queue_finished", false)) {
                mainStorage.put("queue_finished", false);
                if (isRunning) {
                    isRunning = false;
                    isStarting = false;
                    ui.post(function () {
                        floatWindow.startBtn.attr("text", "▶");
                        floatWindow.startBtn.attr("textColor", "#00ff00");
                        floatWindow.stopBtn.attr("text", "⏹");
                        floatWindow.stopBtn.attr("textColor", "#ff4444");
                    });
                    toast("所有脚本执行完成");
                    console.log("[主脚本] 队列执行完成");
                }
            }
        } catch (e) {
            // 忽略错误
        }
    }, 1000);
}

// ========== 10. 启动系统 ==========
startMessageProcessor();
console.log("[主脚本] 消息处理器已启动");

monitorQueueStatus();
console.log("[主脚本] 队列监控已启动");

console.log("[主脚本] 运行中...");
console.log("[主脚本] 点击 ▶ 启动脚本，点击 ⏹ 暂停/恢复");

// ========== 11. 注册退出清理 ==========
events.on("exit", function () {
    if (isExiting) return;
    isExiting = true;

    try {
        var sharedStorage = storages.create("shared_data");
        sharedStorage.put("stop_signal", true);
        sharedStorage.put("pause_signal", false);
    } catch (e) { }

    try {
        stopAllScripts();
    } catch (e) { }

    try {
        var storage = storages.create(STORAGE_NAME);
        storage.clear();
    } catch (e) { }

    try {
        var sharedStorage = storages.create("shared_data");
        sharedStorage.clear();
    } catch (e) { }

    try {
        var msgStorage = storages.create(MESSAGE_STORAGE);
        msgStorage.clear();
    } catch (e) { }
});

// 保持运行
setInterval(function () { }, 1000);