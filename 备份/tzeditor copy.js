// ============================================
// bezier.js
// 基于 bezier.js 的多指手势示例库
// 兼容 Auto.js Pro v8 (Rhino)
// ============================================
var bezierPlus = require('../bezier.js');
var generateBezierPath = bezierPlus.generateBezierPath;
var getStartEndPoints = bezierPlus.getStartEndPoints;
var multiFingerBezierSwipe = bezierPlus.multiFingerBezierSwipe;
var multiFingerStraightSwipe = bezierPlus.multiFingerStraightSwipe;
var smartClick = bezierPlus.smartClick;
var cx = device.width / 2;
var cy = device.height / 2;
const DebugRect = require('../debug_rect.js');
const HumanSwipe = require('../human_swipe.js');
// const SmartClick = require('./smart_click.js');

var tmp_txt = `

`;
var filePath = "/storage/emulated/0/脚本/元宝文章.txt";

const PACKAGE_NAME = "com.baidu.tzeditor"; // 今日头条包名
var currentPkg = currentPackage();
console.log(currentPkg)
// if (currentPkg == PACKAGE_NAME) {
//     toastLog("正在启动度加剪辑...");
// } else {
//     toastLog("度加剪辑app不在前台，重新启动");
//     launch(PACKAGE_NAME); // 打开App
//     sleep(5000);
// }

