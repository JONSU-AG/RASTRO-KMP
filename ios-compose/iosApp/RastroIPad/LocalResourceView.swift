import SwiftUI
import WebKit

// Existing local HTML/WebGL viewers only; formulas and navigation remain native Compose.
struct LocalResourceView: UIViewRepresentable {
    let path: String
    func makeCoordinator() -> Coordinator { Coordinator() }
    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .nonPersistent()
        configuration.setURLSchemeHandler(LocalAssets(), forURLScheme: "rastro-local")
        let web = WKWebView(frame: .zero, configuration: configuration)
        web.navigationDelegate = context.coordinator
        web.allowsLinkPreview = false
        if LocalAssets.valid(path), let url = URL(string: "rastro-local://assets/\(path)") {
            // No remote subresources, cookies or bridge into the user's Apple account.
            let rules = """
            [{"trigger":{"url-filter":"^https?://"},"action":{"type":"block"}}]
            """
            WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "rastro-local-only", encodedContentRuleList: rules) { [weak web] list, _ in
                guard let web = web, let list = list else { return }
                web.configuration.userContentController.add(list)
                web.load(URLRequest(url: url))
            }
        }
        return web
    }
    func updateUIView(_ web: WKWebView, context: Context) {}
    static func dismantleUIView(_ web: WKWebView, coordinator: Coordinator) {
        web.stopLoading()
        web.loadHTMLString("", baseURL: nil)
        web.navigationDelegate = nil
    }

    final class Coordinator: NSObject, WKNavigationDelegate {
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = action.request.url, url.scheme == "rastro-local", url.host == "assets",
                  LocalAssets.valid(String(url.path.dropFirst())) else {
                decisionHandler(.cancel); return
            }
            decisionHandler(.allow)
        }
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            webView.loadHTMLString("<p>No se pudo abrir este recurso local. Cierra el visor e inténtalo de nuevo.</p>", baseURL: nil)
        }
    }
}

private final class LocalAssets: NSObject, WKURLSchemeHandler {
    static func valid(_ path: String) -> Bool {
        path.hasPrefix("explore-labs/") && !path.contains("..") &&
            path.range(of: "^[a-zA-Z0-9_./-]+$", options: .regularExpression) != nil
    }
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.host == "assets", url.scheme == "rastro-local",
              Self.valid(String(url.path.dropFirst())), let root = Bundle.main.resourceURL else {
            task.didFailWithError(NSError(domain: "RASTRO.LocalAssets", code: 403)); return
        }
        let file = root.appendingPathComponent(String(url.path.dropFirst())).standardizedFileURL
        guard file.path.hasPrefix(root.appendingPathComponent("explore-labs").path + "/") else {
            task.didFailWithError(NSError(domain: "RASTRO.LocalAssets", code: 403)); return
        }
        do {
            let data = try Data(contentsOf: file)
            let mime = ["html": "text/html", "js": "application/javascript", "css": "text/css",
                        "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp",
                        "svg": "image/svg+xml", "json": "application/json", "glb": "model/gltf-binary",
                        "woff2": "font/woff2"][file.pathExtension] ?? "application/octet-stream"
            task.didReceive(URLResponse(url: url, mimeType: mime, expectedContentLength: data.count, textEncodingName: nil))
            task.didReceive(data)
            task.didFinish()
        } catch { task.didFailWithError(error) }
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
