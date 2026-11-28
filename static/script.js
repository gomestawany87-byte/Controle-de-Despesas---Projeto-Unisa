// ============================================================================
// Configuração Padrão de Tópicos (Pode adicionar novos ou remover existentes)
// ============================================================================
const TOPICOS_PADRAO = {
    "Contas da Casa": {
        icone: "🏠",
        opcoes: [
            "⚡ Conta de Energia",
            "💧 Conta de Água",
            "🌐 Internet",
            "🏠 Aluguel / Condomínio",
            "🔥 Gás",
            "📱 Telefone / Celular"
        ]
    },
    "Alimentação": {
        icone: "🛒",
        opcoes: [
            "🛒 Mercado",
            "🥖 Padaria / Feira",
            "🍔 Delivery / iFood",
            "🍽️ Restaurante",
            "☕ Lanche / Café"
        ]
    },
    "Lazer": {
        icone: "🎉",
        opcoes: [
            "🏋️ Academia",
            "🎬 Streaming (Netflix/Spotify)",
            "🍿 Cinema / Passeios",
            "✈️ Viagem",
            "🎮 Jogos"
        ]
    },
    "Objetivos": {
        icone: "🎯",
        opcoes: [
            "🛡️ Reserva de Emergência",
            "📈 Investimentos",
            "🎓 Faculdade / Cursos",
            "🎁 Compra Planejada"
        ]
    }
};

const NOMES_MESES = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

function carregarTopicosSalvos() {
    try {
        const salvos = localStorage.getItem("financaspi_topicos_v3");
        if (salvos) {
            const parsed = JSON.parse(salvos);
            if (Object.keys(parsed).length > 0) return parsed;
        }
    } catch (e) {
        console.error(e);
    }
    return JSON.parse(JSON.stringify(TOPICOS_PADRAO));
}

function salvarTopicosNoStorage(topicosObj) {
    localStorage.setItem("financaspi_topicos_v3", JSON.stringify(topicosObj));
}

let topicosAtivos = carregarTopicosSalvos();

// Estado atual da aplicação
const state = {
    mesAtual: "",
    nomeMesAtual: "",
    numeroMesAtual: "",
    anoAtual: "",
    nomeUsuario: "",
    salario: 0,
    topicoSelecionado: Object.keys(topicosAtivos)[0] || "Contas da Casa",
    opcaoSelecionada: "OUTRO",
    statusEdicaoAtual: "Não Pago",
    despesas: [],
    modoLocal: window.location.protocol === "file:"
};

// Elementos da Parte 1 (Boas-vindas)
const elEtapaBoasVindas = document.getElementById("etapaBoasVindas");
const elEtapaPainel = document.getElementById("etapaPainel");
const elFormBoasVindas = document.getElementById("formBoasVindas");
const elInputNomeInicial = document.getElementById("inputNomeInicial");
const elInputRendaInicial = document.getElementById("inputRendaInicial");
const elBtnVoltarEtapa1 = document.getElementById("btnVoltarEtapa1");

// Elementos da Parte 2 (Painel Dinâmico)
const elAvatarInicial = document.getElementById("avatarInicial");
const elSaudacaoUsuario = document.getElementById("saudacaoUsuario");
const elMesTempoReal = document.getElementById("mesTempoReal");
const elValorSalario = document.getElementById("valorSalario");
const elValorTotalGastos = document.getElementById("valorTotalGastos");
const elDetalheStatusGastos = document.getElementById("detalheStatusGastos");
const elValorSaldoRestante = document.getElementById("valorSaldoRestante");
const elBadgeSituacao = document.getElementById("badgeSituacao");
const elCardSaldo = document.getElementById("cardSaldo");
const elTextoPercentual = document.getElementById("textoPercentual");
const elBarraProgresso = document.getElementById("barraProgresso");
const elAlertaOrcamento = document.getElementById("alertaOrcamento");

// Elementos de Gerenciamento de Tópicos e Formulário de Gastos
const elFormDespesa = document.getElementById("formDespesa");
const elTituloFormDespesa = document.getElementById("tituloFormDespesa");
const elDespesaId = document.getElementById("despesaId");
const elTopicTabsContainer = document.getElementById("topicTabs");
const elBtnAbrirNovoTopico = document.getElementById("btnAbrirNovoTopico");
const elBoxNovoTopico = document.getElementById("boxNovoTopico");
const elInputNovoTopico = document.getElementById("inputNovoTopico");
const elBtnConfirmarNovoTopico = document.getElementById("btnConfirmarNovoTopico");
const elBtnCancelarNovoTopico = document.getElementById("btnCancelarNovoTopico");

