// ============================================
// bezier.js
// 基于 bezier.js 的多指手势示例库
// 兼容 Auto.js Pro v8 (Rhino)
// ============================================
var bezierPlus = require('./bezier.js');
var generateBezierPath = bezierPlus.generateBezierPath;
var getStartEndPoints = bezierPlus.getStartEndPoints;
var multiFingerBezierSwipe = bezierPlus.multiFingerBezierSwipe;
var multiFingerStraightSwipe = bezierPlus.multiFingerStraightSwipe;
var smartClick = bezierPlus.smartClick;
var drawHeart = bezierPlus.drawHeart;
var cx = device.width / 2;
var cy = device.height / 2;
const DebugRect = require('./debug_rect.js');
const HumanSwipe = require('./human_swipe.js');
// const SmartClick = require('./smart_click.js');

var tmp_txt = `

`;
// var filePath = "/storage/emulated/0/脚本/元宝文章.txt";
var baseDir = "/storage/emulated/0/脚本/";
var jsonPath = baseDir + "summary.json";


const PACKAGE_NAME = "com.baidu.tzeditor"; // 今日头条包名
var currentPkg = currentPackage();
if (currentPkg == PACKAGE_NAME) {
    toastLog("正在启动度加剪辑...");
} else {
    console.log(currentPkg)
    toastLog("度加剪辑app不在前台，重新启动");
    launch(PACKAGE_NAME); // 打开App
    sleep(5000);
}

if (!files.exists(jsonPath)) {
    toastLog("文件不存在...");
    toast("文件不存在...");
    exit();
}
var task_list = {
    "字体正式下标": false,
    "样式字色下标": false,
    "样式描边色下标": false,
    "样式底色下标": false,
    "花字黄色系下标": false,
    "缩小视频标题": false,
    "缩小视频字幕": false,
};

