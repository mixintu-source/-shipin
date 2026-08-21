/**
 * article.js - 文章处理
 */
var bezierPlus = require('./bezier.js');
var generateBezierPath = bezierPlus.generateBezierPath;
var getStartEndPoints = bezierPlus.getStartEndPoints;
var multiFingerBezierSwipe = bezierPlus.multiFingerBezierSwipe;
var multiFingerStraightSwipe = bezierPlus.multiFingerStraightSwipe;
var smartClick = bezierPlus.smartClick;
var drawHeart = bezierPlus.drawHeart;


function main() {
    // childLog("开始处理文章...");
    // updateWindow("📖");

    setSharedData("clipboard", "");
    drawHeart(1500, 5);
    sleep(2000);

    var button_loop = 5;
    console.log("[文章] 查询<分享>按钮");
    var Button = className("android.widget.Button").desc("分享");
    while (Button.exists() && button_loop > 0) {
        --button_loop;
        var target = Button.findOne(2000);
        if (target == null) {
            sleep(1500);
            continue;
        }
        console.log("[文章] 点击<分享>按钮");
        smartClick(target, {
            offset: 2,
            jitter: 2,
            pointsCount: 2
        });
        button_loop = 0;
        sleep(1500);
        break;
    }


    sleep(1500);
    var textView_loop = 5;
    console.log("[文章] 查询<分享链接>页面");
    var TextView = className("android.widget.TextView").text("分享至");
    while (TextView.exists() && textView_loop > 0) {
        --textView_loop;
        var target = TextView.findOne(2000);
        if (target == null) {
            sleep(1500);
            continue;
        }
        var seekBar = null;
        console.log("[文章] 滑动轨道至<分享链接>区域");
        var TextViews = className("android.widget.TextView").find()
        var array = ["微信", "朋友圈", "转发头条", "私信", "豆包AI", "图片分享", "全文分享", "系统分享"];
        var view_flag = TextViews == null ? false : TextViews.some(function (view) {
            if (array.includes(view.text())) {
                // console.log("view: ", view)
                seekBar = view;
                return true;
            }
            return false;
        });
        if (view_flag && seekBar) {
            var cy = seekBar.bounds().centerY();
            var ram = random(cy, cy + 20);
            var width = device.width - 100;
            multiFingerBezierSwipe([
                { sx: width, sy: ram - 20, ex: 100, ey: ram - 20, offset: 60, jitter: 8 },
                { sx: width, sy: ram + 20, ex: 100, ey: ram + 20, offset: -60, jitter: 8 }
            ], 700, { pointsCount: 50 });
        }

        // 查询 复制链接 按钮
        sleep(1500);
        var copyTextView_loop = 5;
        console.log("[文章] 查询<复制链接>按钮");
        // var TextView = className("android.view.View").desc("复制链接");
        var copyTextView = className("android.widget.TextView").text("复制链接");
        while (copyTextView.exists() && copyTextView_loop > 0) {
            --copyTextView_loop;
            var target = copyTextView.findOne(2000);
            if (target == null) {
                sleep(1500);
                continue;
            }
            console.log("[文章] 点击<复制链接>按钮");
            smartClick(target, {
                offset: 1,
                jitter: 1,
                pointsCount: 1
            });
            sleep(1000);
            getClipContent(); // 上面已经点击复制了，这里访问剪贴板
            sleep(1500);
            // 获取剪贴板内容
            var clip = getSharedData("clipboard");
            if (!clip) {
                console.log("[文章] 等待剪贴板事件...");
                clip = waitForClipboard(5000);
            }

            if (!clip) {
                console.log("[文章] ❌ 未获取到内容");
                updateWindow("❌");
                continue;
            }

            copyTextView_loop = 0;
            textView_loop = 0;
            sleep(2000);
            break;
        }
    }


    // // 查询 私信 按钮
    // console.log("[文章] 查询<私信>按钮");
    // sleep(1500);
    // var textView_loop = 5;
    // // var TextView = className("android.view.View").desc("私信");
    // var TextView = className("android.widget.TextView").text("私信");
    // while (TextView.exists() && textView_loop > 0) {
    //     --textView_loop;
    //     var target = TextView.findOne(2000);
    //     if (target == null) {
    //         sleep(1500);
    //         continue;
    //     }
    //     console.log("[文章] 滑动轨道至<分享链接>区域");
    //     var cy = target.bounds().centerY();
    //     var ram = random(cy, cy + 20);
    //     var width = device.width - 100;
    //     multiFingerBezierSwipe([
    //         { sx: width, sy: ram - 20, ex: 100, ey: ram - 20, offset: 60, jitter: 8 },
    //         { sx: width, sy: ram + 20, ex: 100, ey: ram + 20, offset: -60, jitter: 8 }
    //     ], 700, { pointsCount: 50 });
    //     textView_loop = 0;
    //     sleep(2000);
    //     break;
    // }

    // var copy = desc("复制本次模型回答");
    // var target = copy.findOne(2000);
    // target.click();



    // childLog("内容新闻: " + clip);
    // childLog("内容长度: " + clip.length);
    // 默认参数
    var screenWidth = device.width;
    var screenHeight = device.height;
    var startY = screenHeight - 50;
    var endY = screenHeight / 2 + 350;
    var centerX = screenWidth / 2;
    multiFingerBezierSwipe([
        {
            sx: centerX,
            sy: startY,
            ex: centerX,
            ey: endY,
            offset: 18,      // 向上弯曲（负值让轨迹稍微偏向一侧）
            jitter: 50,        // 轻微抖动更自然
            jitterMode: "randomWalk",
        }
    ], 800, {
        pointsCount: 180,
        jitter: 18
    });
    sleep(300);
}


var PACKAGE_NAME = "com.ss.android.article.news"; // 今日头条包名
var currentPkg = currentPackage();
if (currentPkg == PACKAGE_NAME) {
    toastLog("头条app启动中...");
    main();
} else {
    if (["com.baidu.tzeditor"].includes(currentPkg)) {
        toastLog("正在启动度加剪辑...");
    } else {
        console.log(currentPkg)
        toastLog("头条app不在前台，重新启动");
        launch(PACKAGE_NAME); // 打开App
        sleep(5000);
        main();
    }
}


// var currentPkg = currentPackage();
// if (["com.baidu.tzeditor"].includes(currentPkg)) {
//     toastLog("正在启动度加剪辑...");
// } else {
//     // 后面 判断 clip 是否为空字符串 ，
//     main();
//     // className android.widget.TextView
//     // text 私信
// }