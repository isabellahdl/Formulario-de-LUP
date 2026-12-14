(function () {
  const cfg = window.LUP_CONFIG || {};
  const MAX = (cfg.MAX_MB || 20) * 1024 * 1024;

  /* ---------- Fluxo interativo ---------- */
  document.querySelectorAll(".step-head").forEach((b) => {
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => {
      const li = b.closest(".step");
      const open = li.classList.toggle("open");
      b.setAttribute("aria-expanded", String(open));
    });
  });

  const chips = document.querySelectorAll(".chip");
  function showPath(path) {
    chips.forEach((c) => {
      const on = c.dataset.path === path;
      c.classList.toggle("active", on);
      c.setAttribute("aria-selected", String(on));
    });
    document.querySelectorAll(".flow > li").forEach((li) => {
      const paths = li.dataset.paths.split(" ");
      li.classList.toggle("dim", path !== "all" && !paths.includes(path));
    });
  }
  chips.forEach((c) => c.addEventListener("click", () => showPath(c.dataset.path)));

  /* ---------- Formulário ---------- */
  const form = document.getElementById("lupForm");
  const setoresBox = document.getElementById("setoresBox");
  const fileInput = document.getElementById("arquivo");
  const drop = document.getElementById("drop");
  const fileInfo = document.getElementById("fileInfo");
  const errBox = document.getElementById("formError");
  const btn = document.getElementById("submitBtn");

  form.data.valueAsDate = new Date();

  form.querySelectorAll('input[name="tipo"]').forEach((r) =>
    r.addEventListener("change", () => {
      setoresBox.hidden = form.tipo.value !== "Melhoria";
      showPath(form.tipo.value === "Melhoria" ? "b" : "a");
      document.querySelector(".radio-cards").classList.remove("invalid");
    })
  );

  ["dragenter", "dragover"].forEach((e) =>
    drop.addEventListener(e, () => drop.classList.add("over"))
  );
  ["dragleave", "drop"].forEach((e) =>
    drop.addEventListener(e, () => drop.classList.remove("over"))
  );

  fileInput.addEventListener("change", () => {
    const f = fileInput.files[0];
    drop.classList.remove("invalid");
    if (!f) { fileInfo.hidden = true; return; }
    fileInfo.hidden = false;
    fileInfo.textContent = "📎 " + f.name + " (" + (f.size / 1024 / 1024).toFixed(1) + " MB)";
    if (f.size > MAX) {
      drop.classList.add("invalid");
      fileInfo.textContent += " — arquivo maior que " + cfg.MAX_MB + " MB";
    }
  });

  form.addEventListener("input", (e) => e.target.classList && e.target.classList.remove("invalid"));

  function validate() {
    let first = null;
    const mark = (el) => { el.classList.add("invalid"); first = first || el; };
    form.querySelectorAll("input[required], select[required], textarea[required]").forEach((el) => {
      if (el.type === "radio" || el.type === "file" || el.type === "checkbox") return;
      if (!el.value.trim() || !el.checkValidity()) mark(el);
    });
    if (form.email.value && !form.email.checkValidity()) mark(form.email);
    if (!form.tipo.value) mark(document.querySelector(".radio-cards"));
    const f = fileInput.files[0];
    if (!f || f.size > MAX) mark(drop);
    if (!form.confirmo.checked) mark(form.confirmo.closest("label"));
    if (form.tipo.value === "Melhoria" && !form.querySelector('input[name="setores"]:checked'))
      mark(setoresBox);
    return first;
  }

  function toBase64(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(",")[1]);
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    const bad = validate();
    if (bad) {
      errBox.textContent = "Confira os campos destacados em vermelho.";
      errBox.hidden = false;
      bad.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const f = fileInput.files[0];
    const payload = {
      nome: form.nome.value.trim(),
      matricula: form.matricula.value.trim(),
      area: form.area.value.trim(),
      turno: form.turno.value,
      lider: form.lider.value.trim(),
      email: form.email.value.trim(),
      titulo: form.titulo.value.trim(),
      tipo: form.tipo.value,
      setores: [...form.querySelectorAll('input[name="setores"]:checked')].map((c) => c.value).join(", "),
      equipamento: form.equipamento.value.trim(),
      data: form.data.value,
      descricao: form.descricao.value.trim(),
      arquivoNome: f.name,
      arquivoTipo: f.type || "application/octet-stream",
    };
    if (payload.tipo !== "Melhoria") payload.setores = "";

    btn.disabled = true;
    btn.textContent = "Enviando… não feche a página";

    try {
      let protocolo;
      if (!cfg.ENDPOINT) {
        await new Promise((r) => setTimeout(r, 800));
        protocolo = "DEMO-" + Date.now().toString().slice(-6);
      } else {
        payload.arquivoBase64 = await toBase64(f);
        // text/plain evita a verificação CORS (preflight) do Google Apps Script
        const resp = await fetch(cfg.ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload),
        });
        const out = await resp.json();
        if (!out.ok) throw new Error(out.erro || "Falha no envio");
        protocolo = out.protocolo;
      }
      document.getElementById("protocolo").textContent = protocolo;
      document.getElementById("nextStep").textContent =
        payload.tipo === "Melhoria"
          ? "Próximo passo: o GA vai encaminhar sua LUP para validação de " + payload.setores + "."
          : "Próximo passo: seu líder (" + payload.lider + ") vai validar a LUP.";
      if (!cfg.ENDPOINT) document.getElementById("nextStep").textContent += " (Modo demonstração: nada foi enviado.)";
      form.hidden = true;
      document.getElementById("success").hidden = false;
      document.getElementById("formulario").scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      errBox.textContent = "Não foi possível enviar: " + err.message + ". Verifique sua conexão e tente novamente.";
      errBox.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = "Enviar LUP";
    }
  });

  document.getElementById("novoEnvio").addEventListener("click", () => {
    form.reset();
    form.data.valueAsDate = new Date();
    fileInfo.hidden = true;
    setoresBox.hidden = true;
    showPath("all");
    form.hidden = false;
    document.getElementById("success").hidden = true;
  });
})();
