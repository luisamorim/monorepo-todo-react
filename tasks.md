Monorepo Lista de Tarefas - React & React Native

Benefícios

*   Reutilização de 100% do core: A lógica de negócios, modelos de dados e interações com a API estão centralizados em um único pacote core, garantindo consistência e reduzindo duplicação entre plataformas.
*   Interface de usuário separada (Web/Mobile): Permite interfaces específicas para cada plataforma, adaptadas às capacidades únicas e expectativas de experiência do usuário de ambientes web e mobile, enquanto aproveita um backend compartilhado.
*   Core agnóstico de plataforma: A lógica central é escrita em TypeScript puro, tornando-a facilmente consumível por qualquer frontend baseado em JavaScript, seja React para web ou React Native para mobile.

Estrutura do Projeto

`
.
├── apps/
│   ├── mobile/
│   │   ├── src/
│   │   │   ├── App.tsx
│   │   │   └── index.ts
│   │   ├── app.json
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/
│       ├── public/
│       ├── src/
│       │   ├── App.tsx
│       │   ├── main.tsx
│       │   └── vite-env.d.ts
│       ├── index.html
│       ├── package.json
│       ├── tsconfig.json
│       └── vite.config.ts
├── packages/
│   └── core/
│       ├── src/
│       │   ├── api.ts
│       │   ├── hooks.ts
│       │   ├── index.ts
│       │   ├── store.ts
│       │   ├── types.ts
│       │   └── validation.ts
│       ├── package.json
│       └── tsconfig.json
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.json
`

Arquivos Raiz

package.json

`json
{
  "name": "monorepo-todo",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "web": "pnpm --filter web dev",
    "mobile": "pnpm --filter mobile start",
    "core:build": "pnpm --filter core build"
  },
  "devDependencies": {
    "typescript": "^5.0.0"
  },
  "pnpm": {
    "patchedDependencies": {
      "react-native@0.72.6": "patches/react-native@0.72.6.patch"
    }
  }
}
`

pnpm-workspace.yaml

`yaml
packages:
  - 'apps/*'
  - 'packages/*'
`

tsconfig.json

`json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@acme/core": ["./packages/core/src"]
    },
    "target": "es2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "references": [
    { "path": "./packages/core" },
    { "path": "./apps/web" },
    { "path": "./apps/mobile" }
  ]
}
`

Pacote Core (@acme/core)

packages/core/package.json

`json
{
  "name": "@acme/core",
  "version": "1.0.0",
  "main": "./dist/index.js",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "license": "MIT",
  "scripts": {
    "build": "tsup src/index.ts --format esm,cjs --dts",
    "dev": "tsup src/index.ts --format esm,cjs --dts --watch"
  },
  "devDependencies": {
    "tsup": "^8.0.0",
    "typescript": "^5.0.0",
    "zod": "^3.22.4"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-native": "^0.72.6"
  },
  "peerDependencies": {
    "react": "*",
    "react-native": "*"
  }
}
`

packages/core/tsconfig.json

`json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "dist",
    "declaration": true,
    "declarationMap": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
`

packages/core/src/types.ts

`typescript
export interface Todo {
  id: string;
  title: string;
  completed: boolean;
}

export type NewTodo = Omit<Todo, 'id' | 'completed'>;
`

packages/core/src/validation.ts

`typescript
import { z } from 'zod';

export const todoSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, "Title cannot be empty"),
  completed: z.boolean().default(false),
});

export const newTodoSchema = todoSchema.omit({ id: true, completed: true });

export type TodoValidation = z.infer<typeof todoSchema>;
export type NewTodoValidation = z.infer<typeof newTodoSchema>;
`

packages/core/src/api.ts

`typescript
import { Todo, NewTodo } from './types';

const BASE_URL = 'https://jsonplaceholder.typicode.com'; // Example API

export const fetchTodos = async (): Promise<Todo[]> => {
  const response = await fetch(${BASE_URL}/todos?_limit=5);
  if (!response.ok) {
    throw new Error('Failed to fetch todos');
  }
  return response.json();
};

export const addTodo = async (newTodo: NewTodo): Promise<Todo> => {
  const response = await fetch(${BASE_URL}/todos, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ...newTodo, completed: false }),
  });
  if (!response.ok) {
    throw new Error('Failed to add todo');
  }
  return response.json();
};

export const updateTodo = async (id: string, updates: Partial<Todo>): Promise<Todo> => {
  const response = await fetch(${BASE_URL}/todos/${id}, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error('Failed to update todo');
  }
  return response.json();
};

export const deleteTodo = async (id: string): Promise<void> => {
  const response = await fetch(${BASE_URL}/todos/${id}, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete todo');
  }
};
`

