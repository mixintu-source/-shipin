/**
 * Auto.js Pro - 今日头条自动观看10条新闻 + 获取文章信息（优化版）
 * 新增：30秒超时保护、点击重试、跳过视频新闻
 */

"auto";
auto.waitFor();
// ============================================
// bezier.js
// 基于 bezier.js 的多指手势示例库
// 兼容 Auto.js Pro v8 (Rhino)
// ============================================
var bezierPlus = require('./bezier.js');
// var generateBezierPath = bezierPlus.generateBezierPath;
// var getStartEndPoints = bezierPlus.getStartEndPoints;
// var multiFingerBezierSwipe = bezierPlus.multiFingerBezierSwipe;
// var multiFingerStraightSwipe = bezierPlus.multiFingerStraightSwipe;
var smartClick = bezierPlus.smartClick;
var drawHeart = bezierPlus.drawHeart;
// var cx = device.width / 2;
// var cy = device.height / 2;
// const DebugRect = require('./debug_rect.js');
const HumanSwipe = require('./human_swipe.js');




var startX = device.width / 1.55;
var startY = device.height * 0.55;
var endX = device.width / 2.35;
var endY = device.height * 0.25;





var NEWS_COUNT = 10;          // 要观看的新闻数量
var classification = "推荐";
const CONTENT_SCROLL_STEPS = 3; // 详情页滚动次数（用于加载更多内容）
const KEY_WORDS = [
    "赌博", "网贷", "车贷", "花呗", "借呗",
    "贷款", "秒到账", "低利率", "放心借", "糖尿病",
    "京东白条", "消费信贷", "债务逾期", "副业", "尾款", "理财", "银行存钱", "网约车",

    "凶宅闹鬼", "遗体", "已离世", "恭喜", "剧毒",

    "离过婚", "农村男人", "猪肉", "驴肉", "外卖", "中国农民", "资本收割", "穷人的身体", "婚外",

    "北京大学", "中国孩子", "现役军人", "中共中央", "言论", "人民日报", "医生", "学生", "人民币", "女官员", "退休人员", "公务员",

    "台湾", "台军", "马来西亚华人", "间谍", "王朝",

];
// 存储新闻信息
var newsList = [];

const PACKAGE_NAME = "com.ss.android.article.news"; // 今日头条包名
var currentPkg = currentPackage();
console.log(currentPkg)
if (currentPkg == PACKAGE_NAME) {
    toastLog("正在启动今日头条...");
} else {
    toastLog("今日头条app不在前台，重新启动");
    launch(PACKAGE_NAME); // 打开App
    sleep(5000);
}


// if (currentPkg != PACKAGE_NAME) {
//     toastLog("正在启动今日头条...");
//     launch(PACKAGE_NAME);
//     sleep(4500);
// }
// var Home = className("android.widget.TextView").text("首页").findOne(2000).parent();
// if (currentPkg == PACKAGE_NAME || Home == null) {
//     toastLog("没有进入新闻App ╭(╯^╰)╮");
//     exit();
// }




/**
 * 重试点击 - 装饰器模式封装
 * @param {UiSelector} selector - 控件选择器
 * @param {string} operationName - 操作名称（用于日志）
 * @param {number} maxRetry - 最大重试次数
 * @param {number} findTimeout - 单次查找超时（毫秒）
 * @param {number} clickDelay - 点击后等待（毫秒）
 * @param {boolean} useSmartClick - 是否使用智能点击
 * @returns {boolean} 是否点击成功
 */
function retryClick(selector, operationName, maxRetry, findTimeout, clickDelay, useSmartClick) {
    var retry = maxRetry || CONFIG.MAX_RETRY;
    var timeout = findTimeout || CONFIG.FIND_TIMEOUT;
    var delay = clickDelay || CONFIG.CLICK_DELAY;
    var useSmart = (useSmartClick !== undefined) ? useSmartClick : true;

    while (selector.exists() && retry > 0) {
        console.log("点击: " + operationName);
        retry = retry - 1;

        var target = selector.findOne(timeout);
        if (target != null) {
            if (useSmart) {
                smartClick(target, {
                    offset: CONFIG.SMART_CLICK_OFFSET,
                    jitter: CONFIG.SMART_CLICK_JITTER,
                    pointsCount: CONFIG.SMART_CLICK_POINTS
                });
            } else {
                target.click();
            }
            sleep(delay);
            return true;
        }
    }
    console.warn("点击失败（已重试" + (maxRetry || CONFIG.MAX_RETRY) + "次）: " + operationName);
    return false;
}


