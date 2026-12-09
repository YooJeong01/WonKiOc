/* eslint-disable no-undef, @typescript-eslint/no-require-imports -- Electron 메인 프로세스는 CommonJS(Node)로 실행된다 */
/* WonKiOc 데스크톱 셸 (Electron).
 * 웹과 같은 코드를 쓰기 위해 배포된(또는 개발 중인) 웹앱 주소를 창에 그대로 띄운다.
 * 주소는 환경변수 WONKIOC_APP_URL 로 바꿀 수 있다. (예: 개발 중 http://localhost:3000) */
const { app, BrowserWindow, shell, Menu } = require("electron");
const path = require("node:path");

const DEFAULT_URL = "https://my-claude-ruby.vercel.app";
const APP_URL = process.env.WONKIOC_APP_URL || DEFAULT_URL;
const START_PATH = "/dashboard/planner";
const APP_ORIGIN = new URL(APP_URL).origin;

function isAppUrl(url) {
  try {
    return new URL(url).origin === APP_ORIGIN;
  } catch {
    return false;
  }
}

function openExternal(url) {
  // 외부 링크는 앱 안이 아니라 기본 브라우저에서 연다. http(s)만 허용.
  if (/^https?:\/\//i.test(url)) shell.openExternal(url);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 380,
    minHeight: 560,
    title: "WonKiOc",
    backgroundColor: "#ffffff",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAppUrl(url)) return { action: "allow" };
    openExternal(url);
    return { action: "deny" };
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (!isAppUrl(url)) {
      event.preventDefault();
      openExternal(url);
    }
  });

  // 네트워크가 없거나 서버에 닿지 않으면 안내 페이지를 보여 준다.
  win.webContents.on("did-fail-load", (_event, code, _desc, url, isMainFrame) => {
    if (isMainFrame && code !== -3 && isAppUrl(url)) {
      win.loadFile(path.join(__dirname, "..", "public", "offline.html"));
    }
  });

  win.loadURL(APP_URL + START_PATH);
  return win;
}

// 창 하나만 유지한다.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
