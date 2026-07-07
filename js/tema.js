const TEMA_PADRAO_APP = "escuro";

export function aplicarTema() {
  const temaSalvo = localStorage.getItem("temaRaposa") || "padrao";
  const temaFinal = temaSalvo === "padrao" ? TEMA_PADRAO_APP : temaSalvo;

  document.body.classList.toggle("tema-claro", temaFinal === "claro");

  atualizarIconeTema(temaFinal);
}

export function definirTema(tema) {
  localStorage.setItem("temaRaposa", tema);
  aplicarTema();
}

export function abrirTelaTemaMenu() {
  document.getElementById("temaMenuArea").classList.remove("escondido");

  const botoes = document.querySelectorAll("#menuLateral > button");

  botoes.forEach((botao) => {
    botao.style.display = "none";
  });
}

export function fecharTelaTemaMenu() {
  document.getElementById("temaMenuArea").classList.add("escondido");

  const botoes = document.querySelectorAll("#menuLateral > button");

  botoes.forEach((botao) => {
    botao.style.display = "";
  });
}

function atualizarIconeTema(temaFinal) {
  const icone = document.querySelector(".icon-tema");

  if (!icone || !window.lucide) return;

  icone.setAttribute(
    "data-lucide",
    temaFinal === "claro" ? "sun" : "moon-star"
  );

  lucide.createIcons();
}