const webview = document.getElementById('webview');
const urlInput = document.getElementById('url-input');
const btnBack = document.getElementById('btn-back');
const btnForward = document.getElementById('btn-forward');
const btnReload = document.getElementById('btn-reload');
const btnScreenshot = document.getElementById('btn-screenshot');

// ナビゲーションボタンの制御
btnBack.addEventListener('click', () => {
  if (webview.canGoBack()) {
    webview.goBack();
  }
});

btnForward.addEventListener('click', () => {
  if (webview.canGoForward()) {
    webview.goForward();
  }
});

btnReload.addEventListener('click', () => {
  webview.reload();
});

// URL入力欄の制御
urlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    let url = urlInput.value.trim();
    if (url) {
      if (!/^https?:\/\//i.test(url)) {
        // httpから始まらなければGoogle検索にする
        if(url.includes('.') && !url.includes(' ')) {
          url = 'https://' + url;
        } else {
          url = 'https://www.google.com/search?q=' + encodeURIComponent(url);
        }
      }
      webview.src = url;
    }
  }
});

// WebViewのイベントハンドリング
webview.addEventListener('did-start-loading', () => {
  btnScreenshot.disabled = true;
});

webview.addEventListener('did-stop-loading', () => {
  btnScreenshot.disabled = false;
  // URLが変更されたら入力欄も更新
  urlInput.value = webview.getURL();
});

// スクリーンショット撮影ボタン
btnScreenshot.addEventListener('click', async () => {
  btnScreenshot.textContent = '⏳ 撮影中...';
  btnScreenshot.disabled = true;

  try {
    const result = await window.electronAPI.takeScreenshot();
    if (result.success) {
      // 成功
      console.log('保存完了:', result.path);
    } else if (result.canceled) {
      // キャンセル
      console.log('保存がキャンセルされました');
    } else {
      console.error('エラー:', result.error);
      alert('エラーが発生しました: ' + result.error);
    }
  } catch (e) {
    console.error('通信エラー:', e);
    alert('エラーが発生しました: ' + e.message);
  } finally {
    btnScreenshot.textContent = '📷 撮影';
    btnScreenshot.disabled = false;
  }
});
