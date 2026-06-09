# Pelada Manager V2

## Tese do produto

O app precisa deixar de parecer um prototipo com muitas telas de configuracao e virar um produto de operacao esportiva leve.

O foco da V2 e:

- abrir o app e entender em segundos o que fazer
- reduzir escolhas antes do jogo
- transformar o grupo em um hub vivo
- deixar o ao vivo com cara de comando, nao de formulario
- criar uma base pronta para monetizacao sem piorar o modo gratuito

## Nova direcao do produto

### O que o app e

Um sistema de gestao de peladas para grupos recorrentes.

### O que o app nao deve tentar ser

- rede social
- app de estatistica pesada logo no primeiro uso
- sistema cheio de configuracoes obrigatorias

### Promessa central

Organizar a pelada do dia em poucos toques e guardar memoria util do grupo.

## Novo fluxo principal

### Fluxo global

1. Inicio
2. Abrir grupo
3. Comecar pelada
4. Confirmar presenca
5. Ajustar parametros da partida
6. Sortear times
7. Ajustar antes de comecar
8. Jogo ao vivo
9. Resumo da partida
10. Proxima partida ou encerrar pelada
11. Resumo da pelada

### Principio de UX

Cada tela precisa responder:

- onde estou
- o que eu preciso fazer agora
- o que acontece depois

## Revisao por modulo

### 1. Auth

#### Remover

- tom genérico de formulário simples

#### Manter

- login por e-mail
- criacao de conta
- reset de senha

#### Mudar

- vender melhor o valor de entrar
- reduzir texto secundario
- tratar confirmacao de e-mail como estado do produto

#### Backend

- `profiles`
- `auth.users`
- estado de onboarding basico

### 2. Inicio

#### Remover

- blocos redundantes de explicacao
- cards com pouca informacao real

#### Manter

- busca
- separacao entre grupos que organizo e grupos que participo

#### Mudar

- destaque mais forte para rodada em andamento
- cards de grupo mais densos e mais compactos
- home com cara de painel de comando

#### Backend

- grupos por usuario
- tipo de vinculo no grupo
- ultima atividade do grupo
- quantidade de membros

### 3. Grupo

#### Remover

- historico duplicado dentro da aba principal
- qualquer CTA que nao leve o usuario ao objetivo da rodada

#### Manter

- identidade do grupo
- convite
- elenco resumido

#### Mudar

- grupo vira hub: contexto, elenco, rodada e atalhos
- convite sobe na hierarquia
- historico e ranking vivem nas abas proprias

#### Backend

- `groups`
- `group_members`
- `group_invites`
- `group_settings`

### 4. Presenca

#### Remover

- linguagem baseada em template fixo do grupo

#### Manter

- busca
- marcar todos
- limpar lista

#### Mudar

- a tela precisa ser operacional
- mostrar apenas quantos confirmaram hoje
- deixar claro que a configuracao vem depois

#### Backend

- `sessions`
- `session_attendees`

### 5. Configurar partida

#### Remover

- excesso de configuracao pouco usada

#### Manter

- duracao
- jogadores por time
- criterio de encerramento
- rodizio

#### Mudar

- sugerir defaults inteligentes com base na presenca
- explicar menos e decidir mais

#### Backend

- `matches`
- parametros da partida gravados no momento da criacao

### 6. Times sorteados

#### Remover

- qualquer duplicidade de CTA

#### Manter

- inicio da partida como CTA principal
- trilha secundaria de ajuste

#### Mudar

- separar melhor `iniciar` de `ajustar`
- customizacao de times passa a ser claramente Pro

#### Backend

- `match_teams`
- `match_team_players`

### 7. Jogo ao vivo

#### Remover

- ruido visual
- textos que explicam o obvio

#### Manter

- placar forte
- cronometro forte
- gols
- ocorrencias
- timeline

#### Mudar

- virar cockpit
- menos blocos
- mais foco em leitura e velocidade

#### Backend

- `match_events`
- `match_clock_snapshots` no futuro, se houver realtime multiusuario

### 8. Resumo da partida

#### Remover

- mistura com resumo da pelada

#### Manter

- placar
- destaque principal
- proximo confronto

#### Mudar

- servir como ponte para a proxima partida

#### Backend

- resumo pode ser parcialmente calculado a partir dos eventos

### 9. Resumo da pelada

#### Remover

- cards genéricos

#### Manter

- acumulados do dia
- badges
- historico da sessao
- votacao

#### Mudar

