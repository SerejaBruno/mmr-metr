// main.js
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

// Запускаем сервер (Express + WebSocket) из server.js — там есть /control и /display
require(path.join(__dirname, 'server.js'));

function createWindows() {
  const { Menu, BrowserWindow } = require('electron');
  Menu.setApplicationMenu(null);

  // Контрол сверху
  const control = new BrowserWindow({
    width: 600,
    height: 220,
    x: 80,
    y: 80,
    title: 'Counter Control',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true },
  });
  control.loadURL('http://localhost:3000/control');

  // Дисплей строго ниже
  const display = new BrowserWindow({
    width: 800,
    height: 220,
    x: 80,             // тот же X
    y: 80 + 220 + 20,  // ниже на высоту control + 20px отступ
    frame: true,
    transparent: false,
    backgroundColor: '#000000',
    title: 'Counter Display',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true },
  });
  display.loadURL('http://localhost:3000/display');
}

app.whenReady().then(createWindows);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
