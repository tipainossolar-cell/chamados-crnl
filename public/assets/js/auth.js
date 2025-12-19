const API = "http://localhost:3000/api/auth/login";

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });

  const data = await res.json();

  if (!res.ok) {
    document.getElementById("errorMessage").innerText = data.erro;
    return;
  }

  // Salvar token localmente
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.usuario));

  // Redirecionar conforme o tipo
  if (data.usuario.tipo === "admin") {
    window.location.href = "admin.html";
  } else {
    window.location.href = "home.html";
  }
});
