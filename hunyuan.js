// ============================================
// bezier.js
// 基于 bezier.js 的多指手势示例库
// 兼容 Auto.js Pro v8 (Rhino)
// ============================================
var bezierPlus = require('./bezier.js');
var generateBezierPath = bezierPlus.generateBezierPath;
var smartClick = bezierPlus.smartClick;
var cx = device.width / 2;
var cy = device.height / 2;
// const DebugRect = require('./debug_rect.js');
const HumanSwipe = require('./human_swipe.js');

var LEN = 800;


// var tmp_txt = `生成内容字数必须少于${LEN}字......`;
// var content = "190 台大巴全报废，亏67亿后，日本抱怨中国制造，实则被自己坑了►在这里，听见中国走向世界的号角B大家好呀！欢迎来到本期山河时评。190台大巴全趴窝，损失67亿日元，日本自己一顿瞎操作作出来的死，凭什么让中国制造来背这口大黑锅？6月26日，日媒爆料大阪世博会出了个大洋相。原本用来撑门面的190台电动大巴，因为故障频发，直接被大阪地铁官方敲定全部报废，拉去废弃物处理厂拆解。不过日本媒体这次出奇地整齐划一，枪口一致对外，大喊“都是中国制造惹的祸”。但这事儿真能怪咱们吗？B拒绝优等生，非要选个“皮包公司”事情的起因，还得从大阪世博会电动接驳大巴的公开招标说起。大家都知道，现在全球新能源车谁最牛？毫无疑问是中国。当时，像比亚迪这样的中国头部新能源车企，带着极其成熟的方案去竞标。要技术有技术，要口碑有口碑，按正常逻辑，这单子妥妥是咱们的。可就在这关键时刻，半路杀出个程咬金。时任日本经济产业大臣西村康稔一听消息，直接急眼了，强行出面叫停了招标。"
// var content = "扛不住了！西班牙护士集体出走：宁可去挪威也不想回国受罪西班牙护士外流：“我们热爱这份工作，但现实条件让人喘不过气”，医疗负担过重、缺乏稳定性以及薪资偏低，正推动越来越多西班牙医护人员前往海外工作。凯莉娅在坎塔布里亚一家医院重症监护室当护士，已经6年。完成本科和硕士学习后，她如今得到的只是一份临时聘用合同，而且已经处于延期状态，无法给她所需要的安全感。繁重的医疗工作和缺乏规划的工作安排，也让情况雪上加霜。因此，她正考虑出国工作。她在接受采访时说：“我现在正在办理手续，想去英国和爱尔兰工作。”她的男友塞尔希奥正在英国等她。塞尔希奥2015年离开西班牙，原因也大致相同。“我主要是想要一份稳定的工作。2010年毕业后，我花了5年时间四处找工作，但始终找不到。你可能拿到一份1个月的合同，合同和合同之间的空档期，又得继续找下一份工作；根本谈不上休假。”他说。像他们这样收拾行李、离开西班牙的护士并不少。西班牙护理总委员会数据显示，2025年申请出国工作的护士人数同比增加20%，共有1356名护士将离开西班牙国家卫生系统，到海外寻找更好的机会。西班牙护理总委员会主席弗洛伦蒂诺·佩雷斯·拉亚说：“看到西班牙高校每年培养出成千上万名护士，最后却因为各自治区提供的条件太差，以及当前卫生系统工作负担过重，被迫去国外找工作，这令人痛心。”和凯莉娅一样，塞尔希奥也在重症监护室工作，但工作条件截然不同。“他们在西班牙承受的工作量根本不现实。在重症监护室，我们最多负责1名3级病人，也就是最高风险病人；而他们最多要带2名，我觉得这太夸张了。”他说。凯莉娅强调，这并不是普通意义上的两名病人。“我负责的两名病人通常都插着管，护理工作量非常大，还伴随着各种并发症，重症监护病房一个床位里还有大量设备……而且你不只是负责这两个人，有时候我还要兼顾另外8名病人。”她说。在凯莉娅看来，西班牙的日常工作“让人筋疲力尽”，最主要的原因是人手不足。她表示，如果自己离开，工作条件会大幅改善。换一个国家，意味着排班可以提前规划，休假也能按自己的意愿安排，而不是完全服从科室需要。加班会换来额外收入，而不是“等医院方便时再补休”；节假日值班的报酬也会更高。塞尔希奥在伦敦的经历印证了这一点。“那里的制度灵活得多，也更容易和家庭生活协调。比如现在，我们可以选择自己想工作的日期，而且通常都会尽量尊重这个安排。”他说。伊齐娅尔如今在挪威当上门护理护士，已经7年。她原本也考虑过去英国发展，但英国“脱欧”让她改变了主意。“我2019年搬到挪威，到现在已经7年了，其中4年在奥斯陆做上门护理护士。”她说。她一直想去国外生活，而在西班牙的工作经历，只是进一步强化了这个念头。“我在医院工作了2年，这2年里我大概签了50份不同的合同。那种不知道什么时候还能再上班、会去哪里上班、和谁一起工作的状态，始终让人紧张。当然，你会学到很多：什么都得会，必须适应非常困难的情况，但人也会很快被耗尽。”她回忆说。正因如此，她很清楚，“很多西班牙护士离开，不是因为想走，而是因为撑不下去了”。一次和朋友去挪威旅行，最终让她下定决心。事实上，挪威正是西班牙护士最主要的目的地。“无论是办理执业许可还是找工作，都很容易。”伊齐娅尔说。她还提到，西班牙的护理本科学历在挪威很受认可，“我们完成护理学位时拿到的学分，比挪威本国护理毕业生达到的要求还多，所以他们认为我们具备足够知识，可以直接工作”。此外，由于人员短缺，挪威政府也为西班牙护士提供了不少便利。不过，她也强调，“挪威并不完美，医疗体系也有很多问题”。但至少，她不再像在西班牙那样，担心自己失业，或者因为候补用工制度受到惩罚。更重要的是，那里的工资足以“让人生活得下去，而且不止如此”，这在她刚开始职业生涯时的西班牙是无法想象的。“我可以存钱，可以旅行，也可以出去吃饭，而不用每次都精打细算。作为护士，本来就不可避免地要承受压力，而现在终于不用再额外背负那种持续不断的经济和工作焦虑，这是一种巨大的解脱。”她说。在挪威一家医院工作了3年的安德烈娅，也明显感受到差异。“我觉得最不一样的，是更容易获得岗位稳定性，另外医疗负担也更轻。至少在我待过的地方，压力水平明显低得多。”她说。她离开的目标，是改善收入和生活质量，“同时也想经历一种全新的个人生活”。她说：“促使人离开的，通常是这些工作条件；而决定是否留下，更多受适应情况和文化融入等因素影响。当地文化和社会环境差异很大，所以真正决定长期留下、在那里发展职业生涯的人，其实没有那么多。”如果有一天回到西班牙，她说，原因会是家人，但那仍是很久以后的事。在伦敦生活11年后，塞尔希奥已经不考虑回西班牙。“我已经非常适应伦敦了，甚至买了房子，这就是我想待的地方。”他说。凯莉娅没有把回国的大门彻底关上，伊齐娅尔也是如此，但前提是情况必须改变。伊齐娅尔说：“不是我不想待在西班牙，而是我不想再经历那样的压力。我伴侣在这里，我们住在一片很美的地方，一栋森林中的小房子里，我也很喜欢自己的工作。”对凯莉娅来说，如果要回去，首先必须改善护士与病人的配比。相关措施已在国会搁置6年。除此之外，护理专业分科也需要得到更好的认可。“在西班牙，好像我们什么都得会。我们不像医生那样，专业方向有明确认可。今天你在呼吸科，明天就可能被调去妇科，后天又去心内科。我们不可能什么都懂。”她说。她表示，这一问题已经影响到医疗安全。“我做病房护士的时候，一个班次里最多去过4个不同科室。到最后，你甚至不知道自己到底负责哪些病人，不知道自己在做什么，也不知道该给什么药。”她说。伊齐娅尔则认为，“如果更容易找到工作，合同不再这么短、这么零散，情况就会好很多”。她说：“西班牙护理的水平非常高，而我们得不到照顾、得不到重视，真的让人非常难过。西班牙医疗体系是这个国家最宝贵的东西，但遗憾的是，它正在被一点点拆解。护士非常坚韧，也非常能干，我们能承受很多，但到底能承受到什么程度？”作者：莉迪娅·埃尔南德斯·特列斯";
var result = "";
var tmp_txt = `
【任务定位】
对提供的新闻原文进行原创改写，成品适配大众新闻阅读，兼顾故事感、共情力与实用启发，严格控制全文总字数在 ${LEN} 字以内，不得超出。

【硬性创作规则】
1.原创底线：严禁照搬原文任何句子，全文重新遣词造句；完整保留原文时间、地点、人物、数据等全部客观事实，小众人名 / 地名补充真实背景，绝不虚构信息。
2.措辞句式：少用连词，灵活融入成语、俗语、名言；多用反问、疑问句式增强代入感；语言通俗口语化，摒弃官方生硬文风，句式多样，打造独特行文风格。
3.结构要求：彻底打乱原文框架，重新梳理逻辑；无小标题、无分点，通篇连贯；开篇设悬念抓眼球，结尾简短利落，杜绝冗余废话。
4.内容质感：深挖新闻核心，文字有感染力、能引发共鸣；传递正向启发，具备实用价值，避免内容堆砌。
5.输出规范：仅输出改写后的单个完整正文，单个完整全文后面不要显示（*字）,不附带任何无关说明、参考资料、、提炼文章书写意见和梳理意见。

【核心落地要求】
语言口语化，贴合日常表达；
客观陈述新闻事实，不夸大、不编造；
开篇强吸引力，快速抓住读者注意力；
严格卡 ${LEN} 字上限，超字即为不合格。
全文默认控制在450-600字（对应3分钟正常语速）

【输入格式】
输出要求：严格控制全文总字数在 ${LEN} 字以内，不得超出。
输出规范：仅输出改写后的单个完整正文，单个完整全文后面不要显示（*字）,不附带任何无关说明、参考资料、、提炼文章书写意见和梳理意见。

待改写新闻原文如下：
------------------------
`;
var content = `
${tmp_txt}
【天不说话，地不吭声，这三百余字却说透了中国人的顶级智慧】
点击链接打开👉 https://m.toutiao.com/is/GkWurfphqCQ/ 
GkWurfphqCQ :0am Axw:/ q@e.Ox
复制此条消息，打开「今日头条APP」或「今日头条极速版APP」后直接查看~
`;


