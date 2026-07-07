import { hojeISO } from "./utils.js";
import { mostrarToast } from "./toast.js";
import { calcularSaldoAtual } from "./dashboard.js";
import { t } from "./idioma.js";

let tipoModal = "";

export function abrirModalAdicionar() {
  tipoModal = "adicionar";

  document.getElementById("modalIcone").innerText = "+";

  document.getElementById("modalFundo").classList.remove("modal-descontar");
  document.getElementById("modalFundo").classList.add("modal-adicionar");

  document.getElementById("modalTitulo").innerText = t("adicionarVale");
  document.getElementById("modalDescricao").innerText = t("modalAdicionarDescricao");
  document.getElementById("modalBotao").innerText = t("adicionarVale");

  document.getElementById("modalValor").value = "";
  document.getElementById("modalData").value = hojeISO();

  document.getElementById("modalFundo").classList.add("ativo");

  setTimeout(() => {
    document.getElementById("modalValor").focus();
  }, 300);
}

export function abrirModalDescontar() {
  tipoModal = "descontar";

  document.getElementById("modalIcone").innerText = "−";

  document.getElementById("modalFundo").classList.remove("modal-adicionar");
  document.getElementById("modalFundo").classList.add("modal-descontar");

  document.getElementById("modalTitulo").innerText = t("descontarVale");
  document.getElementById("modalDescricao").innerText = t("modalDescontarDescricao");
  document.getElementById("modalBotao").innerText = t("descontarVale");

  document.getElementById("modalValor").value = "";
  document.getElementById("modalData").value = hojeISO();

  document.getElementById("modalFundo").classList.add("ativo");

  setTimeout(() => {
    document.getElementById("modalValor").focus();
  }, 300);
}

export function fecharModal() {
  document.getElementById("modalFundo").classList.remove("ativo");
}

export function salvarModal(movimentacoes, salvar, atualizarTela, configVales) {
  const valor = Number(document.getElementById("modalValor").value);
  const data = document.getElementById("modalData").value;

  if (valor <= 0 || data === "") {
    mostrarToast(t("preenchaValorData"), "alerta");
    return;
  }

  if (tipoModal === "adicionar") {
    movimentacoes.push({
      tipo: "entrada",
      valor,
      data,
      descricao: "valeAdicionado"
    });
  }

  if (tipoModal === "descontar") {
    const saldoAtual = calcularSaldoAtual(movimentacoes, configVales);

    if (valor > saldoAtual) {
      mostrarToast(t("descontoMaiorSaldo"), "erro");
      return;
    }

    movimentacoes.push({
      tipo: "saida",
      valor,
      data,
      descricao: "abatimentoManual"
    });
  }

  salvar();
  atualizarTela(movimentacoes, configVales);

  document.getElementById("modalValor").value = "";
  document.getElementById("modalData").value = "";

  fecharModal();

  mostrarToast(t("movimentacaoSalva"));
}