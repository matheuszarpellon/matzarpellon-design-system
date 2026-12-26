# Issue tracker: GitHub

As issues e os specs deste repositório ficam no GitHub Issues. Use o `gh` CLI em todas as operações.

## Convenções

- **Criar uma issue**: `gh issue create --title "..." --body "..."`. Use heredoc para corpos com várias linhas.
- **Ler uma issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **Listar issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`, com os filtros `--label` e `--state` adequados.
- **Tornar uma issue sub-issue de outra**: `gh issue create --parent <parent> ...`, ou `gh issue edit <parent> --add-sub-issue <child>` depois (`gh` 2.94+). Em `gh` mais antigo: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (o id de banco, como em **Bloqueio** abaixo). Sem sub-issues, coloque `Part of #<parent>` no topo do corpo da filha.
- **Comentar numa issue**: `gh issue comment <number> --body "..."`
- **Aplicar / remover labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Fechar**: `gh issue close <number> --comment "..."`

O repositório é inferido do `git remote -v`. O `gh` faz isso sozinho quando roda dentro do clone.

Títulos e corpos de issues são documentação, então ficam em português ([ADR 0011](../adr/0011-language-policy.md)).

## Pull requests como canal de triagem

**PRs como canal de pedidos: não.** _(Mude para `sim` se este repositório passar a tratar PRs externos como pedidos de funcionalidade; o `/triage` lê esta opção.)_

Com a opção em `sim`, os PRs passam pelos mesmos labels e estados das issues, usando os equivalentes `gh pr`:

- **Ler um PR**: `gh pr view <number> --comments` e `gh pr diff <number>` para o diff.
- **Listar PRs externos para triagem**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Comentar / rotular / fechar**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

O GitHub usa a mesma numeração para issues e PRs, então um `#42` solto pode ser qualquer um dos dois: tente `gh pr view 42` e, se não for PR, `gh issue view 42`.

## Quando uma skill disser "publique no issue tracker"

Crie uma issue no GitHub.

## Quando uma skill disser "busque o ticket relevante"

Leia como em **Ler uma issue** acima.

## Operações do wayfinding

Usadas pelo `/wayfinder`. O **mapa** é uma única issue, com issues **filhas** como tickets.

- **Mapa**: uma única issue com o label `wayfinder:map`, contendo as seções Notes / Decisions-so-far / Fog. `gh issue create --label wayfinder:map`.
- **Ticket filho**: uma issue ligada ao mapa como sub-issue do GitHub (ver **Tornar uma issue sub-issue de outra**). Onde sub-issues não estiverem disponíveis, adicione a filha a uma task list no corpo do mapa e coloque `Part of #<map>` no topo do corpo da filha. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Ao ser assumido, o ticket é atribuído a quem está conduzindo.
- **Bloqueio**: as **dependências nativas de issue** do GitHub, que são a representação oficial e visível na interface. Adicione uma dependência com `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, em que `<blocker-db-id>` é o **id de banco** numérico da issue bloqueadora (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _não_ o `#number` nem o `node_id`). O GitHub informa `issue_dependencies_summary.blocked_by` (só bloqueios abertos, que é o que vale). Onde dependências não estiverem disponíveis, use uma linha `Blocked by: #<n>, #<n>` no topo do corpo da filha. Um ticket fica desbloqueado quando todas as issues que o bloqueiam estão fechadas.
- **Consulta da fronteira**: liste as filhas abertas do mapa (`gh issue list --state open`, restrito às sub-issues ou à task list do mapa) e descarte as que têm bloqueio aberto (`issue_dependencies_summary.blocked_by > 0`, ou uma issue aberta na linha `Blocked by`) ou alguém atribuído. A primeira na ordem do mapa vence.
- **Assumir**: `gh issue edit <n> --add-assignee @me`, a primeira escrita da sessão.
- **Resolver**: `gh issue comment <n> --body "<answer>"`, depois `gh issue close <n>`, e por fim acrescente um ponteiro de contexto (resumo + link) em Decisions-so-far no mapa.