function edit(options) {
    var opts = {
        "标题": "视频标题", // 视频字幕
        "字体": true,
        "字体正式下标": 4,
        "样式": true,
        "样式字色下标": 0,
        "样式描边色下标": 0,
        "样式底色下标": 0,
        "花字": true,
        "花字黄色系下标": 7,
    };
    if (options) {
        for (var key in options) {
            if (options.hasOwnProperty(key) && opts.hasOwnProperty(key)) {
                opts[key] = options[key];
                // console.log("opts: ", key, opts[key]);
            }
        }
    }
    // --------------------------------------------------------------------------------------
    sleep(1500); // 间隔等待
    // 第一步：
    var tv_tab_title_loop = 5;
    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("字体");
    while (opts["字体"] && tv_tab_title.exists() && tv_tab_title_loop > 0) {
        console.log(`[${opts["标题"]}]: 查询<字体>按钮`);
        --tv_tab_title_loop;
        var tv_tab_title_target = tv_tab_title.findOne(2000);
        if (tv_tab_title_target == null) {
            sleep(1500);
            continue;
        }
        sleep(500);
        var title_loop = false;
        console.log(`[${opts["标题"]}]: 点击<字体>按钮`);
        smartClick(tv_tab_title_target, {
            offset: 3,
            jitter: 3,
            pointsCount: 3
        });
        // ----------------------------------------------------
        sleep(1000); // 【需要手动操作之后才有】
        var category_text_loop = 5;
        var category_text = id("com.baidu.tzeditor:id/category_text").text("正式");
        while (category_text.exists() && category_text_loop > 0) {
            console.log(`[${opts["标题"]}-字体]: 查询<正式>按钮`);
            --category_text_loop;
            var category_text_target = category_text.findOne(2000);
            if (category_text_target == null) {
                sleep(1500);
                continue;
            }
            console.log(`[${opts["标题"]}-字体]: 点击<正式>按钮`);
            smartClick(category_text_target, {
                offset: 2,
                jitter: 1,
                pointsCount: 2
            });
            sleep(1500);
            // 获取屏幕宽高
            var screenWidth = device.width;
            var screenHeight = device.height;
            var allViews = id("com.baidu.tzeditor:id/recyclerView").find();
            // 获取所有匹配的控件（假设已有控件列表 allViews）
            var visibleView = allViews == null ? [] : allViews.filter(function (view) {
                var bounds = view.bounds();  // 或 view.boundsInScreen
                // 判断矩形是否与屏幕区域相交
                return bounds.left < screenWidth && bounds.right > 0 &&
                    bounds.top < screenHeight && bounds.bottom > 0;
            })[0];
            if (visibleView == null) {
                sleep(1500);
                continue;
            }
            var FrameLayout = className("android.widget.FrameLayout");
            if (FrameLayout.exists()) {
                var target_list = visibleView.find(FrameLayout);
                if (target_list.length == 0) {
                    sleep(2000);
                } else {
                    task_list["字体正式下标"] = true;
                    var index = opts["字体正式下标"];
                    console.log(`[${opts["标题"]}-字体]: 点击<第 ${index + 1} 个正式>字体`);
                    console.log(`[${opts["标题"]}-字体]: 查询<字体-正式>列表共有${target_list.length}个选项`)
                    smartClick(target_list[index], {
                        offset: 2,
                        jitter: 1,
                        pointsCount: 2
                    })
                    category_text_loop = 0;
                    title_loop = true;
                    sleep(1000);
                    break;
                }
            }
            sleep(1000);
        }
        // ----------------------------------------------------
        if (title_loop == true) {
            tv_tab_title_loop = 0;
            break;
        }
        sleep(5000);
    }

    // --------------------------------------------------------------------------------------
    sleep(1500); // 间隔等待
    // 第二步：
    var tv_tab_title_loop = 5;
    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("样式");
    while (opts["样式"] && tv_tab_title.exists() && tv_tab_title_loop > 0) {
        console.log(`[${opts["标题"]}]: 查询<样式>按钮`);
        --tv_tab_title_loop;
        var tv_tab_title_target = tv_tab_title.findOne(2000);
        if (tv_tab_title_target == null) {
            sleep(1500);
            continue;
        }
        sleep(500);
        console.log(`[${opts["标题"]}]: 点击<样式>按钮`);
        smartClick(tv_tab_title_target, {
            offset: 2,
            jitter: 1,
            pointsCount: 2
        });

        // ----------------------------------------------------
        sleep(1500);
        var tv_tab_title_sh_loop = 5;
        var tv_tab_title_sh = id("com.baidu.tzeditor:id/tv_tab_title").text("字色");
        while (tv_tab_title_sh.exists() && tv_tab_title_sh_loop > 0) {
            console.log(`[${opts["标题"]}-样式]: 查询<字色>按钮`);
            --tv_tab_title_sh_loop;
            var tv_tab_title_sh_target = tv_tab_title_sh.findOne(2000);
            if (tv_tab_title_sh_target == null) {
                sleep(1500);
                continue;
            }
            console.log(`[${opts["标题"]}-样式]: 点击<字色>按钮`);
            smartClick(tv_tab_title_sh_target, {
                offset: 2,
                jitter: 1,
                pointsCount: 2
            });
            sleep(1500);
            // 获取屏幕宽高
            var screenWidth = device.width;
            var screenHeight = device.height;
            var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
            // 获取所有匹配的控件（假设已有控件列表 allViews）
            var visibleView = allViews == null ? [] : allViews.filter(function (view) {
                var bounds = view.bounds();  // 或 view.boundsInScreen
                // 判断矩形是否与屏幕区域相交
                return bounds.left < screenWidth && bounds.right > 0 &&
                    bounds.top < screenHeight && bounds.bottom > 0;
            })[0];
            if (visibleView == null) {
                sleep(1500);
                continue;
            }
            var FrameLayout = className("android.widget.FrameLayout");
            if (FrameLayout.exists()) {
                var target_list = visibleView.find(FrameLayout);
                if (target_list.length == 0) {
                    sleep(2000);
                } else {
                    task_list["样式字色下标"] = true;
                    var index = opts["样式字色下标"];
                    console.log(`[${opts["标题"]}-样式]: 点击<第 ${index + 1} 个字色>样式`);
                    console.log(`[${opts["标题"]}-样式]: 查询<样式-字色>列表共有 ${target_list.length} 个选项`);
                    smartClick(target_list[index], {
                        offset: 2,
                        jitter: 2,
                        pointsCount: 1
                    })
                    tv_tab_title_sh_loop = 0;
                    sleep(1000);
                    break;
                }
            }
            sleep(1000);
        }

        // ----------------------------------------------------
        sleep(1500);
        var tv_tab_title_mbs_loop = 5;
        var tv_tab_title_mbs = id("com.baidu.tzeditor:id/tv_tab_title").text("描边色");
        while (tv_tab_title_mbs.exists() && tv_tab_title_mbs_loop > 0) {
            console.log(`[${opts["标题"]}-样式]: 查询<描边色>按钮`);
            --tv_tab_title_mbs_loop;
            var tv_tab_title_mbs_target = tv_tab_title_mbs.findOne(2000);
            if (tv_tab_title_mbs_target == null) {
                sleep(1500);
                continue;
            }
            console.log(`[${opts["标题"]}-样式]: 点击<描边色>按钮`);
            smartClick(tv_tab_title_mbs_target, {
                offset: 2,
                jitter: 1,
                pointsCount: 2
            });
            sleep(1500);
            // 获取屏幕宽高
            var screenWidth = device.width;
            var screenHeight = device.height;
            var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
            // 获取所有匹配的控件（假设已有控件列表 allViews）
            var visibleView = allViews == null ? [] : allViews.filter(function (view) {
                var bounds = view.bounds();  // 或 view.boundsInScreen
                // 判断矩形是否与屏幕区域相交
                return bounds.left < screenWidth && bounds.right > 0 &&
                    bounds.top < screenHeight && bounds.bottom > 0;
            })[0];
            if (visibleView == null) {
                sleep(1500);
                continue;
            }
            var FrameLayout = className("android.widget.FrameLayout");
            if (FrameLayout.exists()) {
                var target_list = visibleView.find(FrameLayout)
                if (target_list.length == 0) {
                    sleep(2000);
                } else {
                    task_list["样式描边色下标"] = true;
                    var index = opts["样式描边色下标"];
                    console.log(`[${opts["标题"]}-样式]: 点击<第 ${index + 1} 个描边色>样式`);
                    console.log(`[${opts["标题"]}-样式]: 查询<样式-描边色>列表共有 ${target_list.length} 个选项`);
                    smartClick(target_list[index], {
                        offset: 2,
                        jitter: 1,
                        pointsCount: 1
                    })
                    if (opts["标题"] == "视频字幕") {
                        // 调节 SeekBar 到指定值（兼容版）
                        setSeekBarValue("视频字幕", "outline_sb_width", 17, "outline_sb_width_progress", 100);
                    }
                    tv_tab_title_mbs_loop = 0;
                    sleep(1000);
                    break;
                }
            }
            sleep(1000);
        }

        // ----------------------------------------------------
        sleep(1500);
        var tv_tab_title_ds_loop = 5;
        var tv_tab_title_ds = id("com.baidu.tzeditor:id/tv_tab_title").text("底色");
        while (tv_tab_title_ds.exists() && tv_tab_title_ds_loop > 0) {
            console.log(`[${opts["标题"]}-样式]: 查询<底色>按钮`);
            --tv_tab_title_ds_loop;
            var tv_tab_title_ds_target = tv_tab_title_ds.findOne(2000);
            if (tv_tab_title_ds_target == null) {
                sleep(1500);
                continue;
            }
            console.log(`[${opts["标题"]}-样式]: 点击<底色>按钮`);
            smartClick(tv_tab_title_ds_target, {
                offset: 3,
                jitter: 3,
                pointsCount: 3
            });
            sleep(1500);
            // 获取屏幕宽高
            var screenWidth = device.width;
            var screenHeight = device.height;
            var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
            // 获取所有匹配的控件（假设已有控件列表 allViews）
            var visibleView = allViews == null ? [] : allViews.filter(function (view) {
                var bounds = view.bounds();  // 或 view.boundsInScreen
                // 判断矩形是否与屏幕区域相交
                return bounds.left < screenWidth && bounds.right > 0 &&
                    bounds.top < screenHeight && bounds.bottom > 0;
            })[0];
            if (visibleView == null) {
                sleep(1500);
                continue;
            }
            var FrameLayout = className("android.widget.FrameLayout");
            if (FrameLayout.exists()) {
                var target_list = visibleView.find(FrameLayout);
                if (target_list.length == 0) {
                    sleep(2000);
                } else {
                    task_list["样式底色下标"] = true;
                    var index = opts["样式底色下标"];
                    console.log(`[${opts["标题"]}-样式]: 点击<第 ${index + 1} 个底色>样式`);
                    console.log(`[${opts["标题"]}-样式]: 查询<样式-底色>列表共有 ${target_list.length} 个选项`);
                    smartClick(target_list[index], {
                        offset: 1,
                        jitter: 1,
                        pointsCount: 1
                    })
                    tv_tab_title_ds_loop = 0;
                    sleep(1000);
                    break;
                }
            }
            sleep(1000);
        }
        // ----------------------------------------------------
        tv_tab_title_loop = 0;
        sleep(1000);
        break;
    }

    // --------------------------------------------------------------------------------------
    sleep(1500); // 间隔等待
    // 第三步：
    var tv_tab_title_loop = 5;
    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("花字");
    while (opts["花字"] && tv_tab_title.exists() && tv_tab_title_loop > 0) {
        console.log(`[${opts["标题"]}]: 查询<花字>按钮`);
        --tv_tab_title_loop;
        var tv_tab_title_target = tv_tab_title.findOne(2000);
        if (tv_tab_title_target == null) {
            sleep(1500);
            continue;
        }
        sleep(500);
        console.log(`[${opts["标题"]}]: 点击<花字>按钮`);
        smartClick(tv_tab_title_target, {
            offset: 10,
            jitter: 8,
            pointsCount: 5
        });
        // ----------------------------------------------------
        sleep(1000);
        var category_text_loop = 5;
        var category_text = id("com.baidu.tzeditor:id/category_text").text("黄色系")
        while (category_text.exists() && category_text_loop > 0) {
            console.log(`[${opts["标题"]}-花字]: 查询<黄色系>按钮`);
            --category_text_loop;
            var category_text_target = category_text.findOne(2000);
            if (category_text_target == null) {
                sleep(1500);
                continue;
            }
            console.log(`[${opts["标题"]}-花字]: 点击<黄色系>按钮`);
            smartClick(category_text_target, {
                offset: 2,
                jitter: 1,
                pointsCount: 2
            });
            sleep(1500);
            // 获取屏幕宽高
            var screenWidth = device.width;
            var screenHeight = device.height;
            var allViews = id("com.baidu.tzeditor:id/recyclerView").find();
            // 获取所有匹配的控件（假设已有控件列表 allViews）
            var visibleView = allViews == null ? [] : allViews.filter(function (view) {
                var bounds = view.bounds();  // 或 view.boundsInScreen
                // 判断矩形是否与屏幕区域相交
                return bounds.left < screenWidth && bounds.right > 0 &&
                    bounds.top < screenHeight && bounds.bottom > 0;
            })[0];
            if (visibleView == null) {
                sleep(1500);
                continue;
            }
            var FrameLayout = className("android.widget.FrameLayout");
            if (FrameLayout.exists()) {
                var target_list = visibleView.find(FrameLayout)
                if (target_list.length == 0) {
                    sleep(2000);
                } else {
                    task_list["花字黄色系下标"] = true;
                    var index = opts["花字黄色系下标"];
                    console.log(`[${opts["标题"]}-花字]: 点击第 ${index + 1} 个<黄色系>`);
                    console.log(`[${opts["标题"]}-花字]: <花字-黄色系>列表共有 ${target_list.length} 个选项`);
                    smartClick(target_list[index], {
                        offset: 2,
                        jitter: 1,
                        pointsCount: 2
                    })
                    category_text_loop = 0;
                    sleep(1000);
                    break;
                }
            }
            sleep(1000);
        }
        // ----------------------------------------------------
        tv_tab_title_loop = 0;
        sleep(1000);
        break;
    }

    // --------------------------------------------------------------------------------------
    sleep(1500); // 间隔等待
    // 第四步：
    // var tv_tab_title_loop = 5;
    // var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("样式");
    // while (tv_tab_title.exists() && tv_tab_title_loop > 0) {
    //     console.log("视频标题编辑: 查询<样式>按钮");
    //     --tv_tab_title_loop;
    //     var tv_tab_title_target = tv_tab_title.findOne(2000);
    //     if (tv_tab_title_target != null) {

    //         tv_tab_title_loop = 0;
    //         sleep(1000);
    //         break;
    //     }
    //     sleep(1000);
    // }
    // --------------------------------------------------------------------------------------
}

