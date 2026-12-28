# DeCão

[Ver o site](https://decao-petshop.vercel.app/) · [Central de acessos](https://decao-petshop.vercel.app/acessos.html)

A versão publicada é uma demonstração. A agenda salva os testes no navegador de cada visitante. Não há sincronização com a loja, com outros dispositivos ou com a agenda do arquivo local. Use dados fictícios. A área da equipe e o banco compartilhado pertencem à versão com servidor descrita em [agenda-decao/README.md](agenda-decao/README.md).

## Publicar na Vercel

O projeto usa a raiz do repositório. A Vercel lê `vercel.json`, executa `node scripts/build-vercel.mjs` e publica apenas o conteúdo de `dist/`. O script usa o JavaScript já compilado e não precisa baixar dependências. O diretório `agenda-decao` deve aparecer no GitHub como pasta com arquivos.

## Atualizar o site

- Para abrir a versão local, dê dois cliques em `agenda-decao/app/index.html`.
- Para alterar componentes React ou regras da agenda, use Node.js 22.13 ou superior. Entre em `agenda-decao`, execute `npm ci` na primeira vez e rode `node scripts/build-index.mjs` após as alterações. Inclua o arquivo atualizado `app/site-arquivo.js` no commit.
- Para conferir a publicação, volte à raiz e execute `node scripts/build-vercel.mjs`. Sirva a pasta `dist/` com um servidor HTTP estático.
- Faça commits e envie as alterações pela raiz do repositório. As ferramentas do Windows, os dados de teste, as dependências instaladas e o pacote de publicação local ficam fora do Git.