const elPresetChipsContainer = document.getElementById("presetChipsContainer");
const elCampoOutroWrapper = document.getElementById("campoOutroWrapper");
const elInputDescricaoOutro = document.getElementById("inputDescricaoOutro");
const elValor = document.getElementById("valor");
const elDiaVencimento = document.getElementById("diaVencimento");
const elBtnSalvarDespesa = document.getElementById("btnSalvarDespesa");
const elBtnCancelarEdicao = document.getElementById("btnCancelarEdicao");

// Grid dos Tópicos (Planilhas estilo Excel)
const elGridTopicos = document.getElementById("gridTopicos");
const elToast = document.getElementById("toast");

// ============================================================================
// Banco de Dados Local (Fallback automático quando aberto direto no navegador)
// ============================================================================
const LocalDB = {
    getPerfis() {
        return JSON.parse(localStorage.getItem("financaspi_perfis_v2") || "{}");
    },
    salvarPerfil(mes, nome, salario) {
        const perfis = this.getPerfis();
        perfis[mes] = {
            nome: nome || (perfis[mes] && perfis[mes].nome) || "Usuário",
            salario: Number(salario)
        };
        localStorage.setItem("financaspi_perfis_v2", JSON.stringify(perfis));
        if (nome) {
            localStorage.setItem("financaspi_ultimo_nome", nome);
        }
        if (salario > 0) {
            localStorage.setItem("financaspi_ultimo_salario", String(salario));
        }
    },
    getDespesas() {
        return JSON.parse(localStorage.getItem("financaspi_despesas_v2") || "[]");
    },
    salvarDespesas(lista) {
        localStorage.setItem("financaspi_despesas_v2", JSON.stringify(lista));
    },
    obterDadosMes(mes) {
        const perfis = this.getPerfis();
        const ultimoNome = localStorage.getItem("financaspi_ultimo_nome") || "";
        const ultimoSalario = Number(localStorage.getItem("financaspi_ultimo_salario") || 0);
        const perfilMes = perfis[mes] || { nome: ultimoNome, salario: ultimoSalario };

        const nome = perfilMes.nome || ultimoNome;
        const salario = Number(perfilMes.salario || ultimoSalario || 0);

        // Todas as despesas cadastradas acompanham o mês vigente em tempo real
        const todas = this.getDespesas().sort(
            (a, b) => extrairDiaNumero(a.data) - extrairDiaNumero(b.data) || b.id - a.id
        );

        const total_gastos = todas.reduce((acc, d) => acc + Number(d.valor), 0);
        const total_pago = todas.filter((d) => d.status === "Pago").reduce((acc, d) => acc + Number(d.valor), 0);
        const total_pendente = todas.filter((d) => d.status !== "Pago").reduce((acc, d) => acc + Number(d.valor), 0);
        const saldo_restante = salario - total_gastos;
        const percentual_comprometido = salario > 0 ? (total_gastos / salario) * 100 : 0;

        const por_categoria = {};
        todas.forEach((d) => {
            por_categoria[d.categoria] = (por_categoria[d.categoria] || 0) + Number(d.valor);
        });

        return {
            mes,
            nome,
            salario,
            resumo: {
                total_gastos: Number(total_gastos.toFixed(2)),
                total_pago: Number(total_pago.toFixed(2)),
                total_pendente: Number(total_pendente.toFixed(2)),
                saldo_restante: Number(saldo_restante.toFixed(2)),
                percentual_comprometido: Number(percentual_comprometido.toFixed(1))
            },
            por_categoria,
            despesas: todas
        };
    }
};

// ============================================================================
// Utilitários de Formatação e Dia de Vencimento com Mês em Tempo Real
// ============================================================================
function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function extrairDiaNumero(valorDataOuDia) {
    if (!valorDataOuDia) return 1;
    const str = String(valorDataOuDia).trim();
    // Caso esteja no formato YYYY-MM-DD, pega apenas o dia final
    if (str.includes("-")) {
        const partes = str.split("-");
        const dia = parseInt(partes[partes.length - 1], 10);
        return isNaN(dia) ? 1 : Math.min(Math.max(dia, 1), 31);
    }
    const dia = parseInt(str, 10);
    return isNaN(dia) ? 1 : Math.min(Math.max(dia, 1), 31);
}