// 定义一个数组完成列表，全部完成则为合格
var loop_0 = 5;
currentPkg = currentPackage();
while (currentPkg == PACKAGE_NAME && loop_0 > 0) {
    console.log("度加剪辑启动中");
    currentPkg = currentPackage();
    --loop_0;
    try {
        // 点击"首页"按钮
        var loop_1 = 5;
        var operation_name = text("首页");
        while (operation_name.exists() && loop_1 > 0) {
            console.log("点击: 首页");
            --loop_1;
            var target = operation_name.findOne(2000);
            if (target != null) {
                smartClick(target, {
                    offset: 28,
                    jitter: 8,
                    pointsCount: 8
                });
                loop_1 = 0;
                sleep(1000);
                break;
            }
            sleep(1500);
        }

        // 点击"AI成片"按钮
        var loop_2 = 5;
        var operation_name = text("AI成片");
        // console.log("operation_name: ", operation_name)
        while (operation_name.exists() && loop_2 > 0) {
            console.log("点击: AI 成片");
            --loop_2;
            var target = operation_name.findOne(2000);
            // console.log("target: ", target.exists())
            if (target != null) {
                smartClick(target, {
                    offset: 28,
                    jitter: 8,
                    pointsCount: 8
                });
                loop_2 = 0;
                sleep(1000);
                break;
            }
            sleep(1500);
        }

        // 请输入文本或使用
        var loop_3 = 5;
        var import_caption_edit = id("com.baidu.tzeditor:id/import_caption_edit");
        while (import_caption_edit.exists() && loop_3 > 0) {
            console.log("请输入文本或使用");
            --loop_3;
            var target = import_caption_edit.findOne(2000);
            if (target != null) {
                target.click();  // 点击会触发焦点请求
                target.setText("");
                sleep(1800);
                // var content = files.read(filePath);
                // target.setText(content + tmp_txt);

                var mark = false;
                var content = files.read(jsonPath, "utf-8"); // 读取 JSON 字符串
                var loadedSummary = JSON.parse(content);              // 解析为 JavaScript 对象
                // console.log("loadedSummary: ", loadedSummary)
                console.log("===== 读取到的摘要信息 =====");
                for (var fileName in loadedSummary) {
                    var contentLength = loadedSummary[fileName];
                    if (contentLength > 300 && contentLength < 950) { // 最小文本要达到300字
                        var filePath = files.join(baseDir, fileName); // 拼接文件
                        var content = files.read(filePath); // 读取文件
                        target.setText(content + tmp_txt); // 填充内容
                        console.log(fileName + " → 长度: " + contentLength);
                        mark = true;
                        break;
                    }
                }
                if (mark == false) {
                    console.log("错误: 新闻内容不符合要求。。。");
                    exit();
                } else {
                    for (var index = 1; index < 11; index++) {
                        toastLog(`${index} s`);
                        sleep(1000)
                    }
                }
                loop_3 = 0;
                sleep(1000);
                break;
            }
            sleep(1500);
        }

        // 生成视频
        var loop_4 = 5;
        var import_caption_deal = id("com.baidu.tzeditor:id/import_caption_deal");
        while (import_caption_edit.exists() && import_caption_deal.exists() && loop_4 > 0) {
            console.log("查找：生成视频");
            --loop_4;
            var target = import_caption_deal.findOne(2000);
            if (target != null) {
                smartClick(target, {
                    offset: 3,
                    jitter: 3,
                    pointsCount: 3
                });
                // ---------------------------------------------------
                sleep(3000);
                var tv_process_loop = 10;
                var tv_process = id("com.baidu.tzeditor:id/tv_process");
                while (tv_process.exists() && tv_process_loop > 0) {
                    console.log("生成视频中");
                    sleep(15000); // 休息15秒
                    --tv_process_loop;
                    var target = tv_process.findOne(2000);
                    if (target == null) {
                        tv_process_loop = 0;
                        sleep(1000);
                        break;
                    }
                    drawHeart(2000, 8);
                    sleep(15000); // 休息15秒
                }
                // ---------------------------------------------------
                loop_4 = 0;
                sleep(3000);
                break;
            }
            sleep(1500);
        }

        // ---------------------------------------------------
        sleep(3000);
        var tv_process_loop = 10;
        var tv_process = id("com.baidu.tzeditor:id/tv_process");
        while (tv_process.exists() && tv_process_loop > 0) {
            console.log("生成视频中");
            sleep(15000); // 休息15秒
            --tv_process_loop;
            var target = tv_process.findOne(2000);
            if (target == null) {
                tv_process_loop = 0;
                sleep(1000);
                break;
            }
            sleep(15000); // 休息15秒
        }


        var liveWindow_loop = 10;
        var liveWindow = id("com.baidu.tzeditor:id/liveWindow");
        while (liveWindow.exists() && liveWindow_loop > 0) {
            --liveWindow_loop;
            var liveWindow_target = liveWindow.findOne(2000);
            if (liveWindow_target == null) {
                sleep(1500);
                continue;
            }
            console.log("------ 视频开始编辑 ------");
            // --------------------------------------------------------------------------------------
            sleep(1500); // 间隔等待
            // 点击：包装 一键补空 画幅背景
            var loop_5 = 5;
            var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("包装"); // 剪辑 包装 音频
            while (tv_tab_title.exists() && loop_5 > 0) {
                console.log("[视频编辑]: 查询视频编辑<包装>按钮");
                --loop_5;
                var tv_tab_title_target = tv_tab_title.findOne(2000);
                if (tv_tab_title_target == null) {
                    sleep(1500);
                    continue;
                }
                console.log("[视频编辑]: 点击视频编辑<包装>按钮");
                smartClick(tv_tab_title_target, {
                    offset: 18,
                    jitter: 5,
                    pointsCount: 5
                });

                // ---------------------------------------------------
                sleep(1500);
                // 一键补空
                var tv_title_loop = 5;
                var tv_title = text("一键补空");
                while (tv_title.exists() && tv_title_loop > 0) {
                    console.log("[工具栏]: 查询<一键补空>按钮");
                    --tv_title_loop;
                    var tv_title_target = tv_title.findOne(2000);
                    if (tv_title_target == null) {
                        sleep(1500);
                        continue;
                    }
                    console.log("[工具栏]: 点击<一键补空>按钮");
                    smartClick(tv_title_target, {
                        offset: 3,
                        jitter: 3,
                        pointsCount: 3
                    });
                    // ---------------------------------------------------
                    sleep(3000);
                    var tv_process_loop = 10;
                    var tv_process = id("com.baidu.tzeditor:id/tv_process");
                    while (tv_process.exists() && tv_process_loop > 0) {
                        console.log("[工具栏]: 一键补空中");
                        --tv_process_loop;
                        var target = tv_process.findOne(2000);
                        if (target == null) {
                            tv_process_loop = 0;
                            sleep(1000);
                            break;
                        }
                        sleep(15000); // 休息15秒
                    }
                    // ---------------------------------------------------
                    tv_title_loop = 0;
                    sleep(1000);
                    break;
                }

                // ---------------------------------------------------
                sleep(1500);
                // 查找 画幅背景
                var loop_6 = 5;
                var rv_bar_list0 = id("com.baidu.tzeditor:id/rv_bar_list0");
                while (rv_bar_list0.exists() && loop_6 > 0) {
                    console.log("[工具栏]: 查询<画幅背景>按钮");
                    --loop_6;
                    if (text("画幅背景").exists()) {
                        // 第一步
                        var tv_title_loop = 5;
                        var tv_title = text("画幅背景");
                        while (tv_title.exists() && tv_title_loop > 0) {
                            --tv_title_loop;
                            var tv_title_target = tv_title.findOne(2000);
                            if (tv_title_target == null) {
                                sleep(1500);
                                continue;
                            }
                            console.log("[工具栏]: 点击<画幅背景>按钮");
                            smartClick(tv_title_target, {
                                offset: 28,
                                jitter: 8,
                                pointsCount: 8
                            });
                            tv_title_loop = 0;
                            sleep(1000);
                            break;
                        }

                        // 第二步
                        var tv_tab_title_loop = 5;
                        var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("背景");
                        while (tv_tab_title.exists() && tv_tab_title_loop > 0) {
                            console.log("[画幅背景]: 查询<背景>按钮");
                            --tv_tab_title_loop;
                            var tv_tab_title_target = tv_tab_title.findOne(2000);
                            if (tv_tab_title_target == null) {
                                sleep(1500);
                                continue;
                            }
                            console.log("[画幅背景]: 点击<背景>按钮");
                            smartClick(tv_tab_title_target, {
                                offset: 18,
                                jitter: 8,
                                pointsCount: 3
                            });
                            tv_tab_title_loop = 0;
                            sleep(1000);
                            break;
                        }

                        // 第三步
                        sleep(1500);
                        var recyclerView_loop = 5;
                        var recyclerView = id("com.baidu.tzeditor:id/recyclerView");
                        while (recyclerView.exists() && recyclerView_loop > 0) {
                            console.log("[画幅背景]-TAB: 查询推荐列表的中第四个虚化背景");
                            --recyclerView_loop;
                            var recyclerView_target = id("com.baidu.tzeditor:id/recyclerView").findOne(2000);
                            if (recyclerView_target != null) {
                                var target_list = recyclerView_target.find(className("android.widget.FrameLayout"))
                                if (target_list.length == 0) {
                                    sleep(2000);
                                } else {
                                    console.log("[画幅背景]-TAB: 点击推荐列表的中第四个虚化背景");
                                    console.log(`[画幅背景]-TAB: 推荐列表共有${target_list.length}个选项`);
                                    smartClick(target_list[4], {
                                        offset: 28,
                                        jitter: 8,
                                        pointsCount: 8
                                    });
                                    recyclerView_loop = 0;
                                    sleep(1000);
                                    break;
                                }
                            }
                            sleep(1500);
                        }

                        // 第四步
                        var checkbox_loop = 5;
                        var cb_apply_all_tab = id("com.baidu.tzeditor:id/cb_apply_all_tab");
                        while (cb_apply_all_tab.exists() && checkbox_loop > 0) {
                            console.log("[画幅背景]-TAB: 查询全部按钮");
                            --checkbox_loop;
                            let checkbox_target = cb_apply_all_tab.findOne(2000);
                            if (checkbox_target == null) {
                                sleep(1500);
                                continue;
                            }
                            if (checkbox_target.isChecked()) {
                                console.log("[画幅背景]-TAB: 已选全部按钮");
                            } else {
                                console.log("[画幅背景]-TAB: 点击全部按钮");
                                checkbox_target.click(); // 如果未选中则勾选
                            }
                            checkbox_loop = 0;
                            sleep(1000);
                            break;
                        }

                        // 第五步
                        var bottom_loop = 5;
                        var rl_bottom_confirm = id("com.baidu.tzeditor:id/rl_bottom_confirm");
                        while (rl_bottom_confirm.exists() && bottom_loop > 0) {
                            console.log("[画幅背景]-TAB: 查询确认按钮");
                            --bottom_loop;
                            var bottom_target = rl_bottom_confirm.findOne(2000);
                            if (bottom_target == null) {
                                sleep(1500);
                                continue;
                            }
                            console.log("[画幅背景]-TAB: 点击确定按钮");
                            bottom_target.click(); // 如果未选中则勾选
                            bottom_loop = 0;
                            sleep(1000);
                            break;
                        }

                        // 虚拟背景设置完成
                        loop_6 = 0;
                        sleep(1500);
                        break;
                    }
                    var target = rv_bar_list0.findOne(2000);
                    if (target == null) {
                        sleep(1500);
                        continue;
                    }
                    // 向左滑动工具栏
                    // DebugRect.debugRect(target); // 可视化控件
                    // var cy = device.height / 2;
                    var cy = target.bounds().centerY();
                    multiFingerStraightSwipe([
                        // 功能：两根手指水平向左平行移动
                        { sx: 900, sy: cy - 30, ex: 100, ey: cy - 30 },
                        { sx: 900, sy: cy + 30, ex: 100, ey: cy + 30 },
                        // 功能：两根手指水平向右平行移动
                        // { sx: 100, sy: cy - 30, ex: 700, ey: cy - 30 },
                        // { sx: 100, sy: cy + 30, ex: 700, ey: cy + 30 },
                    ], 500);
                    sleep(1500);
                }

                // ---------------------------------------------------
                sleep(1500);
                // 查找 视频轨道
                var editor_loop = 5;
                var editor = id("editor_multi_thumbnail_sequence_view");
                while (editor.exists() && editor_loop > 0) {
                    console.log("[视频轨道]: 查询轨道区域");
                    --editor_loop;
                    var seekBar = editor.findOne(2000);
                    if (seekBar == null) {
                        sleep(1500);
                        continue;
                    }
                    console.log("[视频轨道]: 滑动轨道区域");
                    var cy = seekBar.bounds().centerY();
                    var ram = random(cy, cy + 300);
                    multiFingerBezierSwipe([
                        { sx: ram, sy: cy - 60, ex: ram - 100, ey: cy - 60, offset: 20, jitter: 5 },
                    ], 600, { pointsCount: 20 });
                    editor_loop = 0;
                    sleep(2000);
                    break;
                }

                // ---------------------------------------------------
                loop_5 = 0;
                sleep(1500);
                break;
            }

            // --------------------------------------------------------------------------------------
            sleep(1500); // 间隔等待
            // 视频标题
            var rect = liveWindow_target.bounds();
            var cx = rect.centerX();
            var cy = rect.centerY();
            drawHeart(2000, 5, cx, cy);
            // rect.left = cx / 2; // 手机的坐标向右边移动 270
            // rect.right = rect.right - cx / 2; // 手机的坐标向左边移动 270
            // rect.top = cy / 2 - 40; // 手机的坐标向下边移动 326
            // rect.bottom = cy - cy / 3 - 30; // 手机的坐标向上边移动 874 （1332 - 458= 874）
            // DebugRect.debugRect(liveWindow_target, rect); // 可视化控件

            // 视频标题的位置
            var left = cx / 2; // 手机的坐标向右边移动 270
            var right = rect.right - cx / 2; // 手机的坐标向左边移动 270
            var top = cy / 2 - 40; // 手机的坐标向下边移动 326
            var bottom = cy - cy / 3 - 30; // 手机的坐标向上边移动 874 （1332 - 458= 874）

            var xxx = (left + right) / 2;
            var yyy = (top + bottom) / 2;
            var tv_title_loop = 5;
            var press_loop = press(xxx, yyy, 80);
            while (press_loop && tv_title_loop > 0) {
                --tv_title_loop;
                console.log("[视频标题]: 点击<标题>操作");
                var tv_title = id("com.baidu.tzeditor:id/tv_title").text("编辑");
                if (tv_title.exists()) {
                    try {
                        sleep(1500);
                        press(xxx, yyy, 80);
                        sleep(250);
                        press(xxx, yyy, 80);
                        console.log("[视频标题]: 执行<标题>操作");
                        tv_title_loop = 0;
                        sleep(1500);
                        break;
                    } catch (e) {
                        console.log("[视频标题]: " + e.message);
                        toast("[视频标题]: " + e.message);
                    }
                } else {
                    yyy = yyy + 50;
                    press_loop = press(xxx, yyy, 80);
                }
            }
            // 执行操作【需要编辑标题】
            edit({
                "标题": "视频标题",
            });
            // --------------------------------------------------------------------------------------
            // "字体正式下标": false,
            // "样式字色下标": false,
            // "样式描边色下标": false,
            // "样式底色下标": false,
            // "花字黄色系下标": false,
            if (task_list["缩小视频标题"]==false) {
                sleep(1500); // 间隔等待
                // var cx = rect.centerX();
                // var cy = rect.centerY();
                multiFingerStraightSwipe([
                    { sx: cx, sy: cy - 1.5, ex: cx, ey: cy - 1 },
                    { sx: cx, sy: cy + 1.5, ex: cx, ey: cy + 1 }
                ], 500);
                console.log("[视频标题-捏合]：缩小视频标题");
                task_list["缩小视频标题"] = true;
            }

            // --------------------------------------------------------------------------------------
            sleep(1500); // 间隔等待
            // 视频字幕
            // rect = liveWindow_target.bounds();
            // rect.left = cx / 2; // 手机的坐标向右边移动 270
            // rect.right = rect.right - cx / 2; // 手机的坐标向左边移动 270
            // rect.top = cy + cy / 3; // 手机的坐标向下边移动 732
            // rect.bottom = rect.bottom - cy / 3; // 手机的坐标向上边移动 244 （1332 - 1088= 244）
            // DebugRect.debugRect(liveWindow_target, rect); // 可视化控件
            // setInterval(function () { }, 1000);
            // console.log("[ScriptQueue] 主脚本保持运行中...");
            // sleep(15000);

            var left = cx / 2; // 手机的坐标向右边移动 270
            var right = rect.right - cx / 2; // 手机的坐标向左边移动 270
            // var top = cy + cy / 3; // 手机的坐标向下边移动 732
            // var bottom = rect.bottom - cy / 3; // 手机的坐标向上边移动 244 （1332 - 1088= 244）
            // var top = cy + cy / 4 + 50; // 手机的坐标向下边移动 732
            // var bottom = rect.bottom - cy / 2 + 50; // 手机的坐标向上边移动 244 （1332 - 1088= 244）
            var top = cy + cy / 4; // 手机的坐标向下边移动 732
            var bottom = rect.bottom - cy / 3; // 手机的坐标向上边移动 244 （1332 - 1088= 244）

            sleep(1500); // 间隔等待
            var xxx = (left + right) / 2;
            var yyy = (top + bottom) / 2;

            var tv_title_loop = 5;
            var press_loop = press(xxx, yyy, 80);
            while (press_loop && tv_title_loop > 0) {
                --tv_title_loop;
                console.log("[视频字幕]: 点击<字幕>操作");
                var tv_title = id("com.baidu.tzeditor:id/tv_title").text("批量编辑");
                if (tv_title.exists()) {
                    try {
                        sleep(1500);
                        press(xxx, yyy, 80);
                        sleep(250);
                        press(xxx, yyy, 80);
                        console.log("[视频字幕]: 执行<字幕>操作");
                        tv_title_loop = 0;
                        sleep(1500);
                        break;
                    } catch (e) {
                        console.log("[视频字幕]: " + e.message);
                        toast("[视频字幕]: " + e.message);
                    }
                } else {
                    yyy = yyy + 50;
                    press_loop = press(xxx, yyy, 80);
                }
            }
            // 执行操作【需要编辑字幕】
            edit({
                "标题": "视频字幕",
                "花字": false,
                "样式描边色下标": 6,
            });
            // --------------------------------------------------------------------------------------
            if (task_list["缩小视频字幕"]==false) {
                sleep(1500); // 间隔等待
                // var cx = rect.centerX();
                // var cy = rect.centerY();
                multiFingerStraightSwipe([
                    { sx: cx, sy: cy - 1.3, ex: cx, ey: cy - 1 },
                    { sx: cx, sy: cy + 1.3, ex: cx, ey: cy + 1 }
                ], 500);
                console.log("[视频字幕-捏合]：缩小视频字幕");
                task_list["缩小视频字幕"] = true;
            }

            drawHeart(2000, 5, cx, cy);
            sleep(1500); // 间隔等待
            // 执行第三次点击【退出视频编辑】
            var result6 = press(cx, cy, 80);
            if (result6) {
                console.log("[视频编辑]: 退出<字幕>操作");
            } else {
                console.log("[视频编辑]: 第六次点击失败");
            }

            // --------------------------------------------------------------------------------------
            sleep(1500); // 间隔等待
            var iv_confirm_loop = 10;
            var iv_confirm = id("com.baidu.tzeditor:id/iv_confirm");
            while (iv_confirm.exists() && iv_confirm_loop > 0) {
                console.log("查询保存按钮...");
                --iv_confirm_loop;
                var target = iv_confirm.findOne(2000);
                if (target == null) {
                    sleep(1500); // 休息1.5秒
                    continue;
                }
                console.log("点击保存按钮...");
                smartClick(target, {
                    offset: 2,
                    jitter: 1,
                    pointsCount: 2
                });
                iv_confirm_loop = 0;
                sleep(1000);
                break;
            }
            console.log("------ 视频结束编辑 ------");


            // --------------------------------------------------------------------------------------
            sleep(1500); // 间隔等待
            var tv_export_video_loop = 5;
            var tv_export_video = id("com.baidu.tzeditor:id/tv_export_video");
            while (tv_export_video.exists() && tv_export_video_loop > 0) {
                console.log("视频导出: 查询<导出>按钮");
                --tv_export_video_loop;
                var tv_export_video_target = tv_export_video.findOne(2000);
                if (tv_export_video_target == null) {
                    sleep(1500);
                    continue;
                }
                console.log("视频导出: 点击<导出>按钮");
                smartClick(tv_export_video_target, {
                    offset: 2,
                    jitter: 1,
                    pointsCount: 2
                });

                // --------------------------------------------------------------------------------------
                sleep(1500); // 间隔等待
                var export_tip_loop = 25;
                var export_tip = id("com.baidu.tzeditor:id/export_tip").text("导出中，熄屏或切换应用会导出失败哦");
                while (export_tip.exists() && export_tip_loop > 0) {
                    console.log("视频导出中...");
                    --export_tip_loop;
                    var target = export_tip.findOne(2000);
                    if (target == null) {
                        export_tip_loop = 0;
                        sleep(1500);
                        break;
                    }
                    sleep(5000); // 休息5秒
                    if (!export_tip.exists()) {
                        export_tip_loop = 0;
                        sleep(1500);
                        break;
                    }
                    var startX = device.width / 1.55;
                    var startY = device.height * 0.55;
                    var endX = device.width / 2.35;
                    var endY = device.height * 0.25;
                    HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                    sleep(8000); // 休息10秒
                    if (!export_tip.exists()) {
                        export_tip_loop = 0;
                        sleep(1500);
                        break;
                    }
                    drawHeart(2000, 8);
                    sleep(2000);
                    HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                    sleep(8000); // 休息10秒
                    if (!export_tip.exists()) {
                        export_tip_loop = 0;
                        sleep(1500);
                        break;
                    }
                    drawHeart(2000, 8);
                    sleep(1000);
                    HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                    sleep(8000); // 休息10秒
                    if (!export_tip.exists()) {
                        export_tip_loop = 0;
                        sleep(1500);
                        break;
                    }

                }

                // --------------------------------------------------------------------------------------
                sleep(1500); // 间隔等待
                var publish_loop = 5;
                var publish_to_baidu = text("发布到手机百度");
                while (publish_to_baidu.exists() && publish_loop > 0) {
                    console.log("视频导出: 查询到手机百度");
                    --publish_loop;
                    var target = publish_to_baidu.findOne(2000);
                    if (target == null) {
                        publish_loop = 0;
                        sleep(1500);
                        break;
                    }
                    console.log("视频导出: 发布到手机百度");
                    drawHeart(2000, 8);
                    smartClick(target, {
                        offset: 2,
                        jitter: 1,
                        pointsCount: 2
                    });
                    sleep(1500);
                    drawHeart(2000, 8);
                    sleep(5000); // 休息5秒
                    var startX = device.width / 1.55;
                    var startY = device.height * 0.55;
                    var endX = device.width / 2.35;
                    var endY = device.height * 0.25;
                    HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                    if (!publish_to_baidu.exists()) {
                        publish_loop = 0;
                        sleep(1500);
                        break;
                    }
                }


                tv_export_video_loop = 0;
                sleep(1000);
                break;
            }

            // --------------------------------------------------------------------------------------
            sleep(1500); // 间隔等待
        }

        var do_crop = id("com.baidu.tzeditor:id/do_crop");
        if (do_crop.exists()) {
            console.log("导出失败：去查看...");
            sleep(1000);
            loop_0 = 0;
            break;
        }

        var allTrue = Object.values(task_list).every(value => value == true);
        console.log("文字处理完成：", task_list); // false
        if (allTrue) {
            sleep(1000);
            loop_0 = 0;
            break;
        } else {
            console.log("重新进入页面...");
        }

    } catch (e) {
        toast("读取失败: " + e.message);
        exit()
    }
}



