
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";

import {
  getFirestore,
  collection,
  query,
  where,
  getDocs
} from
  "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut
} from
  "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";

// FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyAs0Ke4IBfBWDrfH0AXaOhCEjtfpPtR_Vg",
  authDomain: "orgtarefas-85358.firebaseapp.com",
  projectId: "orgtarefas-85358",
  storageBucket: "orgtarefas-85358.firebasestorage.app",
  messagingSenderId: "1023569488575",
  appId: "1:1023569488575:web:18f9e201115a1a92ccb40a"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// COLEÇÃO
const COLECAO = "LOGINS_ORGTAREFAS";

// LOGIN POR NOME DE USUÁRIO
// Exemplo: gestor -> gestor@orgtarefas-85358.firebaseapp.com

function gerarEmailLogin(usuario) {
  const login = usuario.trim().toLowerCase();

  if (!/^[a-z0-9._-]+$/.test(login)) {
    throw new Error("Nome de usuário inválido.");
  }

  return `${login}@orgtarefas-85358.firebaseapp.com`;
}

// AUTENTICAÇÃO
async function fazerLogin(usuario, senha) {

  const btnLogin = document.getElementById("btnLogin");
  const btnText = document.getElementById("btnText");
  const spinner = document.getElementById("spinner");

  try {

    if (!usuario || !senha) {
      throw new Error("Preencha usuário e senha.");
    }

    btnLogin.disabled = true;
    btnText.textContent = "Autenticando...";
    spinner.classList.remove("hidden");

    // 1. GERAR E-MAIL INTERNO
    const email = gerarEmailLogin(usuario);

    // 2. AUTENTICAR NO FIREBASE AUTH
    const credencial = await signInWithEmailAndPassword(
      auth,
      email,
      senha
    );

    const uid = credencial.user.uid;

    // 3. BUSCAR PERFIL NO FIRESTORE
    const usuariosRef = collection(db, COLECAO);

    const consulta = query(
      usuariosRef,
      where("uid", "==", uid)
    );

    const resultado = await getDocs(consulta);

    if (resultado.empty) {
      await signOut(auth);
      throw new Error("Perfil não encontrado no Firestore.");
    }

    const usuarioDoc = resultado.docs[0];
    const dados = usuarioDoc.data();

    // 4. VERIFICAR STATUS
    if (
      dados.status &&
      dados.status.toLowerCase() !== "ativo"
    ) {
      await signOut(auth);
      throw new Error("Usuário inativo. Contate o administrador.");
    }

    // 5. SALVAR SESSÃO LOCAL
    const usuarioLogado = {
      id: usuarioDoc.id,
      uid: uid,
      usuario: dados.login || usuario,
      nome: dados.displayName || dados.nome || usuario,
      perfil: dados.perfil || dados.nivel || "usuario",
      email: dados.email || "",
      status: dados.status || "ativo",
      isOnline: true,
      dataLogin: new Date().toISOString(),
      colecao: COLECAO
    };

    localStorage.setItem(
      "usuarioLogado",
      JSON.stringify(usuarioLogado)
    );

    const rememberMe =
      document.getElementById("rememberMe").checked;

    if (rememberMe) {
      localStorage.setItem("savedUser", usuario);
    } else {
      localStorage.removeItem("savedUser");
    }

    // 6. REDIRECIONAR
    btnText.textContent = "Redirecionando...";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 500);

  } catch (error) {

    console.error("Erro no login:", error);

    let mensagem = error.message;

    if (error.code === "auth/invalid-credential") {
      mensagem = "Usuário ou senha incorretos.";
    }

    if (error.code === "auth/too-many-requests") {
      mensagem = "Muitas tentativas. Tente novamente mais tarde.";
    }

    alert("Erro: " + mensagem);

    btnLogin.disabled = false;
    btnText.textContent = "Entrar no Sistema";
    spinner.classList.add("hidden");
  }
}

// FORMULÁRIO
document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("loginForm");
  const usuarioInput = document.getElementById("loginUsuario");
  const senhaInput = document.getElementById("loginPassword");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    fazerLogin(
      usuarioInput.value.trim(),
      senhaInput.value
    );
  });

  // LEMBRAR USUÁRIO
  const savedUser = localStorage.getItem("savedUser");

  if (savedUser) {
    usuarioInput.value = savedUser;
    document.getElementById("rememberMe").checked = true;
    senhaInput.focus();
  } else {
    usuarioInput.focus();
  }

  console.log("Workyz conectado ao Firebase:", app.options.projectId);
});
