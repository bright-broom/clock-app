import SwiftUI
import Capacitor

/// Next.js exports each page as `<path>/index.html`. Capacitor's default router
/// sends every extensionless path to the root page instead.
struct StaticExportRouter: Router {
    var basePath = ""

    func route(for path: String) -> String {
        guard URL(fileURLWithPath: path).pathExtension.isEmpty else {
            return basePath + path
        }
        let page = path.hasSuffix("/") ? String(path.dropLast()) : path
        return basePath + page + "/index.html"
    }
}

class ClockViewController: CAPBridgeViewController {
    override func router() -> Router {
        StaticExportRouter()
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        ClockViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
