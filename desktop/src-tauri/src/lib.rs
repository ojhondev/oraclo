/// HubScan Campo: a interface (desktop/src) roda no WebView2 e todo o processamento acontece
/// nela, offline. O lado Rust só abre a janela; o módulo 3D (ODM) entra aqui na etapa 4.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut context = tauri::generate_context!();
    // Só para o teste automático do instalador (scripts/teste-fluxo.mjs). Sem a variável, nada muda.
    // Os outros argumentos são os padrões do Tauri, que se perdem quando este campo é preenchido.
    if let Some(port) = std::env::var("HUBSCAN_TESTE_PORTA").ok().and_then(|p| p.parse::<u16>().ok()) {
        for window in &mut context.config_mut().app.windows {
            window.additional_browser_args = Some(format!(
                "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --autoplay-policy=no-user-gesture-required --remote-debugging-port={port}"
            ));
        }
    }
    tauri::Builder::default()
        .run(context)
        .expect("falha ao iniciar o HubScan Campo");
}