// -----------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------
/**
 * 多个脚本排队运行（存储驱动版）
 * 兼容 Auto.js Pro 第一代 v8 (Rhino) 引擎
 */

// "ui";
var AGAIN = false; // 重新生成

// 创建悬浮窗
let floatWindow = floaty.window(
    <vertical bg="#adb5bd" w="32dp" padding="3">
        <text id="focus" w="*" h="30dp" gravity="center" textSize="20dp">
            焦
        </text>
        <View bg="#000000" h="1px"></View>
        <text id="translate" w="*" h="30dp" gravity="center" textSize="20dp">
            译
        </text>
        <View bg="#000000" h="1px"></View>
        <text id="exit" w="*" h="30dp" gravity="center" textSize="20dp">
            退
        </text>
    </vertical>
);

// 焦点状态（默认为获得焦点）
let focus = true;
// 初次显示时让悬浮窗获得焦点
ui.post(function () {
    floatWindow.requestFocus();
    setTimeout(() => {
        // getClip();
        // let content = getClip();
        // console.log("剪贴板:", content);
        floatWindow.disableFocus();
        focus = false;
    }, 600);
});
sleep(1000);


// ---------- 按钮事件 ----------
// 1. 焦点切换按钮
floatWindow.focus.click(() => {
    focus = !focus;
    if (focus) {
        floatWindow.requestFocus();
        floatWindow.focus.attr("textColor", "#ffffff");
    } else {
        floatWindow.disableFocus();      // 假设存在该方法
        floatWindow.focus.attr("textColor", "#000000");
    }
});

