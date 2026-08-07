// var tv_title = id("com.baidu.tzeditor:id/tv_tab_title").text("背景");
// console.log(tv_title)
// console.log(tv_title.findOne(2000))


// ============================================
// bezier.js
// 基于 bezier.js 的多指手势示例库
// 兼容 Auto.js Pro v8 (Rhino)
// ============================================
var bezierPlus = require('./bezier.js');
var smartDoubleClick = bezierPlus.smartDoubleClick;
var multiFingerBezierSwipe = bezierPlus.multiFingerBezierSwipe;
var multiFingerStraightSwipe = bezierPlus.multiFingerStraightSwipe;


const DebugRect = require('./debug_rect.js');

// var seekBar = id("publish_to_baidu").findOne(2000);
// UiObject(id=com.baidu.tzeditor:id/rl_publish_to_baidu, sourceNodeId=-4294904147, packageName=com.baidu.tzeditor, className=android.widget.RelativeLayout, text=null, desc=null, indexInParent=6, boundsInParent=[0,0][798,126], boundsInScreen=[222,2214][1020,2340], checkable=false, checked=false, focusable=true, focused=false, selected=false, clickable=true, longClickable=false, enabled=true, password=false, scrollable=false) 
// UiObject(id=com.baidu.tzeditor:id/publish_to_baidu, sourceNodeId=-4294904145, packageName=com.baidu.tzeditor, className=android.widget.TextView, text=发布到手机百度, desc=null, indexInParent=0, boundsInParent=[0,0][294,57], boundsInScreen=[391,2248][685,2305], checkable=false, checked=false, focusable=false, focused=false, selected=false, clickable=false, longClickable=false, enabled=true, password=false, scrollable=false) 
// console.log(seekBar)
// var cy = seekBar.bounds().centerY();
// var rect = seekBar.bounds();
// var cx = rect.centerX();
// var cy = rect.centerY();
// DebugRect.debugRect(seekBar); // 可视化控件

var TextViews = className("android.widget.TextView").find()
var array = ["微信", "朋友圈", "转发头条", "私信", "豆包AI", "图片分享", "全文分享", "系统分享"];
var view_flag = TextViews == null ? false : TextViews.some(function (view) {
    if(array.includes(view.text())){
        console.log("view: ",view)
        return true;
    }
    return false;
});
console.log(view_flag)


// setInterval(function () { }, 1000);
// console.log("[ScriptQueue] 主脚本保持运行中...");

// 提取数字的函数（使用正则表达式）
function extractNumber(text) {
    try {
        if (text == null) {
            // 找不到数字返回0
            return 0;
        }
        // 使用正则匹配数字（支持整数和小数）
        var pattern = /(\d+)/;
        var matchResult = pattern.exec(text);

        if (matchResult !== null && matchResult.length > 0) {
            // 提取到的数字转为数值类型
            return parseInt(matchResult[0], 10);
        } else {
            // 找不到数字返回0
            return 0;
        }
    } catch (e) {
        // 异常处理：如正则匹配失败等
        console.log("提取数字出错：" + e.message);
        return 0;
    }
}
