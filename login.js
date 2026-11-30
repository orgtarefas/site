import { initializeApp } from
  "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";

import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  limit
} from
  "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

// FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyAs0Ke4IBfBWDrfH0AXaOhCEjtfpPtR_Vg",
  authDomain: "orgtarefas-85358.firebaseapp.com",
  projectId: "orgtarefas-85358",
  storageBucket: "orgtarefas-85358.firebasestorage.app",
  messagingSenderId: "1023569488575",
  appId: "1:1023569488575:web:18f9e201115a1a92ccb40a"
};

// INICIALIZAÇÃO
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// COLEÇÃO PRINCIPAL
const COLECAO = "LOGINS_ORGTAREFAS";

// LOGIN
async function fazerLogin(usuario, senha) {

  const btnLogin = document.getElementById("btnLogin");
  const btnText = document.getElementById("btnText");
  const spinner = document.getElementById("spinner");

  try {

    if (!usuario || !senha) {
      throw new Error("Preencha usuário e senha.");
    }

    btnLogin.disabled = true;
    btnText.textContent = "Verificando...";
    spinner.classList.remove("hidden");

    console.log("Consultando Firestore:", usuario);

    const usuariosRef = collection(db, COLECAO);

    // 1. BUSCAR PELO CAMPO LOGIN
    let consulta = query(
      usuariosRef,
      where("login", "==", usuario),
      limit(2)
    );

    let resultado = await getDocs(consulta);

    // 2. TENTAR PELO CAMPO USUARIO
    if (resultado.empty) {

      consulta = query(
        usuariosRef,
        where("usuario", "==", usuario),
        limit(2)
      );

      resultado = await getDocs(consulta);
    }

    if (resultado.empty) {
      throw new Error("Usuário não encontrado.");
    }

    if (resultado.size > 1) {
      throw new Error("Foram encontrados usuários duplicados. Contate o administrador.");
    }

    // 3. OBTER DOCUMENTO
    const usuarioDoc = resultado.docs[0];
    const dados = usuarioDoc.data();

    console.log("Usuário encontrado:", usuarioDoc.id);

    // 4. VALIDAR SENHA
    if (
      typeof dados.senha !== "string" ||
      dados.senha !== senha
    ) {
      throw new Error("Usuário ou senha incorretos.");
    }

    // 5. VALIDAR STATUS
    const status = String(dados.status ?? "ativo").toLowerCase();

    if (status !== "ativo") {
      throw new Error("Usuário inativo. Contate o administrador.");
    }

    // 6. MONTAR SESSÃO
    const usuarioLogado = {
      id: usuarioDoc.id,
      uid: usuarioDoc.id,
      usuario: dados.login || dados.usuario || usuario,
      nome: dados.displayName || dados.nome || usuario,
      perfil: dados.perfil || dados.nivel || "usuario",
      email: dados.email || "",
      status: status,
      isOnline: true,
      dataLogin: new Date().toISOString(),
      colecao: COLECAO
    };

    // 7. SALVAR SESSÃO
    localStorage.setItem(
      "usuarioLogado",
      JSON.stringify(usuarioLogado)
    );

    // 8. LEMBRAR USUÁRIO
    const rememberMe = document.getElementById("rememberMe");

    if (rememberMe.checked) {
      localStorage.setItem("savedUser", usuario);
    } else {
      localStorage.removeItem("savedUser");
    }

    console.log("Login realizado:", usuarioLogado);

    // 9. REDIRECIONAR
    btnText.textContent = "Redirecionando...";

    window.location.href = "index.html";

  } catch (error) {

    console.error("Erro no login:", error);

    alert("Erro: " + error.message);

    btnLogin.disabled = false;
    btnText.textContent = "Entrar no Sistema";
    spinner.classList.add("hidden");
  }
}

// CONFIGURAÇÃO DO FORMULÁRIO
document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("loginForm");
  const usuarioInput = document.getElementById("loginUsuario");
  const senhaInput = document.getElementById("loginPassword");
  const rememberMe = document.getElementById("rememberMe");

  if (!form || !usuarioInput || !senhaInput || !rememberMe) {
    console.error("Elementos do formulário não encontrados.");
    return;
  }

  form.addEventListener("submit", (event) => {

    event.preventDefault();

    fazerLogin(
      usuarioInput.value.trim(),
      senhaInput.value
    );

  });

  // RECUPERAR USUÁRIO LEMBRADO
  const savedUser = localStorage.getItem("savedUser");

  if (savedUser) {
    usuarioInput.value = savedUser;
    rememberMe.checked = true;
    senhaInput.focus();
  } else {
    usuarioInput.focus();
  }

  console.log(
    "Workyz conectado ao Firestore:",
    app.options.projectId
  );

});
