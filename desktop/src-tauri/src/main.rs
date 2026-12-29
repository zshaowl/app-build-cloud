#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod shell_js;

fn fetch_cfg(url: &str) -> Option<serde_json::Value> {
    if url.is_empty() { return None; }
    let out = std::process::Command::new("curl")
        .args(["-s", "--max-time", "4", "-L", url])
        .output()
        .ok()?;
    serde_json::from_slice(&out.stdout).ok()
}

fn open_external(url: &str) {
    #[cfg(target_os = "windows")]
    {
        let _ = std::process::Command::new("cmd").args(["/C", "start", "", url]).spawn();
    }
    #[cfg(target_os = "macos")]
    {
        let _ = std::process::Command::new("open").arg(url).spawn();
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let _ = std::process::Command::new("xdg-open").arg(url).spawn();
    }
}

fn main() {
    let default_url = "__APP_URL__";
    let app_name = "__APP_NAME__";
    let app_ver = "__APP_VER__";
    let pkg = "__BUNDLE_ID__";
    let cfg_url_tpl = "__CFG_URL__";
    let cfg_url = if cfg_url_tpl.is_empty() || cfg_url_tpl.starts_with("__") {
        format!("https://app.zshao.vip/api/fzapp.php?pkg={}&platform=desktop", pkg)
    } else {
        cfg_url_tpl.to_string()
    };

    let mut target = default_url.to_string();
    let mut name = app_name.to_string();
    let mut fullscreen = false;
    let mut extlink = false;
    let mut cfg_obj = serde_json::Value::Null;
    if let Some(c) = fetch_cfg(&cfg_url) {
        if c.get("ok").and_then(|v| v.as_i64()) == Some(1) {
            if let Some(w) = c.get("web_url").and_then(|v| v.as_str()) {
                if !w.is_empty() { target = w.to_string(); }
            }
            if let Some(n) = c.get("name").and_then(|v| v.as_str()) {
                if !n.is_empty() { name = n.to_string(); }
            }
            fullscreen = c.pointer("/feat/fullscreen").and_then(|v| v.as_i64()).unwrap_or(0) != 0;
            extlink = c.pointer("/feat/extlink").and_then(|v| v.as_i64()).unwrap_or(0) != 0;
            cfg_obj = c;
        }
    }

    let base_host = tauri::Url::parse(&target)
        .ok()
        .and_then(|u| u.host_str().map(|h| h.to_lowercase()))
        .unwrap_or_default();
    let cfg_json = serde_json::to_string(&cfg_obj).unwrap_or_else(|_| "{}".to_string());
    let j_cfg_url = serde_json::to_string(&cfg_url).unwrap_or_else(|_| "\"\"".to_string());
    let j_ver = serde_json::to_string(app_ver).unwrap_or_else(|_| "\"1.0.0\"".to_string());
    let j_name = serde_json::to_string(&name).unwrap_or_else(|_| "\"App\"".to_string());
    let j_url = serde_json::to_string(&target).unwrap_or_else(|_| "\"\"".to_string());
    let script = format!(
        "window.__FZ_CFG__={};window.__FZ_CFG_URL__={};window.__FZ_VER__={};window.__FZ_NAME__={};window.__FZ_APP_URL__={};{}",
        cfg_json, j_cfg_url, j_ver, j_name, j_url, shell_js::SHELL_JS
    );

    tauri::Builder::default()
        .setup(move |app| {
            if let Ok(parsed) = tauri::Url::parse(&target) {
                let bh = base_host.clone();
                let _ = tauri::WebviewWindowBuilder::new(app, "main", tauri::WebviewUrl::External(parsed))
                    .title(&name)
                    .inner_size(1100.0, 760.0)
                    .fullscreen(fullscreen)
                    .initialization_script(&script)
                    .on_navigation(move |url| {
                        let scheme = url.scheme();
                        if extlink && (scheme == "http" || scheme == "https") {
                            let host = url.host_str().unwrap_or("").to_lowercase();
                            if !bh.is_empty() && !host.is_empty() && host != bh {
                                open_external(url.as_str());
                                return false;
                            }
                        }
                        true
                    })
                    .build();
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