packages/core/src/store.ts

`typescript
import { create } from 'zustand';
import { Todo } from './types';
import { fetchTodos, addTodo, updateTodo, deleteTodo } from './api';

interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  loadTodos: () => Promise<void>;
  addTodoItem: (title: string) => Promise<void>;
  toggleTodoCompleted: (id: string) => Promise<void>;
  removeTodoItem: (id: string) => Promise<void>;
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  loading: false,
  error: null,

  loadTodos: async () => {
    set({ loading: true, error: null });
    try {
      const todos = await fetchTodos();
      set({ todos, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  addTodoItem: async (title: string) => {
    set({ loading: true, error: null });
    try {
      const newTodo = await addTodo({ title });
      set((state) => ({
        todos: [...state.todos, newTodo],
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  toggleTodoCompleted: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const currentTodo = get().todos.find((todo) => todo.id === id);
      if (!currentTodo) throw new Error('Todo not found');
      const updatedTodo = await updateTodo(id, { completed: !currentTodo.completed });
      set((state) => ({
        todos: state.todos.map((todo) => (todo.id === id ? updatedTodo : todo)),
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  removeTodoItem: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await deleteTodo(id);
      set((state) => ({
        todos: state.todos.filter((todo) => todo.id !== id),
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },
}));
`

packages/core/src/hooks.ts

`typescript
import { useEffect } from 'react';
import { useTodoStore } from './store';

export const useTodos = () => {
  const { todos, loading, error, loadTodos, addTodoItem, toggleTodoCompleted, removeTodoItem } = useTodoStore();

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  return {
    todos,
    loading,
    error,
    addTodoItem,
    toggleTodoCompleted,
    removeTodoItem,
  };
};
`

packages/core/src/index.ts

`typescript
export * from './types';
export * from './validation';
export * from './api';
export * from './store';
export * from './hooks';
`

Aplicativo Web (apps/web)

apps/web/package.json

`json
{
  "name": "web",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview"
  },
  "dependencies": {
    "@acme/core": "workspace:*",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "zustand": "^4.4.7"
  },
  "devDependencies": {
    "@types/react": "^18.2.15",
    "@types/react-dom": "^18.2.7",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "@vitejs/plugin-react": "^4.0.3",
    "eslint": "^8.45.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.3",
    "typescript": "^5.0.2",
    "vite": "^4.4.5"
  }
}
`

apps/web/tsconfig.json

`json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
`

apps/web/vite.config.ts

`typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`

apps/web/src/main.tsx

`tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
`

apps/web/src/App.tsx

`tsx
import React, { useState } from 'react';
import { useTodos } from '@acme/core';
import './App.css';

function App() {
  const { todos, loading, error, addTodoItem, toggleTodoCompleted, removeTodoItem } = useTodos();
  const [newTodoTitle, setNewTodoTitle] = useState('');

  const handleAddTodo = async () => {
    if (newTodoTitle.trim()) {
      await addTodoItem(newTodoTitle);
      setNewTodoTitle('');
    }
  };

  if (loading) return <div>Loading todos...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="App">
      <h1>Todo List (Web)</h1>
      <div>
        <input
          type="text"
          value={newTodoTitle}
          onChange={(e) => setNewTodoTitle(e.target.value)}
          placeholder="Add a new todo"
        />
        <button onClick={handleAddTodo}>Add Todo</button>
      </div>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id} style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodoCompleted(todo.id)}
            />
            {todo.title}
            <button onClick={() => removeTodoItem(todo.id)} style={{ marginLeft: '10px' }}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
`

Aplicativo Mobile (apps/mobile)

apps/mobile/package.json

`json
{
  "name": "mobile",
  "version": "1.0.0",
  "main": "index.ts",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "@acme/core": "workspace:*",
    "expo": "~49.0.15",
    "expo-status-bar": "~1.6.0",
    "react": "18.2.0",
    "react-native": "0.72.6",
    "zustand": "^4.4.7"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0",
    "@types/react": "~18.2.14",
    "typescript": "^5.1.3"
  },
  "private": true
}
`

