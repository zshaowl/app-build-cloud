# app-build-cloud

App 在线构建 · 云端打包（GitHub Actions）：
- `iOS 网页封装壳`：`.github/workflows/ios.yml`（macOS runner，XcodeGen + xcodebuild，输出未签名 ipa）
- `桌面端网页封装壳`：`.github/workflows/desktop.yml`（Windows / macOS / Linux，Tauri 2，输出 exe / dmg / deb / AppImage）
- `docs/`：GitHub Pages 说明页

由管控台通过 GitHub API `workflow_dispatch` 触发，产物上传为 Actions artifact（控制台可下载）。