if (!files.exists(filePath)) {
    toastLog("文件不存在...");
    toast("文件不存在...");
    exit();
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

        // 点击"AI 成片"按钮
        var loop_2 = 5;
        var operation_name = text("AI 成片");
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
                var content = files.read(filePath);
                target.setText(content + tmp_txt);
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
            console.log("点击：生成视频");
            --loop_4;
            var target = import_caption_deal.findOne(2000);
            if (target != null) {
                smartClick(target, {
                    offset: 28,
                    jitter: 8,
                    pointsCount: 8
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

    } catch (e) {
        toast("读取失败: " + e.message);
    }

    var liveWindow_loop = 10;
    var liveWindow = id("com.baidu.tzeditor:id/liveWindow");
    while (liveWindow.exists() && liveWindow_loop > 0) {
        --liveWindow_loop;
        var liveWindow_target = liveWindow.findOne(2000);
        if (liveWindow_target != null) {
            console.log("--- 视频开始编辑 ---");
            var rect = liveWindow_target.bounds();
            var cx = rect.centerX();
            var cy = rect.centerY();

            // rect.left = cx / 2; // 手机的坐标向右边移动 270
            // rect.right = rect.right - cx / 2; // 手机的坐标向左边移动 270
            // rect.top = cy / 2 - 40; // 手机的坐标向下边移动 326
            // rect.bottom = cy - cy / 3 - 30; // 手机的坐标向上边移动 874 （1332 - 458= 874）
            // DebugRect.debugRect(liveWindow_target, rect); // 可视化控件

            // 视频标题
            var left = cx / 2; // 手机的坐标向右边移动 270
            var right = rect.right - cx / 2; // 手机的坐标向左边移动 270
            var top = cy / 2 - 40; // 手机的坐标向下边移动 326
            var bottom = cy - cy / 3 - 30; // 手机的坐标向上边移动 874 （1332 - 458= 874）

            var xxx = (left + right) / 2;
            var yyy = (top + bottom) / 2;

            // --------------------------------------------------------------------------------------
            // 执行第一次点击【需要编辑标题】
            var result1 = press(xxx, yyy, 80);
            if (result1) {
                console.log("1-视频标题: 点击<标题>操作");
            } else {
                console.log("1-视频标题: 第一次点击失败");
            }

            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);

            var tv_title_loop = 5;
            var tv_title = id("com.baidu.tzeditor:id/tv_title").text("编辑");
            while (tv_title.exists() && tv_title_loop > 0) {
                console.log("2-视频标题: 查询<编辑>按钮");
                --tv_title_loop;
                var tv_title_target = tv_title.findOne(2000);
                if (tv_title_target != null) {
                    console.log("2-视频标题: 点击<编辑>按钮");
                    smartClick(tv_title_target, { // 【这里等会解开】
                        offset: 5,
                        jitter: 5,
                        pointsCount: 3
                    });

                    // ----------------------------------------------------
                    sleep(1000);
                    var tv_tab_title_loop = 5;
                    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("字体");
                    while (tv_tab_title.exists() && tv_tab_title_loop > 0) {
                        console.log("2.1-视频标题编辑: 查询<字体>按钮");
                        --tv_tab_title_loop;
                        var tv_tab_title_target = tv_tab_title.findOne(2000);
                        if (tv_tab_title_target != null) {
                            console.log("2.1-视频标题编辑: 点击<字体>按钮");
                            smartClick(tv_tab_title_target, {
                                offset: 5,
                                jitter: 5,
                                pointsCount: 3
                            });

                            // ----------------------------------------------------
                            sleep(1000); // 【需要手动操作之后才有】
                            var category_text_loop = 5;
                            // var category_text = id("com.baidu.tzeditor:id/category_text").text("最近")
                            var category_text = id("com.baidu.tzeditor:id/category_text").text("正式")
                            while (category_text.exists() && category_text_loop > 0) {
                                console.log("2.1.1-视频标题编辑: 查询<字体-正式>按钮");
                                --category_text_loop;
                                var category_text_target = category_text.findOne(2000);
                                if (category_text_target != null) {
                                    console.log("2.1.1-视频标题编辑: 点击<字体-正式>按钮");
                                    smartClick(category_text_target, {
                                        offset: 1,
                                        jitter: 1,
                                        pointsCount: 1
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = id("com.baidu.tzeditor:id/recyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];
                                    if (visibleView != null) {
                                        var target_list = visibleView.find(className("android.widget.FrameLayout"))
                                        if (target_list.length == 0) {
                                            sleep(2000);
                                        } else {
                                            console.log(`2.1.1.1-视频标题编辑-字体TAB: <字体-正式>列表共有${target_list.length}个选项`)
                                            console.log("2.1.1.1-视频标题编辑-字体TAB: 点击<兰亭特黑>字体样式");
                                            smartClick(target_list[4], {
                                                offset: 1,
                                                jitter: 1,
                                                pointsCount: 1
                                            });
                                            // ----------------------------------------------------
                                            category_text_loop = 0;
                                            sleep(1000);
                                            break;
                                        }
                                    }
                                    sleep(1000);
                                }
                                sleep(1000);
                            }
                            // ----------------------------------------------------

                            tv_tab_title_loop = 0;
                            sleep(1000);
                            break;
                        }
                        sleep(1000);
                    }

                    // ----------------------------------------------------
                    sleep(1000);
                    var tv_tab_title_loop = 5;
                    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("样式");
                    while (tv_tab_title.exists() && tv_tab_title_loop > 0) {
                        console.log("2.2-视频标题编辑: 查询<样式>按钮");
                        --tv_tab_title_loop;
                        var tv_tab_title_target = tv_tab_title.findOne(2000);
                        if (tv_tab_title_target != null) {
                            console.log("2.2-视频标题编辑: 点击<样式>按钮");
                            smartClick(tv_tab_title_target, {
                                offset: 10,
                                jitter: 8,
                                pointsCount: 5
                            });

                            // ----------------------------------------------------
                            sleep(1000);
                            var tv_tab_title_sh_loop = 5;
                            var tv_tab_title_sh = id("com.baidu.tzeditor:id/tv_tab_title").text("字色");
                            while (tv_tab_title_sh.exists() && tv_tab_title_sh_loop > 0) {
                                console.log("2.2.1-视频标题编辑: 查询<样式-字色>按钮");
                                --tv_tab_title_sh_loop;
                                var tv_tab_title_sh_target = tv_tab_title_sh.findOne(2000);
                                if (tv_tab_title_sh_target != null) {
                                    console.log("2.2.1-视频标题编辑: 点击<样式-字色>按钮");
                                    smartClick(tv_tab_title_sh_target, {
                                        offset: 28,
                                        jitter: 8,
                                        pointsCount: 8
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];

                                    var target_list = visibleView.find(className("android.widget.FrameLayout"))
                                    if (target_list.length == 0) {
                                        sleep(2000);
                                    } else {

                                        console.log(`2.2.1.1-视频标题编辑-样式TAB: <样式-字色>列表共有${target_list.length}个选项`)
                                        console.log("2.2.1.1-视频标题编辑-样式TAB: 点击第一个<字色>");
                                        smartClick(target_list[0], {
                                            offset: 1,
                                            jitter: 1,
                                            pointsCount: 1
                                        });
                                        // ----------------------------------------------------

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
                                console.log("2.2.2-视频标题编辑: 查询<样式-描边色>按钮");
                                --tv_tab_title_mbs_loop;
                                var tv_tab_title_mbs_target = tv_tab_title_mbs.findOne(2000);
                                if (tv_tab_title_mbs_target != null) {
                                    console.log("2.2.2-视频标题编辑: 点击<样式-描边色>按钮");
                                    smartClick(tv_tab_title_mbs_target, {
                                        offset: 1,
                                        jitter: 1,
                                        pointsCount: 2
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];

                                    var target_list = visibleView.find(className("android.widget.FrameLayout"))
                                    if (target_list.length == 0) {
                                        sleep(2000);
                                    } else {
                                        console.log(`2.2.2.1-视频标题编辑-样式TAB: <样式-描边色>列表共有${target_list.length}个选项`)
                                        console.log("2.2.2.1-视频标题编辑-样式TAB: 点击第一个<描边色>");
                                        smartClick(target_list[0], {
                                            offset: 1,
                                            jitter: 1,
                                            pointsCount: 1
                                        });
                                        // ----------------------------------------------------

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
                                console.log("2.2.3-视频标题编辑: 查询<样式-底色>按钮");
                                --tv_tab_title_ds_loop;
                                var tv_tab_title_ds_target = tv_tab_title_ds.findOne(2000);
                                if (tv_tab_title_ds_target != null) {
                                    console.log("2.2.3-视频标题编辑: 点击<样式-底色>按钮");
                                    smartClick(tv_tab_title_ds_target, {
                                        offset: 3,
                                        jitter: 3,
                                        pointsCount: 3
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];

                                    var target_list = visibleView.find(className("android.widget.FrameLayout"))
                                    if (target_list.length == 0) {
                                        sleep(2000);
                                    } else {
                                        console.log(`2.2.3.1-视频标题编辑-样式TAB: <样式-底色>列表共有${target_list.length}个选项`)
                                        console.log("2.2.3.1-视频标题编辑-样式TAB: 点击第一个<底色>");
                                        smartClick(target_list[0], {
                                            offset: 1,
                                            jitter: 1,
                                            pointsCount: 1
                                        });
                                        // ----------------------------------------------------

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
                        sleep(1000);
                    }

                    // ----------------------------------------------------
                    sleep(1500);
                    var tv_tab_title_loop = 5;
                    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("花字");
                    while (tv_tab_title.exists() && tv_tab_title_loop > 0) {
                        console.log("2.3-视频标题编辑: 查询<花字>按钮");
                        --tv_tab_title_loop;
                        var tv_tab_title_target = tv_tab_title.findOne(2000);
                        if (tv_tab_title_target != null) {
                            console.log("2.3-视频标题编辑: 点击<花字>按钮");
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
                                console.log("2.3.1-视频标题编辑: 查询<花字-黄色系>按钮");
                                --category_text_loop;
                                var category_text_target = category_text.findOne(2000);
                                if (category_text_target != null) {
                                    console.log("2.3.1-视频标题编辑: 点击<花字-黄色系>按钮");
                                    smartClick(category_text_target, {
                                        offset: 1,
                                        jitter: 1,
                                        pointsCount: 1
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = id("com.baidu.tzeditor:id/recyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];
                                    var FrameLayout = className("android.widget.FrameLayout");
                                    if (FrameLayout.exists()) {
                                        var target_list = visibleView.find(FrameLayout)
                                        if (target_list.length == 0) {
                                            sleep(2000);
                                        } else {
                                            console.log(`2.3.1.1-视频标题编辑-花字TAB: <花字-黄色系>列表共有${target_list.length}个选项`)
                                            console.log("2.3.1.1-视频标题编辑-花字TAB: 点击第八个<黄色系>");
                                            smartClick(target_list[7], {
                                                offset: 1,
                                                jitter: 1,
                                                pointsCount: 1
                                            });
                                            // ----------------------------------------------------

                                            category_text_loop = 0;
                                            sleep(1000);
                                            break;
                                        }
                                    }
                                }
                                sleep(1000);
                            }
                            // ----------------------------------------------------


                            tv_tab_title_loop = 0;
                            sleep(1000);
                            break;
                        }
                        sleep(2000);
                    }

                    // ----------------------------------------------------
                    // sleep(1000);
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
                    // ----------------------------------------------------

                    tv_title_loop = 0;
                    sleep(1000);
                    break;

                }
                sleep(1000);
            }


            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);

            // 执行第二次点击【推出编辑标题】
            var result2 = press(cx, cy, 80);
            if (result2) {
                console.log("3-视频标题: 退出<标题>操作");
            } else {
                console.log("3-视频标题: 退出<标题>操作失败");
            }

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
            var top = cy + cy / 4 + 50; // 手机的坐标向下边移动 732
            var bottom = rect.bottom - cy / 2 + 50; // 手机的坐标向上边移动 244 （1332 - 1088= 244）

            var xxx = (left + right) / 2;
            var yyy = (top + bottom) / 2;

            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);

            // 执行第三次点击【需要编辑字幕】
            var result3 = press(xxx, yyy, 80);
            if (result3) {
                try {
                    sleep(1500);
                    press(xxx, yyy, 80);
                    sleep(250);
                    press(xxx, yyy, 80);
                    console.log("4-视频字幕: 执行<字幕>操作");
                    sleep(1500);
                } catch (e) {
                    console.log("4-视频字幕: " + e.message);
                    toast("4-视频字幕: " + e.message);
                }
            } else {
                console.log("4-视频字幕: 第三次双击失败");
            }

            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);
            var tv_title_loop = 5;
            var tv_title = id("com.baidu.tzeditor:id/tv_title").text("批量编辑");
            while (tv_title.exists() && tv_title_loop > 0) {
                console.log("5-视频字幕: 查询<批量编辑>按钮");
                --tv_title_loop;
                var tv_title_target = tv_title.findOne(2000);
                if (tv_title_target != null) {
                    // 【不用点击】
                    // console.log("5-视频字幕: 点击<批量编辑>按钮");
                    // smartClick(tv_title_target, {
                    //     offset: 5,
                    //     jitter: 5,
                    //     pointsCount: 3
                    // });

                    // ----------------------------------------------------
                    sleep(1000); //  字体-正式 选择第五个
                    var tv_tab_title_loop = 5;
                    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("字体");
                    while (tv_tab_title.exists() && tv_tab_title_loop > 0) {
                        console.log("5.1-视频字幕编辑: 查询<字体>按钮");
                        --tv_tab_title_loop;
                        var tv_tab_title_target = tv_tab_title.findOne(2000);
                        if (tv_tab_title_target != null) {
                            console.log("5.1-视频字幕编辑: 点击<字体>按钮");
                            smartClick(tv_tab_title_target, {
                                offset: 5,
                                jitter: 5,
                                pointsCount: 3
                            });

                            // ----------------------------------------------------
                            sleep(1500); // 【需要手动操作之后才有】
                            var category_text_loop = 5;
                            // var category_text = id("com.baidu.tzeditor:id/category_text").text("最近")
                            var category_text = id("com.baidu.tzeditor:id/category_text").text("正式")
                            while (category_text.exists() && category_text_loop > 0) {
                                console.log("5.1.1-视频字幕编辑: 查询<字体-正式>按钮");
                                --category_text_loop;
                                var category_text_target = category_text.findOne(2000);
                                if (category_text_target != null) {
                                    console.log("5.1.1-视频字幕编辑: 点击<字体-正式>按钮");
                                    sleep(1500);
                                    smartClick(category_text_target, {
                                        offset: 2,
                                        jitter: 2,
                                        pointsCount: 2
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var recyclerView = id("com.baidu.tzeditor:id/recyclerView");
                                    if (recyclerView.exists()) {
                                        var allViews = recyclerView.find();
                                        // 获取所有匹配的控件（假设已有控件列表 allViews）
                                        var visibleView = allViews.filter(function (view) {
                                            var bounds = view.bounds();  // 或 view.boundsInScreen
                                            // 判断矩形是否与屏幕区域相交
                                            return bounds.left < screenWidth && bounds.right > 0 &&
                                                bounds.top < screenHeight && bounds.bottom > 0;
                                        })[0];
                                        var FrameLayout = className("android.widget.FrameLayout");
                                        if (FrameLayout.exists()) {
                                            var target_list = visibleView.find(FrameLayout)
                                            if (target_list.length == 0) {
                                                sleep(2000);
                                            } else {
                                                console.log(`视频字幕编辑-字体TAB: <字体-正式>列表共有${target_list.length}个选项`)
                                                console.log("视频字幕编辑-字体TAB: 点击<兰亭特黑>字体样式");
                                                smartClick(target_list[4], {
                                                    offset: 1,
                                                    jitter: 1,
                                                    pointsCount: 1
                                                });
                                            }
                                            // ----------------------------------------------------
                                            category_text_loop = 0;
                                            sleep(1000);
                                            break;
                                        }
                                    }
                                }
                                sleep(1000);
                            }
                            // ----------------------------------------------------

                            tv_tab_title_loop = 0;
                            sleep(1000);
                            break;
                        }
                        sleep(1000);
                    }

                    // ----------------------------------------------------
                    sleep(1500);
                    var tv_tab_title_loop = 5;
                    var tv_tab_title = id("com.baidu.tzeditor:id/tv_tab_title").text("样式");
                    while (tv_tab_title.exists() && tv_tab_title_loop > 0) {
                        console.log("5.2-视频字幕编辑: 查询<样式>按钮");
                        --tv_tab_title_loop;
                        var tv_tab_title_target = tv_tab_title.findOne(2000);
                        if (tv_tab_title_target != null) {
                            console.log("5.2-视频字幕编辑: 点击<样式>按钮");
                            smartClick(tv_tab_title_target, {
                                offset: 1,
                                jitter: 1,
                                pointsCount: 2
                            });

                            // ----------------------------------------------------
                            sleep(1000); // 样式 字色 第一个
                            var tv_tab_title_sh_loop = 5;
                            var tv_tab_title_sh = id("com.baidu.tzeditor:id/tv_tab_title").text("字色");
                            while (tv_tab_title_sh.exists() && tv_tab_title_sh_loop > 0) {
                                console.log("5.2.1-视频字幕编辑: 查询<样式-字色>按钮");
                                --tv_tab_title_sh_loop;
                                var tv_tab_title_sh_target = tv_tab_title_sh.findOne(2000);
                                if (tv_tab_title_sh_target != null) {
                                    console.log("5.2.1-视频字幕编辑: 点击<样式-字色>按钮");
                                    smartClick(tv_tab_title_sh_target, {
                                        offset: 28,
                                        jitter: 8,
                                        pointsCount: 8
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];

                                    var target_list = visibleView.find(className("android.widget.FrameLayout"))
                                    if (target_list.length == 0) {
                                        sleep(2000);
                                    } else {
                                        console.log(`5.2.1.1-视频字幕编辑-样式TAB: <样式-字色>列表共有${target_list.length}个选项`)
                                        console.log("5.2.1.1-视频字幕编辑-样式TAB: 点击第一个<字色>");
                                        smartClick(target_list[0], {
                                            offset: 3,
                                            jitter: 3,
                                            pointsCount: 2
                                        });
                                        // ----------------------------------------------------
                                        tv_tab_title_sh_loop = 0;
                                        sleep(1500);
                                        break;
                                    }
                                }
                                sleep(1500);
                            }

                            // ----------------------------------------------------
                            sleep(1500); // 样式 描边色 第七个（黑色），粗细 17
                            var tv_tab_title_mbs_loop = 5;
                            var tv_tab_title_mbs = id("com.baidu.tzeditor:id/tv_tab_title").text("描边色");
                            while (tv_tab_title_mbs.exists() && tv_tab_title_mbs_loop > 0) {
                                console.log("5.2.2-视频字幕编辑: 查询<样式-描边色>按钮");
                                --tv_tab_title_mbs_loop;
                                var tv_tab_title_mbs_target = tv_tab_title_mbs.findOne(2000);
                                if (tv_tab_title_mbs_target != null) {
                                    console.log("5.2.2-视频字幕编辑: 点击<样式-描边色>按钮");
                                    smartClick(tv_tab_title_mbs_target, {
                                        offset: 1,
                                        jitter: 1,
                                        pointsCount: 2
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];

                                    var target_list = visibleView.find(className("android.widget.FrameLayout"))
                                    if (target_list.length == 0) {
                                        sleep(2000);
                                    } else {
                                        console.log(`5.2.2.1-视频字幕编辑-样式TAB: <样式-描边色>列表共有${target_list.length}个选项`)
                                        console.log("5.2.2.1-视频字幕编辑-样式TAB: 点击第七个<描边色>");
                                        smartClick(target_list[6], {
                                            offset: 1,
                                            jitter: 1,
                                            pointsCount: 1
                                        });
                                        // ----------------------------------------------------
                                        sleep(1500);
                                        // 调节 SeekBar 到指定值（兼容版）
                                        setSeekBarValue("outline_sb_width", 17, "outline_sb_width_progress", 100);
                                        // ----------------------------------------------------
                                        tv_tab_title_mbs_loop = 0;
                                        sleep(1000);
                                        break;
                                    }
                                }
                                sleep(1000);
                            }

                            // ----------------------------------------------------
                            sleep(1000); // 样式 底色 第一个
                            var tv_tab_title_ds_loop = 5;
                            var tv_tab_title_ds = id("com.baidu.tzeditor:id/tv_tab_title").text("底色");
                            while (tv_tab_title_ds.exists() && tv_tab_title_ds_loop > 0) {
                                console.log("5.2.3-视频字幕编辑: 查询<样式-底色>按钮");
                                --tv_tab_title_ds_loop;
                                var tv_tab_title_ds_target = tv_tab_title_ds.findOne(2000);
                                if (tv_tab_title_ds_target != null) {
                                    console.log("5.2.3-视频字幕编辑: 点击<样式-底色>按钮");
                                    smartClick(tv_tab_title_ds_target, {
                                        offset: 3,
                                        jitter: 3,
                                        pointsCount: 3
                                    });

                                    // ----------------------------------------------------
                                    sleep(1500);
                                    // 获取屏幕宽高
                                    var screenWidth = device.width;
                                    var screenHeight = device.height;

                                    var allViews = className("androidx.recyclerview.widget.RecyclerView").find();
                                    // 获取所有匹配的控件（假设已有控件列表 allViews）
                                    var visibleView = allViews.filter(function (view) {
                                        var bounds = view.bounds();  // 或 view.boundsInScreen
                                        // 判断矩形是否与屏幕区域相交
                                        return bounds.left < screenWidth && bounds.right > 0 &&
                                            bounds.top < screenHeight && bounds.bottom > 0;
                                    })[0];

                                    var target_list = visibleView.find(className("android.widget.FrameLayout"))
                                    if (target_list.length == 0) {
                                        sleep(2000);
                                    } else {
                                        console.log(`5.2.3.1-视频字幕编辑-样式TAB: <样式-底色>列表共有${target_list.length}个选项`)
                                        console.log("5.2.3.1-视频字幕编辑-样式TAB: 点击第一个<底色>");
                                        smartClick(target_list[0], {
                                            offset: 1,
                                            jitter: 1,
                                            pointsCount: 1
                                        });
                                        // ----------------------------------------------------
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
                        sleep(1000);
                    }

                    // ----------------------------------------------------
                    tv_title_loop = 0;
                    sleep(1000);
                    break;
                }
                sleep(1000);
            }

            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);

            // 执行第四次点击【推出编辑字幕】
            var result4 = press(cx, cy, 80);
            if (result4) {
                console.log("6-视频字幕: 退出<字幕>操作");
            } else {
                console.log("6-视频字幕: 第四次点击失败");
            }

            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);

            // 执行第五次点击【需要编辑字幕】
            var result5 = press(xxx, yyy, 80);
            if (result5) {
                console.log("7-视频字幕: 执行<字幕>操作");
            } else {
                console.log("7-视频字幕: 第五次单击失败");
            }

            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);

            // var cx = device.width / 2;
            // var cy = device.height / 2;

            var cx = rect.centerX();
            var cy = rect.centerY();
            multiFingerStraightSwipe([
                { sx: cx, sy: cy - 1.5, ex: cx, ey: cy - 1 },
                { sx: cx, sy: cy + 1.5, ex: cx, ey: cy + 1 }
            ], 500);
            console.log("8-捏合：缩小视频字幕");

            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);

            // 执行第六次点击【推出编辑字幕】
            var result6 = press(cx, cy, 80);
            if (result6) {
                console.log("9-视频字幕: 退出<字幕>操作");
            } else {
                console.log("9-视频字幕: 第六次点击失败");
            }

            sleep(1500);
            var iv_confirm_loop = 10;
            var iv_confirm = id("com.baidu.tzeditor:id/iv_confirm");
            while (iv_confirm.exists() && iv_confirm_loop > 0) {
                console.log("10-查询保存修改按钮...");
                --iv_confirm_loop;
                var target = iv_confirm.findOne(2000);
                if (target != null) {
                    console.log("10-点击: 保存修改");
                    smartClick(target, {
                        offset: 1,
                        jitter: 1,
                        pointsCount: 1
                    });
                    iv_confirm_loop = 0;
                    sleep(1000);
                    break;
                }
                sleep(1500); // 休息1.5秒
            }

            console.log("--- 视频结束编辑 ---");


            // --------------------------------------------------------------------------------------
            // 间隔等待
            sleep(1500);
            var tv_export_video_loop = 5;
            var tv_export_video = id("com.baidu.tzeditor:id/tv_export_video");
            while (tv_export_video.exists() && tv_export_video_loop > 0) {
                console.log("11-视频导出: 查询<导出>按钮");
                --tv_export_video_loop;
                var tv_export_video_target = tv_export_video.findOne(2000);
                if (tv_export_video_target != null) {
                    console.log("11-视频导出: 点击<导出>按钮");
                    smartClick(tv_export_video_target, {
                        offset: 1,
                        jitter: 1,
                        pointsCount: 1
                    });

                    // ----------------------------------------------------
                    sleep(1500);
                    var export_tip_loop = 15;
                    var export_tip = id("com.baidu.tzeditor:id/export_tip").text("导出中，熄屏或切换应用会导出失败哦");
                    while (export_tip.exists() && export_tip_loop > 0) {
                        console.log("11-视频导出中...");
                        --export_tip_loop;
                        var target = export_tip.findOne(2000);
                        if (target == null) {
                            export_tip_loop = 0;
                            sleep(1500);
                            break;
                        }
                        sleep(5000); // 休息5秒
                        var startX = device.width / 1.55;
                        var startY = device.height * 0.55;
                        var endX = device.width / 2.35;
                        var endY = device.height * 0.25;

                        HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                        sleep(20000); // 休息20秒
                        HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                        sleep(20000); // 休息20秒
                        HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
                        sleep(20000); // 休息20秒
                    }

                    // // ----------------------------------------------------
                    // sleep(1500);
                    // var publish_to_baidu_loop = 10;
                    // var publish_to_baidu = id("com.baidu.tzeditor:id/publish_to_baidu").text("发布到手机百度");
                    // while (publish_to_baidu.exists() && publish_to_baidu_loop > 0) {
                    //     console.log("视频导出中...");
                    //     --publish_to_baidu_loop;
                    //     var target = publish_to_baidu.findOne(2000);
                    //     if (target != null) {
                    //         console.log("视频导出: 发布到手机百度");
                    //         smartClick(tv_export_video_target, {
                    //             offset: 1,
                    //             jitter: 1,
                    //             pointsCount: 1
                    //         });
                    //         publish_to_baidu_loop = 0;
                    //         sleep(1000);
                    //         break;
                    //     }
                    //     sleep(1500); // 休息1.5秒
                    // }

                    // ----------------------------------------------------
                    tv_export_video_loop = 0;
                    sleep(1000);
                    break;
                }
                sleep(1000);
            }

            // --------------------------------------------------------------------------------------
            liveWindow_loop = 0;
            sleep(1000);
            break;
        }
        sleep(1000);
    }


    var do_crop = id("com.baidu.tzeditor:id/do_crop");
    if (do_crop.exists()) {
        console.log("导出失败：去查看...");
    }

    if (true) {
        sleep(1000);
        loop_0 = 0;
        break;
    } else {
        console.log("重新进入页面...");
    }
}



// 调节 SeekBar 到指定值（兼容版）
function setSeekBarValue(seekBarId, targetValue, textViewId, maxValue) {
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
                console.log("设置后值为 " + newVal + "，期望 " + targetValue);
                return false;
            }
        }
    }
    return true; // 若无法验证，默认成功
}
