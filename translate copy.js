/**
 * article.js - 文章处理
 */
var bezierPlus = require('./bezier.js');
var generateBezierPath = bezierPlus.generateBezierPath;
var multiFingerBezierSwipe = bezierPlus.multiFingerBezierSwipe;
var smartClick = bezierPlus.smartClick;
var drawHeart = bezierPlus.drawHeart;
var cx = device.width / 2;
var cy = device.height / 2;
// const DebugRect = require('./debug_rect.js');
const HumanSwipe = require('./human_swipe.js');
var LEN = 800;
var prompt = `
【任务定位】
对提供的新闻原文进行原创改写，成品适配大众新闻阅读，兼顾故事感、共情力与实用启发，严格控制全文总字数在 ${LEN} 字以内，不得超出。

【硬性创作规则】
1.原创底线：严禁照搬原文任何句子，全文重新遣词造句；完整保留原文时间、地点、人物、数据等全部客观事实，小众人名 / 地名补充真实背景，绝不虚构信息。
2.措辞句式：少用连词，灵活融入成语、俗语、名言；多用反问、疑问句式增强代入感；语言通俗口语化，摒弃官方生硬文风，句式多样，打造独特行文风格。
3.结构要求：彻底打乱原文框架，重新梳理逻辑；无小标题、无分点，通篇连贯；开篇设悬念抓眼球，结尾简短利落，杜绝冗余废话。
4.内容质感：深挖新闻核心，文字有感染力、能引发共鸣；传递正向启发，具备实用价值，避免内容堆砌。
5.输出规范：仅输出改写后的单个完整正文，单个完整全文后面不要显示（*字）,不附带任何无关说明、不要向我提出修改意见、参考资料、提炼文章书写意见和梳理意见。

【核心落地要求】
语言口语化，贴合日常表达；
客观陈述新闻事实，不夸大、不编造；
开篇强吸引力，快速抓住读者注意力；
严格卡 ${LEN} 字上限，超字即为不合格。
全文默认控制在450-600字（对应3分钟正常语速）

【输入格式】
输出内容：不得出现新闻作者名称。
输出要求：严格控制全文总字数在 ${LEN} 字以内，不得超出。
输出规范：仅输出改写后的单个完整正文，单个完整全文后面不要显示（*字）,不附带任何无关说明、不要向我提出修改意见、参考资料、提炼文章书写意见和梳理意见。

【禁止向我发出以下提问】
1.需要我帮你查找参考资料吗？
2.需要我帮你把这篇文章改写成更适合短视频口播的逐字稿，或者提炼几个能引发互动的评论区话题吗？
3.需要我帮你把这篇改写稿，调整为更适合短视频口播的逐字稿，或者提炼几个扎心金句用于朋友圈分享吗？
4.要不要我帮你把这篇关于“***”的改写稿，提炼成几个扎心金句用于朋友圈分享，或者改写成更适合短视频口播的逐字稿？
5.需要我帮你把这篇关于“***”的改写稿，提炼成几个扎心金句用于朋友圈分享，或者改写成更适合短视频口播的逐字稿吗？

待改写新闻原文如下：
------------------------
`;

var summary = {}; // 用于存储 { 文件名: 内容长度 }
var baseDir = "/storage/emulated/0/脚本/";
var jsonPath = baseDir + "summary.json";
files.write(jsonPath, "{}", "utf-8");



