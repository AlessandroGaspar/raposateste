import {
  abrirConfiguracaoInicial,
  salvarConfiguracaoInicial,
  selecionarTipoPagamento,
  proximoStepConfig
} from "./configuracaoInicial.js";

import {
  abrirMenu,
  fecharMenu,
  alternarMenu
} from "./menu.js";

import {
  salvarMovimentacoes,
  carregarMovimentacoes,
  carregarConfiguracaoVales,
  salvarConfiguracaoVales,
  salvarPerfilUsuario,
  carregarPerfilUsuario,
  salvarIdiomaUsuario,
  carregarIdiomaUsuario
} from "./database.js";

import {
  criarMovimentacaoInicial,
  atualizarTela,
  calcularSaldoAtual,
  proximaDataPagamento
} from "./dashboard.js";

import {
  abrirModalAdicionar,
  abrirModalDescontar,
  fecharModal,
  salvarModal
} from "./modal.js";

import {
  fazerLogin,
  criarConta,
  deslogar,
  observarLogin,
  mostrarLogin,
  mostrarCadastro,
  recuperarSenha
} from "./login.js";

import { mostrarToast } from "./toast.js";

import {
  abrirConfiguracoesVales,
  fecharConfiguracoesVales,
  selecionarTipoConfigVales,
  pegarDadosConfiguracoesVales
} from "./configuracoesVales.js";

import {
  abrirPerfil,
  carregarPerfilNoMenu,
  pegarDadosPerfilAtual,
  converterImagemParaBase64,
  abrirTelaPerfilMenu,
  fecharTelaPerfilMenu
} from "./perfil.js";

import {
  aplicarTema,
  definirTema,
  abrirTelaTemaMenu,
  fecharTelaTemaMenu
} from "./tema.js";

import {
  abrirTelaIdiomaMenu,
  fecharTelaIdiomaMenu,
  aplicarIdioma,
  traduzirPagina,
  t
} from "./idioma.js";

import {
  iniciarNotificacoes,
  mostrarNotificacao,
  verificarNotificacoesRaposa
} from "./notificacoes.js";

let movimentacoes = JSON.parse(localStorage.getItem("movimentacoesRaposa")) || [];
let usuarioAtual = null;
let configVales = null;
let perfilAtual = null;
let valoresOcultos = localStorage.getItem("valoresOcultosRaposa") === "true";

const splashScreen = document.getElementById("splashScreen");

function esconderSplash() {
  if (splashScreen) {
    splashScreen.classList.add("escondido");
  }
}

function salvarLocal() {
  localStorage.setItem("movimentacoesRaposa", JSON.stringify(movimentacoes));
}

function salvar() {
  salvarLocal();

  if (usuarioAtual) {
    salvarMovimentacoes(usuarioAtual.uid, movimentacoes);
  }
}

function atualizarSubtitulo() {
  const subtitulo = document.getElementById("subtituloDinamico");
  const hora = new Date().getHours();

  if (!subtitulo) return;

  if (hora >= 5 && hora < 12) {
    subtitulo.innerText = t("subtituloManha");
  } else if (hora >= 12 && hora < 18) {
    subtitulo.innerText = t("subtituloTarde");
  } else {
    subtitulo.innerText = t("subtituloNoite");
  }
}

function atualizarIconeOlho() {
  const botao = document.getElementById("btnOcultarValores");
  if (!botao) return;

  botao.innerHTML = valoresOcultos
    ? '<i data-lucide="eye-off"></i>'
    : '<i data-lucide="eye"></i>';

  if (window.lucide) {
    lucide.createIcons();
  }
}

function aplicarEstadoValores() {
  const elementos = [
    "saldoAtual",
    "proximaQuinzena",
    "dataNormalizacao",
    "tempoRestante",
    "sobraFinal",
    "historico"
  ];

  elementos.forEach((id) => {
    const elemento = document.getElementById(id);
    if (!elemento) return;

    if (valoresOcultos) {
      if (elemento.innerText !== "****") {
        elemento.dataset.valorReal = elemento.innerText;
      }

      elemento.innerText = "****";
    } else if (elemento.dataset.valorReal) {
      elemento.innerText = elemento.dataset.valorReal;
    }
  });

  atualizarIconeOlho();
}

function limparValoresOcultos() {
  document.querySelectorAll("[data-valor-real]").forEach((el) => {
    delete el.dataset.valorReal;
  });
}

function alternarValores() {
  valoresOcultos = !valoresOcultos;
  localStorage.setItem("valoresOcultosRaposa", valoresOcultos);
  aplicarEstadoValores();
}

function redesenharTela() {
  atualizarSubtitulo();
  traduzirPagina();

  if (configVales) {
    atualizarTela(movimentacoes, configVales);
  }

  aplicarEstadoValores();

  if (window.lucide) {
    lucide.createIcons();
  }
}

function verificarNotificacoes() {
  if (!configVales) return;

  verificarNotificacoesRaposa(
    movimentacoes,
    configVales,
    calcularSaldoAtual(movimentacoes, configVales),
    proximaDataPagamento(new Date().toISOString().split("T")[0], configVales)
  );
}