// 2. 翻译按钮（主动触发）
floatWindow.translate.click(() => {
    // 读取剪贴板
    var clip = getClip();
    if (!clip || clip.trim() === "") {
        toast("剪贴板为空");
        return;
    }
    result = clip;
    console.log("剪贴板内容:", clip.length);
    if (LEN >= clip.length) {
        AGAIN = true;
    } else {
        AGAIN = false;
    }

    // 执行翻译（需实现 translate 和 showInfo）
    // let info = translate(clip);
    // showInfo(info);
    // 示例：直接显示 toast
    // console.log("翻译内容: " + clip);
});

// 3. 退出按钮
floatWindow.exit.click(() => {
    floatWindow.close();   // 只关闭悬浮窗
    engines.myEngine().forceStop();
});

// -----------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------


// var collectionId = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay").findOne(3000);
// console.log(collectionId)
// DebugRect.debugRect(collectionId); // 可视化控件
// sleep(1000);

// 这里还需要判断是不是在元宝app页面
// app: com.tencent.hunyuan.app.chat
// com.tencent.hunyuan.app.chat
var PACKAGE_NAME = "com.tencent.hunyuan.app.chat";
var currentPkg = currentPackage();
console.log(currentPkg)
if (currentPkg == PACKAGE_NAME) {
    toastLog("元宝app启动中...");
} else {
    toastLog("元宝app不在前台，重新启动");
    launch(PACKAGE_NAME); // 打开App
    sleep(5000);
}

