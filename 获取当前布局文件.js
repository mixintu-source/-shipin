/**
 * 获取当前布局并导出为 JSON 文件（基于 auto.rootInActiveWindow）
 * 兼容：Auto.js Pro 第一代 v8（Rhino 引擎）
 */

"auto";

// ==================== 可调参数区 ====================
// var OUTPUT_FILE = "/sdcard/current_layout.json";   // 输出 JSON 文件路径
var OUTPUT_FILE = "/storage/emulated/0/脚本/current_layout.json";   // 输出 JSON 文件路径
var PRETTY_PRINT = true;                           // 是否格式化 JSON（缩进 2 空格）
var MAX_DEPTH = 50;                                // 最大遍历深度（防止过深）
var INCLUDE_BOUNDS = true;                         // 是否包含 bounds 信息
var INCLUDE_POSITION = true;                       // 是否包含中心点坐标（centerX/centerY）
var INCLUDE_CHILDREN = true;                       // 是否包含子节点（若为 false 则只输出自身属性）
var TIMEOUT = 5000;                                // 等待根节点超时时间（毫秒）

var classNameList = [];
var resourceIdList = []
var packageNamelist = [];
// ==================== 辅助函数 ====================

/**
 * 确保输出目录存在
 * @param {string} filePath 文件路径
 * @return {boolean}
 */
function ensureDir(filePath) {
    var dir = filePath.substring(0, filePath.lastIndexOf("/"));
    if (!files.exists(dir)) {
        files.createWithDirs(dir);
    }
    return files.exists(dir);
}

/**
 * 将 bounds 对象序列化为可读对象
 * @param {Rect} bounds
 * @return {Object|null}
 */
function serializeBounds(bounds) {
    if (!bounds) return null;
    return {
        left: bounds.left,
        top: bounds.top,
        right: bounds.right,
        bottom: bounds.bottom,
        width: bounds.right - bounds.left,
        height: bounds.bottom - bounds.top
    };
}

/**
 * 递归遍历控件节点，构建 JSON 对象
 * @param {UiObject} node 当前节点
 * @param {number} depth 当前深度
 * @return {Object|null}
 */
function nodeToJson(node, depth) {
    if (!node) return null;
    if (depth > MAX_DEPTH) {
        return { truncated: true, message: "达到最大深度 " + MAX_DEPTH };
    }

    var obj = {};

    // 基本属性
    obj.className = node.className() || "";
    obj.packageName = node.packageName() || "";
    obj.text = node.text() || "";
    obj.desc = node.desc() || "";
    obj.resourceId = node.id() || "";

    // var classNameList = [];
    // var resourceIdList = []
    // var packageNamelist = [];

    classNameList.push({
        className:node.className() || "",
        packageName:node.packageName() || "",
        resourceId:node.id() || "",
    })
/* 
    // 交互状态（直接存储布尔值）
    obj.clickable = node.clickable();
    obj.longClickable = node.longClickable();
    obj.scrollable = node.scrollable();
    obj.enabled = node.enabled();
    obj.focusable = node.focusable();
    obj.focused = node.focused();
    obj.selected = node.selected();
    obj.checkable = node.checkable();
    if (obj.checkable) {
        obj.checked = node.checked();
    }

    // 坐标信息
    if (INCLUDE_BOUNDS) {
        var bounds = node.bounds();
        if (bounds) {
            obj.bounds = serializeBounds(bounds);
            if (INCLUDE_POSITION && obj.bounds) {
                obj.centerX = (obj.bounds.left + obj.bounds.right) / 2;
                obj.centerY = (obj.bounds.top + obj.bounds.bottom) / 2;
            }
        }
    }
 */
    // 子节点处理
    if (INCLUDE_CHILDREN) {
        var childCount = node.childCount();
        if (childCount > 0) {
            obj.children = [];
            for (var i = 0; i < childCount; i++) {
                var child = node.child(i);
                if (child) {
                    var childObj = nodeToJson(child, depth + 1);
                    if (childObj) {
                        obj.children.push(childObj);
                    }
                }
            }
        }
    }

    return obj;
}

/**
 * 等待根节点出现（带超时）
 * @return {UiObject|null}
 */
function waitForRoot() {
    var startTime = new Date().getTime();
    while (new Date().getTime() - startTime < TIMEOUT) {
        var root = auto.rootInActiveWindow;
        if (root) return root;
        sleep(200);
    }
    return null;
}

// ==================== 主函数 ====================
function main() {
    // 1. 检查无障碍服务
    if (!auto.service) {
        toastLog("无障碍服务未启用，请先开启");
        auto.waitFor();
    }
    toastLog("无障碍服务已就绪");

    // 2. 获取根控件节点
    toastLog("正在获取根控件...");
    sleep(1500)
    var root = waitForRoot();
    if (!root) {
        toastLog("获取根控件失败，请确保当前页面已稳定且无障碍服务正常");
        return false;
    }
    toastLog("已获取根控件，开始遍历...");
    sleep(1500)

    // 3. 构建 JSON 对象
    var startTime = new Date().getTime();
    var layoutObj = {
        version: "1.0",
        timestamp: new Date().toLocaleString(),
        package: root.packageName() || "",
        maxDepth: MAX_DEPTH,
        node: nodeToJson(root, 1)
    };
    var elapsed = new Date().getTime() - startTime;
    toastLog("遍历完成，耗时 " + elapsed + " ms");

    // 4. 序列化为 JSON 字符串
    var jsonStr;
    if (PRETTY_PRINT) {
        jsonStr = JSON.stringify(layoutObj, null, 2);
    } else {
        jsonStr = JSON.stringify(layoutObj);
    }
    
    // console.log(jsonStr);
    console.log(classNameList);
    // 5. 保存到文件
    if (!ensureDir(OUTPUT_FILE)) {
        toastLog("无法创建目录，请检查存储权限");
        return false;
    }
    try {
        files.write(OUTPUT_FILE, jsonStr);
        var msg = "布局 JSON 已保存至：" + OUTPUT_FILE + "\n文件大小：" + jsonStr.length + " 字符";
        toastLog(msg);
        log(msg);
        // 可选：弹出提示框
        dialogs.alert("导出成功", msg);
        return true;
    } catch (e) {
        toastLog("写入文件失败：" + e.message);
        return false;
    }
}

// 执行主函数
main();