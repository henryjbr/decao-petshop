# DeCão • Agenda de banho e tosa

O site reúne os serviços, a equipe, a localização e a agenda da DeCão. Foi preparado para publicação privada pelo Sites com Vinext, React, TypeScript e Cloudflare D1.

## O que conferir antes de receber clientes

- Em `app/agenda.ts`, confira os valores em reais, a duração em minutos, os profissionais, os turnos, as folgas e a antecedência de 30 minutos. Os horários são calculados no fuso de São Paulo. A janela atual inclui hoje e os próximos 59 dias.
- Os perfis, as imagens e as regras de atendimento são exemplos. A página usa os contatos e o endereço da loja informados no perfil enviado. Confira as informações e as fotos com a DeCão. Veja [IMAGENS.md](IMAGENS.md) para a origem dos arquivos.
- Os índices de serviço, porte e profissional são salvos nas reservas. Mantenha a ordem dos itens que já tenham reservas. Cancele agendamentos de teste antes da abertura.
- O cadastro de usuários é gerenciado pelo Sites. A conta que fez a reserva pode consultar, alterar ou cancelar a própria reserva em **Meus agendamentos**. O banco impede sobreposição de horários para um mesmo profissional.
- Para a equipe ler as reservas de todos os clientes, configure no servidor `DECAO_STAFF_EMAILS` com os e-mails autorizados, separados por vírgula. Depois da publicação, cada pessoa autorizada deve entrar com sua própria conta e acessar `/equipe`. A lista começa vazia, sem acesso administrativo liberado.
- A agenda funciona de forma independente. Ela não dispara mensagens nem sincroniza com sistemas externos da clínica. Combine com a equipe como incluir as reservas por telefone e manter a disponibilidade atualizada.
- Só após a validação da empresa, atualize o indicador `demo` e revise os textos ilustrativos. O acesso privado do site é independente desse indicador.

## Abrir diretamente no navegador

Abra `app/index.html` no Chrome ou Edge. A agenda de demonstração funciona sem servidor e salva as reservas no navegador usado para abrir esse arquivo. Use dados de exemplo. Essas reservas ficam separadas da loja, do servidor de desenvolvimento e do banco do site publicado. Limpar os dados do navegador ou trocar de navegador, perfil ou caminho do arquivo pode impedir o acesso a essas reservas.

Depois de alterar o código React ou as regras de horários, rode `node scripts/build-index.mjs` na raiz do projeto para atualizar o script que acompanha o HTML. O arquivo `app/site-arquivo.js` já vem pronto para o uso diário.

## Rodar no Windows

Use Node.js 22.13 ou superior. Neste computador a cópia portátil está na pasta de ferramentas ao lado do projeto. No PowerShell aberto na pasta `agenda-decao`, use os comandos abaixo. O banco local já foi inicializado neste computador.

```powershell
$env:Path = (Resolve-Path '..\.ferramentas\node-v22.22.0-win-x64').Path + ';' + $env:Path
npm.cmd run dev -- --hostname 127.0.0.1 --port 5173
```

Abra [a página local](http://127.0.0.1:5173/). O login local simula uma conta de teste. Os dados locais ficam separados das reservas do site hospedado.

## Instalar em outro ambiente

Na pasta do projeto, com Node e npm instalados, execute uma vez para um banco local novo.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_previous_maximus.sql
npm run dev
```

O esquema está em `db/schema.ts` e a API em `app/api/agenda/route.ts`. Para mudanças de esquema, gere uma nova migração com `npm run db:generate`. As migrações aplicadas devem permanecer intactas. O Sites aplica as migrações ao publicar.