- virar o fechamento da experiencia
- mostrar valor do Pro sem atrapalhar o free

#### Backend

- `sessions`
- `session_matches`
- `session_votes`
- agregados calculados por query ou materializados no futuro

### 10. Ranking e Historico

#### Remover

- listas rasas sem contexto

#### Manter

- acesso por grupo

#### Mudar

- filtros por periodo
- mais densidade util
- ranking por metrica, nao so lista unica

#### Backend

- `rankings_cache` no futuro
- ou consultas derivadas de `matches` + `events`

### 11. Perfil

#### Remover

- tela passiva demais

#### Manter

- dados da conta
- sair

#### Mudar

- mostrar plano atual
- mostrar vantagens do Pro
- incluir futuramente recuperacao de compra e gestao de assinatura

## Free x Pro

### Free

- criar grupo
- convidar e montar elenco
- marcar presenca
- configurar partida
- sortear times
- jogo ao vivo
- resumo da partida
- historico basico

### Pro

- customizar nome e cor dos times
- resumo completo da pelada
- badges e votacao
- ranking avancado
- historico com filtros avancados
- mais de um organizador no grupo
- comparativos por periodo
- exportacao e compartilhamento
- realtime multiusuario no ao vivo

## Gatilhos de monetizacao

- ao tentar personalizar equipes
- ao tentar abrir resumo da pelada completo
- ao tentar usar ranking avancado
- no perfil, mostrando claramente o plano atual

## Entidades de backend

### Perfis

- `id`
- `email`
- `display_name`
- `nickname`
- `avatar_seed`
- `preferred_position`
- `created_at`
- `updated_at`

### Groups

- `id`
- `name`
- `status`
- `icon_key`
- `icon_color_key`
- `management_mode`
- `owner_id`
- `invite_code`
- `created_at`
- `updated_at`

### GroupMembers

- `group_id`
- `user_id`
- `role`
- `is_active`
- `joined_at`

### Sessions

- `id`
- `group_id`
- `started_by`
- `status`
- `started_at`
- `ended_at`
- `title`

### SessionAttendees

- `session_id`
- `user_id`
- `status`
- `checked_in_at`

### Matches

- `id`
- `session_id`
- `group_id`
- `created_by`
- `status`
- `mode`
- `duration_minutes`
- `players_per_team`
- `finish_by`
- `rotation_type`
- `goals_to_win`
- `timer_seconds`
- `started_at`
- `ended_at`

### MatchTeams

- `id`
- `match_id`
- `name`
- `short_name`
- `color_key`
- `slot_index`
- `is_waiting`
- `captain_user_id`

### MatchTeamPlayers

- `team_id`
- `user_id`
- `is_bench`

### MatchEvents

- `id`
- `match_id`
- `team_id`
- `kind`
- `minute_number`
- `minute_label`
- `title`
- `description`
- `player_id`
- `assist_player_id`
- `out_player_id`
- `in_player_id`
- `created_by`
- `created_at`

### SessionVotes

- `session_id`
- `vote_type`
- `voter_id`
- `target_player_id`
- `created_at`

### Subscriptions

- `user_id`
- `plan`
- `provider`
- `provider_customer_id`
- `provider_subscription_id`
- `status`
- `current_period_end`

## Arquitetura alvo

### Estrutura

- `app/`
  - navegação
- `src/core/`
  - tema
  - navegação
  - providers
- `src/shared/`
  - ui
  - utils
  - types basicos
- `src/entities/`
  - group
  - match
  - player
  - session
- `src/features/`
  - auth
  - home
  - groups
  - session
  - live-match
  - summaries
  - profile
- `src/services/`
  - supabase
  - billing
  - analytics

### Estado

- store global apenas para sessao atual e autenticacao
- queries/repositorios para dados remotos
- estado local de UI dentro das features

### Padroes

- componentes compartilhados bem pequenos
- fluxo por feature
- logica de regra de negocio concentrada em utils/use-cases
- repositorios com contratos claros

## Regras de UX da V2

- uma acao principal por tela
- menos texto introdutorio
- cards menores e mais informativos
- loading, vazio, erro e sucesso sempre com linguagem clara
- o ao vivo e a tela mais importante do app

## Plano de implementacao

### Fase 1

- nova base visual
- shell de navegação
- home
- grupo
- presenca

### Fase 2

- configuracao
- sorteio
- jogo ao vivo
- resumo da partida

### Fase 3

- resumo da pelada
- ranking/historico fortes
- monetizacao
- backend completo