apps/mobile/tsconfig.json

`json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "target": "esnext",
    "moduleResolution": "node",
    "jsx": "react-native",
    "strict": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true
  },
  "include": ["/.ts", "/.tsx", ".expo/types/*/.ts", "expo-env.d.ts"]
}
`

apps/mobile/app.json

`json
{
  "expo": {
    "name": "mobile",
    "slug": "mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": ["*/"],
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
`

apps/mobile/index.ts

`typescript
import { registerRootComponent } from 'expo';
import App from './src/App';

registerRootComponent(App);
`

apps/mobile/src/App.tsx

`tsx
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, FlatList, TouchableOpacity } from 'react-native';
import { useTodos } from '@acme/core';

export default function App() {
  const { todos, loading, error, addTodoItem, toggleTodoCompleted, removeTodoItem } = useTodos();
  const [newTodoTitle, setNewTodoTitle] = useState('');

  const handleAddTodo = async () => {
    if (newTodoTitle.trim()) {
      await addTodoItem(newTodoTitle);
      setNewTodoTitle('');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading todos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todo List (Mobile)</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add a new todo"
          value={newTodoTitle}
          onChangeText={setNewTodoTitle}
        />
        <Button title="Add Todo" onPress={handleAddTodo} />
      </View>
      <FlatList
        data={todos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.todoItem}>
            <TouchableOpacity onPress={() => toggleTodoCompleted(item.id)}>
              <Text style={[styles.todoText, item.completed && styles.completedTodo]}>
                {item.title}
              </Text>
            </TouchableOpacity>
            <Button title="Delete" onPress={() => removeTodoItem(item.id)} color="red" />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginRight: 10,
    borderRadius: 5,
  },
  todoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  todoText: {
    fontSize: 18,
  },
  completedTodo: {
    textDecorationLine: 'line-through',
    color: '#888',
  },
});
`

Como Executar o Projeto

1.  Instale o pnpm: Se você não tem o pnpm instalado, execute:
    `bash
    npm install -g pnpm
    `
2.  Instale as dependências: Navegue até a raiz do monorepo e execute:
    `bash
    pnpm install
    `
3.  Compile o pacote core:
    `bash
    pnpm core:build
    `
4.  Execute o Aplicativo Web:
    `bash
    pnpm web
    `
    Isso iniciará o servidor de desenvolvimento Vite para a aplicação web.
5.  Execute o Aplicativo Mobile:
    `bash
    pnpm mobile
    `
    Isso iniciará o servidor de desenvolvimento Expo. Você pode então escanear o código QR com seu telefone (usando o aplicativo Expo Go) ou executá-lo em um emulador/simulador.

Pontos Críticos e Sugestões para o Modo Produção

*   Compilação do Pacote Core: Sempre garanta que o pacote @acme/core esteja compilado (pnpm core:build) antes de executar ou compilar os aplicativos cliente, especialmente após fazer alterações na lógica central.
*   Gerenciamento de Dependências: Use pnpm para um gerenciamento consistente de dependências em todo o monorepo.
*   Configuração do TypeScript: O tsconfig.json raiz define configurações comuns e aliases de caminho, enquanto os arquivos tsconfig.json individuais em apps/ e packages/ o estendem para configurações específicas.
*   Gerenciamento de Estado: Zustand é usado para gerenciamento de estado global no pacote core, tornando-o facilmente compartilhável.
*   Integração com a API: O arquivo api.ts no pacote core centraliza todas as chamadas de API, facilitando a troca ou extensão do backend.
*   Compilações de Produção:
    *   Para o aplicativo web, execute pnpm --filter web build para criar uma compilação pronta para produção no diretório apps/web/dist.
    *   Para o aplicativo mobile, use os comandos de compilação do Expo (por exemplo, expo build:android ou expo build:ios) para compilações de produção.
*   Variáveis de Ambiente: Gerencie variáveis específicas do ambiente (por exemplo, URLs da API) usando arquivos .env e configurações apropriadas da ferramenta de compilação (Vite para web, Expo para mobile).
*   Testes: Implemente testes unitários e de integração para o pacote core para garantir confiabilidade e manutenibilidade.
*   Linters/Formatadores: Integre ESLint e Prettier para um estilo de código consistente em todo o monorepo.