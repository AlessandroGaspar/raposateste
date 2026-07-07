import { hojeISO, criarData, formatarISO } from "./utils.js";

let permissaoConcedida = false;

export async function iniciarNotificacoes() {
  if (!("Notification" in window)) return;

  if (Notification.permission === "granted") {
    permissaoConcedida = true;
    return;
  }

  if (Notification.permission === "default") {
    const resposta = await Notification.requestPermission();
    permissaoConcedida = resposta === "granted";
  }
}

export function mostrarNotificacao(titulo, mensagem) {
  if (!permissaoConcedida) return;

  new Notification(titulo, {
    body: mensagem,
    icon: "logo.png",
    badge: "logo.png"
  });
}

function notificacaoJaEnviada(chave) {
  return localStorage.getItem(chave) === "true";
}

function marcarNotificacao(chave) {
  localStorage.setItem(chave, "true");
}

export function verificarNotificacoesRaposa(movimentacoes, configVales, saldoAtual, proximaDataPagamento) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const hoje = hojeISO();
  const proxima = formatarISO(proximaDataPagamento);
  const hojeData = criarData(hoje);
  const proximaData = criarData(proxima);

  const diferencaDias = Math.ceil((proximaData - hojeData) / (1000 * 60 * 60 * 24));

  if (diferencaDias === 1 && !notificacaoJaEnviada(`amanha-${proxima}`)) {
    mostrarNotificacao(
      "Raposa Vales",
      "📅 Amanhã é dia do pagamento. Confira seus vales antes do desconto automático."
    );

    marcarNotificacao(`amanha-${proxima}`);
  }

  if (diferencaDias === 0 && !notificacaoJaEnviada(`hoje-${hoje}`)) {
    mostrarNotificacao(
      "Raposa Vales",
      "💰 Hoje é dia do pagamento! Seu saldo foi atualizado automaticamente."
    );

    marcarNotificacao(`hoje-${hoje}`);
  }

  if (saldoAtual <= 0 && !notificacaoJaEnviada("vales-quitados")) {
    mostrarNotificacao(
      "Raposa Vales",
      "🎉 Parabéns! Você quitou todos os seus vales."
    );

    marcarNotificacao("vales-quitados");
  }

  if (
    saldoAtual > 0 &&
    saldoAtual <= configVales.valorPagamento &&
    !notificacaoJaEnviada("falta-pouco")
  ) {
    mostrarNotificacao(
      "Raposa Vales",
      "✨ Falta pouco! No próximo pagamento seus vales serão quitados."
    );

    marcarNotificacao("falta-pouco");
  }

  const ultimoAcesso = localStorage.getItem("ultimoAcessoRaposa");
  const agora = Date.now();

  if (ultimoAcesso) {
    const diasSemAbrir = Math.floor((agora - Number(ultimoAcesso)) / (1000 * 60 * 60 * 24));

    if (diasSemAbrir >= 3 && !notificacaoJaEnviada(`volta-${hoje}`)) {
      mostrarNotificacao(
        "Raposa Vales",
        "👋 Que bom te ver novamente! Confira como estão seus vales."
      );

      marcarNotificacao(`volta-${hoje}`);
    }
  }

  localStorage.setItem("ultimoAcessoRaposa", agora);
}