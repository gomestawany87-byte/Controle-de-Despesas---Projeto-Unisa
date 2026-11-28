# 💻 Código Completo e Linguagens Utilizadas — Projeto Integrador (FinançasPI)

## 1. Linguagens e Tecnologias Utilizadas

1. **HTML5 (*HyperText Markup Language*):**
   * **Função:** Linguagem de marcação utilizada no **Front-end** para estruturar as duas etapas da aplicação: a tela inicial de boas-vindas (perguntas de *Nome* e *Renda Mensal*) e o painel principal com cartões de resumo, seletores de tópicos, campos de lançamento (*Valor* e *Dia de Vencimento*) e as tabelas em formato de planilha (*Nome do Gasto*, *Valor* e *Pago / Não Pago*).
2. **CSS3 (*Cascading Style Sheets*):**
   * **Função:** Linguagem de estilização utilizada no **Front-end** para definir o design moderno e responsivo (*CSS Grid* e *Flexbox*), animações de transição entre telas, cores dinâmicas de alerta orçamentário (verde, amarelo e vermelho) e o visual de grade estilo Excel nas tabelas de cada tópico.
3. **JavaScript (ES6+):**
   * **Função:** Linguagem de programação executada no navegador (**Front-end**) responsável por toda a interatividade dinâmica: sincronização do mês atual em tempo real com o relógio do sistema, adição e remoção de tópicos personalizados, exibição do campo de texto livre ao clicar em *"Outro"*, alternância instantânea entre *Pago* e *Não Pago* na planilha e comunicação assíncrona (`fetch` API / JSON) com o servidor e banco local (`localStorage`).
4. **Python 3:**
   * **Função:** Linguagem de programação utilizada no **Back-end** ([`app.py`](./app.py)) para criar o servidor web HTTP (`http.server`), processar as regras de negócio (cálculo de total gasto, total pago/não pago, saldo restante e percentual comprometido da renda) e disponibilizar a API REST (`/api/dados`, `/api/salario`, `/api/despesas`).
5. **SQL (*Structured Query Language*) / SQLite:**
   * **Função:** Linguagem de consulta estruturada e banco de dados relacional embarcado (`sqlite3` / `despesas.db`) utilizado pelo Back-end Python para armazenar de forma persistente as tabelas `orcamento_mensal` e `despesas`.

---

## 2. Código-Fonte Completo por Arquivo

* **Back-end (Python + SQLite):** [`app.py`](./app.py)
* **Estrutura Front-end (HTML5):** [`static/index.html`](./static/index.html)
* **Estilização Front-end (CSS3):** [`static/style.css`](./static/style.css)
* **Lógica Dinâmica Front-end (JavaScript):** [`static/script.js`](./static/script.js)
