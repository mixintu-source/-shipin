
ui.post(function () { // 获取剪贴板内容
    floatWindow.focus.click();  // 切换一次焦点
    // 如果需要延迟再点译，可以用 setTimeout
    setTimeout(function () {
        floatWindow.translate.click(); // 读取并翻译
        floatWindow.focus.click();  // 切换一次焦点
    }, 100);
});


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

var news_loop = true;
var watchedCount = 0;
var HorizontalScrollView = className("android.widget.HorizontalScrollView");
while (news_loop && HorizontalScrollView.exists() &&
    watchedCount < NEWS_COUNT
) {
    var hs_target = HorizontalScrollView.findOne(2000);
    var hs_bounds = hs_target.bounds();
    hs_target.find(className("android.widget.Button")).filter(function (node) {
        sleep(500);
        var name = node.desc();
        if (name == classification) {
            // 点击
            smartClick(node, {
                offset: 3,
                jitter: 2,
                pointsCount: 2
            });
            sleep(1500);
        }
        // 如果按钮不可见，滑动列表再点击
    });

    watchedCount++;
    console.log("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");
    toastLog("开始自动观看 " + (watchedCount) + " 条新闻（跳过视频）");
    sleep(500);

    var startX = random(device.width / 1.55, device.width / 2.55);
    var startY = random(device.height * 0.45, device.height * 0.55);
    var endX = random(device.width / 1.35, device.width / 2.35);
    var endY = random(device.height * 0.15, device.height * 0.25);
    var bos = id("com.ss.android.article.news:id/bos").find();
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
        watchedCount--;
        sleep(1500);
        continue; // 下滑新闻继续阅读
    }

    var firstMaxIndex = likes.indexOf(Math.max.apply(null, likes));
    sleep(500);
    var firstChild = filteredNodes[firstMaxIndex].child(0);
    var title = firstChild.text();
    items["标题"] = title == "" ? firstChild.desc() : title;

    if (smartClick(bos_news, {
        offset: 3,
        jitter: 3,
        pointsCount: 1
    })) {
        console.log("新闻: 开始阅读新闻");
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



        }

    } else {
        toastLog("重新阅读新闻 ╭(╯^╰)╮");
        watchedCount--;
        sleep(1500);
        continue; // 下滑新闻继续阅读
    }
    console.log("++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++");
    HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
    sleep(1500);
}