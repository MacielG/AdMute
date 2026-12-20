# AdMute

Extensão para Google Chrome (Manifest V3) que **silencia automaticamente os anúncios do YouTube** — sem bloquear o vídeo, sem quebrar o player: quando o anúncio começa, o som é mutado; quando ele termina, o som volta ao estado anterior.

## O que ela faz

- **Muta anúncios automaticamente** — detecta o anúncio no player e no tráfego de rede (`googlevideo.com` com `ctier=L`) e silencia o vídeo até o conteúdo voltar.
- **Auto-pula anúncios puláveis** — clica no botão "Pular anúncio" assim que ele aparece (opcional).
- **Remove banners e overlays** de anúncio sobre o player (opcional).
- **Estatísticas locais** — conta quantos anúncios foram mutados, pulados e quantos banners foram removidos.
- **Modo escuro forçado** (opcional) e **popup de status** mostrando em tempo real o que a extensão está fazendo, com canal de feedback do usuário.
- **Reinjeção automática** do script de conteúdo nas navegações internas do YouTube (SPA), para não parar de funcionar ao trocar de vídeo sem recarregar a página.

## Como instalar (modo desenvolvedor)

1. Baixe ou clone este repositório.
2. Abra `chrome://extensions` no Chrome.
3. Ative o **Modo do desenvolvedor** (canto superior direito).
4. Clique em **Carregar sem compactação** e selecione a pasta do projeto.
5. Abra qualquer vídeo no YouTube — a extensão começa a agir sozinha.

## Como funciona

| Arquivo | Papel |
|---|---|
| `manifest.json` | Configuração da extensão (Manifest V3), permissões e pontos de entrada |
| `background.js` | Service worker: monitora requisições de anúncio, reinjeta o content script em navegações SPA, guarda feedbacks e dispara notificações |
| `content.js` | Roda na página do YouTube: muta/desmuta o player, pula anúncios, remove banners, mantém estatísticas |
| `popup.html` / `popup.js` | Interface do ícone: status ao vivo e configurações das funções extras |
| `_locales/` | Textos da extensão (pt-BR) |

## Estado do projeto

Projeto funcional de uso pessoal, publicado como código aberto para estudo e reuso. As funções extras (auto-pular, bloquear banners, estatísticas, modo escuro) são ligadas/desligadas pelo popup.

## Licença

Uso livre para fins de estudo. Se reutilizar, mantenha os créditos.
