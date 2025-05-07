// Este script será injetado nas páginas do YouTube para mutar anúncios automaticamente
let wasMutedByExtension = false;
let lastAdState = false;
let currentStatus = 'Aguardando...';

function sendStatus(status) {
  currentStatus = status;
  chrome.runtime.sendMessage({ type: 'admute-status', status });
}

// --- Funcionalidade Extra: Auto-pular anúncios ---
function autoSkipAds() {
  if (!admuteExtras.admuteAutoSkip) return;
  const skipBtn = document.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern');
  if (skipBtn && skipBtn.offsetParent !== null) {
    skipBtn.click();
  }
}

// --- Funcionalidade Extra: Bloquear banners/overlays ---
function blockBanners() {
  if (!admuteExtras.admuteBlockBanners) return;
  // Remove banners e overlays comuns de anúncios do YouTube
  const selectors = [
    '.ytp-ad-overlay-container',
    '.ytp-ad-overlay-slot',
    '.ytp-ad-image-overlay',
    '.ytp-ad-overlay-close-button',
    '.ytp-ad-player-overlay',
    '.video-ads .ytp-ad-module',
    '.ytp-ad-action-interstitial',
    '.ytp-ad-action-interstitial-slot'
  ];
  selectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => el.remove());
  });
}

// --- Funcionalidade Extra: Estatísticas de anúncios ---
let admuteStats = { mutados: 0, pulados: 0, banners: 0 };
function loadStats() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['admuteStatsData'], (data) => {
      if (data.admuteStatsData) admuteStats = data.admuteStatsData;
    });
  }
}
function saveStats() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set({ admuteStatsData: admuteStats });
  }
}

// --- Funcionalidade Extra: Forçar modo escuro ---
function enableDarkMode() {
  if (!admuteExtras.admuteDarkmode) return;
  document.documentElement.style.background = '#18181b';
  document.body.style.background = '#18181b';
  document.body.style.color = '#f4f4f5';
  // Força dark nas barras do player
  const style = document.createElement('style');
  style.id = 'admute-darkmode-style';
  style.textContent = `
    ytd-app, ytd-watch-flexy, ytd-player, #player, #movie_player {
      background: #18181b !important;
      color: #f4f4f5 !important;
    }
    .ytp-chrome-bottom, .ytp-chrome-top, .ytp-gradient-bottom, .ytp-gradient-top {
      background: #18181b !important;
    }
  `;
  if (!document.getElementById('admute-darkmode-style')) {
    document.head.appendChild(style);
  }
}

// --- Funcionalidade Extra: Volume personalizado após anúncio ---
function setCustomVolume(video) {
  if (admuteExtras.admuteCustomVolume && video) {
    video.volume = admuteExtras.admuteCustomVolumeValue || 1;
  }
}

// --- Funcionalidade Extra: Notificação sonora/visual extra ---
function playExtraNotify() {
  if (!admuteExtras.admuteExtraNotify) return;
  const audio = new Audio('https://cdn.pixabay.com/audio/2022/07/26/audio_124bfae5e2.mp3'); // som curto livre
  audio.volume = 0.3;
  audio.play();
}

// --- Funcionalidade Extra: Whitelist de canais ---
function isWhitelisted() {
  if (!admuteExtras.admuteWhitelist) return false;
  const channelName = document.querySelector('ytd-channel-name, #channel-name')?.innerText?.trim();
  return admuteExtras.admuteWhitelistList && admuteExtras.admuteWhitelistList.includes(channelName);
}

// --- Integrando funcionalidades extras ao fluxo principal ---
function handleAdState(isAd) {
  const video = document.querySelector('video');
  if (!video) {
    sendStatus('Vídeo não encontrado');
    return;
  }
  if (isWhitelisted()) {
    sendStatus('Canal na whitelist, extensão inativa');
    return;
  }
  if (isAd) {
    if (!video.muted) {
      video.muted = true;
      wasMutedByExtension = true;
      if (admuteExtras.admuteStats) { admuteStats.mutados++; saveStats(); }
      if (admuteExtras.admuteExtraNotify) playExtraNotify();
    }
    autoSkipAds();
    blockBanners();
    sendStatus('Anúncio detectado e mutado');
  } else {
    if (wasMutedByExtension && video.muted) {
      video.muted = false;
      wasMutedByExtension = false;
      setCustomVolume(video);
      sendStatus('Anúncio finalizado, som restaurado');
    } else {
      sendStatus('Sem anúncio');
    }
  }
}

