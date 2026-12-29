//! شقلب — طبقة Rust الأصلية: الحافظة، قراءة التحديد، الاختصارات، الشريط العائم.

use std::sync::{Mutex, OnceLock};

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

static LAST_SELECTION: Mutex<String> = Mutex::new(String::new());

#[derive(Serialize)]
pub struct PlatformInfo {
    pub os: String,
    pub arch: String,
    pub webview: String,
}

/* ------------------------------- clipboard ------------------------------- */

fn clipboard_text() -> String {
    arboard::Clipboard::new()
        .ok()
        .and_then(|mut c| c.get_text().ok())
        .unwrap_or_default()
}

fn set_clipboard_text(text: &str) -> bool {
    arboard::Clipboard::new()
        .map(|mut c| c.set_text(text.to_owned()).is_ok())
        .unwrap_or(false)
}

#[tauri::command]
fn read_clipboard() -> String {
    clipboard_text()
}

#[tauri::command]
fn write_clipboard(text: String) -> bool {
    set_clipboard_text(&text)
}

/* ------------------------------- selection ------------------------------- */

/// Text of the current selection in the foreground app.
///
/// Order: UI Automation (works without touching the clipboard) then the
/// clipboard fallback: save, Ctrl+C, read, restore exactly what was there.
#[tauri::command]
fn get_selection() -> String {
    #[cfg(windows)]
    {
        if let Some(text) = win::selection_via_uia() {
            if !text.trim().is_empty() {
                remember(&text);
                return text;
            }
        }
        let text = win::selection_via_clipboard();
        remember(&text);
        return text;
    }
    #[cfg(not(windows))]
    {
        String::new()
    }
}

/// Paste `text` over the current selection (clipboard + Ctrl+V), then put the
/// user's previous clipboard back so شقلب never keeps their data.
#[tauri::command]
fn replace_selection(text: String) -> bool {
    #[cfg(windows)]
    {
        return win::replace_via_clipboard(&text);
    }
    #[cfg(not(windows))]
    {
        let _ = text;
        false
    }
}

#[tauri::command]
fn last_selection() -> String {
    LAST_SELECTION.lock().map(|s| s.clone()).unwrap_or_default()
}

fn remember(text: &str) {
    if let Ok(mut slot) = LAST_SELECTION.lock() {
        *slot = text.to_owned();
    }
}

/* --------------------------------- windows -------------------------------- */

#[tauri::command]
fn show_window(app: AppHandle, label: String) -> bool {
    if let Some(w) = app.get_webview_window(&label) {
        let _ = w.show();
        let _ = w.set_focus();
        return true;
    }
    false
}

#[tauri::command]
fn hide_window(app: AppHandle, label: String) -> bool {
    if let Some(w) = app.get_webview_window(&label) {
        let _ = w.hide();
        return true;
    }
    false
}

#[tauri::command]
fn minimize_window(app: AppHandle) -> bool {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.minimize();
        return true;
    }
    false
}

#[tauri::command]
fn toggle_maximize(app: AppHandle) -> bool {
    if let Some(w) = app.get_webview_window("main") {
        let maximized = w.is_maximized().unwrap_or(false);
        let _ = if maximized { w.unmaximize() } else { w.maximize() };
        return true;
    }
    false
}

#[tauri::command]
fn close_window(app: AppHandle) -> bool {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.hide();
        return true;
    }
    false
}

#[tauri::command]
fn set_theme(app: AppHandle, theme: String) -> bool {
    let t = if theme == "light" {
        tauri::Theme::Light
    } else {
        tauri::Theme::Dark
    };
    for label in ["main", "float"] {
        if let Some(w) = app.get_webview_window(label) {
            let _ = w.set_theme(Some(t));
        }
    }
    true
}

#[tauri::command]
fn app_version(app: AppHandle) -> String {
    app.package_info().version.to_string()
}

#[tauri::command]
fn platform_info() -> PlatformInfo {
    PlatformInfo {
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        webview: "webview2".to_string(),
    }
}

/* ------------------------------ float window ------------------------------ */

/// Show the floating bar next to the cursor, sized for the selection.
fn show_float(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("float") {
        if let Ok(pos) = w.cursor_position() {
            let _ = w.set_position(tauri::PhysicalPosition::new(
                pos.x as i32 + 12,
                pos.y as i32 + 16,
            ));
        }
        let _ = w.show();
        let _ = app.emit_to("float", "shaqlab://selection", last_selection());
    }
}

/* ---------------------------------- setup --------------------------------- */

