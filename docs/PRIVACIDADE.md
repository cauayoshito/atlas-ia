# Privacidade dos respondentes

## O que mudou

| Campo original | Risco | Tratamento |
| --- | --- | --- |
| `name` | identificação direta | **removido**; cada pessoa vira `respondent_code` (R001…R065), coluna gerada a partir do id |
| `occupation` (texto livre) | cargos muito específicos e, em um caso, o nome do empregador | **removido**; substituído por `occupation_group` (8 grupos, o menor com 3 pessoas) |
| `location` (texto livre) | 54 de 65 em Salvador; as 11 restantes ficavam quase únicas | **removido** sem substituto (pouco valor analítico, muito risco) |
| `submitted_at` | horário exato de envio permite ligar a resposta a quem enviou o link | **removido** (nas seeds já estava vazio, mas podia existir no banco publicado) |
| `main_concern` (texto livre) | revisado à mão: nenhum nome, lugar ou empresa | **mantido**; no painel aparece sem código e sem atributos; no CSV do Power BI sai num arquivo separado, sem chave |

No app, o serviço lê as colunas explicitamente (nunca `select *`) e calcula o código a partir do `id`. Assim, mesmo que o app seja publicado antes de a migration 005 rodar, ele já não busca nem exibe nomes.

## Risco que continua

Com 65 pessoas, nenhuma generalização elimina o risco. O teste `A02` mede quantas respostas são únicas na combinação faixa etária + gênero + grupo de ocupação: **20 de 65**. Quem souber que um conhecido respondeu e conhecer esses três atributos pode achar a linha dele e ver as respostas fechadas (frequência, confiança, impacto). Com o ano de início junto, 44 de 65 ficam únicas. Por isso:

- a tabela do painel mostra só código, faixa etária, frequência, impacto e setor;
- o texto livre não fica ligado ao código na interface nem no CSV;
- a migration de origem do grupo de ocupação é um mapeamento fixo por id. O texto original não é copiado.

Se quiser reduzir mais: tirar `gender` ou `occupation_group` da tabela pública (o que exigiria uma tabela privada só para análise) ou juntar faixas etárias.

## Banco já publicado

`supabase/migrations/005_anonymize_respondents.sql` converte um banco antigo e pode rodar mais de uma vez. **Ela não foi executada em nenhum banco remoto.** Passos sugeridos:

1. Backup do projeto Supabase.
2. Rodar a 005 no SQL editor.
3. Rodar `vacuum full public.survey_respondents;` (fora de transação). `DROP COLUMN` só marca a coluna como removida; os bytes antigos continuam nas páginas da tabela até ela ser reescrita.
4. Lembrar que backups diários e PITR do Supabase guardam a versão anterior até expirarem.
5. Enquanto a 005 não rodar, a API pública (chave anon + RLS de leitura liberada) continua devolvendo os nomes para quem consultar a tabela direto, mesmo que o app não os mostre.

## Histórico do Git

As versões antigas de `001_survey.sql` e `004_survey_extra.sql` com os nomes **continuam no histórico do repositório**. Este PR não reescreve o histórico. As opções estão descritas no PR.
