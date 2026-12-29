import UIKit
import WebKit

class ViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var webView: WKWebView!
    var splash: UIView?
    var errorView: UIView?
    var refreshCtl: UIRefreshControl?
    var cfg: [String: Any] = [:]
    var feat: [String: Any] = [:]
    var cfgUrl = ""
    var appUrl = ""
    var appVer = "1.0.0"
    var appName = "App"
    var baseHost = ""
    var portraitLock = false

    // 默认功能开关（拉不到配置时的兜底，与后端 ios 默认一致）
    var featDefault: [String: Any] = ["splash": 1, "progress": 1, "swipe": 1, "error": 1, "back": 1, "weburl": 1, "update": 1]

    func featOn(_ k: String) -> Bool {
        let v = feat[k] ?? featDefault[k] ?? 0
        if let n = v as? NSNumber { return n.intValue != 0 }
        if let b = v as? Bool { return b }
        if let s = v as? String { return s == "1" || s.lowercased() == "true" }
        return false
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white
        let info = Bundle.main.infoDictionary ?? [:]
        appUrl = (info["APP_URL"] as? String) ?? "https://www.zshao.vip/"
        appVer = (info["APP_VER"] as? String) ?? "1.0.0"
        appName = (info["APP_NAME"] as? String) ?? (info["CFBundleDisplayName"] as? String) ?? "App"
        cfgUrl = (info["APP_CFG_URL"] as? String) ?? ""
        if cfgUrl.isEmpty, let u = URL(string: appUrl), let host = u.host {
            cfgUrl = "https://" + host + "/api/fzapp.php?pkg=" + (info["CFBundleIdentifier"] as? String ?? "") + "&platform=ios"
        }
        showSplash()
        fetchConfig()
    }

    func showSplash() {
        let v = UIView(frame: view.bounds)
        v.backgroundColor = .white
        v.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        var topAnchorView: NSLayoutYAxisAnchor = v.centerYAnchor
        var topOffset: CGFloat = -46
        if let img = UIImage(named: "appicon") {
            let iv = UIImageView(image: img)
            iv.contentMode = .scaleAspectFill
            iv.layer.cornerRadius = 15
            iv.clipsToBounds = true
            iv.translatesAutoresizingMaskIntoConstraints = false
            v.addSubview(iv)
            NSLayoutConstraint.activate([
                iv.centerXAnchor.constraint(equalTo: v.centerXAnchor),
                iv.centerYAnchor.constraint(equalTo: v.centerYAnchor, constant: -56),
                iv.widthAnchor.constraint(equalToConstant: 72),
                iv.heightAnchor.constraint(equalToConstant: 72)
            ])
            topAnchorView = iv.bottomAnchor
            topOffset = 16
        }
        let name = UILabel()
        name.text = appName
        name.font = UIFont.boldSystemFont(ofSize: 20)
        name.textColor = UIColor(red: 0.12, green: 0.16, blue: 0.22, alpha: 1)
        name.textAlignment = .center
        name.translatesAutoresizingMaskIntoConstraints = false
        v.addSubview(name)
        let sp = UIActivityIndicatorView(style: .gray)
        sp.startAnimating()
        sp.translatesAutoresizingMaskIntoConstraints = false
        v.addSubview(sp)
        NSLayoutConstraint.activate([
            name.centerXAnchor.constraint(equalTo: v.centerXAnchor),
            name.topAnchor.constraint(equalTo: topAnchorView, constant: topOffset),
            sp.centerXAnchor.constraint(equalTo: v.centerXAnchor),
            sp.topAnchor.constraint(equalTo: name.bottomAnchor, constant: 16)
        ])
        view.addSubview(v)
        splash = v
    }

    func removeSplash() {
        splash?.removeFromSuperview()
        splash = nil
    }

    func fetchConfig() {
        guard !cfgUrl.isEmpty, let u = URL(string: cfgUrl) else { setupWebView(urlStr: appUrl); return }
        var req = URLRequest(url: u)
        req.timeoutInterval = 4
        req.cachePolicy = .reloadIgnoringLocalCacheData
        URLSession.shared.dataTask(with: req) { [weak self] data, _, _ in
            var got: [String: Any] = [:]
            if let d = data, let j = try? JSONSerialization.jsonObject(with: d) as? [String: Any], (j["ok"] as? NSNumber)?.intValue == 1 {
                got = j
            }
            DispatchQueue.main.async {
                guard let self = self else { return }
                self.cfg = got
                if let f = got["feat"] as? [String: Any] { self.feat = f } else { self.feat = self.featDefault }
                var useUrl = self.appUrl
                if let w = got["web_url"] as? String, !w.isEmpty { useUrl = w }
                if let n = got["name"] as? String, !n.isEmpty { self.appName = n }
                self.setupWebView(urlStr: useUrl)
            }
        }.resume()
    }

    func setupWebView(urlStr: String) {
        if let u = URL(string: urlStr), let h = u.host { baseHost = h.lowercased() }
        let conf = WKWebViewConfiguration()
        conf.allowsInlineMediaPlayback = true
        conf.mediaTypesRequiringUserActionForPlayback = []
        conf.userContentController.add(self, name: "fzOpen")
        conf.userContentController.add(self, name: "fzSwipe")

        // 注入配置 + 共享 shell.js
        var head = ""
        if let data = try? JSONSerialization.data(withJSONObject: cfg, options: []), let js = String(data: data, encoding: .utf8) {
            head += "window.__FZ_CFG__=" + js + ";"
        } else { head += "window.__FZ_CFG__={};" }
        head += "window.__FZ_CFG_URL__=" + jsStr(cfgUrl) + ";"
        head += "window.__FZ_VER__=" + jsStr(appVer) + ";"
        head += "window.__FZ_NAME__=" + jsStr(appName) + ";"
        head += "window.__FZ_APP_URL__=" + jsStr(appUrl) + ";"
        if let ib = Bundle.main.object(forInfoDictionaryKey: "APP_ICON_B64") as? String, !ib.isEmpty {
            head += "window.__FZ_ICON__=" + jsStr("data:image/png;base64," + ib) + ";"
        }
        var shellJs = ""
        if let b64 = Bundle.main.object(forInfoDictionaryKey: "APP_SHELL_B64") as? String, let d = Data(base64Encoded: b64) {
            shellJs = String(data: d, encoding: .utf8) ?? ""
        }
        conf.userContentController.addUserScript(WKUserScript(source: head + shellJs, injectionTime: .atDocumentEnd, forMainFrameOnly: true))

        webView = WKWebView(frame: view.bounds, configuration: conf)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = featOn("back")
        webView.scrollView.pinchGestureRecognizer?.isEnabled = featOn("zoom")
        view.insertSubview(webView, belowSubview: splash ?? view)

        // 原生开关
        portraitLock = featOn("portrait")
        UIApplication.shared.isIdleTimerDisabled = featOn("keepon")
        setNeedsStatusBarAppearanceUpdate()

        // 下拉样式不是经典圆环时由网页层（tools.js 的 #fz-pull）接管，原生 UIRefreshControl 不加
        var swipeStyle = "spinner"
        if let op = cfg["opts"] as? [String: Any], let sw = op["swipe"] as? [String: Any], let st = sw["style"] as? String, !st.isEmpty {
            swipeStyle = st
        }
        if featOn("swipe") && swipeStyle == "spinner" {
            let rc = UIRefreshControl()
            rc.addTarget(self, action: #selector(onRefresh), for: .valueChanged)
            webView.scrollView.addSubview(rc)
            refreshCtl = rc
        }
        if !featOn("splash") { removeSplash() }

        let load = {
            guard let u = URL(string: urlStr) else { return }
            var req = URLRequest(url: u)
            req.timeoutInterval = 30
            self.webView.load(req)
        }
        if featOn("cache") {
            let types = WKWebsiteDataStore.allWebsiteDataTypes()
            WKWebsiteDataStore.default().removeData(ofTypes: types, modifiedSince: Date(timeIntervalSince1970: 0)) {
                DispatchQueue.main.async { load() }
            }
        } else {
            load()
        }
    }

    func jsStr(_ s: String) -> String {
        if let d = try? JSONSerialization.data(withJSONObject: [s], options: []), let a = String(data: d, encoding: .utf8) {
            return "(" + a + ")[0]"
        }
        return "\"\""
    }

    @objc func onRefresh() { webView.reload() }

    override var prefersStatusBarHidden: Bool { return featOn("fullscreen") }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        return portraitLock ? .portrait : .allButUpsideDown
    }

    // MARK: navigation delegate
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.allow); return }
        let scheme = (url.scheme ?? "").lowercased()
        if scheme == "tel" {
            if featOn("callphone") {
                UIApplication.shared.open(url, options: [:], completionHandler: nil)
                decisionHandler(.cancel); return
            }
            decisionHandler(.cancel); return
        }
        if scheme == "http" || scheme == "https" {
            let host = (url.host ?? "").lowercased()
            if featOn("extlink"), navigationAction.navigationType == .linkActivated,
               (navigationAction.request.httpMethod ?? "GET").uppercased() == "GET",
               !baseHost.isEmpty, !host.isEmpty, host != baseHost {
                UIApplication.shared.open(url, options: [:], completionHandler: nil)
                decisionHandler(.cancel); return
            }
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        removeSplash()
        hideError()
        refreshCtl?.endRefreshing()
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        refreshCtl?.endRefreshing()
        showErrorIfNeeded(error)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        refreshCtl?.endRefreshing()
        showErrorIfNeeded(error)
    }

    func showErrorIfNeeded(_ error: Error) {
        if !featOn("error") { removeSplash(); return }
        removeSplash()
        hideError()
        let v = UIView(frame: view.bounds)
        v.backgroundColor = UIColor(red: 0.96, green: 0.97, blue: 0.98, alpha: 1)
        v.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        let t = UILabel(); t.text = "网络连接失败"; t.font = .boldSystemFont(ofSize: 18); t.textAlignment = .center
        let d = UILabel(); d.text = error.localizedDescription; d.font = .systemFont(ofSize: 13); d.textColor = .gray; d.textAlignment = .center; d.numberOfLines = 3
        let b = UIButton(type: .system); b.setTitle("重新加载", for: .normal); b.titleLabel?.font = .boldSystemFont(ofSize: 15)
        b.backgroundColor = UIColor(red: 0.09, green: 0.71, blue: 0.48, alpha: 1)
        b.setTitleColor(.white, for: .normal)
        b.layer.cornerRadius = 20
        b.addTarget(self, action: #selector(onRetry), for: .touchUpInside)
        let st = UIStackView(arrangedSubviews: [t, d, b])
        st.axis = .vertical; st.spacing = 14; st.alignment = .center
        st.translatesAutoresizingMaskIntoConstraints = false
        v.addSubview(st)
        NSLayoutConstraint.activate([
            st.centerYAnchor.constraint(equalTo: v.centerYAnchor),
            st.centerXAnchor.constraint(equalTo: v.centerXAnchor),
            st.leadingAnchor.constraint(greaterThanOrEqualTo: v.leadingAnchor, constant: 24),
            b.widthAnchor.constraint(equalToConstant: 160), b.heightAnchor.constraint(equalToConstant: 40)
        ])
        view.addSubview(v); errorView = v
    }

    func hideError() { errorView?.removeFromSuperview(); errorView = nil }
    @objc func onRetry() { hideError(); webView.reload() }

    // MARK: WKUIDelegate / script handler
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "知道了", style: .default) { _ in completionHandler() })
        present(a, animated: true)
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "取消", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "确定", style: .default) { _ in completionHandler(true) })
        present(a, animated: true)
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "fzOpen", let s = message.body as? String, let u = URL(string: s) {
            UIApplication.shared.open(u, options: [:], completionHandler: nil)
        }
        if message.name == "fzSwipe" {
            let on = (message.body as? NSNumber)?.intValue ?? 1
            refreshCtl?.isEnabled = (on != 0)
        }
    }
    deinit {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "fzOpen")
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "fzSwipe")
    }
}
