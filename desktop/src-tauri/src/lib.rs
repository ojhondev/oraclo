/// ArchRay Campo: a interface (desktop/src) roda no WebView2 e todo o processamento acontece
/// nela, offline. O lado Rust só abre a janela; o módulo 3D (ODM) entra aqui na etapa 4.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("falha ao iniciar o ArchRay Campo");
}
