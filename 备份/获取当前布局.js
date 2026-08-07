
var MAX_DEPTH = 50;                                // 最大遍历深度（防止过深）


/**
 * 等待根节点出现（带超时）
 * @return {UiObject|null}
 */
function waitForRoot() {
    var startTime = new Date().getTime();
    // 等待根节点超时时间（毫秒）
    while (new Date().getTime() - startTime < 5000) {
        var root = auto.rootInActiveWindow;
        if (root) return root;
        sleep(200);
    }
    return null;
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

    var items = {
        className:node.className() || "",
        // packageName:node.packageName() || "",
        text:node.text() || "",
        id:node.id() || "",
    };
    // console.log()

    var childCount = node.childCount();
    if (childCount > 0) {
        items.children = [];
        for (var i = 0; i < childCount; i++) {
            var child = node.child(i);
            // console.log("child: ",child)
            if (child) {
                var childObj = nodeToJson(child, depth + 1);
                if (childObj) {
                    items.children.push(childObj);
                }
            }
        }
    }
    return items;
}

var root = waitForRoot();
// 包名
root.packageName()

var layoutObj = {
    node: nodeToJson(root, 1)

}
jsonStr = JSON.stringify(layoutObj, null, 2);

console.log(jsonStr)
console.log()