function abrirHistorico() {
  fecharMenu();
  document.getElementById("telaHistorico").classList.remove("escondido");
}

function fecharHistorico() {
  const tela = document.getElementById("telaHistorico");
  if (tela) tela.classList.add("escondido");
}

function abrirConviteNotificacoes() {
  document.getElementById("modalNotificacoes").classList.add("ativo");
}

function fecharConviteNotificacoes() {
  document.getElementById("modalNotificacoes").classList.remove("ativo");
}

function verificarConviteNotificacoes() {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "default") return;
  if (localStorage.getItem("conviteNotificacaoExibido") === "true") return;

  setTimeout(() => {
    abrirConviteNotificacoes();
  }, 1200);

  localStorage.setItem("conviteNotificacaoExibido", "true");
}

async function ativarNotificacoes() {
  await iniciarNotificacoes();

  fecharConviteNotificacoes();

  if (Notification.permission === "granted") {
    mostrarNotificacao(
      "Raposa Vales",
      "Notificações ativadas com sucesso!"
    );
  }
}

function irHome() {
  fecharMenu();
  fecharHistorico();

  const telaConfig = document.getElementById("telaConfigVales");
  if (telaConfig) telaConfig.classList.add("escondido");
}

function iniciarPWA() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js")
      .then(() => console.log("Service Worker registrado com sucesso!"))
      .catch((erro) => console.log("Erro ao registrar Service Worker:", erro));
  }

  let eventoInstalacao;

  const areaInstalarApp = document.getElementById("areaInstalarApp");
  const btnInstalarApp = document.getElementById("btnInstalarApp");

  function appJaInstalado() {
    return window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
  }

  if (!areaInstalarApp || !btnInstalarApp) return;

  if (appJaInstalado()) {
    areaInstalarApp.style.display = "none";
  } else {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      eventoInstalacao = event;
      areaInstalarApp.style.display = "block";
    });
  }

  btnInstalarApp.addEventListener("click", async () => {
    if (!eventoInstalacao) return;

    eventoInstalacao.prompt();

    const resultado = await eventoInstalacao.userChoice;

    if (resultado.outcome === "accepted") {
      areaInstalarApp.style.display = "none";
    }

    eventoInstalacao = null;
  });

  window.addEventListener("appinstalled", () => {
    areaInstalarApp.style.display = "none";
  });
}

function resetarSistema() {
  const confirmar = confirm("Tem certeza que deseja resetar tudo?");

  if (!confirmar) return;

  movimentacoes = criarMovimentacaoInicial();
  salvar();
  limparValoresOcultos();
  redesenharTela();
  mostrarToast("Sistema resetado com sucesso!");
}

function carregarDadosUsuario(usuario, telaLogin, app) {
  usuarioAtual = usuario;

  carregarIdiomaUsuario(usuario.uid, (idioma) => {
    aplicarIdioma(idioma);
    redesenharTela();
  });

  carregarPerfilUsuario(usuario.uid, (perfil) => {
    perfilAtual = perfil || {
      nome: usuario.displayName || "Usuário",
      empresa: "",
      foto: null
    };

    carregarPerfilNoMenu(perfilAtual);
  });

  carregarConfiguracaoVales(usuario.uid, (configuracao) => {
    if (!configuracao) {
      abrirConfiguracaoInicial();
      telaLogin.style.display = "none";
      app.style.display = "none";
      esconderSplash();
      return;
    }

    configVales = configuracao;

    carregarMovimentacoes(usuario.uid, (dados) => {
      movimentacoes = dados
        ? Array.isArray(dados) ? dados : Object.values(dados)
        : [];

      salvarLocal();

      redesenharTela();
      verificarNotificacoes();

      telaLogin.style.display = "none";
      app.style.display = "block";

      esconderSplash();
      verificarConviteNotificacoes();
    });
  });
}

function observarUsuario() {
  observarLogin((usuario) => {
    const telaLogin = document.getElementById("telaLogin");
    const app = document.getElementById("app");

    if (usuario) {
      carregarDadosUsuario(usuario, telaLogin, app);
    } else {
      usuarioAtual = null;
      telaLogin.style.display = "flex";
      app.style.display = "none";
      esconderSplash();
    }
  });
}

window.salvarModal = () => {
  salvarModal(
    movimentacoes,
    salvar,
    atualizarTela,
    configVales
  );

  limparValoresOcultos();
  redesenharTela();
  verificarNotificacoes();
};

window.salvarConfiguracaoInicial = () => {
  if (!usuarioAtual) return;

  salvarConfiguracaoInicial(usuarioAtual.uid, (configuracao) => {
    configVales = configuracao;

    movimentacoes = [
      {
        tipo: "entrada",
        valor: configuracao.totalInicial,
        data: new Date().toISOString().split("T")[0],
        descricao: "valorInicial"
      }
    ];

    salvar();
    limparValoresOcultos();
    redesenharTela();

    document.getElementById("app").style.display = "block";
    document.getElementById("configInicial").classList.add("escondido");

    verificarConviteNotificacoes();
  });
};

