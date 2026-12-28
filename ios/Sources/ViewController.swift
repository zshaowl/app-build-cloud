import UIKit
import WebKit

class ViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    var webView: WKWebView!

    override func viewDidLoad() {
        super.viewDidLoad()
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        webView = WKWebView(frame: view.bounds, configuration: cfg)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.uiDelegate = self
        view.addSubview(webView)
        let urlStr = (Bundle.main.object(forInfoDictionaryKey: "APP_URL") as? String) ?? "https://www.zshao.vip/"
        if let u = URL(string: urlStr) { webView.load(URLRequest(url: u)) }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { return .default }
}
