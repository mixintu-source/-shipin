var viewGroup_loop = 5;
var ViewGroup = className("android.view.ViewGroup");
while (ViewGroup.exists() && viewGroup_loop > 0) {
    console.log("新闻: 查询新闻内容");
    --viewGroup_loop;
    var viewGroup_list = ViewGroup.find();
    if (viewGroup_list == null || viewGroup_list.length == 0) {
        toastLog("无法提取新闻内容 ╭(╯^╰)╮");
        viewGroup_loop = 0;
        break;
    }

    // 提取信息
    console.log("新闻: 提取新闻内容");
    var content = "";
    if (viewGroup_list.length == 1) {
        var contentId = id("jae").findOne(1000);
        content = contentId.desc();
    } else {
        var contentId = id("y8").findOne(1000); // 这里之后要优化
        if (contentId == null) {
            for (var i = 0; i < viewGroup_list.length; i++) {
                console.log("新闻: 新闻内容", i);
                var btn = viewGroup_list[i];
                if (btn && btn.desc()) {
                    content += btn.desc();
                }
                // toastLog("找到：" + btn.desc());
            }
        } else {
            content = contentId.text();
        }

        console.log("content: ", content)
        if (content == "") {
            // 长按目标元素，触发系统菜单（全选、复制等选项）
            console.log("viewGroup_list: ", viewGroup_list[0])
            // viewGroup_list[0].longClick();

            // 获取屏幕宽高
            var screenWidth = device.width;
            var screenHeight = device.height;

            var visibleView = viewGroup_list.filter(function (view) {
                var bounds = view.bounds();  // 或 view.boundsInScreen
                // 判断矩形是否与屏幕区域相交
                // if (bounds.left < screenWidth && bounds.right > 0 &&
                //     bounds.top < screenHeight && bounds.bottom > 0) {
                //     DebugRect.debugRect(view); // 可视化控件
                // }
                return bounds.left < screenWidth && bounds.right > 0 &&
                    bounds.top < screenHeight && bounds.bottom > 0;
            })[1];


            // var target = viewGroup_list[0];
            var rect = visibleView.bounds();
            // var x = rect.centerX();
            // var y = rect.centerY();
            var x = (rect.left + rect.right) / 2;   // 计算中心X坐标
            var y = (rect.top + rect.bottom) / 2;   // 计算中心Y坐标
            console.log("计算中心: ", [x, y])


            // 4. 模拟按住（按下并保持500ms）
            // gesture() 参数说明：[延迟, 持续时间, [x1, y1], [x2, y2], ...]
            // 这里模拟手指按下后保持不动
            // gesture(0, 500, [x, y], [x, y]);  // 起点和终点相同，实现按住不动
            // gesture(0, [500, [x, y], [x, y]]);
            // gestures([
            //     [0, 500, [x, y], [x, y]]  // [延迟, 持续时间, 起点, 终点]
            // ]);
            // press(x, y, 1);  // 按下
            // sleep(500);      // 保持按住
            // press(x, y, 2);  // 抬起

            swipe(x, y, x, y, 1000);
            sleep(1300);
            rect.left = cx / 3;
            rect.right = rect.right - cx / 3;
            rect.top = cy - 130;
            rect.bottom = cy - 50;
            // DebugRect.debugRect(visibleView, rect); // 可视化控件

            var cxx = (rect.left + rect.right) / 2;   // 计算中心X坐标
            var cyy = (rect.top + rect.bottom) / 2;   // 计算中心Y坐标
            // console.log("计算中心: ", [cxx, cyy])
            var partWidth = (rect.right - rect.left) / 4;  // 168
            // console.log("partWidth: ", partWidth);
            // 假设全选在屏幕左下角附近
            click(info["全选"], cyy);
            sleep(400);
            // 假设复制在屏幕右下角附近
            click(info["复制"], cyy);



            // 稍等片刻，让菜单弹出来
            sleep(1000);

            // 点击“全选”按钮
            // 系统菜单中的按钮通常通过文本描述来定位
            var selectAllBtn = text("全选").findOne();
            if (selectAllBtn) {
                selectAllBtn.click();
            } else {
                toast("未找到“全选”按钮");
            }

            // 再点击“复制”按钮
            var copyBtn = text("复制").findOne();
            if (copyBtn) {
                copyBtn.click();
                toast("已复制");
            } else {
                toast("未找到“复制”按钮");
            }
        }

    }


    // var commentId = descMatches(/评论[,]\d*/).findOne(2000);
    // var collectionId = descMatches(/收藏[,]\d*/).findOne(2000);

    console.log("-----------------------------------");
    console.log("内容: " + content.substring(0, 200) + (content.length > 200 ? "..." : ""));
    console.log("-----------------------------------");



    viewGroup_loop = 0;
    break;
}