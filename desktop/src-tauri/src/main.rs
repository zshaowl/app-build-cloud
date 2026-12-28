#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    let url = "__APP_URL__";
    let title = "__APP_NAME__";
    tauri::Builder::default()
        .setup(move |app| {
            if let Ok(parsed) = tauri::Url::parse(url) {
                let _ = tauri::WebviewWindowBuilder::new(app, "main", tauri::WebviewUrl::External(parsed))
                    .title(title)
                    .inner_size(1100.0, 760.0)
                    .build();
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
