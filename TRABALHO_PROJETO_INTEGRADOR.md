# PROJETO INTEGRADOR: PROGRAMAÇÃO WEB
**Título do Projeto:** FinançasPI — Sistema Web de Controle de Despesas Mensal com Base no Salário

---

## 1. INTRODUÇÃO, ESCOLHA E JUSTIFICATIVA DO TEMA

A educação e o planejamento financeiro pessoal representam desafios constantes para grande parte da população brasileira. Muitas vezes, a ausência de uma ferramenta prática e visual para confrontar a renda mensal líquida (salário) com as despesas fixas e variáveis leva ao endividamento e à perda do controle orçamentário.

Diante desse cenário, escolheu-se como tema deste Projeto Integrador o desenvolvimento do **FinançasPI**, uma aplicação web voltada ao **controle de despesas mensais com base no salário do usuário**. 

**Justificativa:**
A escolha do tema justifica-se pela sua aplicabilidade direta no cotidiano e por contemplar, de ponta a ponta, os conceitos fundamentais da disciplina de **Programação Web**: construção de interface gráfica interativa (Front-end), processamento de regras de negócio no servidor (Back-end), comunicação assíncrona via API REST e persistência de dados em banco de dados relacional. Além disso, o sistema oferece valor real ao usuário final ao fornecer indicadores visuais imediatos (alertas por cores e barra de progresso) sobre o percentual do salário já comprometido no mês.

---

## 2. FUNDAMENTAÇÃO TEÓRICA (PESQUISA BIBLIOGRÁFICA)

O desenvolvimento de aplicações voltadas para a Web baseia-se historicamente na arquitetura **Cliente-Servidor** e no protocolo **HTTP (Hypertext Transfer Protocol)**. Segundo Sommerville (2019), sistemas web modernos dividem suas responsabilidades em camadas distintas para garantir manutenibilidade, escalabilidade e separação de conceitos: a camada de apresentação (*Front-end*), a camada de lógica de aplicação (*Back-end*) e a camada de persistência (*Banco de Dados*).

### 2.1. Tecnologias de Front-end (Camada do Cliente)
O Front-end compreende toda a parte da aplicação que é executada diretamente no navegador (*browser*) do usuário. Ele é estruturado sobre três tecnologias padronizadas pelo consórcio W3C (DUCKETT, 2014; FLANAGAN, 2020):
* **HTML5 (*HyperText Markup Language*):** Linguagem de marcação responsável pela estruturação semântica do conteúdo da página, definindo elementos como cabeçalhos (`<header>`), seções (`<section>`), formulários de entrada (`<form>`) e tabelas de dados (`<table>`).
* **CSS3 (*Cascading Style Sheets*):** Linguagem de estilo utilizada para definir a apresentação visual, tipografia, paleta de cores e responsividade (adaptação a diferentes tamanhos de tela por meio de *CSS Grid*, *Flexbox* e *Media Queries*).
* **JavaScript (ES6+):** Linguagem de programação interpretada pelo navegador que confere comportamento dinâmico à página. Por meio da manipulação do **DOM (*Document Object Model*)** e do uso da **Fetch API** (requisições HTTP assíncronas), o JavaScript permite atualizar cartões de saldo e tabelas de despesas em tempo real, sem a necessidade de recarregar a página inteira a cada operação.

### 2.2. Linguagem de Back-end (Camada do Servidor)
O Back-end é responsável por receber as requisições vindas do cliente, validar os dados, aplicar as regras de negócio (como o cálculo do saldo restante e percentual de comprometimento da renda) e coordenar a leitura e gravação no banco de dados.

Neste projeto, utilizou-se a linguagem **Python**, reconhecida pela sua legibilidade, tipagem dinâmica e ampla biblioteca padrão (LUTZ, 2013). Por meio do módulo nativo `http.server` e da serialização de dados no formato **JSON (*JavaScript Object Notation*)**, o servidor disponibiliza uma **API REST (*Representational State Transfer*)**, respondendo aos métodos HTTP padronizados:
* `GET`: Consulta de dados (resumo financeiro e listagem de despesas);
* `POST`: Inserção de novos registros (definição de salário e cadastro de despesas);
* `PUT`: Atualização de um lançamento existente;
* `DELETE`: Exclusão de um lançamento.

