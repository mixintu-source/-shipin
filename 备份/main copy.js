/**
 * 多个脚本排队运行（存储驱动版）
 * 兼容 Auto.js Pro 第一代 v8 (Rhino) 引擎
 */
// "ui";
let result = "";
// 创建悬浮窗
let floatWindow = floaty.window(
    <vertical bg="#adb5bd" w="32dp" padding="3">
        <text id="focus" w="*" h="30dp" gravity="center" textSize="20dp">
            焦
        </text>
        <View bg="#000000" h="1px"></View>
        <text id="translate" w="*" h="30dp" gravity="center" textSize="20dp">
            译
        </text>
        <View bg="#000000" h="1px"></View>
        <text id="exit" w="*" h="30dp" gravity="center" textSize="20dp">
            退
        </text>
    </vertical>
);

// 焦点状态（默认为获得焦点）
let focus = true;
// 初次显示时让悬浮窗获得焦点
ui.post(function () {
    floatWindow.requestFocus();
    setTimeout(() => {
        // getClip();
        // let content = getClip();
        // console.log("剪贴板:", content);
        floatWindow.disableFocus();
        focus = false;
    }, 600);
});
sleep(1000);


// ---------- 按钮事件 ----------
// 1. 焦点切换按钮
floatWindow.focus.click(() => {
    focus = !focus;
    if (focus) {
        floatWindow.requestFocus();
        floatWindow.focus.attr("textColor", "#ffffff");
    } else {
        floatWindow.disableFocus();      // 假设存在该方法
        floatWindow.focus.attr("textColor", "#000000");
    }
});

// 2. 翻译按钮（主动触发）
floatWindow.translate.click(() => {
    // 读取剪贴板
    var clip = getClip();
    if (!clip || clip.trim() === "") {
        toast("剪贴板为空");
        return;
    }
    result = clip;
    console.log("剪贴板内容:", clip.length);
    if (LEN >= clip.length) {
        AGAIN = true;
    } else {
        AGAIN = false;
    }

    // 执行翻译（需实现 translate 和 showInfo）
    // let info = translate(clip);
    // showInfo(info);
    // 示例：直接显示 toast
    // console.log("翻译内容: " + clip);
});

// 3. 退出按钮
floatWindow.exit.click(() => {
    floatWindow.close();   // 只关闭悬浮窗
    engines.myEngine().forceStop();
});


// ==================== 可调参数 ====================
var SCRIPT_PATHS = [
    './article.js',
    // './2.js',
    // './3.js'
];

// ==================== 初始化队列 ====================
var STORAGE_NAME = 'scriptQueue';
var KEY_PATHS = 'paths';
var KEY_INDEX = 'index';

function initQueue() {
    var storage = storages.create(STORAGE_NAME);
    storage.put(KEY_PATHS, SCRIPT_PATHS.slice(0));
    storage.put(KEY_INDEX, 0);
    return storage;
}

// ==================== 退出回调模板 ====================
function getExitTemplate() {
    // 注意：这个函数返回的字符串中不能包含函数调用自身，所以使用字符串拼接
    return [
        '// === 自动注入的退出回调 ===',
        'events.on("exit", function() {',
        '    var storage = storages.create("' + STORAGE_NAME + '");',
        '    var paths = storage.get("' + KEY_PATHS + '", []);',
        '    var index = storage.get("' + KEY_INDEX + '", 0);',
        '    if (index >= paths.length) {',
        '        console.log("[子脚本] 全部完成");',
        '        storage.remove("' + KEY_PATHS + '");',
        '        storage.remove("' + KEY_INDEX + '");',
        '        return;',
        '    }',
        '    var nextPath = paths[index];',
        '    storage.put("' + KEY_INDEX + '", index + 1);',
        '    console.log("[子脚本] 启动: " + nextPath);',
        '    try {',
        '        var content = files.read(nextPath);',
        '        if (!content) {',
        '            console.error("[子脚本] 读取失败，跳过: " + nextPath);',
        '            events.emit("exit");',
        '            return;',
        '        }',
        '        // 获取模板（从存储中读取）',
        '        var template = storage.get("exit_template", "");',
        '        var fullContent = content + "\\n" + template;',
        '        engines.execScript(nextPath, fullContent);',
        '    } catch (e) {',
        '        console.error("[子脚本] 启动异常: " + e.message);',
        '        events.emit("exit");',
        '    }',
        '});'
    ].join('\n');
}

// ==================== 启动第一个脚本 ====================
function startQueue() {
    var storage = storages.create(STORAGE_NAME);
    var paths = storage.get(KEY_PATHS, []);
    if (paths.length === 0) {
        console.log("[ScriptQueue] 队列为空");
        return;
    }
    // 存储退出模板
    var template = getExitTemplate();
    storage.put("exit_template", template);

    var firstPath = paths[0];
    var content = files.read(firstPath);
    if (!content) {
        console.error("[ScriptQueue] 读取第一个脚本失败: " + firstPath);
        return;
    }
    var fullContent = content + "\n" + template;
    engines.execScript(firstPath, fullContent);
    // 更新索引为1
    storage.put(KEY_INDEX, 1);
    console.log("[ScriptQueue] 已启动第一个脚本: " + firstPath);
}

// ==================== 主流程 ====================
try {
    initQueue();
    startQueue();
} catch (e) {
    console.error("[ScriptQueue] 启动失败: " + e.message);
    toast("启动失败，请查看日志");
}

// ==================== 保持运行 ====================
setInterval(function () { }, 1000);
console.log("[ScriptQueue] 主脚本保持运行中...");

