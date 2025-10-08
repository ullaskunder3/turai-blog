use std::{fs, path::PathBuf, sync::Mutex};
use tauri::http::Response;
use tauri::{Manager, State};

// Shared app state to hold the current workspace path
struct WorkspaceState(Mutex<Option<PathBuf>>);

// Helper to read files and determine mime type
fn serve_file(path: &PathBuf) -> Result<(Vec<u8>, String), String> {
    let content = fs::read(path).map_err(|e| format!("Failed to read file: {}", e))?;

    let mime = match path.extension().and_then(|s| s.to_str()) {
        Some("png") => "image/png",
        Some("jpg") | Some("jpeg") => "image/jpeg",
        Some("gif") => "image/gif",
        Some("webp") => "image/webp",
        Some("svg") => "image/svg+xml",
        _ => "application/octet-stream",
    };

    Ok((content, mime.to_string()))
}

#[tauri::command]
fn set_workspace_path(path: String, state: State<WorkspaceState>) {
    *state.0.lock().unwrap() = Some(PathBuf::from(path.clone()));
    println!("✅ Workspace path set to: {}", path);
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        // Initialize the workspace state
        .manage(WorkspaceState(Mutex::new(None)))
        // Register commands
        .invoke_handler(tauri::generate_handler![greet, set_workspace_path])
        // Register custom workspace:// protocol
        .register_asynchronous_uri_scheme_protocol("workspace", move |ctx, request, responder| {
            println!("🔵 Protocol handler called!");
            let uri_str = request.uri().to_string();
            println!("🔵 Full URI: {}", uri_str);
            let uri_path = uri_str.trim_start_matches("workspace://");
            println!("🔵 Path after trim: {}", uri_path);

            let path_part = if uri_path.starts_with("localhost/") {
                &uri_path["localhost/".len()..]
            } else {
                uri_path
            };

            // Get workspace directory from state
            let app_handle = ctx.app_handle();
            let state = app_handle.state::<WorkspaceState>();
            let workspace_dir = state.0.lock().unwrap().clone();

            let Some(dir) = workspace_dir else {
                eprintln!("❌ Workspace not set yet!");
                let response = Response::builder().status(400).body(Vec::new()).unwrap();
                responder.respond(response);
                return;
            };

            println!("🔵 Workspace dir: {:?}", dir);
            let decoded_path = match urlencoding::decode(path_part) {
                Ok(decoded) => decoded.into_owned(),
                Err(e) => {
                    eprintln!("❌ Failed to decode path: {}", e);
                    let response = Response::builder().status(400).body(Vec::new()).unwrap();
                    responder.respond(response);
                    return;
                }
            };

            let file_path = dir.join(decoded_path.to_owned());

            println!("📂 Full file path: {:?}", file_path);
            println!("📂 File exists: {}", file_path.exists());

            match serve_file(&file_path) {
                Ok((content, mime)) => {
                    let response = Response::builder()
                        .status(200)
                        .header("Content-Type", mime)
                        .header("Access-Control-Allow-Origin", "*")
                        .body(content)
                        .unwrap();
                    responder.respond(response);
                }
                Err(err) => {
                    eprintln!("❌ Failed to serve file {:?}: {}", file_path, err);
                    let response = Response::builder().status(404).body(Vec::new()).unwrap();
                    responder.respond(response);
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