var baseDir = "/storage/emulated/0/脚本/";
var jsonPath = baseDir + "summary.json";

var summary = {}; // 用于存储 { 文件名: 内容长度 }

var loop = true;
var reCount = 5;
var len = content.length; // 423
console.log("文章长度: ", len)
while (loop && len > LEN && reCount > 0) {
    console.log("元宝改写文章");
    --reCount;

    // 切换成语音输入
    var loop_1 = 5;
    var tvHoldDownSpeak = id("com.tencent.hunyuan.app.chat:id/tvHoldDownSpeak");
    // console.log("tvHoldDownSpeak: ", tvHoldDownSpeak)
    while (tvHoldDownSpeak.exists() && loop_1 > 0) { // 切换到输入文字（默认是语音: [按住 说话]）
        console.log("切换成语音输入");
        --loop_1;
        // var target = desc("切换成语音输入").findOne(2000); // 没有找到
        var target = id("com.tencent.hunyuan.app.chat:id/ivConversationInputWay").findOne(2000);
        // console.log("target: ", target.exists())
        if (target != null) {
            smartClick(target, {
                offset: 28,
                jitter: 8,
                pointsCount: 3
            });
            sleep(1000);
            loop_1 = 0;
        }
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
            // editText.setText(content);
            if (result == "") {
                editText.setText(content);
            } else {
                editText.setText(tmp_txt + result);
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
            var loop_send = 5;
            var fl_slot_send_stop = id("com.tencent.hunyuan.app.chat:id/fl_slot_send_stop");
            while (fl_slot_send_stop.exists() && loop_send > 0) {
                sleep(2500);
                --loop_send;
                var target = fl_slot_send_stop.findOne(2000);
                if (target == null) {
                    loop_send = 0;
                    break;
                }
            }

            // ----------------------------------------------------------------------------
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
            sleep(1500);
            ui.post(function () { // 获取剪贴板内容
                floatWindow.focus.click();  // 切换一次焦点
                // 如果需要延迟再点译，可以用 setTimeout
                setTimeout(function () {
                    floatWindow.translate.click(); // 读取并翻译
                    floatWindow.focus.click();  // 切换一次焦点
                }, 100);
            });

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
            ui.post(function () { // 获取剪贴板内容
                floatWindow.focus.click();  // 切换一次焦点
                // 如果需要延迟再点译，可以用 setTimeout
                setTimeout(function () {
                    floatWindow.translate.click(); // 读取并翻译
                    floatWindow.focus.click();  // 切换一次焦点
                }, 100);
            });

            sleep(1000);
            loop_6 = 0;
            break;
        }
    }
    var fileName = "新闻_" + (reCount) + ".txt";
    var filePath = files.join(baseDir, fileName);
    // var filePath = `/storage/emulated/0/脚本/元宝文章${reCount}.txt`;
    files.write(filePath, result, "utf-8");
    console.log("信息已保存至: " + filePath);
    // 记录到 summary 对象中
    summary[fileName] = result.length;
    sleep(1500);

    // 退出
    if (AGAIN && LEN >= result.length) {
        loop = false;
        reCount = 0;
        break;
    }
}
// console.log("文章满足要求, 切换到度加剪辑App");
// var filePath = "/storage/emulated/0/脚本/元宝文章.txt";
// files.write(filePath, result);
// console.log("信息已保存至: " + filePath);

var jsonString = JSON.stringify(summary, null, 2);
files.write(jsonPath, jsonString, "utf-8");
console.log("摘要已保存到: " + jsonPath);
sleep(1500);


ui.post(function () { // 获取剪贴板内容
    floatWindow.exit.click();  // 退出
    // 如果需要延迟再点译，可以用 setTimeout
    // setTimeout(function () {
    //     floatWindow.translate.click(); // 读取并翻译
    //     floatWindow.focus.click();  // 切换一次焦点
    // }, 100);
});



// sleep(5000);
// setInterval(function () { }, 1000);
// console.log("[ScriptQueue] 主脚本保持运行中...");



// -----------------------------------------------------------------------------------------------------
// -----------------------------------------------------------------------------------------------------