### 2.3. Relação entre Aplicações Web e Bancos de Dados
Uma aplicação web dinâmica necessita armazenar informações de forma persistente para que os dados não sejam perdidos ao fechar o navegador ou reiniciar o servidor. Conforme Elmasri e Navathe (2018), os **Bancos de Dados Relacionais (SGBDR)** organizam as informações em tabelas compostas por linhas (tuplas) e colunas (atributos), utilizando a linguagem **SQL (*Structured Query Language*)** para definição e manipulação dos dados.

Na arquitetura web desenvolvida, a comunicação entre o programa e o banco de dados ocorre na camada de Back-end:
1. O usuário preenche um formulário na interface HTML e o JavaScript envia os dados em formato JSON para o servidor Python;
2. O servidor Python valida os dados e, através do driver nativo `sqlite3`, executa comandos SQL parametrizados (`INSERT`, `SELECT`, `UPDATE`, `DELETE`) no banco de dados **SQLite** (`despesas.db`);
3. O banco de dados retorna os registros solicitados ao Python, que os converte novamente para JSON e os devolve ao Front-end para exibição imediata na tela.

---

## 3. DETALHAMENTO DO SISTEMA DESENVOLVIDO

O sistema **FinançasPI** foi projetado como um módulo completo de gestão financeira mensal. Abaixo estão detalhadas suas principais características, requisitos e aplicações práticas.

### 3.1. Principais Características e Funcionalidades
1. **Fluxo em Duas Etapas (Boas-vindas e Painel Dinâmico):**
   * **1ª Parte (Entrada Inicial):** Ao acessar o sistema, o usuário responde digitando duas perguntas fundamentais: **Nome** e **Renda Mensal (R$)**.
   * **2ª Parte (Painel Financeiro Personalizado):** Exibe saudação com o nome do usuário, indicadores dinâmicos e lançamento de gastos organizados por tópicos.
2. **Adição Dinâmica de Gastos Separados por 4 Tópicos:**
   * 🏠 **Contas da Casa:** Opções pré-estabelecidas (*Conta de Energia, Conta de Água, Internet, Aluguel / Condomínio, Gás, Telefone / Celular*) + opção **"Outro"**.
   * 🛒 **Alimentação:** Opções pré-estabelecidas (*Mercado, Padaria / Feira, Delivery / iFood, Restaurante, Lanche / Café*) + opção **"Outro"**.
   * 🎉 **Lazer:** Opções pré-estabelecidas (*Academia, Streaming, Cinema / Passeios, Viagem, Jogos*) + opção **"Outro"**.
   * 🎯 **Objetivos:** Opções pré-estabelecidas (*Reserva de Emergência, Investimentos, Faculdade / Cursos, Compra Planejada*) + opção **"Outro"**.
   * **Opção "Outro (Escrever...)":** Ao clicar em *"Outro"* em qualquer tópico, a interface abre dinamicamente um campo de texto livre para o usuário digitar o nome do gasto personalizado.
3. **Dashboard de Indicadores em Tempo Real:**
   * **Renda Mensal:** Valor total informado na primeira etapa.
   * **Total de Gastos:** Soma de todas as despesas do mês, subdividida entre valores já *Pagos* e valores *Pendentes*.
   * **Saldo Disponível:** Diferença matemática entre a Renda Mensal e o Total de Gastos ($\text{Saldo} = \text{Renda} - \text{Gastos}$).
4. **Termômetro da Renda e Alertas Inteligentes:**
   * **Verde (Dentro do Orçamento):** Quando os gastos representam menos de $80\%$ da renda.
   * **Amarelo (Atenção ao Limite):** Quando os gastos atingem entre $80\%$ e $100\%$ da renda.
   * **Vermelho (Orçamento Estourado):** Quando as despesas ultrapassam a renda mensal, exibindo o valor exato do déficit.
5. **Quadro Visual Separado por Tópicos:** Quatro painéis independentes (*Contas da Casa*, *Alimentação*, *Lazer* e *Objetivos*) mostrando o total em `R$`, a porcentagem da renda comprometida em cada tópico e os itens com botões de edição e exclusão.

### 3.2. Requisitos do Sistema