// Carregar opções extras do storage
let admuteExtras = {
  admuteAutoSkip: false,
  admuteBlockBanners: false,
  admuteStats: false,
  admuteDarkmode: false,
  admuteCustomVolume: false,
  admuteExtraNotify: false,
  admuteWhitelist: false
};

function loadAdmuteExtras(callback) {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get([
      'admuteAutoSkip',
      'admuteBlockBanners',
      'admuteStats',
      'admuteDarkmode',
      'admuteCustomVolume',
      'admuteExtraNotify',
      'admuteWhitelist',
      'admuteWhitelistList',
      'admuteCustomVolumeValue'
    ], (data) => {
      admuteExtras = {
        admuteAutoSkip: !!data.admuteAutoSkip,
        admuteBlockBanners: !!data.admuteBlockBanners,
        admuteStats: !!data.admuteStats,
        admuteDarkmode: !!data.admuteDarkmode,
        admuteCustomVolume: !!data.admuteCustomVolume,
        admuteExtraNotify: !!data.admuteExtraNotify,
        admuteWhitelist: !!data.admuteWhitelist,
        admuteWhitelistList: data.admuteWhitelistList || [],
        admuteCustomVolumeValue: typeof data.admuteCustomVolumeValue === 'number' ? data.admuteCustomVolumeValue : 1
      };
      if (callback) callback();
    });
  } else {
    if (callback) callback();
  }
}

// Inicializar funcionalidades extras ao carregar o script
loadAdmuteExtras(() => {
  if (admuteExtras.admuteDarkmode) enableDarkMode();
  if (admuteExtras.admuteBlockBanners) blockBanners();
  // ... outras funcionalidades podem ser inicializadas aqui ...
});

// Atualizar funcionalidades extras ao mudar opções
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && chrome.storage && chrome.storage.local) {
      loadAdmuteExtras(() => {
        if (admuteExtras.admuteDarkmode) enableDarkMode();
        if (admuteExtras.admuteBlockBanners) blockBanners();
      });
    }
  });
}

// Inicialização de estatísticas
if (admuteExtras.admuteStats) loadStats();

function detectAd() {
  // Detecta se está em anúncio (YouTube exibe um elemento específico durante ads)
  return document.querySelector('.ad-showing') !== null;
}

try {
  // MutationObserver para detectar mudanças no player
  const player = document.getElementById('movie_player');
  if (player) {
    const observer = new MutationObserver(() => {
      try {
        const isAd = detectAd();
        if (isAd !== lastAdState) {
          lastAdState = isAd;
          handleAdState(isAd);
        }
      } catch (e) {
        console.warn('Erro no observer do player:', e);
      }
    });
    observer.observe(player, { attributes: true, childList: true, subtree: true });
  }
} catch (e) {
  console.warn('Erro ao iniciar MutationObserver:', e);
}

setInterval(() => {
  try {
    const isAd = detectAd();
    if (isAd !== lastAdState) {
      lastAdState = isAd;
      handleAdState(isAd);
    }
  } catch (e) {
    console.warn('Erro no setInterval de detecção de anúncio:', e);
  }
}, 1000);

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  try {
    if (msg.type === 'admute-feedback' && msg.feedback === 'not-detected') {
      console.warn('Feedback recebido: anúncio não detectado');
      sendResponse({ ok: true });
    }
    if (msg.type === 'admute-network-ad-detected') {
      handleAdState(true);
      sendStatus('Anúncio detectado via rede e mutado');
    }
    if (msg.type === 'admute-get-status') {
      sendResponse({ status: currentStatus });
    }
  } catch (e) {
    console.warn('Erro ao processar mensagem recebida:', e);
  }
});
