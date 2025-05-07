// background.js - Monitora requisições de anúncios do YouTube
try {
  chrome.webRequest.onBeforeRequest.addListener(
    function(details) {
      try {
        // URLs típicas de anúncios do YouTube
        if (details.url.includes('googlevideo.com/videoplayback') && details.url.includes('ctier=L')) {
          // Sinaliza para o content.js que um anúncio foi detectado
          chrome.tabs.sendMessage(details.tabId, { type: 'admute-network-ad-detected' });
        }
      } catch (e) {
        console.warn('Erro ao processar webRequest:', e);
      }
    },
    { urls: ["*://*.googlevideo.com/*"] },
    []
  );
} catch (e) {
  console.warn('Erro ao adicionar listener webRequest:', e);
}

// Reinjetar content.js em navegações internas do YouTube (SPA)
try {
  chrome.webNavigation.onHistoryStateUpdated.addListener(function(details) {
    try {
      if (details.url && details.url.includes('youtube.com/watch')) {
        chrome.scripting.executeScript({
          target: {tabId: details.tabId},
          files: ['content.js']
        });
      }
    } catch (e) {
      console.warn('Erro ao reinjetar content.js:', e);
    }
  }, {url: [{hostContains: 'youtube.com'}]});
} catch (e) {
  console.warn('Erro ao adicionar listener webNavigation:', e);
}

// Armazena feedbacks localmente e exibe notificações
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  try {
    if (msg.type === 'admute-feedback') {
      chrome.storage.local.get({ feedbacks: [] }, function(data) {
        const feedbacks = data.feedbacks;
        feedbacks.push({
          date: new Date().toISOString(),
          feedback: msg.feedback,
          url: (sender && sender.tab && sender.tab.url) ? sender.tab.url : ''
        });
        chrome.storage.local.set({ feedbacks });
        sendResponse({ ok: true });
      });
      return true; // Mantém o canal aberto para resposta assíncrona
    }
    if (msg.type === 'admute-show-notification') {
      chrome.notifications && chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon128.png', // pode ser alterado depois
        title: msg.title,
        message: msg.message
      });
    }
  } catch (e) {
    console.warn('Erro ao processar mensagem recebida:', e);
  }
});