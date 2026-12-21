# Estudo para entrevista — Atlas IA

Perguntas que um recrutador de dados/BI pode fazer sobre este projeto. Tente responder sozinho antes de ler a seção de respostas.

## Perguntas

1. Qual é o grão da tabela fato e por que as ferramentas usadas não estão nela?
2. Por que usar tabela ponte em vez de uma coluna com a lista de ferramentas?
3. Na P2 (frequência × impacto), o que `lag()` calcula e por que a primeira linha fica vazia?
4. Qual a diferença entre `rank()`, `dense_rank()` e `row_number()`, e onde cada uma aparece nas views?
5. Por que a média geral da P4 é calculada como `sum(avg_impact * n) / sum(n)` e não como `avg(avg_impact)`?
6. O que os testes de qualidade garantem e o que eles não garantem?
7. Como você anonimizou os respondentes e qual risco ainda existe?
8. Posso dizer que "55% dos baianos usam IA todo dia"? Por quê?

---

## Respostas

1. **Uma linha por resposta (uma pessoa).** Ferramentas e ambientes são de múltipla escolha: colocá-los no fato quebraria o grão (uma pessoa viraria várias linhas) e qualquer contagem de pessoas sairia inflada.

2. **A ponte mantém o modelo relacional e filtrável.** Com uma lista em texto, o Power BI não consegue filtrar "quem usa assistente de voz", e no SQL seria preciso `unnest` em toda consulta. A ponte (`response_id`, `tool_id`) com chave primária composta também impede o mesmo par duplicado, e o teste T08 confere se toda opção marcada virou linha.

3. **A diferença do impacto médio para o grupo imediatamente mais frequente**, na ordem de `sort_order`. A primeira linha ("Várias vezes ao dia") não tem grupo anterior, então `lag()` devolve `NULL`. O maior salto está em "Raramente": impacto médio 2,0 contra 4,0 do grupo anterior, mas com só 7 pessoas.

4. Em empate, `rank()` pula posições (1, 1, 3), `dense_rank()` não pula (1, 1, 2) e `row_number()` sempre numera em sequência, desempatando pelo `order by`. A P1 usa `rank()` para a posição de cada faixa etária. A P3 usa `dense_rank()`, porque "Imagens" e "Áudio" empatam com 2 pessoas. A P5 usa `row_number()` dentro de cada nível de confiança, para eleger exatamente uma preocupação principal por grupo.

5. **Porque os grupos têm tamanhos diferentes.** A média das médias daria o mesmo peso a 2019 (1 pessoa) e a 2023 (17 pessoas). Ponderar por `n` reproduz a média das 65 respostas (3,89).

6. **Garantem** a integridade do modelo: 65 linhas, reconciliação de ids com a fonte, nenhuma duplicidade (chave e conteúdo), chaves estrangeiras e pontes válidas, domínio (impacto entre 1 e 5, formato do código), privacidade (sem colunas de identificação, grupos de ocupação com ≥ 3 pessoas) e views que fecham em 65 e em 100%. **Não garantem** que as respostas são verdadeiras nem que a amostra é boa. O aviso A01 mostra 6 pessoas que dizem ter começado antes de 2022 com o ChatGPT, que só abriu ao público em nov/2022.

7. O nome virou código (R001…), a ocupação em texto livre virou 8 grupos e o local e o horário de envio foram removidos. As citações aparecem sem código, e a migration 005 converte o banco antigo. **Risco restante:** 20 das 65 respostas ainda são únicas na combinação faixa etária + gênero + grupo de ocupação. Com amostras tão pequenas, anonimização é redução de risco, não garantia. Além disso, a versão antiga continua no histórico do Git e nos backups do banco até ser tratada.

8. **Não.** São 65 pessoas recrutadas por conveniência, metade delas com 18–24 anos, e nem todas de Salvador. O correto é: "entre os 65 respondentes, 55,4% disseram usar IA ao menos uma vez por dia". Para falar da população, seria preciso amostragem probabilística (ou ao menos cotas e pesos) e uma margem de erro. Com n = 65, mesmo uma amostra aleatória teria margem de cerca de ±12 p.p. a 95% de confiança.
