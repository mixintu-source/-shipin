/**
 * Auto.js Pro - 今日头条自动观看10条新闻 + 获取文章信息（优化版）
 * 新增：30秒超时保护、点击重试、跳过视频新闻
 */

"auto";
auto.waitFor();
toast("无障碍服务已就绪");
const DebugRect = require('../debug_rect.js');
const HumanSwipe = require('../human_swipe.js');
// const SmartClick = require('../smart_click.js');
// const ScreenShot = require('./screen_shot.js');
// ==================== 可调参数区 ====================
var NEWS_COUNT = 10;          // 要观看的新闻数量
var CONTENT_SCROLL_STEPS = 3; // 详情页滚动次数（用于加载更多内容）
var VIEW_DURATION = 2500;     // 每条新闻观看时长（毫秒）
var LAUNCH_WAIT = 5000;       // 启动后等待首页加载的时间（毫秒）
var BACK_WAIT = 800;          // 返回后等待列表稳定的时间（毫秒）
var SCROLL_DELAY = 800;       // 每次滚动后等待时间（毫秒）
const WIDGET_TIME = 500 // 默认等待控件渲染的时间

// 新增参数
const PACKAGE_NAME = "com.ss.android.article.news";  // 今日头条包名

// 存储新闻信息
var newsList = [];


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