#[cfg(windows)]
mod win {
    use super::*;
    use enigo::{Direction, Enigo, Key, Keyboard, Settings};
    use windows::Win32::Foundation::{HINSTANCE, HWND, LPARAM, LRESULT, WPARAM};
    use windows::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, VK_CONTROL};
    use windows::Win32::UI::WindowsAndMessaging::{
        CallNextHookEx, GetMessageW, SetWindowsHookExW, HHOOK, MSG, WH_MOUSE_LL, WM_RBUTTONDOWN,
    };

    static APP_HANDLE: OnceLock<AppHandle> = OnceLock::new();

    fn enigo() -> Option<Enigo> {
        Enigo::new(&Settings::default()).ok()
    }

    /// Read the selection through UI Automation; `None` when the app does not
    /// expose a text pattern, which is when the clipboard fallback takes over.
    pub fn selection_via_uia() -> Option<String> {
        use uiautomation::UIAutomation;
        let automation = UIAutomation::new().ok()?;
        let element = automation.get_focused_element().ok()?;
        let pattern = element.get_pattern::<uiautomation::patterns::UITextPattern>().ok()?;
        let ranges = pattern.get_selection().ok()?;
        let mut text = String::new();
        for range in ranges {
            if let Ok(part) = range.get_text(-1) {
                text.push_str(&part);
            }
        }
        if text.trim().is_empty() {
            None
        } else {
            Some(text)
        }
    }

    /// Fallback: save clipboard, Ctrl+C, read, restore.
    pub fn selection_via_clipboard() -> String {
        let saved = clipboard_text();
        set_clipboard_text("");
        if let Some(mut e) = enigo() {
            let _ = e.key(Key::Control, Direction::Press);
            let _ = e.key(Key::Unicode('c'), Direction::Click);
            let _ = e.key(Key::Control, Direction::Release);
        }
        std::thread::sleep(std::time::Duration::from_millis(140));
        let captured = clipboard_text();
        set_clipboard_text(&saved);
        captured
    }

    /// Paste over the selection and restore the previous clipboard afterwards.
    pub fn replace_via_clipboard(text: &str) -> bool {
        let saved = clipboard_text();
        if !set_clipboard_text(text) {
            return false;
        }
        if let Some(mut e) = enigo() {
            let _ = e.key(Key::Control, Direction::Press);
            let _ = e.key(Key::Unicode('v'), Direction::Click);
            let _ = e.key(Key::Control, Direction::Release);
        }
        std::thread::sleep(std::time::Duration::from_millis(180));
        set_clipboard_text(&saved);
        true
    }

    unsafe extern "system" fn mouse_hook(code: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
        if code >= 0 && wparam.0 == WM_RBUTTONDOWN as usize {
            let ctrl_down = (GetAsyncKeyState(VK_CONTROL.0 as i32) as u16 & 0x8000) != 0;
            if ctrl_down {
                if let Some(app) = APP_HANDLE.get() {
                    let _ = app.emit("shaqlab://full-menu", ());
                }
            }
        }
        CallNextHookEx(HHOOK::default(), code, wparam, lparam)
    }

    /// Low-level mouse hook: Ctrl + right click opens the full شقلب menu.
    pub fn start_mouse_hook(app: AppHandle) {
        let _ = APP_HANDLE.set(app);
        std::thread::spawn(|| unsafe {
            let hook = SetWindowsHookExW(WH_MOUSE_LL, Some(mouse_hook), HINSTANCE::default(), 0);
            if hook.is_err() {
                return;
            }
            let mut msg = MSG::default();
            while GetMessageW(&mut msg, HWND::default(), 0, 0).as_bool() {}
        });
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            let _ = app.emit("shaqlab://second-instance", ());
        }))
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() == tauri_plugin_global_shortcut::ShortcutState::Pressed {
                        // Alt+Space opens the command palette; the second
                        // shortcut opens the full tool menu at the cursor.
                        let key = shortcut.key;
                        if key == tauri_plugin_global_shortcut::Code::Space {
                            let _ = app.emit("shaqlab://palette", ());
                        }
                    }
                })
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            read_clipboard,
            write_clipboard,
            get_selection,
            replace_selection,
            last_selection,
            show_window,
            hide_window,
            set_theme,
            minimize_window,
            toggle_maximize,
            close_window,
            app_version,
            platform_info
        ])
        .setup(|app| {
            use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut};
            let handle = app.handle().clone();
            let alt_space = Shortcut::new(Some(Modifiers::ALT), Code::Space);
            let _ = app.handle().global_shortcut().register(alt_space);

            if let Some(tray) = app.tray_by_id("main-tray") {
                let menu = tauri::menu::MenuBuilder::new(app.handle())
                    .item(&tauri::menu::MenuItem::with_id(app.handle(), "open", "افتح شقلب", true, None::<&str>)?)
                    .item(&tauri::menu::MenuItem::with_id(app.handle(), "float", "الشريط العائم", true, None::<&str>)?)
                    .separator()
                    .item(&tauri::menu::MenuItem::with_id(app.handle(), "quit", "خروج", true, None::<&str>)?)
                    .build()?;
                tray.set_menu(Some(menu))?;
                tray.on_menu_event(move |app, event| match event.id().as_ref() {
                    "open" => {
                        let _ = show_window(app.clone(), "main".into());
                    }
                    "float" => show_float(app),
                    "quit" => app.exit(0),
                    _ => {}
                });
            }

            #[cfg(windows)]
            win::start_mouse_hook(handle);
            #[cfg(not(windows))]
            let _ = handle;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running شقلب");
}