function formatarVencimentoMesAtual(valorDataOuDia) {
    const diaNum = extrairDiaNumero(valorDataOuDia);
    const diaStr = String(diaNum).padStart(2, "0");
    return `Vencimento: Dia ${diaStr}/${state.numeroMesAtual} (${state.nomeMesAtual})`;
}

function mostrarNotificacao(mensagem) {
    elToast.textContent = mensagem;
    elToast.classList.remove("hidden");
    setTimeout(() => {
        elToast.classList.add("hidden");
    }, 3000);
}

function removerEmojiInicial(texto) {
    return texto.replace(/^[^\wÀ-ÿ]+/, "").trim();
}

function inicializarDatas() {
    const atualizarMesEmTempoReal = () => {
        const agora = new Date();
        const ano = agora.getFullYear();
        const indiceMes = agora.getMonth();
        const mes = String(indiceMes + 1).padStart(2, "0");
        const novoMesChave = `${ano}-${mes}`;

        state.anoAtual = String(ano);
        state.numeroMesAtual = mes;
        state.nomeMesAtual = NOMES_MESES[indiceMes];

        if (elMesTempoReal) {
            elMesTempoReal.textContent = `${state.nomeMesAtual} de ${ano}`;
        }

        if (state.mesAtual && state.mesAtual !== novoMesChave) {
            state.mesAtual = novoMesChave;
            carregarDados();
        } else {
            state.mesAtual = novoMesChave;
        }
    };

    atualizarMesEmTempoReal();
    setInterval(atualizarMesEmTempoReal, 30000);

    const hoje = new Date();
    if (elDiaVencimento && !elDiaVencimento.value) {
        elDiaVencimento.value = hoje.getDate();
    }
}

// ============================================================================
// Navegação entre Parte 1 (Perguntas Iniciais) e Parte 2 (Painel)
// ============================================================================
function abrirEtapaBoasVindas() {
    elInputNomeInicial.value = state.nomeUsuario || "";
    elInputRendaInicial.value = state.salario > 0 ? state.salario : "";
    elEtapaPainel.classList.add("hidden");
    elEtapaBoasVindas.classList.remove("hidden");
    setTimeout(() => elInputNomeInicial.focus(), 100);
}

function abrirEtapaPainel() {
    elEtapaBoasVindas.classList.add("hidden");
    elEtapaPainel.classList.remove("hidden");
}

elFormBoasVindas.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nome = elInputNomeInicial.value.trim();
    const renda = parseFloat(elInputRendaInicial.value);

    if (!nome) {
        mostrarNotificacao("Por favor, digite seu nome.");
        return;
    }
    if (isNaN(renda) || renda <= 0) {
        mostrarNotificacao("Por favor, informe uma renda mensal válida.");
        return;
    }

    await salvarPerfilRenda(nome, renda);
    abrirEtapaPainel();
    mostrarNotificacao(`Bem-vindo(a), ${nome}! Painel atualizado.`);
});

elBtnVoltarEtapa1.addEventListener("click", () => {
    abrirEtapaBoasVindas();
});

async function salvarPerfilRenda(nome, salario) {
    state.nomeUsuario = nome;
    state.salario = salario;

    if (!state.modoLocal) {
        try {
            const resp = await fetch("/api/salario", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mes: state.mesAtual, nome, salario })
            });
            if (resp.ok) {
                await carregarDados();
                return;
            }
        } catch (e) {
            state.modoLocal = true;
        }
    }

    LocalDB.salvarPerfil(state.mesAtual, nome, salario);
    await carregarDados();
}

