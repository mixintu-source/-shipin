/**
 * main.js - 双向通信
 */

// ========== 创建两个存储通道 ==========
var TO_CHILD = storages.create("to_child");
var FROM_CHILD = storages.create("from_child");

// 初始化
TO_CHILD.put("messages", []);
FROM_CHILD.put("messages", []);

// ========== 主脚本发送消息到子脚本 ==========
function sendToChild(msg) {
    var messages = TO_CHILD.get("messages", []);
    messages.push(msg);
    TO_CHILD.put("messages", messages);
}

// ========== 主脚本接收子脚本消息 ==========
setInterval(function() {
    var messages = FROM_CHILD.get("messages", []);
    if (messages.length > 0) {
        var msg = messages.shift();
        FROM_CHILD.put("messages", messages);
        console.log("[主脚本] 收到子脚本消息:", msg);
        
        // 回复消息
        if (msg === "ping") {
            sendToChild("pong");
            console.log("[主脚本] 回复: pong");
        }
    }
}, 300);

// ========== 启动子脚本 ==========
var childScript = `
    // ===== 子脚本代码 =====
    var TO_CHILD = storages.create("to_child");
    var FROM_CHILD = storages.create("from_child");
    
    // 发送消息到主脚本
    function sendToMain(msg) {
        var messages = FROM_CHILD.get("messages", []);
        messages.push(msg);
        FROM_CHILD.put("messages", messages);
    }
    
    // 接收主脚本消息
    function receiveFromMain() {
        var messages = TO_CHILD.get("messages", []);
        if (messages.length > 0) {
            var msg = messages.shift();
            TO_CHILD.put("messages", messages);
            return msg;
        }
        return null;
    }
    
    // ===== 子脚本逻辑 =====
    console.log("[子脚本] 开始执行");
    
    // 发送 ping
    sendToMain("ping");
    console.log("[子脚本] 发送: ping");
    
    // 等待回复
    for (var i = 0; i < 20; i++) {
        var reply = receiveFromMain();
        if (reply) {
            console.log("[子脚本] 收到回复:", reply);
            break;
        }
        sleep(300);
    }
    
    // 发送完成消息
    sendToMain("done");
    console.log("[子脚本] 发送: done");
    
    console.log("[子脚本] 执行完成");
`;

engines.execScript("child.js", childScript);

console.log("[主脚本] 等待子脚本消息...");

// 保持运行
setInterval(function() {}, 1000);