import time
import sys
import pyautogui
from tqdm import tqdm
# pip install pyautogui tqdm
# python click_every_30min.py

def countdown_with_tqdm(seconds, desc="下次点击"):
    """使用 tqdm 显示倒计时进度条（每秒更新）"""
    with tqdm(total=seconds, desc=desc, unit="秒", ncols=80) as pbar:
        for _ in range(seconds):
            time.sleep(1)
            pbar.update(1)

def auto_click(interval_minutes=30, max_iterations=None):
    """
    每隔指定分钟数点击一次鼠标左键（当前位置），使用 tqdm 显示等待进度
    :param interval_minutes: 间隔分钟数
    :param max_iterations: 最多重复次数（None 表示无限重复）
    """
    interval_seconds = interval_minutes * 60
    total_seconds = interval_seconds
    
    # 决定循环次数：若 max_iterations 为 None，则用一个很大的数模拟无限循环
    if max_iterations is None:
        # 使用 range(10**9) 足够大，相当于无限循环（避免 while True）
        loop_range = range(10**9)
        print(f"脚本已启动，每 {interval_minutes} 分钟点击一次（无限循环）")
    else:
        loop_range = range(max_iterations)
        print(f"脚本已启动，每 {interval_minutes} 分钟点击一次，共 {max_iterations} 次")

    print("按 Ctrl + C 可安全退出程序\n")

    for click_count in loop_range:
        # 倒计时进度条
        countdown_with_tqdm(total_seconds, desc=f"第 {click_count + 1} 次点击倒计时")

        # 执行点击
        pyautogui.click()
        click_time = time.strftime('%Y-%m-%d %H:%M:%S')
        print(f"\n[{click_time}] 已完成第 {click_count + 1} 次点击\n")

        # 如果是有限次数且已经完成最后一次，退出循环
        if max_iterations is not None and click_count + 1 >= max_iterations:
            print("达到预设次数，脚本退出。")
            break

if __name__ == "__main__":
    # 示例：每 30 分钟点击一次，无限循环（不使用 while True）
    auto_click(28)
    
    # 如果想测试只点击 3 次，可改为 auto_click(30, max_iterations=3)