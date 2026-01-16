`markdown
🚀 Guia Definitivo: Monorepo React + Mobile (Expo) com PNPM

Este guia ensina a configurar uma estrutura de monorepo para compartilhar lógica entre Web e Mobile, evitando erros de compilador, Metro bundler e problemas de ambiente macOS.

🔴 1. Pré-requisitos de Ambiente
Antes de iniciar, garanta que as ferramentas de linha de comando do seu sistema estão prontas. Isso evita erros de xcrun e problemas de permissão Git.

- Instale o Xcode Command Line Tools:
  `bash
  xcode-select --install
  `
- Instale o PNPM globalmente:
  `bash
  npm install -g pnpm
  `

---

🟠 2. Estrutura do Workspace
Crie a pasta do projeto e o arquivo pnpm-workspace.yaml na raiz para definir onde os pacotes residem.

`yaml
pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
`

Estrutura sugerida:
- apps/web: Projeto Vite + React.
- apps/mobile: Projeto Expo/React Native.
- packages/core: Lógica de negócio, API e Types compartilhados.

---

🟡 3. Configurando o Pacote Core (Shared)
O TypeScript no pacote core precisa conhecer o React para validar Hooks e tipos.

1. No packages/core/package.json, garanta estas dependências:
   `json
   {
     "name": "@projeto/core",
     "version": "1.0.0",
     "main": "dist/index.js",
     "types": "dist/index.d.ts",
     "scripts": {
       "build": "tsc"
     },
     "dependencies": {
       "react": "^18.0.0"
     },
     "devDependencies": {
       "@types/react": "^18.0.0",
       "typescript": "^5.0.0"
     }
   }
   `
2. Importante: Sempre execute pnpm install na raiz após alterar qualquer package.json.

---

🟢 4. Configurando o Mobile (Expo) em Monorepo
Para rodar em um dispositivo físico via Wi-Fi sem cabos, a configuração do Metro Bundler deve ser ajustada para enxergar a raiz do monorepo.

A. Instalação de Dependências Mobile
Dentro da pasta apps/mobile, instale os pacotes base:
`bash
pnpm add expo react-native-screens react-native-safe-area-context expo-constants
`

B. O Arquivo metro.config.js
Ajuste para que o Metro consiga resolver o pacote core fora da pasta apps/mobile:

`javascript
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

module.exports = config;
`

---

🔵 5. Rodando no Dispositivo Físico (Wi-Fi)
1. Mesma Rede: Celular e computador devem estar no mesmo Wi-Fi.
2. IP do Host: Descubra seu IP local no Mac:
   `bash
   ipconfig getifaddr en0
   `
3. Inicie o Expo:
   `bash
   pnpm --filter mobile exec expo start --dev-client
   `
4. Conexão: No Android, abra o Expo Go, selecione "Enter URL manually" e digite: exp://[SEU_IP]:8081.

---

⚡ Resumo de Comandos

| Ação | Comando 
| Iniciar Web (Vite) | pnpm --filter web dev |

---

🛠 Solução de Problemas Comuns
- Erro Cannot find module 'react': Adicione react às dependencies do pacote que gera o erro e rode pnpm install.
- Erro xcrun: Execute xcode-select --install.
- Metro não encontra o Core: Verifique se o watchFolders no metro.config.js aponta corretamente para a raiz do projeto.
`