// ==================== 主函数（修改循环逻辑） ====================
var startX = device.width / 1.55;
var startY = device.height * 0.55;
var endX = device.width / 2.35;
var endY = device.height * 0.25;
const keywords = [
    "赌博", "网贷", "车贷", "花呗", "借呗",
    "贷款", "秒到账", "低利率", "放心借",
    "京东白条", "消费信贷", "债务逾期",
];
function main(keywords) {

    toastLog("正在启动今日头条...");
    // launch(PACKAGE_NAME);
    // sleep(LAUNCH_WAIT);
    sleep(1000);

    toastLog("开始自动观看 " + NEWS_COUNT + " 条新闻（跳过视频）");
    /**
     * ---------------------------------- 初始化 ----------------------------------
     * */
    // 推荐新闻
    var recommend = className("android.widget.Button").desc("推荐").findOne(500);
    if (recommend == null) {
        console.log("没有进去到推荐新闻")
        return false;
    }
    var home_page = className("android.widget.TextView").text("首页").findOne(500);
    var recommend_bounds = recommend.bounds();
    var home_page_bounds = home_page.bounds();
    console.log("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");
    // 存储新闻信息
    var newsList = [];
    var attempt = 0;
    var watchedCount = 0;
    while (watchedCount < NEWS_COUNT && attempt < NEWS_COUNT * 2) { // 防止无限循环
        attempt++;
        var success = false;
        // var currentPkg = currentPackage();
        // if (currentPkg != PACKAGE_NAME) {
        //     toastLog("今日头条不在前台，重新启动");
        //     launch(PACKAGE_NAME); // 打开App
        //     sleep(LAUNCH_WAIT);
        //     skipOpenAds(); // 广告跳过函数（不变）
        // }
        // ---------------------------------------
        sleep(SCROLL_DELAY);
        console.log("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");
        toastLog("正在尝试第 " + (watchedCount + 1) + " 条新闻...");
        sleep(SCROLL_DELAY);
        var RecyclerView = className("androidx.recyclerview.widget.RecyclerView").findOne(WIDGET_TIME); // 定位新闻列表
        // DebugRect(RecyclerView); // 可视化控件
        var items = {};
        var rating = 0; // 评分
        var filteredNodes = RecyclerView == null ? [] : RecyclerView.find(id("com.ss.android.article.news:id/bos")).filter(function (node) {
            // 过滤热搜栏目
            if (node.findOne(text("搜索"))) return false;
            var rect = node.bounds();
            // 新闻栏目过滤不可见的（我的手机最高是350，应该加去3；最低是2268，应该减去82）
            if (rect.top < recommend_bounds.bottom + 3) return false;
            if (rect.bottom > home_page_bounds.top - 82) return false;
            var txt = node.desc();
            // // 过滤广告
            if (txt == null) return false;
            if (txt && txt.length < 5) return false;
            // 过滤关键字
            for (var i = 0; i < keywords.length; i++) {
                var key = keywords[i];
                var textFound = node.findOne(textContains(key));
                var descFound = node.findOne(descContains(key));
                if (textFound || descFound) return false;
            }
            // 作者
            var n_g = node.findOne(id("com.ss.android.article.news:id/n_g"));
            var author = n_g == null ? "" : n_g.text();
            // 点赞
            var epp = node.findOne(id("com.ss.android.article.news:id/epp"));
            var likeId = epp == null ? 0 : extractNumber(epp.text());
            if (likeId > rating) {
                rating = likeId;
                
            } else {

            }
            items["作者"] = author;
            items["点赞"] = likeId;
            items["NODE"] = node;
            // console.log("node: ", node.bounds())
            // console.log("recommend: ", recommend_bounds)
            // console.log("home_page: ", home_page_bounds)
            // DebugRect.debugRect(node); // 可视化控件
            // sleep(SCROLL_DELAY);
            // sleep(SCROLL_DELAY);
            sleep(SCROLL_DELAY);
            return true;
        });
        rating = 0;
        // ------------------------------------------------------------
        if (filteredNodes.length == 0) {
            console.log("没有找到内容新闻: 随机向上滑");
            HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
            sleep(SCROLL_DELAY);
            continue; // 下滑新闻继续阅读
        }
        // ------------------------------------------------------------
        var target = items["NODE"].findOne(id("jae")); // 上文下图
        if (target == null) {
            target = items["NODE"].findOne(id("w7")); // 左文右图
        }
        if (target == null) {
            console.log("没有找到内容新闻: 随机向上滑");
            HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
            sleep(SCROLL_DELAY);
            continue; // 下滑新闻继续阅读
        }
        // ------------------------------------------------------------
        // var target = filteredNodes[0].findOne(id("jae")); // 上文下图
        // target = target ? target : filteredNodes[0].findOne(id("w7")); // 左文右图
        // DebugRect.debugRect(items["NODE"]); // 可视化控件
        // sleep(SCROLL_DELAY);
        // sleep(SCROLL_DELAY);
        // sleep(SCROLL_DELAY);
        // console.log(items)
        // 点击进入新闻详情页面成功
        if (SmartClick.smartClick(target, {
            maxScrollAttempts: 3,
            scrollDistance: 250,
            fallbackLongClick: true
        })) {
            console.log("点击进入新闻详情页面: 成功");
            sleep(SCROLL_DELAY);
            // 提取信息
            var content = "";
            var viewGroup = className("android.view.ViewGroup").find();
            if (viewGroup.length === 1) {
                var contentId = id("jae").findOne(1000);
                content = contentId.desc();
            } else {
                var contentId = id("y8").findOne(1000); // 这里之后要优化
                if (contentId == null) {
                    for (var i = 0; i < viewGroup.length; i++) {
                        var btn = viewGroup[i];
                        if (btn && btn.desc()) {
                            content += btn.desc();
                        }
                        // toastLog("找到：" + btn.desc());
                    }
                } else {
                    content = contentId.text();
                }
            }
            items["index"] = watchedCount + 1;
            items["CONTENT"] = content;
            var commentId = descMatches(/评论[,]\d*/).findOne(2000);
            // commentId = extractNumber(commentId.desc());
            var collectionId = descMatches(/收藏[,]\d*/).findOne(2000);
            // collectionId = extractNumber(collectionId.desc());
            items["评论"] = extractNumber(commentId == null ? "0" : commentId.desc());
            items["收藏"] = extractNumber(collectionId == null ? "0" : collectionId.desc());
            newsList.push(items);
            console.log("第 " + items.index + " 条");
            console.log("作者: " + items["作者"]);
            console.log("点赞: " + items["点赞"]);
            console.log("评论: " + items["评论"]);
            console.log("收藏: " + items["收藏"]);
            console.log("内容: " + items.CONTENT.substring(0, 200) + (items.CONTENT.length > 200 ? "..." : ""));
            console.log("-----------------------------------");

            // ---- 文字新闻：滚动加载内容 ----
            for (var s = 0; s < CONTENT_SCROLL_STEPS; s++) {
                sleep(VIEW_DURATION);
                HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                sleep(SCROLL_DELAY);
            }
            // 返回列表
            console.log("返回新闻列表");
            watchedCount++;
            back();
            sleep(BACK_WAIT);

        }
        sleep(800);
        console.log("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");
        HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
        sleep(BACK_WAIT);
        sleep(1000);
    }
    toastLog("已完成 " + watchedCount + " 条文字新闻的观看（跳过了视频、搜索栏锚点）");
    // var filePath = "/sdcard/头条新闻记录.txt";
    var filePath = "/storage/emulated/0/脚本/LayoutFiles/头条新闻记录.txt";
    var output = "";
    for (var k = 0; k < newsList.length; k++) {
        var it = newsList[k];
        output += "===== 第" + it.index + "条 =====\n";
        output += "作者: " + it["作者"] + "\n";
        output += "点赞: " + it["点赞"] + "\n";
        output += "评论: " + it["评论"] + "\n";
        output += "收藏: " + it["收藏"] + "\n";
        output += "内容: \n" + it.CONTENT + "\n\n";
        // -----------------------------------

    }
    files.write(filePath, output);
    console.log("信息已保存至: " + filePath);
    dialogs.alert("导出成功: ", filePath);

}

main(keywords);

// 赌博|网贷|车贷|花呗|借呗|贷款|秒到账|低利率|放心借|京东白条|消费信贷|债务逾期
// /sdcard/头条新闻记录.txt
// 帮我整理以上新闻内容，简洁明了得告诉新闻里面说了什么，告诉我新闻中都发生了什么事情。不要生成一堆说明介绍，不要解析，不要解释，不要废话。。。
