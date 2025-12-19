const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

if (!token || !user || user.tipo !== "user") {
  window.location = "index.html";
}

const API_TICKETS = "http://localhost:3000/api/tickets";

const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
};

// ======================
// LISTAR APENAS OS CHAMADOS DO USUÁRIO
// ======================
async function carregarChamados() {
  const res = await fetch(`${API_TICKETS}?usuario_id=${user.id}`, { headers });
  const tickets = await res.json();

  const lista = document.getElementById("listaChamados");
  lista.innerHTML = "";

  tickets.forEach((t) => {
    const card = document.createElement("div");
    card.classList.add("ticket-card");

    card.innerHTML = `
      <h3>${t.titulo}</h3>
      <p>${t.descricao}</p>

      <p><strong>Status:</strong> 
        <span class="status ${t.status}">
          ${t.status.replace("_", " ")}
        </span>
      </p>

      <p><strong>Prioridade:</strong> ${t.prioridade}</p>
      <p><strong>Setor:</strong> ${t.setor}</p>

      <p><strong>Técnico:</strong> ${t.tecnico?.nome || "Nenhum ainda"}</p>
    `;

    card.onclick = () => {
      window.location = `ticket.html?id=${t.id}`;
    };

    lista.appendChild(card);
  });
}

carregarChamados();

// ======================
// NOVO CHAMADO
// ======================
document.getElementById("novoChamadoBtn").onclick = () => {
  document.getElementById("modalChamado").classList.remove("hidden");
};

document.getElementById("modalClose").onclick = () => {
  document.getElementById("modalChamado").classList.add("hidden");
};

document
  .getElementById("formNovoChamado")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const titulo = document.getElementById("titulo").value.trim();
    const descricao = document.getElementById("descricao").value.trim();
    const setor = document.getElementById("setor").value;
    const prioridade = document.getElementById("prioridade").value;

    if (!titulo || !descricao || !setor) {
      alert("Preencha todos os campos.");
      return;
    }

    const res = await fetch(API_TICKETS, {
      method: "POST",
      headers,
      body: JSON.stringify({
        titulo,
        descricao,
        setor,
        prioridade,
      }),
    });

    if (res.ok) {
      alert("Chamado criado com sucesso!");
      document.getElementById("modalChamado").classList.add("hidden");
      carregarChamados();
    } else {
      alert("Erro ao criar chamado.");
    }
  });

// ======================
// LOGOUT
// ======================
document.getElementById("logoutBtn").onclick = () => {
  localStorage.clear();
  window.location = "index.html";
};
