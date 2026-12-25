# 荒野纪元：丧尸围城 0.3 — Android APK 云构建包

本包把 0.2 手机 Web 3D 原型放进 Capacitor Android 外壳，并附带 GitHub Actions 自动构建工作流。

## 重要说明
- 这仍是轻量 Web 3D 游戏封装 APK，不是 Unity 原生 APK。
- 当前 Three.js 通过 jsDelivr CDN 加载，因此首次运行需要联网。
- GitHub Actions 生成的是 debug APK，适合个人测试，不是 Play 商店发布签名包。
- 构建结果必须由 GitHub Actions 成功生成；本包本身不是 APK。

## 只用安卓手机的操作
1. 在 GitHub 网站注册/登录账号： https://github.com
2. 创建一个新仓库，名称 `wilderness-era-android`，建议设为 Private。
3. 在仓库页面选择 Add file → Upload files。
4. 解压本 ZIP，把里面所有文件和 `.github` 文件夹上传到仓库根目录，提交到 `main`。
5. 打开仓库的 Actions 页面，选择 `Build Android APK` 工作流，点击 Run workflow。
6. 等待工作流绿色成功标记。
7. 打开该次运行记录，在 Artifacts 区域下载 `WildernessEra-debug-apk`。
8. 解压下载的 artifact，得到 `app-debug.apk`，点击安装。
9. 如 Android 提示禁止安装未知应用，只对你使用的浏览器/文件管理器临时授权“允许安装未知应用”，安装后可关闭该授权。

## 如果手机 GitHub 上传页面不方便
可先连接 GitHub 集成，再让我协助检查仓库和工作流状态。不要把 GitHub 密码、个人访问令牌或签名密钥发到聊天里。

## 当前原型功能
- Three.js 第一人称 3D 荒野场景
- 触屏摇杆移动、右侧滑动视角
- 近战攻击、感染者追踪和伤害
- 木材/石头/食物/水资源采集
- 生命、饥饿、口渴和简易昼夜变化