function start(content) {
    var loop = true;
    var result = "";
    var reCount = 5;
    // var len = content.length; // 423
    // console.log("文章长度: ", len)
    while (loop && reCount > 0) {
        console.log("元宝改写文章");
        --reCount;

        // 切换成语音输入
        var loop_1 = 5;
        var tvHoldDownSpeak = id("com.tencent.hunyuan.app.chat:id/tvHoldDownSpeak");
        while (tvHoldDownSpeak.exists() && loop_1 > 0) { // 切换到输入文字（默认是语音: [按住 说话]）
            console.log("切换成语音输入");
            --loop_1;
            var target = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay").findOne(2000);
            if (target == null) {
                sleep(1500);
                continue;
            }
            smartClick(target, {
                offset: 18,
                jitter: 8,
                pointsCount: 3
            });
            sleep(1000);
            loop_1 = 0;
            break;
        }

        // 发消息或按住说话
        var loop_2 = 5;
        var edConversationInput = id("com.tencent.hunyuan.app.chat:id/edConversationInput");
        // console.log("edConversationInput: ", edConversationInput.exists())
        while (edConversationInput.exists() && loop_2 > 0) {
            console.log("发消息或按住说话");
            --loop_2;
            var editText = edConversationInput.findOne(3000);
            // console.log("editText: ", editText);
            if (editText != null) {
                editText.click();  // 点击会触发焦点请求
                editText.setText("");
                sleep(1800);
                if (result == "") {
                    editText.setText(content);
                } else {
                    // 获取剪贴板内容
                    var clip = getSharedData("clipboard");
                    if (!clip) {
                        console.log("[改写] 等待剪贴板事件...");
                        clip = waitForClipboard(5000);
                    }
                    if (!clip) {
                        console.log("[改写] ❌ 未获取到内容");
                        sleep(1000);
                        loop_2 = 0;
                        break;
                    }
                    editText.setText(prompt + clip);
                    setSharedData("clipboard", "")
                }
                sleep(1000);
                loop_2 = 0;
                break;
            }
        }

        // 点击 发送按钮
        var loop_3 = 5;
        var fl_slot_send_stop = id("com.tencent.hunyuan.app.chat:id/fl_slot_send_stop");
        while (fl_slot_send_stop.exists() && loop_3 > 0) {
            console.log("点击发送按钮");
            --loop_3;
            var target = fl_slot_send_stop.findOne(2000);
            if (target != null) {
                smartClick(target, {
                    offset: 28,
                    jitter: 8,
                    pointsCount: 3
                });

                // 中断模型回复
                sleep(1500);
                var loop_send = 10;
                var fl_slot_send_stop = id("com.tencent.hunyuan.app.chat:id/fl_slot_send_stop");
                while (fl_slot_send_stop.exists() && loop_send > 0) {
                    console.log("模型改写中...")
                    sleep(2500);
                    --loop_send;
                    var target = fl_slot_send_stop.findOne(2000);
                    if (target == null) {
                        loop_send = 0;
                        break;
                    }
                    sleep(10000);
                }
                sleep(1000);
                loop_3 = 0;
                break;
            }
        }

        sleep(1000);
        // 下滑页面到模型回答底部
        var loop_4 = 15;
        var chat_image_arrow_down = desc("下滑页面到模型回答底部");
        while (chat_image_arrow_down.exists() && loop_4 > 0) {
            console.log("下滑页面到模型回答底部");
            --loop_4;
            drawHeart(1500, 5);
            sleep(1500);
            var startX = device.width / 1.55;
            var startY = device.height * 0.55;
            var endX = device.width / 2.35;
            var endY = device.height * 0.25;
            HumanSwipe.randomSwipe(startX, startY, endX, endY); // 随机滑动
            sleep(1500);
            if (!chat_image_arrow_down.exists()) {
                loop_4 = 0;
                break;
            }
        }

        // 复制本次模型回答
        var loop_5 = 5;
        var copy = desc("复制本次模型回答");
        while (copy.exists() && loop_5 > 0) {
            console.log("复制本次模型回答");
            --loop_5;
            var target = copy.findOne(2000);
            if (target != null) {
                smartClick(target, {
                    offset: 8,
                    jitter: 8,
                    pointsCount: 3,
                    duration: 250,
                });
                sleep(1000);
                getClipContent();  // 上面已经点击复制了，这里访问剪贴板
                sleep(1000);
                loop_5 = 0;
                break;
            }
        }

        // 长按"复制本次模型回答"时,会出现弹窗,里面有"复制"按钮
        var loop_6 = 5;
        var chats_message_menu_item_text = id("com.tencent.hunyuan.app.chat:id/chats_message_menu_item_text");
        while (chats_message_menu_item_text.exists() && loop_6 > 0) {
            console.log("长按: 复制本次模型回答");
            --loop_6;
            var copy_chats = chats_message_menu_item_text.findOne(2000);
            if (copy_chats != null) {
                smartClick(copy_chats, {
                    offset: 8,
                    jitter: 8,
                    pointsCount: 5,
                    duration: 250,
                    useFingerAnimation: true,
                });
                sleep(1000);
                getClipContent(); // 上面已经点击复制了，这里访问剪贴板
                // ui.post(function () { // 获取剪贴板内容
                //     floatWindow.focus.click();  // 切换一次焦点
                //     // 如果需要延迟再点译，可以用 setTimeout
                //     setTimeout(function () {
                //         floatWindow.translate.click(); // 读取并翻译
                //         floatWindow.focus.click();  // 切换一次焦点
                //     }, 100);
                // });

                sleep(1000);
                loop_6 = 0;
                break;
            }
        }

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
        result = clip;
        if(result.length > 300){ // 最小文本要达到300字
            var fileName = "新闻_" + (reCount) + ".txt";
            var filePath = files.join(baseDir, fileName);
            // var filePath = `/storage/emulated/0/脚本/元宝文章${reCount}.txt`;
            files.write(filePath, result, "utf-8");
            console.log("改写文章长度: " + result.length);
            console.log("信息已保存至: " + filePath);
            // 记录到 summary 对象中
            summary[fileName] = result.length;
            sleep(1500);
        }
        // 退出
        if (LEN >= result.length) {
            loop = false;
            reCount = 0;
            result = "";
            break;
        }
    }

    var jsonString = JSON.stringify(summary, null, 2);
    files.write(jsonPath, jsonString, "utf-8");
    console.log("摘要已保存到: " + jsonPath);
    sleep(2500);
}

function main() {
    // childLog("开始处理文章...");
    // updateWindow("📖");




    // 获取剪贴板内容
    var clip = getSharedData("clipboard");
    if (!clip) {
        console.log("[改写] 等待剪贴板事件...");
        clip = waitForClipboard(5000);
    }

    if (!clip) {
        console.log("[改写] ❌ 未获取到内容");
        updateWindow("❌");
        return;
    }
    if (clip == "") {
        console.log("[改写] ❌ 未获取到内容");
        updateWindow("❌");
        return;
    }
    console.log("[改写]: " + clip);
    var content = prompt + clip;
    start(content);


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




var PACKAGE_NAME = "com.tencent.hunyuan.app.chat";
var currentPkg = currentPackage();
if (currentPkg == PACKAGE_NAME) {
    toastLog("元宝app启动中...");
    main();
} else {
    if (["com.baidu.tzeditor"].includes(currentPkg)) {
        toastLog("正在启动度加剪辑...");
    } else {
        console.log(currentPkg)
        toastLog("元宝app不在前台，重新启动");
        launch(PACKAGE_NAME); // 打开App
        sleep(5000);
        main();
    }
}