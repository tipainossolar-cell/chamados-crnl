const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

if (!token || !user) window.location = "index.html";

// pegar ID do ticket via URL
const ticketId = new URLSearchParams(window.location.search).get("id");

const API_MESSAGES = `http://localhost:3000/api/messages/${ticketId}`;
const API_UPLOAD = `http://localhost:3000/api/messages/${ticketId}/upload`;
const API_TICKET = `http://localhost:3000/api/tickets/${ticketId}`;

const headers = {
  Authorization: `Bearer ${token}`,
};

// ===========================
// CARREGAR TÍTULO
// ===========================
async function carregarTitulo() {
  const res = await fetch(API_TICKET, { headers });
  const ticket = await res.json();

  document.getElementById("tituloChamado").innerText =
    `Ticket #${ticket.id} — ${ticket.titulo}`;
}
carregarTitulo();

// ===========================
// FORMATAR DATA
// ===========================
function formatarData(str) {
  const d = new Date(str);
  return d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ===========================
// CARREGAR HISTÓRICO
// ===========================
async function carregarMensagens() {
  const res = await fetch(API_MESSAGES, { headers });
  const mensagens = await res.json();

  const chat = document.getElementById("chatContainer");
  chat.innerHTML = "";

  mensagens.forEach((msg) => {
    console.log(
      "HISTORICO | msg.user_id:", msg.user_id,
      "| type:", typeof msg.user_id,
      "| local user.id:", user.id,
      "| type:", typeof user.id
    );

    adicionarMensagemNaTela(
      msg,
      Number(msg.user_id) === Number(user.id)
    );
  });

  chat.scrollTop = chat.scrollHeight;
}

carregarMensagens();


// ===========================
// EXIBIR MENSAGEM NO CHAT
// ===========================
function adicionarMensagemNaTela(msg, isMine) {
  const div = document.createElement("div");
  div.classList.add("bubble", isMine ? "mine" : "other");

  let html = "";

  if (!isMine && msg.usuario) {
    html += `<div class="name">${msg.usuario.nome}</div>`;
  }

  if (msg.imagem) {
    html += `
      <img 
        src="http://localhost:3000/uploads/${msg.imagem}" 
        class="chat-image"
        onclick="abrirImagem(this.src)"
      />
    `;
  }

  if (msg.texto) {
    html += `<p>${msg.texto}</p>`;
  }

  html += `<span class="timestamp">${formatarData(msg.createdAt)}</span>`;

  div.innerHTML = html;
  document.getElementById("chatContainer").appendChild(div);
}

// ===========================
// ABRIR IMAGEM EM TELA CHEIA
// ===========================
function abrirImagem(src) {
  const w = window.open("");
  w.document.write(`<img src="${src}" style="width:100%">`);
}

// ===========================
// SOCKET.IO — TEMPO REAL
// ===========================
const socket = io("http://localhost:3000");

socket.emit("joinTicket", { ticketId });

socket.on("chat:message", (msg) => {
  adicionarMensagemNaTela(msg, Number(msg.user_id) === Number(user.id));

  const chat = document.getElementById("chatContainer");
  chat.scrollTop = chat.scrollHeight;
});

// ===========================
// DIGITANDO…
// ===========================
const typingIndicator = document.getElementById("typingIndicator");
let typingTimeout;

document.getElementById("mensagemInput").addEventListener("input", () => {
  socket.emit("typing", { ticketId, user: user.nome });

  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit("stopTyping", { ticketId });
  }, 1000);
});

socket.on("typing", ({ user: nome }) => {
  typingIndicator.innerText = `${nome} está digitando...`;
  typingIndicator.classList.remove("hidden");
});

socket.on("stopTyping", () => {
  typingIndicator.classList.add("hidden");
});

// ===========================
// ENVIAR TEXTO
// ===========================
document.getElementById("enviarBtn").onclick = enviarMensagem;

document.getElementById("mensagemInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") enviarMensagem();
});

async function enviarMensagem() {
  const input = document.getElementById("mensagemInput");
  const texto = input.value.trim();
  if (!texto) return;

  await fetch(API_MESSAGES, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ texto }),
  });

  input.value = "";
}

// ===========================
// UPLOAD DE IMAGEM (MULTER)
// ===========================
document.getElementById("imagemInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const form = new FormData();
  form.append("imagem", file);

  const res = await fetch(API_UPLOAD, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    alert("Erro ao enviar imagem");
  }else {

   document.getElementById("imagemInput").value = "";
}});

// ===========================
// LOGOUT
// ===========================
document.getElementById("logoutBtn").onclick = () => {
  localStorage.clear();
  window.location = "index.html";
};