// ============================================================================
// Gerenciamento Dinâmico de Tópicos (Adicionar, Remover e Selecionar)
// ============================================================================
function renderizarAbasTopicos() {
    const nomesTopicos = Object.keys(topicosAtivos);

    if (nomesTopicos.length === 0) {
        elTopicTabsContainer.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;">Nenhum tópico ativo. Clique em <strong>+ Novo Tópico</strong> acima para criar.</p>`;
        elPresetChipsContainer.innerHTML = "";
        return;
    }

    if (!topicosAtivos[state.topicoSelecionado]) {
        state.topicoSelecionado = nomesTopicos[0];
    }

    elTopicTabsContainer.innerHTML = nomesTopicos
        .map((nomeTopico) => {
            const cfg = topicosAtivos[nomeTopico];
            const isActive = state.topicoSelecionado === nomeTopico;
            return `
                <div class="topic-tab-wrapper">
                    <button
                        type="button"
                        class="topic-tab ${isActive ? "active" : ""}"
                        data-topico="${nomeTopico}"
                    >
                        <span class="topic-emoji">${cfg.icone || "📌"}</span>
                        <span>${nomeTopico}</span>
                    </button>
                    <button
                        type="button"
                        class="topic-remove-btn"
                        data-remover="${nomeTopico}"
                        title="Remover tópico '${nomeTopico}'"
                    >
                        ✕
                    </button>
                </div>
            `;
        })
        .join("");

    elTopicTabsContainer.querySelectorAll(".topic-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
            selecionarTopico(btn.dataset.topico);
        });
    });

    elTopicTabsContainer.querySelectorAll(".topic-remove-btn").forEach((btnRemover) => {
        btnRemover.addEventListener("click", (e) => {
            e.stopPropagation();
            const topicoParaRemover = btnRemover.dataset.remover;
            removerTopico(topicoParaRemover);
        });
    });
}

function selecionarTopico(nomeTopico, manterOpcao = false) {
    if (!topicosAtivos[nomeTopico]) return;
    state.topicoSelecionado = nomeTopico;
    renderizarAbasTopicos();

    const config = topicosAtivos[nomeTopico];
    if (!manterOpcao) {
        if (config && config.opcoes && config.opcoes.length > 0) {
            state.opcaoSelecionada = config.opcoes[0];
            elCampoOutroWrapper.classList.add("hidden");
            elInputDescricaoOutro.required = false;
        } else {
            state.opcaoSelecionada = "OUTRO";
            elCampoOutroWrapper.classList.remove("hidden");
            elInputDescricaoOutro.required = true;
        }
    }

    renderizarOpcoesPreestabelecidas();
}

function removerTopico(nomeTopico) {
    const totalRestante = Object.keys(topicosAtivos).length;
    if (totalRestante <= 1) {
        mostrarNotificacao("Mantenha pelo menos 1 tópico ativo ou crie outro antes de remover.");
        return;
    }

    if (!confirm(`Deseja remover o tópico "${nomeTopico}"?`)) return;

    delete topicosAtivos[nomeTopico];
    salvarTopicosNoStorage(topicosAtivos);

    const restantes = Object.keys(topicosAtivos);
    state.topicoSelecionado = restantes[0];
    selecionarTopico(state.topicoSelecionado);
    carregarDados();
    mostrarNotificacao(`Tópico "${nomeTopico}" removido.`);
}

elBtnAbrirNovoTopico.addEventListener("click", () => {
    elBoxNovoTopico.classList.toggle("hidden");
    if (!elBoxNovoTopico.classList.contains("hidden")) {
        elInputNovoTopico.value = "";
        elInputNovoTopico.focus();
    }
});

elBtnCancelarNovoTopico.addEventListener("click", () => {
    elBoxNovoTopico.classList.add("hidden");
});

elBtnConfirmarNovoTopico.addEventListener("click", () => {
    criarNovoTopico();
});

elInputNovoTopico.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        criarNovoTopico();
    }
});

function criarNovoTopico() {
    const nomeLimpo = elInputNovoTopico.value.trim();
    if (!nomeLimpo) {
        mostrarNotificacao("Digite um nome para o novo tópico.");
        elInputNovoTopico.focus();
        return;
    }

    if (topicosAtivos[nomeLimpo]) {
        mostrarNotificacao("Esse tópico já existe!");
        return;
    }

    const lower = nomeLimpo.toLowerCase();
    let icone = "📌";
    let opcoesIniciais = [];

    if (lower.includes("transporte") || lower.includes("carro") || lower.includes("moto")) {
        icone = "🚗";
        opcoesIniciais = ["⛽ Combustível", "🚌 Uber / Ônibus", "🔧 Manutenção", "🅿️ Estacionamento"];
    } else if (lower.includes("saúde") || lower.includes("saude") || lower.includes("médico")) {
        icone = "💊";
        opcoesIniciais = ["💊 Farmácia", "🩺 Plano de Saúde", "🦷 Dentista", "🧪 Exames"];
    } else if (lower.includes("educa") || lower.includes("estudo") || lower.includes("faculdade")) {
        icone = "🎓";
        opcoesIniciais = ["🎓 Mensalidade", "📚 Livros / Material", "💻 Curso Online"];
    } else if (lower.includes("pet") || lower.includes("cachorro") || lower.includes("gato")) {
        icone = "🐾";
        opcoesIniciais = ["🦴 Ração", "🛁 Banho e Tosa", "💉 Veterinário"];
    }

    topicosAtivos[nomeLimpo] = {
        icone,
        opcoes: opcoesIniciais
    };

    salvarTopicosNoStorage(topicosAtivos);
    elBoxNovoTopico.classList.add("hidden");
    elInputNovoTopico.value = "";

    selecionarTopico(nomeLimpo);
    carregarDados();
    mostrarNotificacao(`Tópico "${nomeLimpo}" adicionado!`);
}