| Código | Tipo | Descrição do Requisito |
| :--- | :--- | :--- |
| **RF01** | Funcional | O sistema deve permitir informar e atualizar o salário mensal por mês de referência. |
| **RF02** | Funcional | O sistema deve permitir cadastrar despesas com descrição, valor, data, categoria e status. |
| **RF03** | Funcional | O sistema deve calcular automaticamente o total gasto, o saldo restante e a porcentagem comprometida do salário. |
| **RF04** | Funcional | O sistema deve permitir editar e excluir despesas cadastradas. |
| **RF05** | Funcional | O sistema deve permitir filtrar a listagem de despesas por mês e por categoria. |
| **RNF01** | Não Funcional | A interface gráfica deve ser responsiva e construída com HTML5, CSS3 e JavaScript puro. |
| **RNF02** | Não Funcional | A comunicação Front-end/Back-end deve ser assíncrona via API REST JSON sem recarregar a página. |
| **RNF03** | Não Funcional | Os dados devem ser persistidos em banco de dados relacional SQLite (`despesas.db`) com contingência local no navegador (`localStorage`). |

### 3.3. Estrutura do Banco de Dados (SQLite)
O banco de dados relacional é composto por duas tabelas principais criadas automaticamente pelo script [`app.py`](./app.py):

* **Tabela `orcamento_mensal`:**
  * `mes` (`TEXT PRIMARY KEY`): Mês de referência no formato `YYYY-MM`.
  * `salario` (`REAL NOT NULL`): Valor do salário mensal.
* **Tabela `despesas`:**
  * `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`): Identificador único da despesa.
  * `mes` (`TEXT NOT NULL`): Mês de referência (`YYYY-MM`).
  * `descricao` (`TEXT NOT NULL`): Nome ou descrição do gasto.
  * `categoria` (`TEXT NOT NULL`): Categoria associada ao gasto.
  * `valor` (`REAL NOT NULL`): Valor monetário da despesa.
  * `data` (`TEXT NOT NULL`): Data do lançamento (`YYYY-MM-DD`).
  * `status` (`TEXT NOT NULL`): Situação do pagamento (`Pago` ou `Pendente`).

---

## 4. DESENVOLVIMENTO DO PROGRAMA E TESTES DE EXECUÇÃO

O código-fonte foi organizado de forma modular na pasta do projeto:
* [`app.py`](./app.py): Servidor Back-end em Python com rotas da API REST (`/api/dados`, `/api/salario`, `/api/despesas`) e conexão SQLite.
* [`static/index.html`](./static/index.html): Interface principal do usuário.
* [`static/style.css`](./static/style.css): Folha de estilos e responsividade.
* [`static/script.js`](./static/script.js): Lógica de integração dinâmica no cliente, validação de formulários e atualização do DOM.
* [`iniciar_sistema.bat`](./iniciar_sistema.bat): Script executável para inicialização rápida no Windows.

### Cenários de Teste Validados
Para garantir que o programa funcione sem erros, foram executados os seguintes cenários de teste:
1. **Definição de Salário e Saldo Positivo:** Inserido salário de `R$ 4.000,00` e despesa de *Aluguel* no valor de `R$ 1.200,00`. O sistema calculou corretamente `30,0%` de comprometimento e saldo restante de `R$ 2.800,00` com indicador verde.
2. **Alerta de Limite Orçamentário ($\ge 80\%$):** Adicionadas despesas que elevaram o total para `R$ 3.400,00` (`85,0%` do salário). A barra de progresso alterou automaticamente para a cor amarela com aviso preventivo.
3. **Estouro de Orçamento ($> 100\%$):** Adicionada despesa extra de `R$ 800,00`, totalizando `R$ 4.200,00`. O saldo restante exibiu `-R$ 200,00` e o cartão ficou vermelho alertando o excesso.
4. **Edição, Exclusão e Filtragem:** Testada a alteração do status de uma despesa de *Pendente* para *Pago*, o filtro por categoria (*Alimentação* / *Moradia*) e a remoção de registros, confirmando a atualização imediata dos cálculos na tela.

---

## 5. REFERÊNCIAS BIBLIOGRÁFICAS

* DUCKETT, Jon. **HTML e CSS: Projete e Construa Websites**. Rio de Janeiro: Alta Books, 2014.
* ELMASRI, Ramez; NAVATHE, Shamkant B. **Sistemas de Banco de Dados**. 7. ed. São Paulo: Pearson Universidades, 2018.
* FLANAGAN, David. **JavaScript: O Guia Definitivo**. 7. ed. Porto Alegre: Bookman, 2020.
* LUTZ, Mark. **Learning Python**. 5. ed. Sebastopol: O'Reilly Media, 2013.
* SOMMERVILLE, Ian. **Engenharia de Software**. 10. ed. São Paulo: Pearson, 2019.
