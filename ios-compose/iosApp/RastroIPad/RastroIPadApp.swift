import SwiftUI
import UIKit
import RastroIPad

@main
struct RastroApp: App {
    var body: some Scene { WindowGroup { ToolsView() } }
}

private struct Resource: Identifiable {
    let id: String
}

private struct ToolsView: View {
    @State private var resource: Resource?
    var body: some View {
        KotlinTools(openAsset: { resource = Resource(id: $0) })
            .ignoresSafeArea()
            .sheet(item: $resource) { item in
                NavigationView {
                    LocalResourceView(path: item.id)
                        .navigationTitle("Explora")
                        .navigationBarTitleDisplayMode(.inline)
                        .toolbar {
                            ToolbarItem(placement: .confirmationAction) {
                                Button("Cerrar") { resource = nil }
                            }
                        }
                }.navigationViewStyle(.stack)
            }
    }
}

private struct KotlinTools: UIViewControllerRepresentable {
    let openAsset: (String) -> Void
    func makeUIViewController(context: Context) -> UIViewController {
        MainViewControllerKt.MainViewController(openAsset: openAsset)
    }
    func updateUIViewController(_ controller: UIViewController, context: Context) {}
}
