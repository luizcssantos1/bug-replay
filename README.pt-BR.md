# BugReplay

[English](README.md) · **Português (Brasil)**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Extensão Chromium open-source para coletar evidências de rede e console sem abrir o DevTools. Versão experimental v0.1.6.

## Por que BugReplay?
Capture evidências durante uma sessão de QA e transforme os dados em um relatório de bug reproduzível sem manter o DevTools aberto.

## Funcionalidades
- Início e parada explícitos, com lista de origens HTTP(S) permitidas.
- Captura de Fetch/XHR, diagnósticos de console e exceções pelo Chrome DevTools Protocol.
- Detalhes de requisição e resposta: headers, payload, preview, response e timing.
- Copiar cURL, copiar relatório e exportar JSON.
- Armazenamento de sessão com retenção de 5/15/30/60 minutos.
- Captura local, sem upload externo ou telemetria.

## Instalação
1. Baixe o ZIP em Code > Download ZIP ou clone o repositório.
2. Extraia e acesse `chrome://extensions/` ou `brave://extensions/`.
3. Ative o modo desenvolvedor, selecione Carregar sem compactação e escolha a pasta com `manifest.json`.

## Como utilizar
Abra a extensão em uma aba de teste autorizada, configure as origens e a retenção, inicie a captura, reproduza o problema e pare para consultar ou exportar as evidências.

## Arquitetura e desenvolvimento
JavaScript · Manifest V3 · chrome.debugger/CDP · chrome.storage.session. Não requer build npm. Arquivos principais: `background.js`, `popup.html`, `popup.js` e `manifest.json`.

## Privacidade e limitações
Os valores capturados não são mascarados. URLs, headers, corpos e console podem conter credenciais ou dados pessoais. Utilize dados sintéticos e revise os arquivos antes de compartilhar. Clipboard e arquivos exportados ficam fora da retenção. O filtro de origem limita a evidência armazenada, não a visibilidade do debugger. Dados indisponíveis ou corpos acima de 262.144 caracteres são omitidos. Limites: 1.000 eventos e aproximadamente 1,5 milhão de caracteres serializados.

Consulte [Privacidade](PRIVACY.md) e [Segurança](SECURITY.md). Não há auditoria de segurança ou aprovação em loja confirmada. Políticas do navegador podem restringir o debugger.

## Qualidade e roadmap
Ainda não há baseline verificada de testes automatizados ou cobertura. Próximos passos: testes unitários, E2E, automação de releases e demonstração real.

## Licença
[MIT](LICENSE)
