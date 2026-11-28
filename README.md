# FinançasPI — Controle de Despesas Mensal com Base no Salário

Aplicação Web desenvolvida para o **Projeto Integrador (Programação Web)**, utilizando **HTML5, CSS3 e JavaScript** no Front-end e **Python + SQLite** no Back-end.

---

## 🎯 Atendimento aos Objetivos Específicos

### 1. Estudar os requisitos funcionais e não funcionais da aplicação
* **Requisitos Funcionais (RF):**
  * **RF01 - Gerenciar Salário Mensal:** Permitir cadastrar e editar a renda/salário de cada mês (`YYYY-MM`).
  * **RF02 - Cadastrar Despesas:** Permitir registrar gastos contendo descrição, valor, data, categoria (*Moradia, Alimentação, Transporte, Saúde, Educação, Lazer, Outros*) e status (*Pago / Pendente*).
  * **RF03 - Calcular Resumo e Indicadores:** Exibir automaticamente o Total de Gastos, Saldo Restante ($\text{Salário} - \text{Gastos}$) e percentual comprometido da renda.
  * **RF04 - Editar e Excluir Despesas:** Permitir atualizar ou remover lançamentos existentes.
  * **RF05 - Filtrar por Mês e Categoria:** Consultar despesas por mês de referência e categoria, além de visualizar o percentual gasto em cada categoria.
* **Requisitos Não Funcionais (RNF):**
  * **RNF01 - Usabilidade e Feedback Visual:** Indicadores dinâmicos por cor (Verde: $< 80\%$ do salário; Amarelo: $\ge 80\%$; Vermelho: gastos acima do salário).
  * **RNF02 - Persistência Relacional:** Armazenamento local em banco de dados **SQLite** (`despesas.db`), sem necessidade de instalar servidores externos.
  * **RNF03 - Zero Dependências Externas:** O servidor Python utiliza apenas bibliotecas nativas (`http.server`, `sqlite3`, `json`), funcionando imediatamente em qualquer computador com Python 3 instalado.

### 2. Implementar a interface gráfica utilizando HTML, CSS e JavaScript
* [`static/index.html`](./static/index.html): Estrutura semântica com cartões de resumo, barra de progresso, formulário de despesas e tabela histórica.
* [`static/style.css`](./static/style.css): Estilização moderna e responsiva com CSS Grid, Flexbox e variáveis de cores para alertas financeiros.
* [`static/script.js`](./static/script.js): Manipulação do DOM, formatação em Real (`R$`) e integração assíncrona (`fetch`).

### 3. Desenvolver o back-end com um banco de dados para armazenar os lançamentos
* [`app.py`](./app.py): Servidor HTTP em Python com criação automática do banco SQLite (`despesas.db`) contendo duas tabelas:
  * `orcamento_mensal (mes, salario)`
  * `despesas (id, mes, descricao, categoria, valor, data, status)`

### 4. Integrar o front-end com o back-end de forma dinâmica
* A comunicação é realizada via **API REST JSON** sem recarregar a página:
  * `GET /api/dados?mes=YYYY-MM&categoria=Todas`
  * `POST /api/salario`
  * `POST /api/despesas`
  * `PUT /api/despesas/<id>`
  * `DELETE /api/despesas/<id>`

### 5. Testar a aplicação com diferentes cenários de uso
1. **Cenário 1 (Orçamento Saudável):** Definir salário de `R$ 3.500,00` e lançar uma conta de luz de `R$ 200,00` $\rightarrow$ Saldo restante `R$ 3.300,00` (Indicador Verde).
2. **Cenário 2 (Alerta de Limite $\ge 80\%$):** Adicionar aluguel e mercado somando `R$ 2.900,00` de gastos $\rightarrow$ Barra fica amarela alertando que mais de 80% do salário foi comprometido.
3. **Cenário 3 (Orçamento Estourado):** Adicionar despesa que ultrapasse `R$ 3.500,00` $\rightarrow$ Saldo fica negativo e o alerta vermelho indica exatamente o valor excedido.
4. **Cenário 4 (Edição, Exclusão e Filtro):** Filtrar apenas a categoria *Moradia*, editar o valor de um lançamento e excluir um registro incorreto.

---

## 🚀 Como Executar Localmente

1. Certifique-se de ter o **Python 3** instalado (baixe em [python.org](https://www.python.org/downloads/) marcando a opção *"Add Python to PATH"* caso ainda não tenha).
2. Dê dois cliques no arquivo `iniciar_sistema.bat` **ou** abra o terminal na pasta do projeto e execute:
   ```bash
   python app.py
   ```
3. Abra o navegador em: **http://localhost:8000**
