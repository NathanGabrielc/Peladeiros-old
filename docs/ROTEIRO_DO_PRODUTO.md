# Roteiro Do Produto

## Nome do produto
Pelada Manager

## Essencia
Um app para organizar a pelada do dia com foco em operacao rapida, memoria da resenha e competitividade saudavel.

Nao e um app social primeiro.
Nao e um app de comunidade primeiro.
Nao e um app de estatistica fria primeiro.

Ele e, antes de tudo, um app para fazer a pelada acontecer bem.

## Problema que o produto resolve
Hoje a maioria das peladas se organiza no improviso:

- ninguem sabe exatamente quem veio
- os times sao montados no susto
- o placar se perde
- as substituicoes ficam confusas
- os destaques do dia viram discussao de memoria
- nao existe historico real da resenha

O app resolve isso criando um fluxo simples:

1. abrir o grupo
2. marcar quem esta presente
3. configurar a partida com base em quem realmente veio
4. sortear os times
5. conduzir o jogo ao vivo
6. fechar a partida
7. fechar a pelada do dia

## Promessa central
"Da chegada da galera ao fim da resenha, tudo da pelada fica organizado em um fluxo claro, rapido e bonito."

## Posicionamento
Produto mobile premium para futebol amador e pelada entre amigos, com identidade dark esportiva, leitura rapida e operacao pensada para uso em quadra, campo ou society.

## Principios de produto

### 1. Operacao primeiro
O app precisa funcionar quando a pelada ja esta acontecendo.

### 2. Decisao com contexto
O usuario deve ver o que fazer agora e por que aquilo faz sentido.

### 3. Menos formulario, mais comando
As telas devem parecer ferramentas de controle, nao cadastros longos.

### 4. Memoria da resenha
O app nao termina no apito final. Ele precisa registrar o que aconteceu.

### 5. Visual esportivo premium
Dark mode elegante, contraste forte, CTAs claros e design consistente.

## Estrutura do produto

### Navegacao global
Menu inferior fixo:

- Groups
- Perfil

### Navegacao local do grupo
Menu inferior contextual dentro do grupo:

- Inicio
- Historico
- Ranking

## Fluxo principal

### 1. Home de grupos
Objetivo:
mostrar os grupos do usuario e permitir criar ou entrar em um grupo.

### 2. Detalhe do grupo
Objetivo:
dar contexto do grupo antes de iniciar a pelada.

Elementos principais:

- identidade do grupo
- status
- quantidade de membros
- quantidade de partidas
- convite por link
- botao para comecar a pelada de hoje
- elenco
- acesso a historico e ranking

### 3. Presenca
Objetivo:
marcar quem realmente veio hoje.

Regra importante:
a configuracao da partida acontece depois da presenca, nao antes.

Isso evita o problema de configurar, por exemplo, 7x7 e descobrir depois que so vieram 10 jogadores.

### 4. Configurar partida
Objetivo:
definir os parametros da rodada com base em quem esta presente.

Configuracoes:

- duracao da partida
- jogadores por time
- encerrar por tempo, gols ou ambos
- tipo de rodizio
- gols para vitoria

### 5. Times sorteados
Objetivo:
mostrar a divisao dos times antes de iniciar o jogo.

Acoes:

- iniciar partida
- refazer sorteio
- ajustar antes de comecar
- personalizar equipes

### 6. Personalizar equipes
Objetivo:
editar nome, sigla e cor dos times.

Regra de produto:
personalizacao de times e um recurso PRO.

### 7. Jogo ao vivo
Objetivo:
ser o cockpit da partida.

Elementos principais:

- timer
- placar
- botoes de gol por time
- botao de ocorrencia
- ultimos lances
- encerrar partida

### 8. Registrar gol
Objetivo:
registrar gol com o menor atrito possivel.

Estrutura:

- timer compacto
- titulo com o nome do time na cor dele
- lista vertical para escolher autor do gol
- carrossel horizontal para assistencia opcional
- botao fixo no rodape

### 9. Registrar ocorrencia
Objetivo:
registrar substituicao, lesao ou saida antecipada.

Estrutura:

- timer compacto
- titulo com nome do time
- cards para escolher o tipo
- quem sai em visual vertical/separado por time
- quem entra em carrossel horizontal
- botao fixo no rodape

Regra atual:
toda ocorrencia exige um reserva entrando.