window.salvarConfiguracoesValesTela = async () => {
  if (!usuarioAtual) return;

  const dados = pegarDadosConfiguracoesVales();

  if (!dados) return;

  configVales = {
    ...configVales,
    ...dados.configuracao
  };

  movimentacoes = [
    {
      tipo: "entrada",
      valor: dados.saldoAtual,
      data: new Date().toISOString().split("T")[0],
      descricao: "saldoAjustado"
    }
  ];

  await salvarConfiguracaoVales(usuarioAtual.uid, configVales);
  await salvarMovimentacoes(usuarioAtual.uid, movimentacoes);

  salvarLocal();
  limparValoresOcultos();
  redesenharTela();
  verificarNotificacoes();

  fecharConfiguracoesVales();
  mostrarToast("Configurações atualizadas!");
};

window.salvarPerfil = async () => {
  if (!usuarioAtual) return;

  const dados = pegarDadosPerfilAtual();

  if (!dados.nome) {
    mostrarToast("Digite seu nome.", "alerta");
    return;
  }

  const fotoBase64 = await converterImagemParaBase64(dados.arquivoFoto);
  const fotoAtualNaTela = document.querySelector("#fotoPerfilMenu img")?.src || null;

  const perfilAtualizado = {
    nome: dados.nome,
    empresa: dados.empresa,
    foto: fotoBase64 || (perfilAtual ? perfilAtual.foto : null) || fotoAtualNaTela,
    atualizadoEm: new Date().toISOString()
  };

  await salvarPerfilUsuario(usuarioAtual.uid, perfilAtualizado);

  perfilAtual = perfilAtualizado;

  carregarPerfilNoMenu(perfilAtualizado);

  document.getElementById("perfilFoto").value = "";

  fecharTelaPerfilMenu();

  mostrarToast("Perfil atualizado com sucesso!");
};

const inputFotoPerfil = document.getElementById("perfilFoto");

if (inputFotoPerfil) {
  inputFotoPerfil.addEventListener("change", async () => {
    const arquivo = inputFotoPerfil.files[0];

    if (!arquivo) return;

    const fotoBase64 = await converterImagemParaBase64(arquivo);

    carregarPerfilNoMenu({
      nome: document.getElementById("perfilNome").value.trim() || "Usuário",
      empresa: document.getElementById("perfilEmpresa").value.trim(),
      foto: fotoBase64
    });
  });
}

window.definirIdioma = async (idioma) => {
  if (!usuarioAtual) return;

  await salvarIdiomaUsuario(usuarioAtual.uid, idioma);

  aplicarIdioma(idioma);
  limparValoresOcultos();
  redesenharTela();

  if (window.lucide) {
    lucide.createIcons();
  }
};

window.abrirHistorico = abrirHistorico;
window.fecharHistorico = fecharHistorico;
window.irHome = irHome;

window.alternarValores = alternarValores;

window.abrirMenu = abrirMenu;
window.fecharMenu = fecharMenu;
window.alternarMenu = alternarMenu;

window.fecharModal = fecharModal;
window.abrirModalAdicionar = abrirModalAdicionar;
window.abrirModalDescontar = abrirModalDescontar;

window.fazerLogin = fazerLogin;
window.criarConta = () => criarConta(movimentacoes);
window.deslogar = deslogar;
window.mostrarLogin = mostrarLogin;
window.mostrarCadastro = mostrarCadastro;
window.recuperarSenha = recuperarSenha;

window.resetarSistema = resetarSistema;

window.selecionarTipoPagamento = selecionarTipoPagamento;
window.proximoStepConfig = proximoStepConfig;

window.abrirConfiguracoesVales = () => {
  fecharMenu();

  abrirConfiguracoesVales(
    configVales,
    calcularSaldoAtual(movimentacoes, configVales)
  );
};

window.fecharConfiguracoesVales = fecharConfiguracoesVales;
window.selecionarTipoConfigVales = selecionarTipoConfigVales;

window.abrirPerfil = abrirPerfil;
window.abrirTelaPerfilMenu = abrirTelaPerfilMenu;
window.fecharTelaPerfilMenu = fecharTelaPerfilMenu;

window.definirTema = definirTema;
window.abrirTelaTemaMenu = abrirTelaTemaMenu;
window.fecharTelaTemaMenu = fecharTelaTemaMenu;

window.abrirTelaIdiomaMenu = abrirTelaIdiomaMenu;
window.fecharTelaIdiomaMenu = fecharTelaIdiomaMenu;

window.abrirConviteNotificacoes = abrirConviteNotificacoes;
window.fecharConviteNotificacoes = fecharConviteNotificacoes;
window.ativarNotificacoes = ativarNotificacoes;

if (movimentacoes.length === 0) {
  movimentacoes = criarMovimentacaoInicial();
  salvarLocal();
}

aplicarTema();
iniciarPWA();
observarUsuario();

if (window.lucide) {
  lucide.createIcons();
}

traduzirPagina();
atualizarSubtitulo();