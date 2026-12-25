# Manual operacional — BugReplay

Revisão: 25/12/2026. Fonte: README e documentação versionada consultados nesta data. Esta é uma referência operacional, não atestado de execução ao vivo. Confira HEAD, permissões e última CI antes de agir. Não inclua valores de secrets, chaves, dados de clientes ou logs sensíveis no Git.

## Identidades
- QA/dev em Chrome/Brave Chromium 118+: autoriza origem HTTP(S), inicia/para captura, revisa exportação.
- Mantenedor GitHub: aprova mudanças em permissões, versão e release; Actions testa, valida cobertura, manifest e empacota.
- Extensão usa chrome.debugger/CDP e storage.session local; não há login, API própria ou servidor de upload. Valores originais não mascarados por decisão de projeto; podem conter tokens/PII. Nunca compartilhar cURL/JSON/relatórios brutos sem revisão.

## Processos
| ID | Por quê | Como / onde | Validação |
|---|---|---|---|
| BUG-01 | Instalar | Download ZIP compilado em Releases ou artifact bug-replay (extrair ZIP interno), chrome://extensions ou brave://extensions > Developer mode > Load unpacked | manifest.json e versão |
| BUG-02 | Capturar requisições | Aba autorizada, origem exata, retenção 5/15/30/60 min, Start | REC, Fetch/XHR, console e exceptions |
| BUG-03 | Analisar/exportar | Reproduzir, Stop, filtros, Details, Copy cURL/Copy report/Export JSON; sanitizar antes de compartilhar | Evidências e tempo, filtros só afetam visualização |
| BUG-04 | Laboratório local | Node 22, npm run lab ou node lab/server.mjs; abrir http://127.0.0.1:8765, autorizar, GET/POST, falhas, XHR, console | Contadores e payload; Stop não captura novos; Clear apaga sessão |
| BUG-05 | Testes | npm install; npm test; npm run test:coverage; npm run test:ci | Unidade/mock; CI atual a consultar, histórico 50223450143 51/51 |
| BUG-06 | Build e release | ci.yml em PR/branch; release.yml main gera artifact; manual main publish habilitado ou tag vX.Y.Z com manifest/package alinhados após CI | ZIP bug-replay-vX.Y.Z.zip; gates e integridade; não sobrescrever release |

Falhas: DevTools pode destacar debugger; navegação fora da origem interrompe captura; worker interrompido exige reabrir e iniciar novamente; browser pode omitir corpos e restringir páginas. Até 1.000 eventos e ~1,5 milhão de caracteres; retenção não controla clipboard/downloads. Sem npm compilação necessária para runtime. Consulte PRIVACY.md e SECURITY.md antes de mudar permissões; recuperar versão anterior aprovada em caso de regressão, sem apagar evidência necessária.

## Continuidade
Antes de modificar um processo, leia README, AGENTS/skill se presentes e o código/workflow correspondente. Em cada alteração, atualizar este manual, documentos específicos e histórico: ID, por quê, executor/conta, ambiente, pré-requisitos, comando, resultado esperado, custo, autorização, falha/rollback e evidência datada. Não inventar estados; diferenciar implementado, testado, publicado e planejado. Sem mudanças de runtime nesta documentação.