function renderizarOpcoesPreestabelecidas() {
    const config = topicosAtivos[state.topicoSelecionado];
    if (!config) return;

    const chipsHTML = (config.opcoes || [])
        .map((opcao) => {
            const isSelected = state.opcaoSelecionada === opcao;
            return `
                <button
                    type="button"
                    class="preset-chip ${isSelected ? "selected" : ""}"
                    data-opcao="${opcao}"
                >
                    ${opcao}
                </button>
            `;
        })
        .join("");

    const isOutroSelected = state.opcaoSelecionada === "OUTRO";
    const botaoOutroHTML = `
        <button
            type="button"
            class="preset-chip chip-outro ${isOutroSelected ? "selected" : ""}"
            data-opcao="OUTRO"
        >
            ✍️ Outro (Escrever...)
        </button>
    `;

    elPresetChipsContainer.innerHTML = chipsHTML + botaoOutroHTML;

    elPresetChipsContainer.querySelectorAll(".preset-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            const valorOpcao = chip.dataset.opcao;
            state.opcaoSelecionada = valorOpcao;

            if (valorOpcao === "OUTRO") {
                elCampoOutroWrapper.classList.remove("hidden");
                elInputDescricaoOutro.required = true;
                elInputDescricaoOutro.focus();
            } else {
                elCampoOutroWrapper.classList.add("hidden");
                elInputDescricaoOutro.required = false;
                elValor.focus();
            }

            renderizarOpcoesPreestabelecidas();
        });
    });
}

// ============================================================================
// Carregamento e Atualização da Interface (Parte 2)
// ============================================================================
async function carregarDados() {
    if (!state.modoLocal) {
        try {
            const url = `/api/dados?mes=${encodeURIComponent(state.mesAtual)}`;
            const resposta = await fetch(url);
            if (!resposta.ok) throw new Error("Falha na API");
            const dados = await resposta.json();

            if (dados.nome) state.nomeUsuario = dados.nome;
            state.salario = dados.salario;
            state.despesas = dados.despesas;
            atualizarInterface(dados);
            return;
        } catch (erro) {
            state.modoLocal = true;
        }
    }

    const dadosLocais = LocalDB.obterDadosMes(state.mesAtual);
    if (dadosLocais.nome) state.nomeUsuario = dadosLocais.nome;
    state.salario = dadosLocais.salario;
    state.despesas = dadosLocais.despesas;
    atualizarInterface(dadosLocais);
}

