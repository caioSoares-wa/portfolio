(() => {
  "use strict";

  /* ------------------------------------------------------------------
     Altura do header fixo (usada para rolagem de âncoras e nav ativa)
     ------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  const navLinks = Array.from(
    document.querySelectorAll('.nav-menu a[href^="#"]'),
  );
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateHeaderHeight() {
    if (!header) return;
    document.documentElement.style.setProperty(
      "--header-height",
      `${header.offsetHeight}px`,
    );
  }

  function updateActiveNav() {
    if (!sections.length) return;
    const offset = (header ? header.offsetHeight : 0) + 120;
    let currentSection = sections[0];

    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset) {
        currentSection = section;
      }
    }

    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${currentSection.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateActiveNav();
        ticking = false;
      });
    },
    { passive: true },
  );

  window.addEventListener("resize", () => {
    updateHeaderHeight();
    updateActiveNav();
  });

  updateHeaderHeight();
  updateActiveNav();
  window.addEventListener("load", () => {
    updateHeaderHeight();
    updateActiveNav();
  });

  /* ------------------------------------------------------------------
     Ano no rodapé
     ------------------------------------------------------------------ */
  const yearEl = document.getElementById("ano-atual");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------
     Copiar e-mail
     ------------------------------------------------------------------ */
  const copyButton = document.getElementById("copiar-email");
  const copyStatus = document.getElementById("copy-status");

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Cópia não suportada");
  }

  if (copyButton) {
    const originalLabel = copyButton.textContent.trim();
    let copyResetTimer;

    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email;
      if (!email) return;

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch (error) {
        copied = false;
      }

      if (!copied) {
        try {
          fallbackCopy(email);
          copied = true;
        } catch (error) {
          copied = false;
        }
      }

      if (!copied) {
        if (copyStatus) {
          copyStatus.classList.add("is-error");
          copyStatus.textContent =
            "Não foi possível copiar automaticamente. Selecione o e-mail e copie manualmente.";
        }
        const emailLink = document.querySelector(".email-line a");
        if (emailLink && window.getSelection && document.createRange) {
          const range = document.createRange();
          range.selectNodeContents(emailLink);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        }
        return;
      }

      copyButton.textContent = "E-mail copiado!";
      if (copyStatus) {
        copyStatus.classList.remove("is-error");
        copyStatus.textContent =
          "Endereço copiado para a área de transferência.";
      }

      window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        copyButton.textContent = originalLabel;
        if (copyStatus) copyStatus.textContent = "";
      }, 3000);
    });
  }

  const form = document.getElementById("contato-formulario");
  if (form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const statusEl = document.getElementById("form-status");
    const honeyInput = form.querySelector('input[name="botcheck"]');

    const fields = {
      nome: {
        input: document.getElementById("nome"),
        error: document.getElementById("erro-nome"),
        validate(value) {
          const v = value.trim();
          if (v === "") {
            return "Por favor, preencha seu nome.";
          }

          if (v.length < 2) {
            return "Informe pelo menos 2 caracteres.";
          }

          return "";
        },
      },
      email: {
        input: document.getElementById("email"),
        error: document.getElementById("erro-email"),
        validate(value) {
          const v = value.trim();
          if (v === "") {
            return "Informe seu e-mail.";
          }

          const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

          if (!emailRegex.test(v)) {
            return "Informe um e-mail válido.";
          }
          return "";
        },
      },
      mensagem: {
        input: document.getElementById("mensagem"),
        error: document.getElementById("erro-mensagem"),
        validate(value) {
          const v = value.trim();
          if (v === "") {
            return "Escreva uma mensagem.";
          }

          if (v.length < 10) {
            return "A mensagem deve conter pelo menos 10 caracteres.";
          }

          return "";
        },
      },
    };

    const validKeys = Object.keys(fields).filter(
      (key) => fields[key].input && fields[key].error,
    );

    function setStatus(message, type) {
      if (!statusEl) {
        return;
      }

      statusEl.textContent = message;
      statusEl.classList.toggle("is-success", type === "success");
      statusEl.classList.toggle("is-error", type === "error");
    }

    function setFieldError(key, message) {
      const { input, error } = fields[key];

      error.textContent = message;
      input.setAttribute("aria-invalid", message ? "true" : "false");

      const wrapper = input.closest(".form-field");
      if (wrapper) {
        wrapper.classList.toggle("has-error", Boolean(message));
      }
    }

    function validateField(key) {
      const message = fields[key].validate(fields[key].input.value);
      setFieldError(key, message);
      return !message;
    }

    validKeys.forEach((key) => {
      const { input } = fields[key];
      input.addEventListener("blur", () => validateField(key));
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") {
          validateField(key);
        }
        if (statusEl && statusEl.textContent) {
          setStatus("", "");
        }
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (honeyInput && honeyInput.value.trim() !== "") {
        form.reset();
        return;
      }

      setStatus("", "");

      const results = validKeys.map(validateField);

      if (!results.every(Boolean)) {
        const firstInvalid = validKeys.find(
          (key) => fields[key].input.getAttribute("aria-invalid") === "true",
        );

        if (firstInvalid) {
          fields[firstInvalid].input.focus();
        }
        setStatus("Revise os campos destacados antes de enviar.", "error");
        return;
      }

      if (!submitBtn) {
        return;
      }

      const originalText = submitBtn.textContent;

      submitBtn.textContent = "Enviando...";
      submitBtn.disabled = true;
      form.setAttribute("aria-busy", "true");

      try {
        const formData = new FormData(form);
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: formData,
        });

        const data = await response.json().catch(() => {});

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Falha no envio");
        }

        form.reset();

        validKeys.forEach((key) => setFieldError(key, ""));

        setStatus(
          "Mensagem enviada com sucesso! Vou responder assim que possível.",
          "success",
        );
      } catch (error) {
        console.log("Erro no formulário:", error);
        setStatus(
          "Não foi possível enviar agora. Tente novamente ou use o e-mail ao lado.",
          "error",
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        form.removeAttribute("aria-busy");
      }
    });
  }
})();
