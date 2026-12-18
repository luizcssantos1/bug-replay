# BugReplay

[English](README.md) · **Português (Brasil)**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Build and release](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml)

Extensão Chromium open-source para coletar evidências de rede e console sem abrir o DevTools. Versão experimental v0.2.0.

## Por que BugReplay?
Capture evidências durante uma sessão de QA e transforme os dados em um relatório de bug reproduzível sem manter o DevTools aberto.

## Funcionalidades
- Início e parada explícitos, com lista de origens HTTP(S) permitidas.
- Captura de Fetch/XHR, diagnósticos de console e exceções pelo Chrome DevTools Protocol.
- Detalhes de requisição e resposta: headers, payload, preview, response e timing.
- Copiar cURL, copiar relatório e exportar JSON.
- Armazenamento de sessão com retenção de 5/15/30/60 minutos.
- Captura local, sem upload externo ou telemetria.
- Indicador REC, contadores e filtros por URL/método e status.

## Instalação
1. Baixe o ZIP instalável em [Releases](https://github.com/luizcssantos1/bug-replay/releases) ou o artefato bug-replay de uma [build aprovada](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml). Se baixar o artefato, extraia também o ZIP interno.
2. Extraia e acesse `chrome://extensions/` ou `brave://extensions/`.
3. Ative o modo desenvolvedor, selecione Carregar sem compactação e escolha a pasta com `manifest.json`.

## Como utilizar
Abra a extensão em uma aba de teste autorizada, configure as origens e a retenção, inicie a captura, reproduza o problema e pare para consultar ou exportar as evidências.

## Teste manual com ambiente local

1. Baixe o ZIP instalável do artefato **bug-replay** na [pipeline de build](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml), extraia e carregue a pasta que contém manifest.json no Brave/Chrome (Chromium 118+).
2. Clone o repositório ou baixe o arquivo [lab/server.mjs](lab/server.mjs). Com Node.js 22, execute `npm run lab` na raiz do projeto ou `node server.mjs` na pasta do arquivo.
3. Abra http://127.0.0.1:8765 em uma aba normal. Abra o BugReplay, confirme a origem exata e o consentimento e clique em Start. O ícone deve exibir REC.
4. Na página de teste, clique em GET 200, POST 201, GET 400, GET 500, Slow response, XHR 200, Console error e JavaScript exception.
5. Reabra o popup. Confira os contadores, filtre por URL/método ou sucesso/erro, abra Details, verifique Payload, Response e Timing. Use Copy cURL, Copy report e Export JSON.
6. Clique em Stop. Confirme que novas requisições não são capturadas. Use Clear para excluir a sessão.

O laboratório escuta somente em 127.0.0.1, usa dados sintéticos e não depende de serviços externos. A captura continua após fechar o popup; segue vinculada à aba e às origens autorizadas. Ao navegar para uma origem não autorizada, a sessão é encerrada. Em caso de interrupção do service worker, reabra o popup e reinicie a captura. Não abra o DevTools durante a captura, pois o debugger pode desconectar. Os filtros afetam apenas a visualização, não os dados exportados. O popup mostra até 100 requisições que correspondem aos filtros.

### Publicação

Na pipeline [Build and release BugReplay](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml), clique em Run workflow, selecione main e mantenha publish marcado para publicar uma pré-release. Alternativamente, envie uma tag vX.Y.Z correspondente às versões de manifest.json e package.json, apontando para um commit da main. Pushes comuns na main geram o ZIP sem publicar release. Desmarque publish para gerar apenas o artefato.

A publicação exige testes, Quality Gate, validação do manifesto e integridade do ZIP. O arquivo publicado será bug-replay-vX.Y.Z.zip, disponível em [Releases](https://github.com/luizcssantos1/bug-replay/releases). Incremente as duas versões antes de publicar novamente; releases existentes não são sobrescritas. O laboratório permanece no código-fonte.

## Arquitetura e desenvolvimento
JavaScript · Manifest V3 · chrome.debugger/CDP · chrome.storage.session. Não requer build npm. Arquivos principais: `background.js`, `popup.html`, `popup.js` e `manifest.json`.

## Privacidade e limitações
Os valores capturados não são mascarados. URLs, headers, corpos e console podem conter credenciais ou dados pessoais. Utilize dados sintéticos e revise os arquivos antes de compartilhar. Clipboard e arquivos exportados ficam fora da retenção. O filtro de origem limita a evidência armazenada, não a visibilidade do debugger. Dados indisponíveis ou corpos acima de 262.144 caracteres são omitidos. Limites: 1.000 eventos e aproximadamente 1,5 milhão de caracteres serializados.

Consulte [Privacidade](PRIVACY.md) e [Segurança](SECURITY.md). Não há auditoria de segurança ou aprovação em loja confirmada. Políticas do navegador podem restringir o debugger.

## Testes e CI/CD
Use Node.js 22 para executar a suíte de desenvolvimento. A extensão continua sem etapa de compilação npm.

```sh
npm install
npm test
npm run test:watch
npm run test:coverage
npm run test:ci
```

Baseline medida em [CI #16](https://github.com/luizcssantos1/bug-replay/actions/runs/50223450143), em 18/12/2026:

| Métrica | Resultado | Mínimo obrigatório |
| --- | ---: | ---: |
| Testes | 51/51 | Todos |
| Linhas | 100% | 80% |
| Instruções | 100% | 80% |
| Funções | 95,83% | 75% |
| Ramificações | 79,38% | 60% |

O workflow ci.yml valida branches de desenvolvimento e PRs, podendo ser executado manualmente. O workflow release.yml reutiliza o CI na main, em tags de versão e na execução manual de build/release. Ambos exigem validação de sintaxe, testes e Quality Gate. Falhas bloqueiam o ZIP instalável. Relatórios JUnit e cobertura HTML, LCOV e JSON ficam no artefato unit-test-reports por 14 dias. O ZIP é disponibilizado como artefato bug-replay após aprovação. Os testes usam APIs Chromium simuladas, jsdom e dados sintéticos; não substituem validação real em Chrome/Brave nem auditoria de segurança.

## Roadmap
Testes E2E em navegador real, validação de pré-releases em navegador real, ampliação de cobertura de ramificações e demonstração real.

## Licença
[MIT](LICENSE)
