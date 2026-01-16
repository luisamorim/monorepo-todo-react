# monorepo-todo

## Descrição

Este é um projeto monorepo que contém uma aplicação web e uma aplicação mobile, ambas utilizando React e React Native, respectivamente. O projeto também inclui um pacote compartilhado chamado `core`, que contém a lógica de negócios, modelos de dados e interações com a API.

## Estrutura do Projeto

- **apps/**
  - **mobile/**: Aplicação React Native para dispositivos móveis.
  - **web/**: Aplicação React para navegadores.
- **packages/**
  - **core/**: Pacote compartilhado com lógica de negócios e utilitários.

## Documentação

- [tasks.md](tasks.md): Lista de tarefas e estrutura do projeto.
- [tutorial.md](tutorial.md): Guia de configuração e uso do projeto.
- [chat.md](chat.md): Informações relacionadas ao suporte e comunicação do projeto.

## Como rodar o projeto

1. Instale as dependências:
   ```bash
   pnpm install
   ```

2. Para rodar o aplicativo web:
   ```bash
   pnpm run web
   ```

3. Para rodar o aplicativo mobile:
   ```bash
   pnpm run mobile
   ```

4. Para compilar o pacote core:
   ```bash
   pnpm run core:build
   ```