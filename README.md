# Portfólio — Caio Wanderson

Portfólio profissional de **Caio Wanderson**, estudante de Análise e Desenvolvimento de Sistemas (UNINTER) e desenvolvedor em formação, com foco em backend **C#/.NET** e **Java/Spring**.

Site publicado: https://caioSoares-wa.github.io/portfolio/

## O que tem no site

- Página única com as seções **Início**, **Sobre**, **Projetos**, **Formação** e **Contato**.
- Projeto em destaque: **Scholar**, sistema de gestão escolar em C#/.NET com arquitetura em camadas, Entity Framework Core, autenticação e painel em Blazor.
- Projeto de faculdade em Java/Spring Boot e itens secundários (OPRPG e calculadora em Kotlin).
- Formulário de contato via **FormSubmit AJAX**, com validação acessível, honeypot anti-spam e estados reais de envio/sucesso/erro.
- E-mail direto com botão de copiar e links para LinkedIn, GitHub e X.
- Layout responsivo, tema escuro, foco visível, `prefers-reduced-motion` e contraste revisado.
- Metadados de SEO, Open Graph/Twitter Card e favicon em PNG.

## Estrutura

```text
.
├── index.html                  # página única do portfólio
├── sobre-mim.html              # redireciona para index.html#sobre
├── formacao.html               # redireciona para index.html#formacao
├── portfolio.html              # redireciona para index.html#projetos
├── contato.html                # redireciona para index.html#contato
├── Css/estilo.css              # CSS único da página
├── js/comportamento.js         # nav ativa, copiar e-mail e formulário
├── img/                        # avatar, ícones, favicon e imagem Open Graph
├── docs/adr/                   # decisões de arquitetura
├── GLOSSARY.md                 # vocabulário da vitrine
└── README.md
```


## Formulário de contato

- O envio usa o endpoint AJAX do FormSubmit com o hash atual .
- Para trocar o e-mail de destino, gere um novo hash no FormSubmit e atualize a URL do `action` no `index.html` e a URL do `fetch` em `js/comportamento.js`.
- Se o envio falhar, a página orienta o visitante a usar o e-mail direto exibido na seção de contato.


## Publicação

O deploy é feito pelo **GitHub Pages** a partir da branch `main`. Basta enviar as alterações para o repositório `caioSoares-wa/portfolio`.
