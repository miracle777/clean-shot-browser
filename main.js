const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      webviewTag: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// IPC handler for taking a screenshot
ipcMain.handle('take-screenshot', async () => {
  try {
    const contents = require('electron').webContents.getAllWebContents();
    // The first one is usually the main window, the second one is the webview
    const webviewContents = contents.find(c => c.getType() === 'webview');
    
    if (!webviewContents) {
        throw new Error('Webview contents not found');
    }

    // Capture the webview content
    const image = await webviewContents.capturePage();
    
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'スクリーンショットを保存',
      defaultPath: path.join(app.getPath('downloads'), `screenshot-${Date.now()}.png`),
      filters: [{ name: 'Images', extensions: ['png'] }]
    });

    if (!canceled && filePath) {
      fs.writeFileSync(filePath, image.toPNG());
      return { success: true, path: filePath };
    }
    return { success: false, canceled: true };
  } catch (err) {
    console.error('Failed to take screenshot:', err);
    return { success: false, error: err.message };
  }
});