function atualizarInterface(dados) {
    const { salario, resumo, despesas } = dados;
    const nomeExibicao = state.nomeUsuario || dados.nome || "Usuário";

    elSaudacaoUsuario.textContent = `Olá, ${nomeExibicao}! 👋`;
    elAvatarInicial.textContent = nomeExibicao.charAt(0).toUpperCase();

    elValorSalario.textContent = formatarMoeda(salario);
    elValorTotalGastos.textContent = formatarMoeda(resumo.total_gastos);
    elDetalheStatusGastos.textContent = `Pago: ${formatarMoeda(resumo.total_pago)} | Não Pago: ${formatarMoeda(resumo.total_pendente)}`;
    elValorSaldoRestante.textContent = formatarMoeda(resumo.saldo_restante);

    const perc = resumo.percentual_comprometido;
    const larguraBarra = Math.min(perc, 100);
    elBarraProgresso.style.width = `${larguraBarra}%`;
    elTextoPercentual.textContent = salario > 0 ? `${perc.toFixed(1)}% da renda utilizada` : "Informe sua renda mensal";

    elBadgeSituacao.className = "badge";
    if (resumo.saldo_restante < 0) {
        elBadgeSituacao.textContent = "Orçamento Estourado";
        elBadgeSituacao.classList.add("badge-danger");
        elBarraProgresso.style.background = "linear-gradient(90deg, #ef4444, #dc2626)";
        elCardSaldo.style.borderLeftColor = "var(--red)";
        elAlertaOrcamento.textContent = `⚠️ Gastos superaram a renda em ${formatarMoeda(Math.abs(resumo.saldo_restante))}`;
        elAlertaOrcamento.style.color = "var(--red)";
    } else if (perc >= 80) {
        elBadgeSituacao.textContent = "Atenção ao Limite";
        elBadgeSituacao.classList.add("badge-warning");
        elBarraProgresso.style.background = "linear-gradient(90deg, #f59e0b, #d97706)";
        elCardSaldo.style.borderLeftColor = "var(--yellow)";
        elAlertaOrcamento.textContent = "⚠️ Você já utilizou 80% ou mais da sua renda mensal.";
        elAlertaOrcamento.style.color = "var(--yellow)";
    } else {
        elBadgeSituacao.textContent = "Dentro do Orçamento";
        elBadgeSituacao.classList.add("badge-success");
        elBarraProgresso.style.background = "linear-gradient(90deg, #22c55e, #16a34a)";
        elCardSaldo.style.borderLeftColor = "var(--green)";
        elAlertaOrcamento.textContent = "✅ Suas finanças estão equilibradas neste mês.";
        elAlertaOrcamento.style.color = "var(--green)";
    }

    renderizarPlanilhasPorTopico(despesas, salario);
}

// ============================================================================
// Renderização Estilo Excel: Nome do Gasto | Valor | Pago (Com Mês Atualizado)
// ============================================================================
function renderizarPlanilhasPorTopico(despesas, salario) {
    const nomesTopicos = [...Object.keys(topicosAtivos)];
    despesas.forEach((d) => {
        if (!nomesTopicos.includes(d.categoria)) {
            nomesTopicos.push(d.categoria);
        }
    });

    elGridTopicos.innerHTML = nomesTopicos
        .map((topico) => {
            const cfg = topicosAtivos[topico] || { icone: "📌", opcoes: [] };
            const gastosDoTopico = despesas.filter((d) => d.categoria === topico);
            const totalTopico = gastosDoTopico.reduce((acc, d) => acc + Number(d.valor), 0);
            const percRenda = salario > 0 ? ((totalTopico / salario) * 100).toFixed(1) : "0.0";

            let linhasTabelaHTML = "";
            if (gastosDoTopico.length === 0) {
                linhasTabelaHTML = `
                    <tr>
                        <td colspan="4" class="topic-empty">
                            Nenhum gasto registrado em <strong>${topico}</strong> em ${state.nomeMesAtual}.
                        </td>
                    </tr>
                `;
            } else {
                linhasTabelaHTML = gastosDoTopico
                    .map((d) => {
                        const isPago = d.status === "Pago";
                        return `
                            <tr>
                                <td>
                                    <span class="gasto-nome-cell">${d.descricao}</span>
                                    <span class="gasto-data-sub">📅 ${formatarVencimentoMesAtual(d.data)}</span>
                                </td>
                                <td class="excel-col-valor">${formatarMoeda(d.valor)}</td>
                                <td class="excel-col-pago">
                                    <div class="pago-toggle-group">
                                        <button
                                            type="button"
                                            class="btn-status-excel ${isPago ? "active-pago" : ""}"
                                            onclick="alterarStatusPago(${d.id}, 'Pago')"
                                        >
                                            ✅ Pago
                                        </button>
                                        <button
                                            type="button"
                                            class="btn-status-excel ${!isPago ? "active-naopago" : ""}"
                                            onclick="alterarStatusPago(${d.id}, 'Não Pago')"
                                        >
                                            ❌ Não Pago
                                        </button>
                                    </div>
                                </td>
                                <td class="excel-col-acoes">
                                    <button class="action-btn" onclick="prepararEdicao(${d.id})" title="Editar">✏️</button>
                                    <button class="action-btn" onclick="excluirDespesa(${d.id})" title="Excluir">🗑️</button>
                                </td>
                            </tr>
                        `;
                    })
                    .join("");
            }

            return `
                <article class="topic-card" data-topico="${topico}">
                    <div class="topic-card-header">
                        <div class="topic-title">
                            <span>${cfg.icone}</span>
                            <span>${topico}</span>
                            <span class="topic-month-tag">📅 ${state.nomeMesAtual}/${state.anoAtual}</span>
                        </div>
                        <div class="topic-total-box">
                            <span class="topic-total-value">${formatarMoeda(totalTopico)}</span>
                            <span class="topic-total-perc">${percRenda}% da renda</span>
                        </div>
                    </div>

                    <div class="excel-table-wrapper">
                        <table class="excel-table">
                            <thead>
                                <tr>
                                    <th>Nome do Gasto</th>
                                    <th class="excel-col-valor">Valor</th>
                                    <th class="excel-col-pago">Pago</th>
                                    <th class="excel-col-acoes">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${linhasTabelaHTML}
                            </tbody>
                        </table>
                    </div>
                </article>
            `;
        })
        .join("");
}

