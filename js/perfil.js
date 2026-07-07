import { t } from "./idioma.js";

export function abrirPerfil() {
  const area = document.getElementById("perfilMenuArea");
  area.classList.toggle("escondido");
}

export function carregarPerfilNoMenu(perfil = {}) {
  const nome = perfil.nome || "Usuário";
  const empresa = perfil.empresa || t("toqueEditarPerfil");
  const foto = perfil.foto || null;

  document.getElementById("nomePerfilMenu").innerText = nome;
  document.getElementById("empresaPerfilMenu").innerText = empresa;

  document.getElementById("perfilNome").value = nome;
  document.getElementById("perfilEmpresa").value = perfil.empresa || "";

  const fotoMenu = document.getElementById("fotoPerfilMenu");
const fotoTopbar = document.getElementById("fotoPerfilTopbar");

if (foto) {
  fotoMenu.innerHTML = `<img src="${foto}" alt="Foto">`;
  fotoTopbar.innerHTML = `<img src="${foto}" alt="Foto">`;
} else {
  const inicial = nome.charAt(0).toUpperCase();

  fotoMenu.innerHTML = inicial;
  fotoTopbar.innerHTML = inicial;
}
}

export function pegarDadosPerfilAtual() {
  const nome = document.getElementById("perfilNome").value.trim();
  const empresa = document.getElementById("perfilEmpresa").value.trim();
  const arquivoFoto = document.getElementById("perfilFoto").files[0];

  return { nome, empresa, arquivoFoto };
}

export function converterImagemParaBase64(arquivo) {
  return new Promise((resolve, reject) => {
    if (!arquivo) {
      resolve(null);
      return;
    }

    const leitor = new FileReader();

    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject("Erro ao carregar imagem");

    leitor.readAsDataURL(arquivo);
  });
}

export function abrirTelaPerfilMenu() {
  document.getElementById("perfilMenuArea").classList.remove("escondido");

  const botoes = document.querySelectorAll("#menuLateral > button");

  botoes.forEach((botao) => {
    botao.style.display = "none";
  });
}

export function fecharTelaPerfilMenu() {
  document.getElementById("perfilMenuArea").classList.add("escondido");

  const botoes = document.querySelectorAll("#menuLateral > button");

  botoes.forEach((botao) => {
    botao.style.display = "";
  });
}