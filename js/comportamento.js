(() => {
  "use strict";

  /* ------------------------------------------------------------------
     Altura do header fixo (usada para rolagem de âncoras e nav ativa)
     ------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateHeaderHeight() {
    if (!header) return;
    document.documentElement.style.setProperty(
      "--header-height",
      `${header.offsetHeight}px`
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
    { passive: true }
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
        copyStatus.textContent = "Endereço copiado para a área de transferência.";
      }

      window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        copyButton.textContent = originalLabel;
        if (copyStatus) copyStatus.textContent = "";
      }, 3000);
    });
  }

  /* ------------------------------------------------------------------
     Formulário de contato (FormSubmit AJAX + validação acessível)
     ------------------------------------------------------------------ */
  const form = document.getElementById("contato-formulario");

  if (form) {
    const submitButton = document.getElementById("btn-enviar");
    const statusEl = document.getElementById("form-status");
    const honeyInput = form.querySelector('input[name="_honey"]');

    const fields = {
      nome: {
        input: document.getElementById("nome"),
        error: document.getElementById("erro-nome"),
        validate(value) {
          const v = value.trim();
          if (v === "") return "Por favor, preencha seu nome.";
          if (v.length < 2) return "Informe pelo menos 2 caracteres.";
          return "";
        },
      },
      email: {
        input: document.getElementById("email"),
        error: document.getElementById("erro-email"),
        validate(value) {
          const v = value.trim();
          if (v === "") return "Informe seu e-mail.";
          const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
          if (!regexEmail.test(v)) return "Insira um e-mail válido.";
          return "";
        },
      },
      mensagem: {
        input: document.getElementById("mensagem"),
        error: document.getElementById("erro-mensagem"),
        validate(value) {
          const v = value.trim();
          if (v === "") return "Escreva sua mensagem.";
          if (v.length < 10) return "A mensagem precisa ter pelo menos 10 caracteres.";
          return "";
        },
      },
    };

    const validKeys = Object.keys(fields).filter(
      (key) => fields[key].input && fields[key].error
    );

    function setStatus(message, type) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.toggle("is-success", type === "success");
      statusEl.classList.toggle("is-error", type === "error");
    }

    function setFieldError(key, message) {
      const field = fields[key];
      const hasError = Boolean(message);
      field.error.textContent = message;
      field.input.setAttribute("aria-invalid", hasError ? "true" : "false");
      const wrapper = field.input.closest(".form-field");
      if (wrapper) wrapper.classList.toggle("has-error", hasError);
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

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      // Honeypot: se preenchido, é bot. Ignora silenciosamente.
      if (honeyInput && honeyInput.value.trim() !== "") {
        form.reset();
        return;
      }

      setStatus("", "");

      const results = validKeys.map(validateField);
      if (!results.every(Boolean)) {
        const firstInvalid = validKeys.find(
          (key) => fields[key].input.getAttribute("aria-invalid") === "true"
        );
        if (firstInvalid) fields[firstInvalid].input.focus();
        setStatus("Revise os campos destacados antes de enviar.", "error");
        return;
      }

      const payload = {
        name: fields.nome.input.value.trim(),
        email: fields.email.input.value.trim(),
        message: fields.mensagem.input.value.trim(),
        _subject: "Nova mensagem pelo portfólio!",
        _template: "table",
        _captcha: "false",
        _honey: "",
      };

      const originalLabel = submitButton ? submitButton.textContent : "";
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Enviando...";
      }
      form.setAttribute("aria-busy", "true");

      try {
        const response = await fetch(
          "https://formsubmit.co/ajax/a2482efa75d3889f7c7dfbe094629b25",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          }
        );

        let data = null;
        try {
          data = await response.json();
        } catch (error) {
          data = null;
        }

        const succeeded =
          response.ok &&
          (data === null || data.success === true || data.success === "true");

        if (!succeeded) {
          throw new Error((data && data.message) || "Falha no envio");
        }

        form.reset();
        validKeys.forEach((key) => setFieldError(key, ""));
        setStatus(
          "Mensagem enviada com sucesso! Vou responder assim que possível.",
          "success"
        );
      } catch (error) {
        setStatus(
          "Não foi possível enviar a mensagem agora. Tente novamente ou envie direto para caio.guaraoriginal@gmail.com.",
          "error"
        );
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
        }
        form.removeAttribute("aria-busy");
      }
    });
  }
})();