// ============================================================================
// Alternar Pago / Não Pago Diretamente na Planilha
// ============================================================================
window.alterarStatusPago = async function (id, novoStatus) {
    const despesa = state.despesas.find((d) => Number(d.id) === Number(id));
    if (!despesa || despesa.status === novoStatus) return;

    const payload = {
        descricao: despesa.descricao,
        valor: despesa.valor,
        data: despesa.data,
        categoria: despesa.categoria,
        status: novoStatus
    };

    if (state.modoLocal) {
        const lista = LocalDB.getDespesas();
        const idx = lista.findIndex((item) => Number(item.id) === Number(id));
        if (idx !== -1) {
            lista[idx].status = novoStatus;
            LocalDB.salvarDespesas(lista);
        }
        mostrarNotificacao(`"${despesa.descricao}" marcado como ${novoStatus}!`);
        carregarDados();
        return;
    }

    const resposta = await fetch(`/api/despesas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (resposta.ok) {
        mostrarNotificacao(`"${despesa.descricao}" marcado como ${novoStatus}!`);
        carregarDados();
    } else {
        mostrarNotificacao("Erro ao atualizar status.");
    }
};

// ============================================================================
// Adicionar, Editar e Excluir Gastos
// ============================================================================
elFormDespesa.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!topicosAtivos[state.topicoSelecionado]) {
        mostrarNotificacao("Crie ou selecione um tópico primeiro.");
        return;
    }

    let descricaoFinal = "";
    if (state.opcaoSelecionada === "OUTRO") {
        descricaoFinal = elInputDescricaoOutro.value.trim();
        if (!descricaoFinal) {
            mostrarNotificacao("Digite o nome do gasto no campo 'Outro'.");
            elInputDescricaoOutro.focus();
            return;
        }
    } else {
        descricaoFinal = removerEmojiInicial(state.opcaoSelecionada);
    }

    const valorNum = parseFloat(elValor.value);
    if (isNaN(valorNum) || valorNum <= 0) {
        mostrarNotificacao("Informe um valor válido maior que zero.");
        return;
    }

    const diaNum = parseInt(elDiaVencimento.value, 10);
    if (isNaN(diaNum) || diaNum < 1 || diaNum > 31) {
        mostrarNotificacao("Informe um dia de vencimento válido (entre 1 e 31).");
        elDiaVencimento.focus();
        return;
    }

    const diaFormatado = String(diaNum).padStart(2, "0");
    const id = elDespesaId.value;
    const statusFinal = id ? state.statusEdicaoAtual : "Não Pago";

    const payload = {
        mes: state.mesAtual,
        descricao: descricaoFinal,
        valor: valorNum,
        data: diaFormatado,
        categoria: state.topicoSelecionado,
        status: statusFinal
    };

    if (state.modoLocal) {
        const lista = LocalDB.getDespesas();
        if (id) {
            const idx = lista.findIndex((item) => String(item.id) === String(id));
            if (idx !== -1) {
                lista[idx] = { ...lista[idx], ...payload, id: Number(id) };
            }
            mostrarNotificacao("Gasto atualizado com sucesso!");
        } else {
            const novoId = lista.length > 0 ? Math.max(...lista.map((i) => i.id)) + 1 : 1;
            lista.push({ id: novoId, ...payload });
            mostrarNotificacao(`Gasto adicionado na planilha de ${state.topicoSelecionado}!`);
        }
        LocalDB.salvarDespesas(lista);
        limparFormularioDespesa();
        carregarDados();
        return;
    }

    const url = id ? `/api/despesas/${id}` : "/api/despesas";
    const metodo = id ? "PUT" : "POST";

    const resposta = await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const resultado = await resposta.json();
    if (resposta.ok) {
        mostrarNotificacao(resultado.mensagem);
        limparFormularioDespesa();
        carregarDados();
    } else {
        mostrarNotificacao(resultado.erro || "Erro ao salvar gasto.");
    }
});

window.prepararEdicao = function (id) {
    const despesa = state.despesas.find((d) => Number(d.id) === Number(id));
    if (!despesa) return;

    if (!topicosAtivos[despesa.categoria]) {
        topicosAtivos[despesa.categoria] = { icone: "📌", opcoes: [] };
        salvarTopicosNoStorage(topicosAtivos);
    }

    const topico = despesa.categoria;
    const opcoesTopico = topicosAtivos[topico].opcoes || [];

    const opcaoEncontrada = opcoesTopico.find(
        (op) => removerEmojiInicial(op).toLowerCase() === despesa.descricao.toLowerCase()
    );

    if (opcaoEncontrada) {
        state.opcaoSelecionada = opcaoEncontrada;
        elCampoOutroWrapper.classList.add("hidden");
        elInputDescricaoOutro.required = false;
        elInputDescricaoOutro.value = "";
    } else {
        state.opcaoSelecionada = "OUTRO";
        elCampoOutroWrapper.classList.remove("hidden");
        elInputDescricaoOutro.required = true;
        elInputDescricaoOutro.value = despesa.descricao;
    }

    selecionarTopico(topico, true);

    elDespesaId.value = despesa.id;
    elValor.value = despesa.valor;
    elDiaVencimento.value = extrairDiaNumero(despesa.data);
    state.statusEdicaoAtual = despesa.status || "Não Pago";

    elTituloFormDespesa.textContent = "✏️ Editando Gasto";
    elBtnSalvarDespesa.textContent = "Salvar Alterações";
    elBtnCancelarEdicao.classList.remove("hidden");
    window.scrollTo({ top: 180, behavior: "smooth" });
};

function limparFormularioDespesa() {
    elDespesaId.value = "";
    elValor.value = "";
    elInputDescricaoOutro.value = "";
    state.statusEdicaoAtual = "Não Pago";

    const config = topicosAtivos[state.topicoSelecionado];
    if (config && config.opcoes && config.opcoes.length > 0) {
        state.opcaoSelecionada = config.opcoes[0];
        elCampoOutroWrapper.classList.add("hidden");
        elInputDescricaoOutro.required = false;
    } else {
        state.opcaoSelecionada = "OUTRO";
        elCampoOutroWrapper.classList.remove("hidden");
        elInputDescricaoOutro.required = true;
    }
    renderizarOpcoesPreestabelecidas();

    elTituloFormDespesa.textContent = "➕ Adicionar Novo Gasto";
    elBtnSalvarDespesa.textContent = "+ Adicionar Gasto";
    elBtnCancelarEdicao.classList.add("hidden");
}

elBtnCancelarEdicao.addEventListener("click", limparFormularioDespesa);

window.excluirDespesa = async function (id) {
    if (!confirm("Deseja realmente excluir este gasto?")) return;

    if (state.modoLocal) {
        const lista = LocalDB.getDespesas().filter((d) => Number(d.id) !== Number(id));
        LocalDB.salvarDespesas(lista);
        mostrarNotificacao("Gasto excluído com sucesso!");
        carregarDados();
        return;
    }

    const resposta = await fetch(`/api/despesas/${id}`, {
        method: "DELETE"
    });
    const resultado = await resposta.json();

    if (resposta.ok) {
        mostrarNotificacao(resultado.mensagem);
        carregarDados();
    } else {
        mostrarNotificacao(resultado.erro || "Erro ao excluir gasto.");
    }
};

// Inicializar ao carregar a página
document.addEventListener("DOMContentLoaded", async () => {
    inicializarDatas();
    renderizarAbasTopicos();
    selecionarTopico(state.topicoSelecionado);
    await carregarDados();
    abrirEtapaBoasVindas();
});
