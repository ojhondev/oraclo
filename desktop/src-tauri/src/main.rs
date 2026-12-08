// Sem janela de console no Windows em versão final.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    archray_campo_lib::run()
}