sleep(500);
var HorizontalScrollView = className("android.widget.HorizontalScrollView");
if (HorizontalScrollView.exists()) {
    var hs_target = HorizontalScrollView.findOne(2000);
    hs_target.find(className("android.widget.Button")).filter(function (node) {
        sleep(500);
        var name = node.desc();
        if (name == classification) {
            // 点击
            smartClick(node, {
                offset: 3,
                jitter: 3,
                pointsCount: 2
            });
            sleep(1500);
        }
        // 如果按钮不可见，滑动列表再点击
    });
}

var loop = true;
var attempt = 0;
var watchedCount = 0;
while (loop && watchedCount < NEWS_COUNT && attempt < NEWS_COUNT * 2) {
    if (!HorizontalScrollView.exists()) {
        loop = false;
        break;
    }
    attempt++;

    var hs_target = HorizontalScrollView.findOne(2000);
    var hs_bounds = hs_target.bounds();

    console.log("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");
    toastLog("开始自动观看 " + (watchedCount + 1) + " 条新闻（跳过视频）");
    sleep(500);
    currentPkg = currentPackage();
    try {
        // 查询新闻列表
        var bos = id("com.ss.android.article.news:id/bos").find();
        if (!bos.empty()) {
            var tops = [];
            var likes = [];
            var items = {};
            var filteredNodes = bos.filter(function (node) {
                // 过滤热搜栏目
                if (node.findOne(text("搜索"))) return false;
                if (node.findOne(text("小说"))) return false;
                var rect = node.bounds();
                // 新闻栏目过滤不可见的（我的手机最高是350，应该加去3；最低是2268，应该减去82）
                if (rect.top < hs_bounds.bottom + 3) return false;
                if (rect.bottom > device.height - 82) return false;
                // if (rect.bottom > home_page_bounds.top - 82) return false;
                // 过滤广告
                var txt = node.desc();
                if (txt == null) return false;
                if (txt && txt.length < 5) return false;
                // 过滤关键字
                for (var i = 0; i < KEY_WORDS.length; i++) {
                    var key = KEY_WORDS[i];
                    var textFound = node.findOne(textContains(key));
                    var descFound = node.findOne(descContains(key));
                    if (textFound || descFound) return false;
                }
                // 点赞
                var epp = node.findOne(id("com.ss.android.article.news:id/epp"));
                var like = epp == null ? 0 : extractNumber(epp.text());
                // DebugRect.debugRect(node); // 可视化控件
                tops.push(rect.top);
                likes.push(like);
                var n_g = node.findOne(id("com.ss.android.article.news:id/n_g"));
                var author = n_g == null ? "" : n_g.text();
                items["作者"] = author;
                items["点赞"] = like;
                return true;
            });
            if (filteredNodes.length == 0) {
                console.log("新闻列表: 随机向上滑");
                HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                sleep(1500);
                continue; // 下滑新闻继续阅读
            }

            // -----------------------------------------------------------------
            // var likes = [1, 3, 5, 6, 8, 6, 8];
            // var max_like = Math.max.apply(null, likes);
            // var firstTopIndex = tops.indexOf(max_like);
            var firstMaxIndex = likes.indexOf(Math.max.apply(null, likes));
            // console.log("tops: ", tops); // 输出下标 4 等于 8分
            // console.log("likes: ", likes); // 输出下标 4 等于 8分
            // console.log("firstMaxIndex: ", firstMaxIndex); // 输出下标 4 等于 8分

            // -----------------------------------------------------------------
            // console.log(filteredNodes[firstMaxIndex])
            sleep(500);
            var bos_news = filteredNodes[firstMaxIndex];

            var firstChild = bos_news.child(0);
            var title = firstChild.text();
            items["标题"] = title == "" ? firstChild.desc() : title;

            if (smartClick(bos_news, {
                offset: 3,
                jitter: 3,
                pointsCount: 1
            })) {
                // -----------------------------------------------------------------
                console.log("新闻: 开始阅读新闻");
                // 模拟手指抖动
                var width = device.width;
                var x = random(width / 1.55, width / 2.35);
                var sx = x + random(10, 20);
                var ex = x + random(10, 20);
                HumanSwipe.randomSwipe(sx, tops[firstMaxIndex] / 2, ex, tops[firstMaxIndex] / 3); // 随机滑动

                sleep(500);
                var viewGroup_loop = 5;
                var ViewGroup = className("android.view.ViewGroup");
                while (ViewGroup.exists() && viewGroup_loop > 0) {
                    console.log("新闻: 提取新闻内容");
                    --viewGroup_loop;
                    var viewGroup_list = ViewGroup.find();
                    if (viewGroup_list == null || viewGroup_list.length == 0) {
                        toastLog("无法提取新闻内容 ╭(╯^╰)╮");
                        viewGroup_loop = 0;
                        break;
                    }

                    // 提取信息
                    var content = "";
                    if (viewGroup_list.length == 1) {
                        var contentId = id("jae").findOne(1000);
                        content = contentId.desc();
                    } else {
                        var contentId = id("y8").findOne(1000); // 这里之后要优化
                        if (contentId == null) {
                            for (var i = 0; i < viewGroup_list.length; i++) {
                                var btn = viewGroup_list[i];
                                if (btn && btn.desc()) {
                                    content += btn.desc();
                                }
                                // toastLog("找到：" + btn.desc());
                            }
                        } else {
                            content = contentId.text();
                        }
                    }
                    if (content == "") {
                        viewGroup_list[0];
                    }


                    items["index"] = watchedCount + 1;
                    var commentId = descMatches(/评论[,]\d*/).findOne(2000);
                    items["评论"] = extractNumber(commentId == null ? "0" : commentId.desc());
                    var collectionId = descMatches(/收藏[,]\d*/).findOne(2000);
                    items["收藏"] = extractNumber(collectionId == null ? "0" : collectionId.desc());
                    items["内容长度"] = content.length;
                    items["内容"] = content;
                    newsList.push(items);

                    console.log("-----------------------------------");
                    console.log("第 " + items.index + " 条");
                    console.log("作者: " + items["作者"]);
                    console.log("点赞: " + items["点赞"]);
                    console.log("评论: " + items["评论"]);
                    console.log("收藏: " + items["收藏"]);
                    console.log("标题: " + items["标题"]);
                    console.log("内容长度: " + items["内容长度"]);
                    console.log("内容: " + items["内容"].substring(0, 200) + (items["内容"].length > 200 ? "..." : ""));
                    console.log("-----------------------------------");

                    // ---- 文字新闻：滚动加载内容 ----
                    for (var s = 0; s < CONTENT_SCROLL_STEPS; s++) {
                        sleep(1500);
                        HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                        sleep(1500);
                    }

                    viewGroup_loop = 0;
                    watchedCount++;
                }

                // -----------------------------------------------------------------
                // 返回列表
                drawHeart(1500, 7);
                console.log("返回新闻列表");
                sleep(1500);
                back();
                sleep(1500);
            } else {
                toastLog("重新阅读新闻 ╭(╯^╰)╮");
                continue; // 下滑新闻继续阅读
            }

            console.log("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");
            HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
            sleep(1500);
        } else {
            toastLog("没找到╭(╯^╰)╮");
            loop = false;
        }
        sleep(1500);
    } catch (err) {
        loop = false;
        break;
    }
    sleep(1000);
}
if (newsList.length > 0) {
    toastLog("已完成 " + watchedCount + " 条文字新闻的观看（跳过了视频、搜索栏锚点）");
    sleep(1000);
    // var filePath = "/sdcard/头条新闻记录.txt";
    // var filePath = "/storage/emulated/0/脚本/LayoutFiles/头条新闻记录.txt";
    var filePath = "/storage/emulated/0/脚本/头条新闻记录.txt";
    var output = "";
    for (var k = 0; k < newsList.length; k++) {
        var it = newsList[k];
        output += "===== 第" + it.index + "条 =====\n";
        output += "作者: " + it["作者"] + "\n";
        output += "点赞: " + it["点赞"] + "\n";
        output += "评论: " + it["评论"] + "\n";
        output += "收藏: " + it["收藏"] + "\n";
        output += "标题: " + it["标题"] + "\n";
        output += "内容长度: " + it["内容长度"] + "\n";
        output += "内容: \n" + it["内容"] + "\n\n";
        // -----------------------------------

    }
    files.write(filePath, output);
    console.log("信息已保存至: " + filePath);
    dialogs.alert("导出成功: ", filePath);

}
// setInterval(function () { }, 1000);
// console.log("[ScriptQueue] 主脚本保持运行中...");



// var llm = id("com.ss.android.article.news:id/llm").findOne(2000);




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



// ---------------------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------------------

