#[tauri::command]
fn export_chop(directory: String, file_name: String, data: Vec<u8>) -> Result<String, String> {
    use std::{fs, path::Path};
    let safe_name: String = file_name.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '.' || *c == '_' || *c == '-').collect();
    if safe_name.is_empty() || safe_name != file_name || safe_name.starts_with('.') {
        return Err("Invalid export filename".into());
    }
    let base = Path::new(&directory);
    if !base.is_absolute() || !base.is_dir() {
        return Err("Please choose an existing destination folder".into());
    }
    let output_dir = base.join("Sample_Chops");
    fs::create_dir_all(&output_dir).map_err(|e| format!("Cannot create export folder: {e}"))?;
    let output = output_dir.join(safe_name);
    fs::write(&output, data).map_err(|e| format!("Cannot write exported sample: {e}"))?;
    Ok(output.to_string_lossy().into_owned())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
 tauri::Builder::default()
   .plugin(tauri_plugin_dialog::init())
   .plugin(tauri_plugin_fs::init())
   .invoke_handler(tauri::generate_handler![export_chop])
   .run(tauri::generate_context!())
   .expect("error while running Sample Chopper");
}