### 10. Resumo da partida
Objetivo:
fechar um confronto individual.

Esse resumo deve mostrar:

- placar final
- destaque da partida
- proximo confronto
- CTA para iniciar a proxima partida
- CTA para encerrar a pelada do dia

### 11. Resumo da pelada
Objetivo:
fechar o dia inteiro.

Esse resumo deve mostrar:

- quem ganhou mais ou se terminou equilibrado
- gols totais
- assists totais
- tempo total
- badges do dia
- historico das partidas da sessao
- votacao de MVP
- votacao de perna de pau

## Separacao essencial de resumos

### Resumo da partida
Escopo:
um jogo individual.

Mostra:

- placar daquela partida
- craque do confronto
- sugestao de proximo duelo
- botao para iniciar a proxima

### Resumo da pelada
Escopo:
o conjunto inteiro do dia.

Mostra:

- estatisticas acumuladas
- badges da sessao
- historico dos confrontos
- votacao final

## Modo simples x modo completo

### Simples
Pensado para grupos que querem organizar a pelada sem sobrecarga.

Inclui:

- grupos
- presenca
- configuracao da rodada
- sorteio
- jogo ao vivo
- resumo da partida
- resumo da pelada
- historico
- ranking

### Completo / PRO
Pensado para grupos que querem mais identidade, controle e camada premium.

Inclui:

- tudo do simples
- personalizacao dos times
- experiencia mais estatistica
- extras premium futuros

## Design system

### Direcao visual
Dark esportivo premium.

### Tokens base

- Primary: #32FF7E
- Background: #0D0D0D
- Surface: #1A1A1A

### Principios visuais

- muito contraste
- tipografia forte
- CTAs claros
- cards escaneaveis
- sem excesso de texto explicativo
- componentes consistentes em todas as telas

### Regra de referencia visual
Imagens externas servem apenas como referencia de estrutura, clima e hierarquia.
O produto deve sempre seguir os nossos tokens, tipografia, espacamentos e componentes.

## Hierarquia da experiencia

### Grupo
Contexto do grupo.

### Presenca
Quem veio hoje.

### Configuracao
Como a rodada vai acontecer.

### Sorteio
Como os times foram montados.

### Ao vivo
O jogo em andamento.

### Resumo da partida
Fechamento do confronto.

### Resumo da pelada
Fechamento do dia.

## Camada de memoria

### Historico
Registro das partidas passadas do grupo.

### Ranking
Acumulado de performance dos jogadores.

### Resumo da pelada
Fechamento emocional e competitivo do dia.

## Votacao
No fim da pelada, o app permite registrar:

- MVP
- Perna de pau

Essa camada ajuda a tornar o produto mais divertido, memoravel e compartilhavel.

## Backend e estado

### Supabase
O app ja foi preparado para Supabase.

Entidades principais:

- profiles
- groups
- group_members
- matches
- match_presences
- match_teams
- match_team_players
- match_events

### Estado local
O app usa persistencia local para:

- grupo atual
- membros
- presenca
- partida atual
- sessao da pelada
- votos e resumos

## O que o produto precisa comunicar

### Para o usuario
"Voce consegue organizar a pelada inteira sem se perder."

### Para um grupo
"Agora a resenha tem memoria."

### Para o organizador
"Eu consigo tocar a pelada sem improviso."

## Diferenciais

- fluxo da pelada pensado do inicio ao fim
- UI mobile focada em operacao rapida
- separacao entre resumo de partida e resumo da pelada
- camada de historico e ranking
- identidade esportiva premium
- possibilidade de evolucao para PRO

## Roadmap natural

### Curto prazo

- melhoria fina dos resumos
- upgrade de grupo simples para completo
- votos com mais polimento
- historico mais detalhado

### Medio prazo

- convite por link funcional ponta a ponta
- multiplayer / sincronizacao em tempo real
- compartilhamento de resumo
- ranking por periodo

### Longo prazo

- assinatura real
- estatisticas avancadas
- insights automaticos
- automacoes para grupos recorrentes

## Resumo final da ideia
O produto nao e apenas um marcador de gols.

Ele e um sistema completo para:

- organizar a pelada
- conduzir a partida
- registrar o que aconteceu
- transformar a resenha em memoria

Com isso, o app passa a ocupar um espaco muito claro:
ser a ferramenta oficial da pelada do dia.

