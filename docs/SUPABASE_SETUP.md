# Supabase - passo a passo

Este projeto ja esta preparado para receber o Supabase no app, mas voce ainda precisa criar o projeto e colar as chaves no `.env`.

## 1. Criar o projeto

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard).
2. Clique em `New project`.
3. Escolha a organizacao, nome do projeto e senha do banco.
4. Espere o projeto terminar de subir.

## 2. Criar o schema do app

1. No menu lateral, abra `SQL Editor`.
2. Clique em `New query`.
3. Abra o arquivo [schema.sql](</C:/Users/Nathan/Documents/New project/supabase/schema.sql>).
4. Cole o conteudo inteiro no editor.
5. Rode o script.

Esse script cria e atualiza:

- `profiles`
- `groups`
- `group_members`
- `matches`
- `match_presences`
- `match_teams`
- `match_team_players`
- `match_events`

Tambem cria:

- trigger para criar perfil automaticamente quando um usuario nasce em `auth.users`
- colunas explicitas de `icon_key` e `management_mode` em `groups`
- migracao do metadata antigo que ficava salvo em `groups.description`
- suporte a `players_per_team` personalizado nas partidas
- normalizacao de papeis antigos como `Capitao`
- funcoes auxiliares para RLS
- politicas de Row Level Security

Se o seu projeto ja existia antes, rode o arquivo inteiro de novo. Ele foi preparado para:

- adicionar colunas novas sem apagar dados
- migrar grupos antigos para o contrato novo
- limpar o legado que saiu do produto, como `matchTemplate` salvo no grupo

## 3. Copiar URL e chave publica

Voce pode pegar isso em `Connect` ou em `Project Settings > API Keys`.

Preencha um arquivo `.env` na raiz do projeto com base no [.env.example](</C:/Users/Nathan/Documents/New project/.env.example>).

Exemplo:

```env
EXPO_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxxxxxx
```

Se o seu projeto ainda estiver usando a chave legada, tambem funciona:

```env
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Reiniciar o app

Depois de criar o `.env`, reinicie o Expo:

```bash
npx expo start -c
```

## 5. O que ja esta pronto no codigo

- client em [client.ts](</C:/Users/Nathan/Documents/New project/src/services/supabase/client.ts>)
- tipagem inicial em [supabase.ts](</C:/Users/Nathan/Documents/New project/src/types/supabase.ts>)
- repositorios base em [groups.repository.ts](</C:/Users/Nathan/Documents/New project/src/services/supabase/groups.repository.ts>) e [matches.repository.ts](</C:/Users/Nathan/Documents/New project/src/services/supabase/matches.repository.ts>)

Hoje o backend ja acompanha o estado real do app:

- grupo salva `icone` e `modo de gerenciamento` em colunas proprias
- configuracao da partida acontece por rodada, nao mais na criacao do grupo
- times podem usar `5x5`, `7x7`, `11x11` ou formato personalizado
- customizacao de equipes continua dependente do modo `completo`

## 6. O que ainda falta na proxima etapa

Esta etapa prepara a infraestrutura. A proxima liga o app a isso de verdade:

- autenticacao
- criar grupo no banco
- listar grupos reais
- convite por link real
- presenca real
- gravar partida, times e eventos no banco

## Links oficiais

- [Quickstart oficial do Supabase para Expo React Native](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native)
- [Quickstart oficial do Supabase Auth com React Native](https://supabase.com/docs/guides/auth/quickstarts/react-native)
- [RLS no Supabase](https://supabase.com/docs/learn/auth-deep-dive/auth-row-level-security)
