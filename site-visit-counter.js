const visitCountElement = document.getElementById("visit-count");

fetch("/api/visitas", {
  method: "POST",
  headers: { Accept: "application/json" },
})
  .then(async (response) => {
    if (!response.ok) {
      throw new Error(`El contador respondió con HTTP ${response.status}`);
    }

    const result = await response.json();
    if (!Number.isSafeInteger(result.total) || result.total < 0) {
      throw new Error("El contador devolvió un total inválido");
    }

    if (visitCountElement) {
      visitCountElement.textContent = result.total.toLocaleString("es-CL");
    }
  })
  .catch((error) => {
    console.error("No se pudo actualizar el contador de visitas:", error);
    if (visitCountElement) {
      visitCountElement.textContent = "No disponible";
    }
  });
