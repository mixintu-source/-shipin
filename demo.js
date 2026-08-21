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


var liveWindow = id("com.baidu.tzeditor:id/liveWindow");
var liveWindow_target = liveWindow.findOne(2000);
// 视频字幕
rect = liveWindow_target.bounds();
var cx = rect.centerX();
var cy = rect.centerY();


rect.left = cx / 2; // 手机的坐标向右边移动 270
rect.right = rect.right - cx / 2; // 手机的坐标向左边移动 270
// rect.top = cy + cy / 3; // 手机的坐标向下边移动 732
// rect.bottom = rect.bottom - cy / 3; // 手机的坐标向上边移动 244 （1332 - 1088= 244）

var top = cy + cy / 4; // 手机的坐标向下边移动 732
var bottom = rect.bottom - cy / 3; // 手机的坐标向上边移动 244 （1332 - 1088= 244）
rect.top = top
rect.bottom = bottom

DebugRect.debugRect(liveWindow_target, rect); // 可视化控件
setInterval(function () { }, 1000);
console.log("[ScriptQueue] 主脚本保持运行中...");
sleep(15000);