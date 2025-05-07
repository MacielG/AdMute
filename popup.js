// Comunicação com content.js
function showMuteEmoji() {
  const emojiContainer = document.getElementById('admute-emoji-container');
  const emoji = document.getElementById('admute-emoji');
  if (emojiContainer && emoji) {
    emojiContainer.style.display = 'flex';
    emoji.style.transform = 'scale(1.3)';
    setTimeout(() => {
      emoji.style.transform = 'scale(1)';
    }, 200);
    setTimeout(() => {
      emojiContainer.style.display = 'none';
    }, 1200);
  }
}

function updateStatus(text) {
  document.getElementById('admute-status-text').textContent = text;
  if (text.toLowerCase().includes('mutado') || text.toLowerCase().includes('anúncio detectado')) {
    showMuteEmoji();
  }
}

// Notificações Chrome: solicita ao background.js mostrar notificação
function requestChromeNotification(title, message) {
  chrome.runtime.sendMessage({ type: 'admute-show-notification', title, message });
}

// Recebe status do content.js
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'admute-status') {
    updateStatus(msg.status);
    // Se notificações estiverem ativadas e anúncio mutado, solicita notificação ao background
    if (msg.status && (msg.status.toLowerCase().includes('mutado') || msg.status.toLowerCase().includes('anúncio detectado'))) {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['admuteNotify'], (data) => {
          if (data.admuteNotify) {
            requestChromeNotification('AdMute', 'Anúncio detectado e mutado!');
          }
        });
      }
    }
  }
});

// Ao abrir o popup, solicita o status atual ao content.js
chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
  if (tabs[0] && tabs[0].id && tabs[0].url && tabs[0].url.includes('youtube.com')) {
    chrome.tabs.sendMessage(tabs[0].id, { type: 'admute-get-status' }, function(response) {
      if (chrome.runtime.lastError || !response) {
        updateStatus('Abra um vídeo do YouTube para usar o AdMute.');
      } else if (response.status) {
        updateStatus(response.status);
      }
    });
  } else {
    updateStatus('Abra um vídeo do YouTube para usar o AdMute.');
  }
});

window.addEventListener('DOMContentLoaded', function() {
  // Internacionalização dos textos do popup
  function setI18nText(id, messageName) {
    const el = document.getElementById(id);
    if (el) el.textContent = chrome.i18n.getMessage(messageName);
  }
  setI18nText('admute-title', 'extName');
  setI18nText('admute-desc', 'extDesc');
  setI18nText('admute-status-label', 'status');
  setI18nText('admute-report-btn', 'notRecognized');
  setI18nText('admute-stats-mutados-label', 'mutedAds');
  setI18nText('admute-stats-pulados-label', 'skippedAds');
  setI18nText('admute-stats-banners-label', 'blockedBanners');
  setI18nText('admute-stats-reset', 'resetStats');
  setI18nText('admute-extras-all-text', 'enableAllExtras');
  setI18nText('admute-auto-skip-label', 'autoSkip');
  setI18nText('admute-block-banners-label', 'blockBanners');
  setI18nText('admute-stats-label', 'showStats');
  setI18nText('admute-darkmode-label', 'forceDark');
  setI18nText('admute-custom-volume-label', 'customVolume');
  setI18nText('admute-extra-notify-label', 'extraNotify');
  setI18nText('admute-whitelist-label', 'whitelist');

  // Atualiza mensagem de feedback para o idioma
  var reportBtn = document.getElementById('admute-report-btn');
  if (reportBtn) {
    reportBtn.onclick = function() {
      chrome.runtime.sendMessage({ type: 'admute-feedback', feedback: 'not-detected' }, function(response) {
        document.getElementById('admute-feedback-msg').textContent = chrome.i18n.getMessage('feedbackThanks');
      });
    };
  }

  // Remover área de mensagens e funções extras do popup
  const msgBox = document.getElementById('admute-msg-box');
  if (msgBox) msgBox.remove();
  const extras = document.getElementById('admute-options');
  if (extras) extras.remove();
  const debugBox = document.querySelector('div[style*="Forçar salvar"]');
  if (debugBox) debugBox.remove();

  // Botão de feedback
  const reportBtn = document.getElementById('admute-report-btn');
  if (reportBtn) {
    reportBtn.onclick = function() {
      chrome.runtime.sendMessage({ type: 'admute-feedback', feedback: 'not-detected' }, function(response) {
        document.getElementById('admute-feedback-msg').textContent = 'Obrigado pelo feedback! Vamos melhorar o reconhecimento.';
      });
    };
  }

  // Preferências do usuário
  function saveOption(key, value) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ [key]: value });
    }
  }
  function loadOptions() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['admuteNotify', 'admuteExtra'], (data) => {
        const notifyToggle = document.getElementById('admute-notify-toggle');
        if (notifyToggle) notifyToggle.checked = !!data.admuteNotify;
        const extraToggle = document.getElementById('admute-extra-toggle');
        if (extraToggle) extraToggle.checked = !!data.admuteExtra;
      });
    }
  }
  const notifyToggle = document.getElementById('admute-notify-toggle');
  if (notifyToggle) {
    notifyToggle.addEventListener('change', function(e) {
      saveOption('admuteNotify', e.target.checked);
    });
  }
  const extraToggle = document.getElementById('admute-extra-toggle');
  if (extraToggle) {
    extraToggle.addEventListener('change', function(e) {
      saveOption('admuteExtra', e.target.checked);
    });
  }

  loadOptions();
});