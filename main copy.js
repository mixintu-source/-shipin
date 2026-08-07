/**
 * main.js - 使用 engines.execScript 的完整方案
 */
var STORAGE_NAME = 'scriptQueue';
var KEY_PATHS = 'paths';
var KEY_INDEX = 'index';

// ========== 1. 创建悬浮窗 ==========
var floatWindow = floaty.window(
    <vertical bg="#adb5bd" w="32dp" padding="3">
        <text id="focus" w="*" h="30dp" gravity="center" textSize="20dp">焦</text>
        <View bg="#000000" h="1px"></View>
        <text id="translate" w="*" h="30dp" gravity="center" textSize="20dp">译</text>
        <View bg="#000000" h="1px"></View>
        <text id="exit" w="*" h="30dp" gravity="center" textSize="20dp">退</text>
    </vertical>
);

console.log("[主脚本] 悬浮窗创建成功");

// ========== 2. 消息队列系统 ==========
var MESSAGE_STORAGE = "float_window_messages";
var messageStorage = storages.create(MESSAGE_STORAGE);
messageStorage.put("messages", []);

// 主脚本轮询处理消息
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
                                // console.log("[子脚本] " + msg.text);
                                if (floatWindow && floatWindow.focus && floatWindow.translate) {
                                    floatWindow.focus.click();  // 切换一次焦点
                                    // 如果需要延迟再点译，可以用 setTimeout
                                    setTimeout(function () {
                                        floatWindow.translate.click(); // 读取并翻译
                                        floatWindow.focus.click();  // 切换一次焦点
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

floatWindow.translate.click(function () {
    var clip = getClip();
    if (!clip || clip.trim() === "") {
        toast("剪贴板为空");
        return;
    }
    clip = clip.replace(/`/g, '');
    // str.replace(/['"`]/g, '');

    // console.log("[主脚本] 剪贴板长度:", clip.length);

    // 存储到共享数据
    var sharedStorage = storages.create("shared_data");
    sharedStorage.put("clipboard", clip);
    sharedStorage.put("clipboard_time", Date.now());

    // 触发事件
    var eventStorage = storages.create("translate_events");
    eventStorage.put("triggered", true);
    eventStorage.put("content", clip);

    toast("已读取剪贴板");
    updateWindowText("📋");
    setTimeout(function () {
        updateWindowText("译");
    }, 1500);
});

floatWindow.exit.click(function () {
    try {
        floatWindow.close();
    } catch (e) { }
    engines.myEngine().forceStop();
});

// ========== 5. 窗口操作辅助函数 ==========
function updateWindowText(text) {
    ui.post(function () {
        if (floatWindow.translate) {
            floatWindow.translate.attr("text", text);
        }
    });
}

// ========== 6. 生成子脚本辅助代码 ==========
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
        '        if (eventStorage.get("triggered", false)) {',
        '            var content = eventStorage.get("content", "");',
        '            eventStorage.put("triggered", false);',
        '            return content;',
        '        }',
        '        sleep(500);',
        '    }',
        '    return null;',
        '}',
        ''
    ].join('\n');
}



function getExitTemplate() {
    return [
        '',
        '// ===== 退出回调 =====',
        'events.on("exit", function() {',
        '    updateWindow("✅");',
        '    // 继续队列',
        '    var storage = storages.create("' + STORAGE_NAME + '");',
        '    var paths = storage.get("' + KEY_PATHS + '", []);',
        '    var index = storage.get("' + KEY_INDEX + '", 0);',
        '    if (index >= paths.length) {',
        '        childLog("全部完成");',
        '        storage.remove("' + KEY_PATHS + '");',
        '        storage.remove("' + KEY_INDEX + '");',
        '        updateWindow("译");',
        '        return;',
        '    }',
        '    var nextPath = paths[index];',
        '    storage.put("' + KEY_INDEX + '", index + 1);',
        '    try {',
        '        var content = files.read(nextPath);',
        '        var helpers = ' + JSON.stringify(getChildHelpers()) + ';',
        '        var template = storage.get("exit_template", "");',
        '        var fullContent = helpers + content + "\\n" + template;',
        '        engines.execScript(nextPath, fullContent);',
        '    } catch (e) {',
        '        childLog("启动失败: " + e.message);',
        '    }',
        '});'
    ].join('\n');
}

// ========== 队列管理 ==========
var SCRIPT_PATHS = [
    './article.js',
    './translate.js',
    './tzeditor.js'
];

function startQueue() {
    var storage = storages.create(STORAGE_NAME);
    storage.clear();
    sleep(400);
    storage.put(KEY_PATHS, SCRIPT_PATHS);
    storage.put(KEY_INDEX, 0);
    storage.put("exit_template", getExitTemplate());

    var firstPath = SCRIPT_PATHS[0];
    var content = files.read(firstPath);
    var helpers = getChildHelpers();
    var template = getExitTemplate();
    var fullContent = helpers + content + "\n" + template;

    engines.execScript(firstPath, fullContent);
    storage.put(KEY_INDEX, 1);
    console.log("[主脚本] 启动:", firstPath);
}
startMessageProcessor();
console.log("[主脚本] 消息处理器已启动");
sleep(888);
startQueue();

// ========== 8. 保持运行 ==========
console.log("[主脚本] 运行中...");
setInterval(function () { }, 1000);