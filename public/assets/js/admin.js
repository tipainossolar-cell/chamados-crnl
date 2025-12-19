/* ================================================
   VERIFICAÇÃO DE LOGIN E ADMIN
================================================ */
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

if (!token || !user || user.tipo !== "admin") {
  window.location = "index.html";
}

/* ================================================
   CONFIGURAÇÃO DA API
================================================ */
const API_TICKETS = "http://localhost:3000/api/tickets";
const API_TECNICOS = "http://localhost:3000/api/auth/tecnicos";

const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
};

/* ================================================
   CARREGAR TÉCNICOS NO SELECT
================================================ */
async function carregarTecnicos() {
  try {
    const res = await fetch(API_TECNICOS, { headers });
    const tecnicos = await res.json();

    const select = document.getElementById("filtroTecnico");
    select.innerHTML = `<option value="">Técnico (Todos)</option>`;

    tecnicos.forEach((t) => {
      const option = document.createElement("option");
      option.value = t.id;
      option.textContent = t.nome;
      select.appendChild(option);
    });
  } catch (err) {
    console.error("Erro ao carregar técnicos:", err);
  }
}

/* ================================================
   FILTROS + CARREGAR TICKETS
================================================ */
async function carregarChamadosAdmin() {
  const status = document.getElementById("filtroStatus").value;
  const prioridade = document.getElementById("filtroPrioridade").value;
  const tecnico = document.getElementById("filtroTecnico").value;

  const params = new URLSearchParams();

  if (status) params.append("status", status);
  if (prioridade) params.append("prioridade", prioridade);
  if (tecnico) params.append("tecnico_id", tecnico);

  const res = await fetch(`${API_TICKETS}?${params.toString()}`, { headers });
  const tickets = await res.json();

  renderDashboard(tickets);
  renderLista(tickets);
}

/* ================================================
   RENDERIZAR DASHBOARD
================================================ */
function renderDashboard(tickets) {
  const total = tickets.length;
  const novo = tickets.filter(t => t.status === "novo").length;
  const andamento = tickets.filter(t => t.status === "em_atendimento").length;
  const resolvido = tickets.filter(t => t.status === "resolvido").length;
  const fechado = tickets.filter(t => t.status === "fechado").length;

  const dash = document.getElementById("dashboard");
  dash.innerHTML = `
    <div class="dash-card"><h4>Total</h4><p>${total}</p></div>
    <div class="dash-card"><h4>Novo</h4><p>${novo}</p></div>
    <div class="dash-card"><h4>Em Atendimento</h4><p>${andamento}</p></div>
    <div class="dash-card"><h4>Resolvido</h4><p>${resolvido}</p></div>
    <div class="dash-card"><h4>Fechado</h4><p>${fechado}</p></div>
  `;
}

/* ================================================
   RENDERIZAR LISTA DE TICKETS
================================================ */
function renderLista(tickets) {
  const lista = document.getElementById("listaAdminTickets");
  lista.innerHTML = "";

  tickets.forEach((t) => {
    const div = document.createElement("div");
    div.classList.add("ticket-card");

    div.innerHTML = `
      <h3>${t.titulo}</h3>
      <p>${t.descricao}</p>

      <p><strong>Status:</strong> ${t.status}</p>
      <p><strong>Prioridade:</strong> ${t.prioridade}</p>
      <p><strong>Setor:</strong> ${t.setor}</p>
      <p><strong>Abridor:</strong> ${t.usuario?.nome || "?"}</p>
      <p><strong>Técnico:</strong> ${t.tecnico?.nome || "Nenhum"}</p>

      <button onclick="abrirChat(${t.id})">Chat</button>
      <button onclick="atribuirTecnico(${t.id})">Atribuir</button>
      <button onclick="alterarStatus(${t.id})">Status</button>
      <button onclick="deletarChamado(${t.id})">Excluir</button>
    `;

    lista.appendChild(div);
  });
}

/* ================================================
   ABRIR CHAT
================================================ */
function abrirChat(id) {
  window.location = `ticket.html?id=${id}`;
}

/* ================================================
   ATRIBUIR TÉCNICO
================================================ */
async function atribuirTecnico(id) {
  const tecnico_id = prompt("ID do técnico que vai assumir:");

  if (!tecnico_id) return;

  const res = await fetch(`${API_TICKETS}/${id}/assign`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ tecnico_id }),
  });

  if (res.ok) {
    alert("Técnico atribuído com sucesso!");
    carregarChamadosAdmin();
  } else {
    alert("Erro ao atribuir técnico");
  }
}

/* ================================================
   ALTERAR STATUS
================================================ */
async function alterarStatus(id) {
  const status = prompt("Novo status: novo, em_atendimento, resolvido, fechado");

  if (!status) return;

  const res = await fetch(`${API_TICKETS}/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ status }),
  });

  if (res.ok) {
    alert("Status alterado!");
    carregarChamadosAdmin();
  } else {
    alert("Erro ao alterar status");
  }
}

/* ================================================
   EXCLUIR CHAMADO
================================================ */
async function deletarChamado(id) {
  if (!confirm("Tem certeza que deseja excluir este chamado?")) return;

  const res = await fetch(`${API_TICKETS}/${id}`, {
    method: "DELETE",
    headers,
  });

  if (res.ok) {
    alert("Chamado excluído!");
    carregarChamadosAdmin();
  } else {
    alert("Erro ao excluir");
  }
}

/* ================================================
   LOGOUT
================================================ */
document.getElementById("logoutBtn").onclick = () => {
  localStorage.clear();
  window.location = "index.html";
};

/* ================================================
   CARREGAR TUDO AO INICIAR
================================================ */
carregarTecnicos();
carregarChamadosAdmin();
