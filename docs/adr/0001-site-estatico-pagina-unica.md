# Site estático de página única

O portfólio precisa ser rápido de escanear por recrutadores, simples de manter e publicar no GitHub Pages sem etapa de build. Decidimos concentrar todo o conteúdo em uma única página HTML com seções e âncoras, usando HTML, CSS e JavaScript puros e arquivos compartilhados; as URLs antigas viram redirecionamentos para as âncoras correspondentes.

## Considered Options

- **Manter cinco páginas HTML separadas**: era a estrutura original, descartada porque duplicava CSS e JS e exigia cliques extras do recrutador.
- **Migrar para um framework (React, Astro etc.)**: daria componentes e build, mas adicionaria dependências e complexidade sem ganho real para um portfólio pequeno.

## Consequences

- Toda a navegação usa âncoras (`#sobre`, `#projetos`, `#formacao`, `#contato`); não há roteamento no servidor.
- CSS e JavaScript são únicos para toda a página.
- Links antigos (`sobre-mim.html`, `formacao.html`, `portfolio.html`, `contato.html`) continuam funcionando por redirecionamento simples.