// 调节 SeekBar 到指定值（兼容版）
function setSeekBarValue(title, seekBarId, targetValue, textViewId, maxValue) {
    var seekBar = id(seekBarId).findOne(2000);
    if (!seekBar) {
        toast("未找到 SeekBar");
        return false;
    }

    // 1. 获取当前进度
    var currentValue = null;
    // 优先从 TextView 读取
    if (textViewId) {
        var tv = id(textViewId).findOne(500);
        if (tv) {
            var val = parseInt(tv.text());
            if (!isNaN(val)) currentValue = val;
        }
    }
    if (currentValue === null) {
        toast("无法获取当前进度");
        return false;
    }
    // 2. 获取最大值
    if (maxValue == undefined) {
        maxValue = 100;
        console.log("未获取到最大值，假设为 100");
    }


    if (targetValue < 0 || targetValue > maxValue) {
        toast("目标值超出范围 (0-" + maxValue + ")");
        return false;
    }

    // 3. 获取屏幕坐标
    var bounds = seekBar.bounds();
    var left = bounds.left, right = bounds.right;
    var top = bounds.top, bottom = bounds.bottom;
    var centerY = (top + bottom) / 2;
    var width = right - left;

    // 4. 计算滑块起点与终点 X 坐标
    var startRatio = currentValue / maxValue;
    var endRatio = targetValue / maxValue;
    var startX = left + startRatio * width;
    var endX = left + endRatio * width;

    // 边界限制
    startX = Math.min(Math.max(startX, left + 5), right - 5);
    endX = Math.min(Math.max(endX, left + 5), right - 5) + 25; // 【手动添加25】

    // 5. 执行滑动（若距离很小则点击）
    if (Math.abs(startX - endX) < 10) {
        // console.log("点击")
        click(endX, centerY);
    } else {
        // console.log("滑动")
        swipe(startX, centerY, endX, centerY, 300);
    }

    // 6. 等待并验证
    sleep(400);
    if (textViewId) {
        var tv2 = id(textViewId).findOne(500);
        if (tv2) {
            var newVal = parseInt(tv2.text());
            if (newVal === targetValue) {
                console.log("成功设置为 " + targetValue);
                return true;
            } else {
                console.log(`[${title}]: 设置后值为${newVal}，期望${targetValue}`);
                return false;
            }
        }
    }
    return true; // 若无法验证，默认成功
}
