# Objeto Memória

Caderno vivo e artefato biográfico. Funciona no navegador, offline, e pode ser instalado como app no celular e no computador.

## Onde ficam os seus dados

- **Neste aparelho:** no IndexedDB do navegador. As cópias diárias (até 30 dias) ficam no mesmo lugar.
- **Na nuvem (opcional):** num gist privado da sua conta do GitHub, que você conecta em **Estúdio → Sincronização na Nuvem**. Ele tem um arquivo principal (`objeto-memoria.json`) e um arquivo por mês com o que cresce todo dia: histórico, hábitos, Arcabouço, post-its e disciplinas (`objeto-memoria-2027-03.json`, ...). Uma edição de hoje só reenvia o arquivo do mês. Com a senha de criptografia, o GitHub só guarda texto ilegível.
- **O repositório guarda só o app**, nunca os seus dados.

## Estrutura

```
index.html            página (só a estrutura)
css/app.css           estilos próprios do app
css/tailwind.css      gerado: não edite à mão (veja abaixo)
data/calendario.js    datas padrão dos quadrimestres
data/trilha-ingles.js trilha de inglês de 2027 (48 semanas)
js/                   o app, em scripts carregados na ordem do index.html
  logica.js           lógica pura e testada (datas, revisões, mescla, nuvem, criptografia)
  estado.js           modelo inicial do caderno
  armazenamento.js    IndexedDB e cópias diárias
  sincronizacao.js    backup e sincronização com o GitHub
  hoje.js             tela Hoje, hábitos, diário e visão do ano
  ingles.js           trilha de inglês: sessões, exercícios, Hoje e Evolução
  prazos.js           prazos com próximo passo, modo essencial e volta leve
  identidade.js       Pesquisa de si: quem estou me tornando, escrita do dia, releitura, carta
  sonhos.js           Quadro dos sonhos: recortes com foto, próximo passo, contemplar, lembranças
  gestos.js           deslizar, botão voltar do celular e toque
  calma.js            texto que vira campo ao tocar, listas com "mostrar mais", visual calmo
  ...                 mapa, painéis, planejador, inbox, busca, ações, início
sw.js                 funcionamento offline
```

## Depois de mudar classes de estilo

O CSS do Tailwind é gerado a partir das classes usadas no HTML e nos `.js`. Se você acrescentar uma classe nova, gere o CSS de novo:

```
npm install      # só na primeira vez
npm run css
```

## Testes

```
npm test
```

## Publicar uma atualização

Envie os arquivos para o GitHub normalmente. Os aparelhos pegam a versão nova na próxima abertura com internet. Para obrigar todos a descartar as cópias offline antigas, troque `VERSION` no `sw.js`.
