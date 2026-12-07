/* Objeto Memória • Trilha de inglês 2027
   40 semanas de conteúdo em 4 fases, com uma semana de revisão a cada cinco (48 semanas no total).
   Foco: montar frases com segurança (produção), não aprender palavras novas.

   Formato de cada semana (uma linha por item, "chave: valor"):
     intro:      a ideia da semana, em português
     molde:      ação | verbo | conector | complemento   (os 4 blocos do molde)
     exemplo:    frase em inglês | tradução
     armadilha:  o erro típico de quem fala português
     f:          frase para ouvir e repetir | tradução             (4 por semana)
     m:          frase para montar ;; outra ordem aceita | tradução (3 por semana)
     t:          instrução | frase de partida | resposta ;; outra resposta aceita   (3 por semana)
     x:          frase em português | tradução ;; outra tradução aceita              (3 por semana)
     lab:        proposta de frase sua                              (2 por semana)
   A conferência ignora maiúsculas e pontuação e aceita forma curta ou longa (I'm = I am).
   Na tradução, se a sua frase for diferente das previstas, você mesma compara e decide se acertou. */

const TRILHA_FASES = [
  { n: 1, nome: 'Base', desc: 'Rotina, presente, passado e perguntas' },
  { n: 2, nome: 'Conexões', desc: 'Futuro, experiências, comparar e opinar' },
  { n: 3, nome: 'Frases longas', desc: 'Condições, conselhos, relativas, passiva e discurso indireto' },
  { n: 4, nome: 'Fluência', desc: 'Narrar, deduzir, argumentar e falar da sua área' }
];

const TRILHA_CONTEUDO = [];

function semanaTrilha(n, fase, tema, estrutura, texto) {
  const w = { n, fase, tema, estrutura, intro: '', molde: null, exemplo: null, armadilha: '',
    frases: [], montar: [], transformar: [], traduzir: [], lab: [] };
  const split = (s, sep) => s.split(sep).map(x => x.trim());
  texto.split('\n').map(l => l.trim()).filter(Boolean).forEach(line => {
    const i = line.indexOf(':');
    const key = line.slice(0, i).trim();
    const val = line.slice(i + 1).trim();
    if (key === 'intro') w.intro = val;
    else if (key === 'armadilha') w.armadilha = val;
    else if (key === 'molde') { const [action, verb, connector, reason] = split(val, '|'); w.molde = { action, verb, connector, reason }; }
    else if (key === 'exemplo') { const [en, pt] = split(val, '|'); w.exemplo = { en, pt }; }
    else if (key === 'f') { const [en, pt] = split(val, '|'); w.frases.push({ en, pt }); }
    else if (key === 'm') { const [ens, pt] = split(val, '|'); const [en, ...accept] = split(ens, ';;'); w.montar.push({ id: `s${n}-m${w.montar.length + 1}`, en, accept, pt }); }
    else if (key === 't') { const [instr, base, ans] = split(val, '|'); const [answer, ...accept] = split(ans, ';;'); w.transformar.push({ id: `s${n}-t${w.transformar.length + 1}`, instr, base, answer, accept }); }
    else if (key === 'x') { const [pt, ans] = split(val, '|'); const [answer, ...accept] = split(ans, ';;'); w.traduzir.push({ id: `s${n}-x${w.traduzir.length + 1}`, pt, answer, accept }); }
    else if (key === 'lab') w.lab.push(val);
  });
  TRILHA_CONTEUDO.push(w);
}

/* ============================ FASE 1 • BASE ============================ */

semanaTrilha(1, 1, 'Rotina', 'Presente simples para hábitos', `
intro: Para hábitos e rotina, use o presente simples. Com he/she/it o verbo ganha -s. Palavras de frequência (usually, always, never) vêm antes do verbo principal.
molde: I usually | [take / have / go] | on / at / before | [weekdays / night / work]
exemplo: I usually take the bus to work. | Eu costumo pegar ônibus para o trabalho.
armadilha: "I usually to take" ou "She take": não tem "to" depois de usually, e com she/he o verbo leva -s.
f: I usually wake up at six on weekdays. | Nos dias de semana eu costumo acordar às seis.
f: I have coffee before I leave home. | Eu tomo café antes de sair de casa.
f: My classes start at seven, so I go straight from work. | Minhas aulas começam às sete, então vou direto do trabalho.
f: On Sundays, I don't do much. I just rest. | Aos domingos eu não faço muita coisa. Só descanso.
m: I usually read on the bus. | Eu costumo ler no ônibus.
m: She always gets home late on Thursdays. | Ela sempre chega tarde em casa às quintas.
m: I don't work on weekends. | Eu não trabalho nos fins de semana.
t: Passe para "she" | I take the bus to work. | She takes the bus to work.
t: Coloque "usually" no lugar certo | I have lunch at the office. | I usually have lunch at the office.
t: Faça a negativa | I study on Saturdays. | I don't study on Saturdays.
x: Eu costumo estudar à noite. | I usually study at night. ;; I usually study in the evening.
x: Ela trabalha na Câmara Municipal. | She works at the City Council. ;; She works at City Council.
x: Eu nunca durmo antes da meia-noite. | I never sleep before midnight. ;; I never go to bed before midnight.
lab: Descreva sua manhã de segunda: I usually …
lab: Algo que você nunca faz no domingo: On Sundays, I never …
`);

semanaTrilha(2, 1, 'Agora', 'Presente contínuo para o que está acontecendo', `
intro: Para o que acontece agora ou nesta fase da vida, use am/is/are + -ing. "These days" e "this week" marcam a fase.
molde: I'm | [reading / working on / trying to] | these days / right now | [a book about memory]
exemplo: I'm reading a book about memory these days. | Estou lendo um livro sobre memória nestes dias.
armadilha: "I reading" (sem o am) ou usar -ing para hábito: "I'm usually taking the bus".
f: Right now I'm working on a speech for tomorrow. | Agora estou trabalhando num discurso para amanhã.
f: These days I'm trying to sleep a bit earlier. | Ultimamente estou tentando dormir um pouco mais cedo.
f: We're reading Freud in class this month. | Estamos lendo Freud na aula este mês.
f: I'm not watching much TV this week. I'm too busy. | Não estou vendo muita TV esta semana. Estou ocupada demais.
m: I'm working from home today. | Estou trabalhando de casa hoje.
m: What are you reading these days? | O que você está lendo ultimamente?
m: She's preparing a class for Saturday. | Ela está preparando uma aula para sábado.
t: Mude para agora | I write the newsletter. | I'm writing the newsletter.
t: Faça a pergunta | You are studying for the test. | Are you studying for the test?
t: Faça a negativa | I'm sleeping well. | I'm not sleeping well.
x: Estou tentando organizar minha semana. | I'm trying to organize my week. ;; I'm trying to plan my week.
x: Ela está trabalhando num projeto novo. | She's working on a new project.
x: O que você está fazendo agora? | What are you doing now? ;; What are you doing right now?
lab: O que você está fazendo nesta fase: These days I'm …
lab: Algo que você não está fazendo esta semana: This week I'm not …
`);

semanaTrilha(3, 1, 'Perguntas do dia a dia', 'Do / does nas perguntas', `
intro: A pergunta no presente precisa de do/does antes do sujeito: Do you work…? Com palavra de pergunta: What / Where / How often + do + sujeito + verbo.
molde: How often | do you | [go / read / work] | [on weekends?]
exemplo: How often do you go to the gym? | Com que frequência você vai à academia?
armadilha: "You like coffee?" ou "Where you live?": em inglês a pergunta precisa do do/does.
f: Where do you usually study? | Onde você costuma estudar?
f: Do you work on Saturdays? | Você trabalha aos sábados?
f: What time does your class start? | Que horas começa sua aula?
f: How long does it take to get there by bus? | Quanto tempo leva para chegar lá de ônibus?
m: Do you like teaching? | Você gosta de dar aula?
m: What do you do on weekends? | O que você faz nos fins de semana?
m: How often does she call you? | Com que frequência ela te liga?
t: Faça a pergunta com "do" | You read the news every day. | Do you read the news every day?
t: Pergunte "onde" | You live near here. | Where do you live?
t: Faça a pergunta com "does" | She teaches history. | Does she teach history?
x: Você gosta do seu trabalho? | Do you like your job? ;; Do you like your work?
x: A que horas você sai do trabalho? | What time do you leave work? ;; What time do you get off work?
x: Quanto tempo leva? | How long does it take?
lab: Três perguntas para alguém novo no cursinho: Do you …? What do you …?
lab: Pergunte sobre a rotina de alguém: How often do you …?
`);

semanaTrilha(4, 1, 'Ontem', 'Passado simples', `
intro: Para fatos terminados, use o passado: verbos regulares com -ed e irregulares de cor (went, had, saw, got). Marque o tempo com yesterday, last week, ago.
molde: Yesterday I | [went / had / finished] | [to / a / the] | [after work]
exemplo: Yesterday I went to the library after work. | Ontem fui à biblioteca depois do trabalho.
armadilha: "I go yesterday" ou "I goed": o passado de go é went.
f: Last night I finished the reading for class. | Ontem à noite terminei a leitura da aula.
f: I had a long meeting this morning. | Tive uma reunião longa hoje de manhã.
f: We talked about the project for two hours. | Conversamos sobre o projeto por duas horas.
f: I got home late, so I went straight to bed. | Cheguei tarde em casa, então fui direto para a cama.
m: I saw a great documentary last week. | Vi um documentário ótimo semana passada.
m: She called me two days ago. | Ela me ligou dois dias atrás.
m: We worked until nine yesterday. | Trabalhamos até as nove ontem.
t: Passe para o passado | I take the bus. (yesterday) | Yesterday I took the bus. ;; I took the bus yesterday.
t: Passe para o passado | We have class at seven. | We had class at seven.
t: Passe para o passado | She writes the speech. | She wrote the speech.
x: Eu fui à biblioteca ontem. | I went to the library yesterday. ;; Yesterday I went to the library.
x: Cheguei em casa tarde. | I got home late.
x: Nós tivemos uma reunião longa. | We had a long meeting.
lab: O que você fez ontem à noite: Last night I …
lab: Algo que aconteceu no trabalho esta semana: This week I …
`);

semanaTrilha(5, 1, 'Contar o que aconteceu', 'Sequência no passado', `
intro: Para contar uma história curta, use o passado e organize com first, then, after that, later e in the end.
molde: First I | [read / opened / called] | , then I | [wrote / started]
exemplo: First I read the text, then I wrote a summary. | Primeiro li o texto, depois escrevi um resumo.
armadilha: Repetir "and then, and then": varie com after that, later, in the end.
f: First I checked my email, then I started the report. | Primeiro olhei meus e-mails, depois comecei o relatório.
f: After that, I had lunch with a friend from work. | Depois disso, almocei com uma amiga do trabalho.
f: Later, the meeting ran over, so I was late for class. | Mais tarde, a reunião atrasou, então cheguei atrasada na aula.
f: In the end, it was a good day. | No fim, foi um dia bom.
m: First I made coffee, then I opened my notes. | Primeiro fiz café, depois abri minhas anotações.
m: After that, we went home. | Depois disso, fomos para casa.
m: In the end, everything worked out. | No fim, deu tudo certo.
t: Junte com "then" | I read the article. I wrote a summary. | I read the article, then I wrote a summary. ;; I read the article and then I wrote a summary. ;; I read the article and then wrote a summary.
t: Comece com "After that" | We had lunch. | After that, we had lunch.
t: Passe para o passado | The meeting runs over. | The meeting ran over.
x: No fim, deu tudo certo. | In the end, everything worked out. ;; In the end, it all worked out.
x: Primeiro eu li, depois escrevi. | First I read, then I wrote. ;; First I read and then I wrote.
x: A reunião atrasou. | The meeting ran late. ;; The meeting ran over.
lab: Conte seu dia de ontem em três passos: First … then … in the end …
lab: Conte uma aula que marcou você: First … after that …
`);

semanaTrilha(6, 1, 'Perguntas e negativas no passado', 'Did / didn\'t', `
intro: No passado, a pergunta usa did e o verbo volta para a forma base: Did you go? A negativa usa didn't + verbo base.
molde: Did you | [go / see / finish] | [the / to] | [yesterday?]
exemplo: Did you finish the reading? | Você terminou a leitura?
armadilha: "Did you went?" ou "I didn't went": depois de did, verbo na forma base.
f: Did you see the message I sent you? | Você viu a mensagem que te mandei?
f: I didn't have time to eat lunch today. | Não tive tempo de almoçar hoje.
f: What did you think of the class? | O que você achou da aula?
f: We didn't finish, so we'll continue tomorrow. | Não terminamos, então vamos continuar amanhã.
m: Where did you go last weekend? | Aonde você foi no fim de semana passado?
m: I didn't understand the last part. | Não entendi a última parte.
m: Did she like the presentation? | Ela gostou da apresentação?
t: Faça a pergunta | You went to the meeting. | Did you go to the meeting?
t: Faça a negativa | I understood the question. | I didn't understand the question.
t: Pergunte "o que" | She said something. | What did she say?
x: Você gostou do filme? | Did you like the movie? ;; Did you like the film?
x: Eu não dormi bem. | I didn't sleep well.
x: O que você achou? | What did you think? ;; What did you think of it?
lab: Pergunte a alguém sobre o fim de semana: Did you …? What did you …?
lab: Algo que você não fez esta semana: I didn't …
`);

semanaTrilha(7, 1, 'O que tem', 'There is / there are / there was', `
intro: Para dizer que algo existe num lugar, use there is (singular), there are (plural) e there was/were (passado). É o nosso "tem".
molde: There's | [a / a lot of / no] | [café / people / time] | [near / in / for]
exemplo: There's a good café near my work. | Tem um café bom perto do meu trabalho.
armadilha: "Have a café near here" (tradução de "tem"). O certo é "There's a café near here".
f: There's a small library on the second floor. | Tem uma bibliotequinha no segundo andar.
f: There are a lot of people on the bus at six. | Tem muita gente no ônibus às seis.
f: There was a protest downtown yesterday. | Teve uma manifestação no centro ontem.
f: There weren't enough chairs for everyone. | Não tinha cadeira suficiente para todo mundo.
m: There are three tests this term. | Tem três provas neste semestre.
m: Is there a bus stop near here? | Tem um ponto de ônibus aqui perto?
m: There was no time to talk. | Não teve tempo de conversar.
t: Passe para o plural | There's a meeting today. (two) | There are two meetings today.
t: Passe para o passado | There's a lot of traffic. | There was a lot of traffic.
t: Faça a pergunta | There is a printer here. | Is there a printer here?
x: Tem muita gente aqui. | There are a lot of people here. ;; There are lots of people here. ;; There are many people here.
x: Teve uma reunião ontem. | There was a meeting yesterday.
x: Tem café? | Is there any coffee? ;; Is there coffee?
lab: Descreva seu bairro: There's … There are …
lab: Como estava a sala de aula hoje: There were …
`);

semanaTrilha(8, 1, 'Conseguir e poder', 'Can / could / be able to', `
intro: Can para habilidade e permissão no presente; could para o passado e para pedidos educados; be able to quando can não cabe (no futuro: I'll be able to).
molde: I can't | [come / talk / finish] | [now], but I can | [later]
exemplo: I can't talk now, but I can call you later. | Não posso falar agora, mas posso te ligar mais tarde.
armadilha: "I can to go" ou "I will can": depois de can não tem "to", e no futuro use "I'll be able to".
f: I can read English well, but speaking is harder. | Consigo ler bem em inglês, mas falar é mais difícil.
f: I couldn't sleep last night. | Não consegui dormir ontem à noite.
f: Could you send me the file? | Você poderia me mandar o arquivo?
f: I'll be able to help you after six. | Vou conseguir te ajudar depois das seis.
m: Can I ask you something? | Posso te perguntar uma coisa?
m: I couldn't find the room. | Não consegui achar a sala.
m: She can speak three languages. | Ela fala três línguas.
t: Passe para o passado | I can't finish it. | I couldn't finish it.
t: Futuro com be able to | I can help you. (tomorrow) | I'll be able to help you tomorrow. ;; I will be able to help you tomorrow.
t: Pedido educado | Can you repeat that? | Could you repeat that?
x: Não consegui dormir. | I couldn't sleep.
x: Você pode me ajudar? | Can you help me? ;; Could you help me?
x: Eu consigo entender, mas não consigo falar. | I can understand, but I can't speak.
lab: Algo que você já consegue e algo que ainda não consegue em inglês: I can … but I can't …
lab: Peça um favor com educação: Could you …?
`);

semanaTrilha(9, 1, 'Obrigações', 'Have to / need to / don\'t have to', `
intro: Have to e need to para obrigação. Don't have to é "não precisa" (diferente de mustn't, que é "não pode").
molde: I have to | [finish / send / be] | [by / before] | [Friday]
exemplo: I have to send the report by Friday. | Tenho que mandar o relatório até sexta.
armadilha: "I must to go" ou confundir "don't have to" (não precisa) com "mustn't" (proibido).
f: I have to be at work by nine. | Tenho que estar no trabalho às nove.
f: I need to buy a new notebook. | Preciso comprar um caderno novo.
f: You don't have to bring anything. | Você não precisa trazer nada.
f: Yesterday I had to stay late. | Ontem tive que ficar até tarde.
m: Do I have to sign this? | Eu tenho que assinar isso?
m: We need to talk about the schedule. | Precisamos conversar sobre o cronograma.
m: She doesn't have to work tomorrow. | Ela não precisa trabalhar amanhã.
t: Passe para o passado | I have to stay late. | I had to stay late.
t: Diga que não é necessário | You need to come. | You don't have to come. ;; You don't need to come.
t: Faça a pergunta | She has to work on Saturday. | Does she have to work on Saturday?
x: Tenho que ir. | I have to go. ;; I've got to go.
x: Você não precisa se preocupar. | You don't have to worry. ;; You don't need to worry.
x: Precisamos terminar até sexta. | We need to finish by Friday. ;; We have to finish by Friday.
lab: Suas obrigações de amanhã: Tomorrow I have to …
lab: Algo que você não precisa fazer no fim de semana: On weekends I don't have to …
`);

semanaTrilha(10, 1, 'Gostos e desejos', 'Like + -ing / would like to', `
intro: Like, love e hate + -ing para gostos gerais. Would like to (I'd like to) para desejos: é o nosso "eu gostaria".
molde: I'd like to | [learn / visit / try] | [more about / a] | [someday]
exemplo: I'd like to visit Buenos Aires next year. | Eu gostaria de visitar Buenos Aires ano que vem.
armadilha: "I like to go" (gosto em geral) e "I'd like to go" (desejo agora) têm sentidos diferentes.
f: I love reading on rainy days. | Adoro ler em dias de chuva.
f: I don't like waking up early, but I'm used to it. | Não gosto de acordar cedo, mas estou acostumada.
f: I'd like to speak English without thinking so much. | Eu gostaria de falar inglês sem pensar tanto.
f: Would you like to grab a coffee? | Você gostaria de tomar um café?
m: I really enjoy teaching history. | Eu gosto muito de ensinar história.
m: I'd like to take a short course abroad. | Eu gostaria de fazer um curso curto fora do país.
m: She hates waiting for the bus. | Ela odeia esperar o ônibus.
t: Desejo educado | I want a coffee. | I'd like a coffee. ;; I would like a coffee.
t: Gosto geral com -ing | I like to cook. | I like cooking.
t: Convite educado | Do you want to come? | Would you like to come?
x: Eu adoro ler à noite. | I love reading at night. ;; I love to read at night.
x: Eu gostaria de aprender mais. | I'd like to learn more. ;; I would like to learn more.
x: Você gostaria de vir? | Would you like to come?
lab: Três coisas que você adora fazer: I love …
lab: Um desejo para 2027: In 2027, I'd like to …
`);

/* ============================ FASE 2 • CONEXÕES ============================ */

semanaTrilha(11, 2, 'Planos', 'Going to e will', `
intro: Going to para planos já decididos. Will para decisões na hora, promessas e previsões.
molde: I'm going to | [start / visit / take] | [a / the] | [next month]
exemplo: I'm going to start a new course next month. | Vou começar um curso novo mês que vem.
armadilha: "I go to start" (tradução de "vou começar"). Para um plano, use "I'm going to start".
f: I'm going to finish my research by the end of the year. | Vou terminar minha pesquisa até o fim do ano.
f: The phone's ringing. I'll get it. | O telefone está tocando. Eu atendo.
f: I think it'll rain this afternoon. | Acho que vai chover hoje à tarde.
f: Don't worry, I'll send it tonight. | Não se preocupe, eu mando hoje à noite.
m: We're going to meet on Friday. | Vamos nos encontrar na sexta.
m: I'll call you when I get home. | Eu te ligo quando chegar em casa.
m: Are you going to travel in July? | Você vai viajar em julho?
t: Plano já decidido | I start the course in March. | I'm going to start the course in March.
t: Promessa | I send it tomorrow. | I'll send it tomorrow.
t: Pergunte sobre o plano | You are going to apply. | Are you going to apply?
x: Vou estudar mais este ano. | I'm going to study more this year.
x: Eu te ajudo. | I'll help you.
x: Ela vai viajar em julho. | She's going to travel in July.
lab: Três planos para 2027: I'm going to …
lab: Uma promessa para alguém: I'll …
`);

semanaTrilha(12, 2, 'Compromissos', 'Presente contínuo para o que está marcado', `
intro: Para compromissos já marcados, com hora e lugar, o inglês usa o presente contínuo: I'm meeting her on Friday.
molde: I'm | [meeting / having / seeing] | [on Friday] | [at three]
exemplo: I'm meeting my advisor on Friday at three. | Vou me encontrar com meu orientador sexta às três.
armadilha: "I will meet my advisor tomorrow" não é errado, mas para compromisso marcado o natural é "I'm meeting".
f: I'm having lunch with my mom on Sunday. | Vou almoçar com minha mãe no domingo.
f: What are you doing this weekend? | O que você vai fazer neste fim de semana?
f: We're leaving early tomorrow. | Vamos sair cedo amanhã.
f: I'm not working on Monday. It's a holiday. | Não vou trabalhar segunda. É feriado.
m: I'm seeing the doctor on Tuesday. | Vou ao médico na terça.
m: Are you coming to the meeting? | Você vem para a reunião?
m: She's flying to Recife next week. | Ela vai para Recife de avião semana que vem.
t: Compromisso marcado | I meet the team at ten tomorrow. | I'm meeting the team at ten tomorrow.
t: Pergunte | You are doing something tonight. | What are you doing tonight?
t: Faça a negativa | I'm working on Saturday. | I'm not working on Saturday.
x: O que você vai fazer amanhã? | What are you doing tomorrow? ;; What are you going to do tomorrow?
x: Vou almoçar com uma amiga. | I'm having lunch with a friend.
x: Não vou trabalhar segunda. | I'm not working on Monday. ;; I'm not going to work on Monday.
lab: Sua agenda da semana que vem: On Monday I'm …
lab: Convide alguém: Are you doing anything on …?
`);

semanaTrilha(13, 2, 'Experiências', 'Present perfect: have you ever / I\'ve never', `
intro: Para experiências na vida, sem dizer quando: Have you ever…? I've never… I've been to… Se disser quando, volta para o passado simples.
molde: I've never | [been to / read / tried] | [Argentina] | [but I'd like to]
exemplo: I've never been to Argentina, but I'd like to go. | Nunca fui à Argentina, mas gostaria de ir.
armadilha: "I've been to Rio last year": com data, use o passado ("I went to Rio last year").
f: Have you ever been to a psychoanalysis conference? | Você já foi a um congresso de psicanálise?
f: I've read some of her books, but not all of them. | Já li alguns livros dela, mas não todos.
f: I've never taught online before. | Nunca dei aula online antes.
f: She's lived in three different cities. | Ela já morou em três cidades diferentes.
m: Have you ever tried Peruvian food? | Você já experimentou comida peruana?
m: I've never seen the sea in winter. | Nunca vi o mar no inverno.
m: We've worked together before. | Já trabalhamos juntos antes.
t: Pergunte "você já…?" | You have been to Chile. | Have you ever been to Chile?
t: Diga que nunca | I have seen this film. | I've never seen this film.
t: Com data, use o passado | I've been to Rio. (last year) | I went to Rio last year.
x: Você já foi a Buenos Aires? | Have you ever been to Buenos Aires?
x: Eu nunca li esse livro. | I've never read this book. ;; I've never read that book.
x: Já trabalhamos juntos. | We've worked together. ;; We've already worked together.
lab: Três experiências que você já teve: I've …
lab: Algo que você nunca fez e quer fazer: I've never … but …
`);

semanaTrilha(14, 2, 'Já, ainda não, acabei de', 'Already / yet / just', `
intro: Present perfect com resultado agora: just (acabei de), already (já) e yet (ainda, em perguntas e negativas, no fim da frase).
molde: I've just | [finished / sent / read] | [the / you] | [report]
exemplo: I've just sent you the file. | Acabei de te mandar o arquivo.
armadilha: "I didn't read it yet" é comum nos EUA, mas a forma segura é "I haven't read it yet". E yet vai no fim da frase.
f: I've already read the first two chapters. | Já li os dois primeiros capítulos.
f: Have you finished the summary yet? | Você já terminou o resumo?
f: I haven't had lunch yet. | Ainda não almocei.
f: She's just left the office. | Ela acabou de sair do escritório.
m: I haven't decided yet. | Ainda não decidi.
m: Have you already eaten? | Você já comeu?
m: We've just arrived. | Acabamos de chegar.
t: Acabei de | I finished the reading. (just) | I've just finished the reading.
t: Ainda não | I read the email. (yet) | I haven't read the email yet.
t: Pergunte com yet | You sent the file. | Have you sent the file yet?
x: Acabei de chegar. | I've just arrived. ;; I just arrived. ;; I've just got here.
x: Ainda não terminei. | I haven't finished yet.
x: Você já almoçou? | Have you had lunch yet? ;; Have you already had lunch? ;; Did you have lunch yet?
lab: O que você já fez hoje e o que ainda não fez: I've already … but I haven't … yet.
lab: Algo que acabou de acontecer: I've just …
`);

semanaTrilha(15, 2, 'Há quanto tempo', 'I\'ve been + -ing com for / since', `
intro: Para algo que começou no passado e continua: I've been + -ing. For com duração (two years); since com o ponto de partida (March). Em português usamos o presente ("estudo aqui há dois anos").
molde: I've been | [working / studying / teaching] | for / since | [two years / March]
exemplo: I've been teaching at the prep course for two years. | Dou aula no cursinho há dois anos.
armadilha: "I'm studying here for two years" (tradução do presente) e "since two years".
f: I've been working on my research since March. | Trabalho na minha pesquisa desde março.
f: How long have you been studying psychology? | Há quanto tempo você estuda psicologia?
f: It's been raining all day. | Está chovendo o dia todo.
f: Lately I've been sleeping better. | Ultimamente tenho dormido melhor.
m: I've been waiting for twenty minutes. | Estou esperando há vinte minutos.
m: She's been living in São Paulo since 2019. | Ela mora em São Paulo desde 2019.
m: How long have you been working here? | Há quanto tempo você trabalha aqui?
t: Começou e continua | I study English. (for a year) | I've been studying English for a year.
t: For ou since? | I've been working here ___ January. | I've been working here since January.
t: Pergunte "há quanto tempo" | You work here. | How long have you been working here?
x: Moro aqui há cinco anos. | I've been living here for five years. ;; I've lived here for five years.
x: Estou esperando desde as três. | I've been waiting since three.
x: Há quanto tempo você estuda inglês? | How long have you been studying English?
lab: Algo que você faz há muito tempo: I've been … for …
lab: Algo que começou este ano: Since January, I've been …
`);

semanaTrilha(16, 2, 'Comparar', 'Comparativos e as … as', `
intro: Adjetivos curtos ganham -er (cheaper, faster); longos usam more (more interesting). Para igualdade: as … as.
molde: The bus is | [cheaper / slower / more crowded] | than | [the subway]
exemplo: The bus is cheaper than the subway, but it's slower. | O ônibus é mais barato que o metrô, mas é mais lento.
armadilha: "more cheap" ou "more better": adjetivo curto leva -er, e better já é comparativo.
f: This semester is busier than the last one. | Este semestre está mais corrido que o anterior.
f: Reading is easier for me than speaking. | Ler é mais fácil para mim do que falar.
f: The new schedule isn't as tiring as I thought. | A nova rotina não é tão cansativa quanto eu pensava.
f: My English is better than it was a year ago. | Meu inglês está melhor do que estava um ano atrás.
m: This book is more interesting than the movie. | Este livro é mais interessante que o filme.
m: Today was harder than yesterday. | Hoje foi mais difícil que ontem.
m: It's not as expensive as I expected. | Não é tão caro quanto eu esperava.
t: Compare com "cheap" | The bus is cheap. (than the taxi) | The bus is cheaper than the taxi.
t: Compare com "interesting" | This class is interesting. (than the last one) | This class is more interesting than the last one.
t: Use not as … as | Writing is harder than speaking. | Speaking isn't as hard as writing. ;; Speaking is not as hard as writing.
x: Ler é mais fácil que falar. | Reading is easier than speaking.
x: Meu inglês está melhor. | My English is better. ;; My English is getting better.
x: Não é tão difícil quanto parece. | It's not as hard as it looks. ;; It's not as difficult as it seems. ;; It isn't as hard as it looks.
lab: Compare duas fases da sua vida: Now my life is … than …
lab: Compare dois livros ou séries: … is more … than …
`);

semanaTrilha(17, 2, 'O mais, demais, suficiente', 'Superlativos, too e enough', `
intro: Superlativo: the + -est ou the most. Too = demais (é um problema). Enough = suficiente: depois do adjetivo (big enough) e antes do substantivo (enough time).
molde: It's | the best / too / not … enough | [book / late / time] | [I've read this year]
exemplo: It's the best book I've read this year. | É o melhor livro que li este ano.
armadilha: "too much tired" e "time enough": o natural é "too tired" e "enough time".
f: This is the busiest week of the month. | Esta é a semana mais corrida do mês.
f: I'm too tired to study tonight. | Estou cansada demais para estudar hoje à noite.
f: We don't have enough time to finish. | Não temos tempo suficiente para terminar.
f: The room isn't big enough for everyone. | A sala não é grande o suficiente para todos.
m: It was the hardest test of the term. | Foi a prova mais difícil do semestre.
m: The music is too loud. | A música está alta demais.
m: I didn't sleep enough last night. | Não dormi o suficiente ontem à noite.
t: Superlativo de "good" | It's a good class. (of the week) | It's the best class of the week.
t: Use "too" | I'm very tired to go out. | I'm too tired to go out.
t: Use "enough" na negativa | We have time. | We don't have enough time.
x: É a melhor parte do dia. | It's the best part of the day.
x: Está tarde demais. | It's too late.
x: Não tenho tempo suficiente. | I don't have enough time.
lab: O melhor livro ou filme do seu ano: The best … I've … this year is …
lab: O que é demais e o que falta na sua rotina: My days are too … and I don't have enough …
`);

semanaTrilha(18, 2, 'Opinar', 'I think / I feel like / in my opinion', `
intro: Para opinar com naturalidade: I think, I feel like, in my opinion, it seems to me. Para suavizar: I'm not sure, but…
molde: I think | [the author / the plan / this idea] | [makes / is] | [a good point]
exemplo: I think the author makes a really good point. | Acho que a autora levanta um ponto muito bom.
armadilha: "In my opinion, I think" é redundante. E "I think that no" vira "I don't think so".
f: I think we need more time to discuss this. | Acho que precisamos de mais tempo para discutir isso.
f: I feel like the second part was a bit rushed. | Acho que a segunda parte foi um pouco corrida.
f: In my opinion, memory is always political. | Na minha opinião, memória é sempre política.
f: I'm not sure, but it seems like a good idea. | Não tenho certeza, mas parece uma boa ideia.
m: I don't think it's a good idea. | Não acho que seja uma boa ideia.
m: It seems to me that we agree. | Me parece que concordamos.
m: What do you think about the proposal? | O que você acha da proposta?
t: Opinião negativa natural | I think it isn't fair. | I don't think it's fair.
t: Suavize | I think it's wrong. (I'm not sure, but) | I'm not sure, but I think it's wrong.
t: Pergunte a opinião | You think something about the text. | What do you think about the text? ;; What do you think of the text?
x: Acho que você tem razão. | I think you're right.
x: Não acho que isso funcione. | I don't think that works. ;; I don't think it works. ;; I don't think it'll work.
x: O que você acha? | What do you think?
lab: Sua opinião sobre algo que leu esta semana: I think … because …
lab: Uma opinião suavizada: I'm not sure, but I feel like …
`);

semanaTrilha(19, 2, 'Concordar e discordar', 'I agree / I see your point, but', `
intro: Para concordar: I agree, exactly, that's true. Para discordar com educação: I see your point, but… / I'm not so sure about that.
molde: I see your point, | but | [I think / we need] | [more data]
exemplo: I see your point, but I think we need more data. | Entendo seu ponto, mas acho que precisamos de mais dados.
armadilha: "I'm agree" (agree já é verbo), "I disagree you" (é "disagree with you") e "depends of" (é "depends on").
f: I agree with you on that. | Concordo com você nisso.
f: That's true, but it depends on the context. | Isso é verdade, mas depende do contexto.
f: I'm not so sure about that. | Não tenho tanta certeza disso.
f: I see what you mean, but I see it differently. | Entendo o que você quer dizer, mas vejo de outro jeito.
m: I completely agree with her. | Concordo totalmente com ela.
m: It depends on the situation. | Depende da situação.
m: I don't agree with that idea. | Não concordo com essa ideia.
t: Corrija | I am agree with you. | I agree with you.
t: Corrija | I disagree you. | I disagree with you.
t: Corrija | It depends of the context. | It depends on the context.
x: Concordo totalmente. | I totally agree. ;; I completely agree. ;; I fully agree.
x: Depende. | It depends.
x: Entendo seu ponto, mas discordo. | I see your point, but I disagree.
lab: Concorde e acrescente algo: I agree, and …
lab: Discorde com educação de uma ideia comum: I see the point, but …
`);

semanaTrilha(20, 2, 'Ligar ideias', 'But, so, because, although, however', `
intro: Para frases mais longas: but, so e because no básico; although (embora) e however (porém, no começo da frase) para dar contraste com mais elegância.
molde: Although | [I was tired] | , I | [went to class]
exemplo: Although I was tired, I went to class. | Embora estivesse cansada, fui à aula.
armadilha: "Although… but…" na mesma frase: em inglês, use um ou outro.
f: Although the text is long, it's very clear. | Embora o texto seja longo, é muito claro.
f: I wanted to go. However, I had to work. | Eu queria ir. Porém, tive que trabalhar.
f: It was raining, so we stayed in. | Estava chovendo, então ficamos em casa.
f: I study at night because I work during the day. | Estudo à noite porque trabalho durante o dia.
m: Although it was late, we kept talking. | Embora fosse tarde, continuamos conversando.
m: I was tired, so I went to bed early. | Estava cansada, então fui dormir cedo.
m: However, the results were different. | Porém, os resultados foram diferentes.
t: Junte com although | I was tired. I finished the report. | Although I was tired, I finished the report. ;; I finished the report although I was tired.
t: Tire o "but" | Although it was late, but we stayed. | Although it was late, we stayed.
t: Junte com so | It was raining. We took a taxi. | It was raining, so we took a taxi.
x: Embora seja difícil, eu gosto. | Although it's hard, I like it. ;; Although it's difficult, I like it.
x: Estava cansada, então fiquei em casa. | I was tired, so I stayed home. ;; I was tired, so I stayed at home.
x: Porém, nem todos concordaram. | However, not everyone agreed.
lab: Uma frase com although sobre sua semana: Although …, I …
lab: Dois fatos ligados por however: … However, …
`);

/* ============================ FASE 3 • FRASES LONGAS ============================ */

semanaTrilha(21, 3, 'Se, quando, assim que', 'If / when / as soon as / unless + presente', `
intro: If + presente, will no resultado. When, as soon as e unless (a menos que) também pedem o presente, mesmo falando do futuro.
molde: If | [I have time] | , I'll | [call you]
exemplo: If I get home early, I'll read one more chapter. | Se eu chegar cedo em casa, vou ler mais um capítulo.
armadilha: "If I will have time" e "when I will arrive": depois de if, when e as soon as, use o presente.
f: If the meeting ends early, I'll go to the gym. | Se a reunião acabar cedo, vou à academia.
f: I'll text you as soon as I get there. | Te mando mensagem assim que chegar.
f: We won't finish unless we start now. | Não vamos terminar a menos que comecemos agora.
f: When I have more time, I'll organize my notes. | Quando eu tiver mais tempo, vou organizar minhas anotações.
m: If it rains, I'll take a taxi. | Se chover, vou pegar um táxi.
m: I'll call you when I finish. | Te ligo quando terminar.
m: Unless you need me, I'll leave at six. | A menos que você precise de mim, saio às seis.
t: Corrija o if | If I will have time, I'll call you. | If I have time, I'll call you.
t: Corrija o when | I'll call you when I will arrive. | I'll call you when I arrive.
t: Use unless | If you don't hurry, you'll miss the bus. | Unless you hurry, you'll miss the bus.
x: Se eu tiver tempo, eu te ligo. | If I have time, I'll call you.
x: Te aviso assim que souber. | I'll let you know as soon as I know. ;; I'll tell you as soon as I know.
x: Se chover, fico em casa. | If it rains, I'll stay home. ;; If it rains, I'll stay at home.
lab: Planos com condição para o fim de semana: If …, I'll …
lab: Uma frase com as soon as: As soon as …, I'll …
`);

semanaTrilha(22, 3, 'E se…', 'If + passado, would (hipóteses)', `
intro: Para situações imaginárias: If + passado, would + verbo. "If I were" é a forma cuidada; "if I was" é comum na fala.
molde: If I | [had / were / lived] | , I'd | [travel / rest / read more]
exemplo: If I had more time, I'd read more fiction. | Se eu tivesse mais tempo, leria mais ficção.
armadilha: "If I would have time, I would…": o would fica só numa parte da frase.
f: If I lived closer to work, I'd sleep a lot more. | Se eu morasse mais perto do trabalho, dormiria muito mais.
f: If I were you, I'd talk to her first. | Se eu fosse você, falaria com ela primeiro.
f: What would you do if you won the lottery? | O que você faria se ganhasse na loteria?
f: I wouldn't change my job, even if I could. | Eu não mudaria de trabalho, mesmo se pudesse.
m: If I had a car, I'd drive to work. | Se eu tivesse carro, iria de carro ao trabalho.
m: If I were you, I'd rest. | Se eu fosse você, descansaria.
m: What would you do in my place? | O que você faria no meu lugar?
t: Transforme em hipótese | If I have money, I'll travel. | If I had money, I'd travel. ;; If I had money, I would travel.
t: Conselho clássico | If I am you, I will call her. | If I were you, I'd call her. ;; If I were you, I would call her. ;; If I was you, I'd call her.
t: Corrija | If I would know, I would tell you. | If I knew, I'd tell you. ;; If I knew, I would tell you.
x: Se eu fosse você, eu descansaria. | If I were you, I'd rest. ;; If I were you, I would rest.
x: O que você faria? | What would you do?
x: Se eu tivesse tempo, estudaria mais. | If I had time, I'd study more. ;; If I had more time, I'd study more. ;; If I had time, I would study more.
lab: O que você faria com um ano livre: If I had a year off, I'd …
lab: Um conselho para uma aluna do cursinho: If I were you, I'd …
`);

semanaTrilha(23, 3, 'Conselhos', 'Should / had better / why don\'t you', `
intro: Should para conselho. You'd better para alerta (senão algo ruim acontece). Why don't you…? como sugestão amigável.
molde: You should | [try / talk / take] | [to her / a break] | [first]
exemplo: You should take a break. You look exhausted. | Você devia fazer uma pausa. Parece exausta.
armadilha: "You should to rest": depois de should não tem "to".
f: You should read the introduction first. | Você devia ler a introdução primeiro.
f: You'd better leave now, or you'll miss the bus. | É melhor você sair agora, senão vai perder o ônibus.
f: Why don't you ask your advisor? | Por que você não pergunta ao seu orientador?
f: Maybe you shouldn't study so late. | Talvez você não devesse estudar tão tarde.
m: You should get some rest. | Você devia descansar um pouco.
m: Why don't we start with the easy part? | Por que não começamos pela parte fácil?
m: You'd better bring an umbrella. | É melhor você levar um guarda-chuva.
t: Transforme em conselho | Rest more. (you should) | You should rest more.
t: Transforme em sugestão | You can call her. (why don't you) | Why don't you call her?
t: Corrija | You should to sleep. | You should sleep.
x: Você devia descansar. | You should rest. ;; You should get some rest.
x: É melhor a gente ir. | We'd better go. ;; We had better go.
x: Por que você não tenta de novo? | Why don't you try again?
lab: Três conselhos para quem vai começar a faculdade: You should …
lab: Uma sugestão para o grupo do trabalho: Why don't we …?
`);

semanaTrilha(24, 3, 'Juntar informações', 'Who / which / that', `
intro: Para juntar duas informações numa frase só: who para pessoas, which para coisas, that para os dois. É o que deixa a fala menos picada.
molde: She's the teacher | who / that | [helped me / taught me] | [the most]
exemplo: She's the teacher who helped me the most. | Ela é a professora que mais me ajudou.
armadilha: "The book what I read" (use that ou which) e repetir o objeto: "the book that I read it".
f: That's the book I told you about. | Esse é o livro de que te falei.
f: The women who were interviewed had incredible stories. | As mulheres que foram entrevistadas tinham histórias incríveis.
f: It's a course that changed the way I think. | É um curso que mudou o jeito como eu penso.
f: The bus that goes downtown is always full. | O ônibus que vai para o centro está sempre cheio.
m: I met a woman who works at the archive. | Conheci uma mulher que trabalha no arquivo.
m: This is the text that we discussed. | Este é o texto que discutimos.
m: The class which I liked most was on Monday. | A aula de que mais gostei foi na segunda.
t: Junte com who | I talked to a woman. She lived through the dictatorship. | I talked to a woman who lived through the dictatorship. ;; I talked to a woman that lived through the dictatorship.
t: Junte com that | This is the article. I sent it to you. | This is the article that I sent you. ;; This is the article I sent you. ;; This is the article that I sent to you.
t: Corrija | The book what I'm reading is great. | The book that I'm reading is great. ;; The book I'm reading is great. ;; The book which I'm reading is great.
x: Ela é a pessoa que me ajudou. | She's the person who helped me. ;; She's the person that helped me.
x: Esse é o livro que estou lendo. | This is the book I'm reading. ;; This is the book that I'm reading. ;; That's the book I'm reading.
x: Conheci uma professora que mora perto de mim. | I met a teacher who lives near me. ;; I met a teacher that lives near me.
lab: Descreva alguém importante para você: … is someone who …
lab: Um livro que marcou você: It's a book that …
`);

semanaTrilha(25, 3, 'Onde, quando, cujo', 'Where / when / whose', `
intro: Where para lugares (the city where I was born), when para tempo (the year when…) e whose para posse (the woman whose story…).
molde: That's the place | where | [I / we] | [studied / met]
exemplo: That's the café where we used to study. | Esse é o café onde a gente estudava.
armadilha: "The city that I was born" (falta a preposição): diga "where I was born".
f: This is the neighborhood where I grew up. | Este é o bairro onde cresci.
f: 2020 was the year when everything changed. | 2020 foi o ano em que tudo mudou.
f: She's the researcher whose work inspired my project. | Ela é a pesquisadora cujo trabalho inspirou meu projeto.
f: I remember the day when I got into university. | Lembro do dia em que entrei na faculdade.
m: That's the school where I teach. | Essa é a escola onde eu dou aula.
m: I met a woman whose mother was a political prisoner. | Conheci uma mulher cuja mãe foi presa política.
m: Friday is the day when I rest. | Sexta é o dia em que eu descanso.
t: Junte com where | This is the library. I study there. | This is the library where I study.
t: Junte com whose | I interviewed a woman. Her brother disappeared. | I interviewed a woman whose brother disappeared.
t: Corrija | The city that I was born is small. | The city where I was born is small.
x: A cidade onde nasci é pequena. | The city where I was born is small.
x: Lembro do dia em que a conheci. | I remember the day when I met her. ;; I remember the day I met her.
x: Ela é a autora cujo livro estou lendo. | She's the author whose book I'm reading.
lab: Um lugar importante: … is the place where …
lab: Alguém cuja história marcou você: … is someone whose …
`);

semanaTrilha(26, 3, 'Foi feito', 'Voz passiva', `
intro: A passiva tira o foco de quem fez e põe no que foi feito. É muito usada em texto acadêmico: be + particípio (is made, was written, were interviewed).
molde: The interviews | were | [recorded / done / published] | [in 2025]
exemplo: The interviews were recorded in 2025. | As entrevistas foram gravadas em 2025.
armadilha: Esquecer o "be": "The book written in 1970". Na passiva sempre vem is/was/were + particípio.
f: The book was written in the seventies. | O livro foi escrito nos anos setenta.
f: These documents are kept in the public archive. | Esses documentos ficam guardados no arquivo público.
f: Many of these stories were never told. | Muitas dessas histórias nunca foram contadas.
f: The session was postponed to next week. | A sessão foi adiada para a semana que vem.
m: The meeting was canceled at the last minute. | A reunião foi cancelada em cima da hora.
m: The project is funded by the university. | O projeto é financiado pela universidade.
m: All the participants were interviewed twice. | Todas as participantes foram entrevistadas duas vezes.
t: Passe para a passiva | Someone wrote the report in May. | The report was written in May.
t: Passiva no presente | They keep the files in the archive. | The files are kept in the archive.
t: Corrija | The text written by a historian. | The text was written by a historian.
x: A reunião foi adiada. | The meeting was postponed. ;; The meeting was put off.
x: O livro foi publicado em 1985. | The book was published in 1985.
x: As entrevistas foram feitas em São Paulo. | The interviews were done in São Paulo. ;; The interviews were conducted in São Paulo. ;; The interviews were carried out in São Paulo.
lab: Descreva sua pesquisa na passiva: The interviews were …
lab: Uma notícia da semana na passiva: … was …
`);

semanaTrilha(27, 3, 'Ela disse que…', 'Discurso indireto', `
intro: Para contar o que alguém disse: she said (that)…, he told me (that)…, she asked if… O verbo costuma recuar um tempo (is vira was).
molde: She told me | that | [she was / it would] | [late / rain]
exemplo: She told me that the meeting was canceled. | Ela me disse que a reunião foi cancelada.
armadilha: "She said me" (é "she told me") e "He asked me if I can" (o natural é "if I could").
f: My boss said we could leave early. | Minha chefe disse que podíamos sair cedo.
f: He told me he was running late. | Ele me disse que estava atrasado.
f: She asked if I had read the text. | Ela perguntou se eu tinha lido o texto.
f: They said the results would come out in June. | Disseram que os resultados sairiam em junho.
m: She told me she was tired. | Ela me disse que estava cansada.
m: He asked if I could help. | Ele perguntou se eu podia ajudar.
m: They said it was a good idea. | Disseram que era uma boa ideia.
t: Passe para o indireto | She said: "I am tired." | She said she was tired. ;; She said that she was tired.
t: Corrija | He said me that he was late. | He told me that he was late. ;; He told me he was late. ;; He said to me that he was late.
t: Pergunta indireta | She asked: "Can you help?" | She asked if I could help. ;; She asked whether I could help. ;; She asked me if I could help.
x: Ela me disse que estava atrasada. | She told me she was late. ;; She told me that she was late. ;; She told me she was running late.
x: Ele perguntou se eu podia vir. | He asked if I could come. ;; He asked me if I could come.
x: Disseram que ia chover. | They said it was going to rain. ;; They said it would rain.
lab: Algo que alguém te disse esta semana: … told me that …
lab: Uma pergunta que te fizeram: … asked me if …
`);

semanaTrilha(28, 3, 'Quero que você…', 'Want / ask / tell + pessoa + to', `
intro: Em português: "quero que você venha". Em inglês: want + pessoa + to + verbo (I want you to come). Vale também para ask, tell e need.
molde: I want | [you / them / her] | to | [come / help / read this]
exemplo: I want you to read this before the meeting. | Quero que você leia isto antes da reunião.
armadilha: "I want that you come" (tradução literal de "quero que"). O certo é "I want you to come".
f: She asked me to review the speech. | Ela me pediu para revisar o discurso.
f: I told them to start without me. | Eu disse para eles começarem sem mim.
f: Do you want me to send it now? | Você quer que eu mande agora?
f: My students asked me to explain it again. | Meus alunos me pediram para explicar de novo.
m: I need you to sign this form. | Preciso que você assine este formulário.
m: She told me not to worry. | Ela me disse para não me preocupar.
m: Would you like me to help? | Você gostaria que eu ajudasse?
t: Corrija | I want that you come. | I want you to come.
t: Conte o pedido com ask | "Please review the text," she said to me. | She asked me to review the text.
t: Conte com tell, na negativa | "Don't be late," he said to us. | He told us not to be late.
x: Quero que você venha. | I want you to come.
x: Ela me pediu para ligar. | She asked me to call. ;; She asked me to call her.
x: Você quer que eu ajude? | Do you want me to help?
lab: Algo que você quer que alguém faça: I want … to …
lab: Um pedido que te fizeram no trabalho: … asked me to …
`);

semanaTrilha(29, 3, 'Eu costumava', 'Used to / be used to', `
intro: Used to + verbo para o que você fazia antes e não faz mais. Para "estar acostumada" a estrutura é outra: be used to + -ing.
molde: I used to | [live / work / take] | [in / at / two] | [..., but now I ...]
exemplo: I used to take two buses to work, but now I take one. | Eu pegava dois ônibus para o trabalho, mas agora pego um.
armadilha: Confundir "I used to wake up early" (costumava) com "I'm used to waking up early" (estou acostumada).
f: I used to hate reading theory. | Eu odiava ler teoria.
f: We used to study together every Friday. | A gente estudava junto toda sexta.
f: Did you use to play any sports? | Você praticava algum esporte?
f: I'm used to working late now. | Agora estou acostumada a trabalhar até tarde.
m: I used to live with my grandmother. | Eu morava com minha avó.
m: She didn't use to like coffee. | Ela não gostava de café.
m: I'm not used to speaking in public. | Não estou acostumada a falar em público.
t: Hábito que acabou | I lived in another city. (not anymore) | I used to live in another city.
t: Faça a pergunta | You played the guitar. (used to) | Did you use to play the guitar?
t: Acostumada | I work at night. (it's normal for me now) | I'm used to working at night.
x: Eu morava com minha mãe. | I used to live with my mom. ;; I used to live with my mother.
x: Estou acostumada a acordar cedo. | I'm used to waking up early. ;; I'm used to getting up early.
x: A gente estudava junto. | We used to study together.
lab: Como era sua rotina cinco anos atrás: I used to …
lab: Algo a que você se acostumou: Now I'm used to …
`);

semanaTrilha(30, 3, '-ing ou to', 'Gerúndio ou infinitivo depois do verbo', `
intro: Alguns verbos pedem -ing (enjoy, avoid, finish, keep), outros pedem to (decide, plan, hope, want). Stop muda de sentido: stop doing (parar de) e stop to do (parar para).
molde: I | [enjoy / avoid / keep] | [-ing] | [...]
exemplo: I keep thinking about that conversation. | Não paro de pensar naquela conversa.
armadilha: "I enjoy to read" e "I decided going": vale decorar os pares mais usados.
f: I've decided to take a course in Buenos Aires. | Decidi fazer um curso em Buenos Aires.
f: I try to avoid checking my phone before bed. | Tento evitar olhar o celular antes de dormir.
f: I stopped drinking coffee after six. | Parei de tomar café depois das seis.
f: On the way home, I stopped to buy bread. | No caminho de casa, parei para comprar pão.
m: I enjoy teaching on Saturdays. | Eu gosto de dar aula aos sábados.
m: We plan to finish the project in June. | Planejamos terminar o projeto em junho.
m: She keeps forgetting her keys. | Ela vive esquecendo as chaves.
t: Corrija | I enjoy to read at night. | I enjoy reading at night.
t: Corrija | I decided taking a break. | I decided to take a break.
t: Use "stop" | I don't smoke anymore. | I stopped smoking.
x: Parei de comer carne. | I stopped eating meat.
x: Decidi mudar de emprego. | I decided to change jobs. ;; I've decided to change jobs.
x: Evito trabalhar no domingo. | I avoid working on Sundays.
lab: Algo que você parou de fazer e algo que decidiu fazer: I stopped … and I decided to …
lab: Algo que você não para de fazer: I keep …
`);

/* ============================ FASE 4 • FLUÊNCIA ============================ */

semanaTrilha(31, 4, 'Contar uma cena', 'Past continuous + past simple', `
intro: Para contar uma cena: o que estava acontecendo (was/were + -ing) quando algo aconteceu (passado simples). While liga duas ações em andamento.
molde: I was | [reading / walking / working] | when | [my phone rang]
exemplo: I was reading on the bus when my phone died. | Eu estava lendo no ônibus quando meu celular descarregou.
armadilha: Usar só o passado simples: "I read when she called" muda o sentido (eu li depois que ela ligou).
f: I was walking to class when it started to rain. | Eu estava indo para a aula quando começou a chover.
f: While I was cooking, I listened to a podcast. | Enquanto cozinhava, ouvi um podcast.
f: What were you doing when I called? | O que você estava fazendo quando te liguei?
f: We were talking about memory when the power went out. | A gente estava falando sobre memória quando a luz acabou.
m: I was working when she arrived. | Eu estava trabalhando quando ela chegou.
m: It was raining when we left. | Estava chovendo quando saímos.
m: What were you thinking about? | No que você estava pensando?
t: Monte a cena | I read. My phone rang. (when) | I was reading when my phone rang.
t: Pergunte | You were doing something at eight. | What were you doing at eight?
t: Use while | I cooked. I listened to music. | While I was cooking, I listened to music. ;; I listened to music while I was cooking.
x: Eu estava dormindo quando você ligou. | I was sleeping when you called. ;; I was asleep when you called.
x: Estava chovendo. | It was raining.
x: O que você estava fazendo? | What were you doing?
lab: Conte uma cena da sua semana: I was … when …
lab: Duas coisas ao mesmo tempo: While I was …, I …
`);

semanaTrilha(32, 4, 'O que veio antes', 'Past perfect', `
intro: Para algo que aconteceu antes de outro momento do passado: had + particípio. Ajuda a organizar histórias.
molde: When I | [got there / arrived] | , they had already | [left / started]
exemplo: When I got to class, the test had already started. | Quando cheguei na aula, a prova já tinha começado.
armadilha: Usar o past perfect sem necessidade: só quando precisar mostrar o que veio antes.
f: I had never spoken in public before that day. | Eu nunca tinha falado em público antes daquele dia.
f: By the time I got home, everyone had gone to bed. | Quando cheguei em casa, todo mundo já tinha ido dormir.
f: She told me she had read my text. | Ela me disse que tinha lido meu texto.
f: I realized I had left my notebook at work. | Percebi que tinha deixado meu caderno no trabalho.
m: The movie had already started when we arrived. | O filme já tinha começado quando chegamos.
m: I had forgotten her name. | Eu tinha esquecido o nome dela.
m: Had you ever been there before? | Você já tinha ido lá antes?
t: Mostre o que veio antes | The bus left. Then I got to the stop. | When I got to the stop, the bus had already left. ;; When I got to the stop, the bus had left. ;; The bus had already left when I got to the stop.
t: Nunca antes | I never saw the sea before that trip. | I had never seen the sea before that trip.
t: Passe para o indireto | She said: "I finished the report." | She said she had finished the report. ;; She said that she had finished the report.
x: Eu já tinha jantado. | I had already had dinner. ;; I'd already had dinner. ;; I had already eaten.
x: Percebi que tinha esquecido a chave. | I realized I had forgotten my key. ;; I realized I'd forgotten my key. ;; I realized I had forgotten the key.
x: Ela nunca tinha ido lá. | She had never been there.
lab: Algo que você nunca tinha feito antes de 2027: Before this year, I had never …
lab: Uma cena em que você chegou atrasada: When I got there, …
`);

semanaTrilha(33, 4, 'Se eu tivesse…', 'If + had, would have / I wish', `
intro: Para o passado que não aconteceu: if + had + particípio, would have + particípio. Para arrependimento: I wish I had…
molde: If I had | [known / left / studied] | , I would have | [come / told you]
exemplo: If I had known, I would have come earlier. | Se eu soubesse, teria vindo mais cedo.
armadilha: "If I would have known": o would have fica só na outra parte da frase.
f: If I had left earlier, I wouldn't have missed the bus. | Se eu tivesse saído mais cedo, não teria perdido o ônibus.
f: I wish I had started English earlier. | Queria ter começado o inglês mais cedo.
f: What would you have done in my place? | O que você teria feito no meu lugar?
f: It would have been easier with more time. | Teria sido mais fácil com mais tempo.
m: If you had told me, I would have helped. | Se você tivesse me contado, eu teria ajudado.
m: I wish I had said something. | Queria ter dito alguma coisa.
m: We would have won if we had practiced more. | Teríamos ganhado se tivéssemos treinado mais.
t: Passe para o passado que não aconteceu | If I know, I will tell you. | If I had known, I would have told you. ;; If I had known, I'd have told you.
t: Corrija | If I would have studied, I would have passed. | If I had studied, I would have passed. ;; If I'd studied, I would have passed.
t: Arrependimento | I didn't call her. (I wish) | I wish I had called her. ;; I wish I'd called her.
x: Se eu soubesse, teria ajudado. | If I had known, I would have helped. ;; If I'd known, I would have helped. ;; If I had known, I'd have helped.
x: Queria ter viajado mais. | I wish I had traveled more. ;; I wish I'd traveled more. ;; I wish I had travelled more.
x: Teria sido melhor. | It would have been better.
lab: Algo que você faria diferente: If I had …, I would have …
lab: Um arrependimento leve: I wish I had …
`);

semanaTrilha(34, 4, 'Deduzir', 'Must / might / can\'t', `
intro: Para deduzir: must be (com certeza é), might be (talvez seja), can't be (não pode ser). Para o passado: must have been.
molde: She | must / might / can't | be | [tired / at work / right]
exemplo: She must be tired. She worked all night. | Ela deve estar cansada. Trabalhou a noite toda.
armadilha: Usar "should be" para dedução forte: o natural é "must be".
f: He might be stuck in traffic. | Ele pode estar preso no trânsito.
f: That can't be right. Let me check again. | Isso não pode estar certo. Deixa eu conferir de novo.
f: You must be the new teacher! | Você deve ser a professora nova!
f: The meeting must have ended by now. | A reunião já deve ter acabado.
m: It might rain later. | Pode chover mais tarde.
m: She must be at the office. | Ela deve estar no escritório.
m: It can't be that expensive. | Não pode ser tão caro assim.
t: Certeza | I'm sure she is busy. | She must be busy.
t: Talvez | Maybe he's at home. | He might be at home. ;; He may be at home.
t: Impossível | I'm sure it isn't true. | It can't be true.
x: Ela deve estar ocupada. | She must be busy.
x: Talvez chova. | It might rain. ;; It may rain.
x: Não pode ser verdade. | It can't be true.
lab: Deduza algo sobre alguém que você viu hoje: He must be … / She might be …
lab: Uma possibilidade para amanhã: Tomorrow it might …
`);

semanaTrilha(35, 4, 'Soar natural', 'Actually / anyway / by the way / the thing is / I mean', `
intro: Na conversa, palavrinhas ganham tempo e deixam a fala natural: actually (na verdade), anyway (enfim), by the way (aliás), the thing is (o problema é que), I mean (quer dizer).
molde: The thing is, | [I / we] | [don't have / need] | [enough time]
exemplo: The thing is, I don't have enough time this week. | O problema é que não tenho tempo suficiente esta semana.
armadilha: "Actually" não significa "atualmente" (que é currently ou nowadays).
f: Actually, I've changed my mind. | Na verdade, mudei de ideia.
f: Anyway, let's get back to the main point. | Enfim, vamos voltar ao ponto principal.
f: By the way, did you get my email? | Aliás, você recebeu meu e-mail?
f: I mean, it's not perfect, but it works. | Quer dizer, não é perfeito, mas funciona.
m: Actually, I live closer than you think. | Na verdade, moro mais perto do que você imagina.
m: The thing is, nobody told us. | O problema é que ninguém nos avisou.
m: By the way, thanks for yesterday. | Aliás, obrigada por ontem.
t: "Atualmente" em inglês | Actually I live in São Paulo. (atualmente) | Currently I live in São Paulo. ;; Nowadays I live in São Paulo. ;; I currently live in São Paulo. ;; These days I live in São Paulo.
t: Comece com "The thing is" | I can't come. I have class. | The thing is, I have class. ;; The thing is, I can't come. ;; The thing is, I can't come because I have class.
t: Volte ao assunto com anyway | Let's go back to the topic. | Anyway, let's go back to the topic. ;; Anyway, let's get back to the topic.
x: Na verdade, eu concordo. | Actually, I agree.
x: Aliás, como foi a reunião? | By the way, how was the meeting?
x: Atualmente eu trabalho na Câmara Municipal. | Currently I work at the City Council. ;; I currently work at the City Council. ;; Nowadays I work at the City Council.
lab: Explique um problema da semana: The thing is, …
lab: Corrija algo que você disse: Actually, …
`);

semanaTrilha(36, 4, 'Perguntar com educação', 'Perguntas indiretas e pedidos educados', `
intro: Para soar educada: Do you know where…?, Could you tell me if…?, I was wondering if… Na pergunta indireta, a ordem volta a ser de afirmação (where the room is).
molde: Could you tell me | [where / when / if] | [the room is / it starts] | [?]
exemplo: Could you tell me where the room is? | Você poderia me dizer onde fica a sala?
armadilha: "Do you know where is the room?": na pergunta indireta a ordem é "where the room is". E nunca "explain me".
f: Do you know what time the library closes? | Você sabe que horas a biblioteca fecha?
f: I was wondering if you could help me with this. | Eu queria saber se você poderia me ajudar com isso.
f: Could you explain it to me one more time? | Você poderia me explicar mais uma vez?
f: Would you mind sending me the link? | Você se importaria de me mandar o link?
m: Do you know where the meeting is? | Você sabe onde é a reunião?
m: Could you tell me when it starts? | Você poderia me dizer quando começa?
m: Would you mind closing the window? | Você se importaria de fechar a janela?
t: Transforme em indireta | Where is the room? (Do you know) | Do you know where the room is?
t: Transforme em indireta | When does it start? (Could you tell me) | Could you tell me when it starts?
t: Corrija | Can you explain me the exercise? | Can you explain the exercise to me? ;; Could you explain the exercise to me?
x: Você sabe onde fica o banheiro? | Do you know where the bathroom is? ;; Do you know where the restroom is?
x: Você se importaria de esperar? | Would you mind waiting?
x: Você poderia me dizer que horas são? | Could you tell me what time it is? ;; Could you tell me the time?
lab: Uma pergunta educada para alguém do trabalho: I was wondering if …
lab: Uma pergunta indireta para a secretaria da faculdade: Could you tell me …?
`);

semanaTrilha(37, 4, 'Apresentar', 'Abrir, organizar e fechar uma fala', `
intro: Para apresentar: abrir (Today I'd like to talk about…), organizar (First…, Moving on to…) e concluir (To sum up…).
molde: Today I'd like to | [talk about / present / share] | [my research / the project] | [with you]
exemplo: Today I'd like to talk about my research on memory. | Hoje eu gostaria de falar sobre minha pesquisa sobre memória.
armadilha: Ler o slide em vez de falar: use frases curtas e conectores entre as partes.
f: First, I'll give you some background. | Primeiro, vou dar um pouco de contexto.
f: Moving on to the second part, let's look at the interviews. | Passando para a segunda parte, vamos ver as entrevistas.
f: This shows that memory is shaped by the present. | Isso mostra que a memória é moldada pelo presente.
f: To sum up, these women rebuilt their own stories. | Resumindo, essas mulheres reconstruíram suas próprias histórias.
m: Let me start with a question. | Deixem-me começar com uma pergunta.
m: This brings me to my next point. | Isso me leva ao próximo ponto.
m: Thank you for listening. | Obrigada pela atenção.
t: Abra a fala | I talk about memory today. | Today I'd like to talk about memory. ;; Today I would like to talk about memory.
t: Passe para a próxima parte | Now the second part. (moving on) | Moving on to the second part.
t: Conclua | The main idea is simple. (to sum up) | To sum up, the main idea is simple.
x: Hoje eu gostaria de falar sobre meu projeto. | Today I'd like to talk about my project. ;; Today I would like to talk about my project.
x: Isso me leva ao próximo ponto. | This brings me to my next point. ;; That brings me to my next point.
x: Obrigada pela atenção. | Thank you for listening. ;; Thanks for listening. ;; Thank you for your attention.
lab: Abra uma apresentação sobre o seu trabalho: Today I'd like to talk about …
lab: Feche a apresentação: To sum up, …
`);

semanaTrilha(38, 4, 'Argumentar', 'The main reason is / on the one hand / that\'s why', `
intro: Para defender uma ideia: the main reason is…, on the one hand… on the other hand…, that's why…, for example…
molde: The main reason is | that | [people / students] | [need public spaces]
exemplo: The main reason is that people need public spaces. | O principal motivo é que as pessoas precisam de espaços públicos.
armadilha: "On the other side" para argumentos: o certo é "on the other hand".
f: On the one hand, it saves time. On the other hand, it costs more. | Por um lado, economiza tempo. Por outro, custa mais.
f: That's why public education matters so much. | É por isso que a educação pública importa tanto.
f: For example, most students work during the day. | Por exemplo, a maioria dos alunos trabalha durante o dia.
f: I'm not saying it's easy, but it's possible. | Não estou dizendo que é fácil, mas é possível.
m: That's why we need more funding. | É por isso que precisamos de mais verba.
m: On the other hand, it takes more time. | Por outro lado, leva mais tempo.
m: The main problem is the lack of data. | O principal problema é a falta de dados.
t: Corrija | On the other side, it's cheaper. | On the other hand, it's cheaper.
t: Use "that's why" | People work during the day. They study at night. | People work during the day. That's why they study at night. ;; People work during the day, that's why they study at night.
t: Use "the main reason is that" | We need the course because students work. | The main reason is that students work. ;; The main reason we need the course is that students work.
x: É por isso que eu acredito na educação pública. | That's why I believe in public education.
x: Por um lado, é mais barato. | On the one hand, it's cheaper.
x: O principal problema é o tempo. | The main problem is time. ;; The main problem is the time.
lab: Defenda uma ideia em que você acredita: I believe … The main reason is that …
lab: Um argumento com dois lados: On the one hand, … On the other hand, …
`);

semanaTrilha(39, 4, 'A sua área', 'Falar de pesquisa e trabalho', `
intro: Para falar de pesquisa e trabalho: the study focuses on…, it shows that…, I'm interested in…, my main question is…
molde: My research | [focuses on / looks at] | [how / the way] | [women remember the dictatorship]
exemplo: My research focuses on how women remember the dictatorship. | Minha pesquisa se concentra em como as mulheres lembram da ditadura.
armadilha: "I'm interested on" (é "interested in") e "a research" (diga "a study" ou "my research").
f: I'm interested in the relationship between memory and the body. | Me interesso pela relação entre memória e corpo.
f: The interviews show that silence is also a kind of memory. | As entrevistas mostram que o silêncio também é um tipo de memória.
f: My main question is how these stories are passed on. | Minha pergunta principal é como essas histórias são transmitidas.
f: At work, I help write speeches and public materials. | No trabalho, ajudo a escrever discursos e materiais públicos.
m: My research looks at memory and aging. | Minha pesquisa olha para memória e envelhecimento.
m: I'm interested in oral history. | Me interesso por história oral.
m: The study focuses on five women. | O estudo se concentra em cinco mulheres.
t: Corrija | I'm interested on psychology. | I'm interested in psychology.
t: Corrija | I'm doing a research about memory. | I'm doing research on memory. ;; I'm doing research about memory. ;; I'm doing a study on memory.
t: Mostre o resultado | The interviews: silence is important. (show that) | The interviews show that silence is important.
x: Minha pesquisa é sobre memória. | My research is about memory. ;; My research is on memory.
x: Eu me interesso por história oral. | I'm interested in oral history.
x: O estudo mostra que o corpo lembra. | The study shows that the body remembers.
lab: Explique sua pesquisa em duas frases: My research focuses on … I'm interested in …
lab: Explique seu trabalho para alguém de fora: At work, I …
`);

semanaTrilha(40, 4, 'A sua trajetória', 'Síntese do ano', `
intro: Junte tudo para contar a sua história: passado (I studied…), o que vem fazendo (I've been…), hipóteses (If I could…) e planos (I'm going to…).
molde: I've been | [studying / working] | since | [2023], and next year I'm going to [...]
exemplo: I've been studying psychology since 2023, and next year I'm going to apply for a specialization. | Estudo psicologia desde 2023, e ano que vem vou me candidatar a uma especialização.
armadilha: Travar procurando a palavra perfeita: use a estrutura que você domina e siga em frente.
f: I studied history before I started psychology. | Estudei história antes de começar psicologia.
f: I've been working in public policy for a few years. | Trabalho com políticas públicas há alguns anos.
f: If I could go back, I'd start English much earlier. | Se pudesse voltar, começaria o inglês muito antes.
f: This year I learned to speak without translating everything. | Este ano aprendi a falar sem traduzir tudo.
m: I've changed a lot this year. | Mudei muito este ano.
m: Next year I'm going to study abroad for a month. | Ano que vem vou estudar fora por um mês.
m: Looking back, I'm proud of how far I've come. | Olhando para trás, tenho orgulho do quanto avancei.
t: Junte passado e presente | I started teaching in 2024. I still teach. | I've been teaching since 2024.
t: Plano | Next year: apply for a specialization. | Next year I'm going to apply for a specialization.
t: Hipótese | I can go back. I'd study more. (if) | If I could go back, I'd study more. ;; If I could go back, I would study more.
x: Tenho orgulho do quanto avancei. | I'm proud of how far I've come.
x: Este ano aprendi muito. | This year I learned a lot. ;; I've learned a lot this year. ;; I learned a lot this year.
x: Ano que vem vou fazer um curso fora. | Next year I'm going to take a course abroad. ;; Next year I'm going to do a course abroad.
lab: Conte sua trajetória em quatro frases: I studied … I've been … If I could … Next year I'm going to …
lab: Apresente-se numa conferência: Hi, I'm … I've been … My research …
`);

/* Marcos: gravações de 1 minuto para comparar a sua fala ao longo do ano (na sexta da semana). */
const TRILHA_MARCOS = {
  1: 'Marco zero: grave 1 minuto falando de você e da sua rotina, do jeito que sair. Não apague: é com ela que você vai comparar as próximas.',
  10: 'Fim da fase 1: grave 1 minuto contando o que fez ontem e o que precisa fazer amanhã. Ouça a gravação do marco zero logo depois.',
  20: 'Fim da fase 2: grave 1 minuto dando sua opinião sobre algo que leu ou assistiu, concordando e discordando de alguém.',
  30: 'Fim da fase 3: grave 1 minuto sobre o que você faria se tivesse um ano livre e o que alguém te disse que marcou você.',
  40: 'Fim do ano: grave 2 minutos apresentando sua trajetória e sua pesquisa. Depois ouça as cinco gravações em ordem.'
};
TRILHA_CONTEUDO.forEach(w => { if (TRILHA_MARCOS[w.n]) w.marco = TRILHA_MARCOS[w.n]; });

/* ============================ TRILHA COMPLETA ============================
   Depois de cada 5 semanas entra uma semana de revisão, montada com itens das 5 anteriores. */
const TRILHA_INGLES = (() => {
  const out = [];
  TRILHA_CONTEUDO.forEach((w, i) => {
    out.push({ ...w, kind: 'conteudo' });
    if ((i + 1) % 5 === 0) {
      const bloco = TRILHA_CONTEUDO.slice(i - 4, i + 1);
      out.push({
        kind: 'revisao', n: null, fase: w.fase,
        tema: `Revisão: semanas ${bloco[0].n} a ${w.n}`,
        estrutura: bloco.map(b => b.estrutura).join(' • '),
        intro: 'Semana de revisão: um item de cada uma das últimas cinco semanas, misturados. É aqui que a estrutura sai sem pensar. Se travar em algum, volte àquela semana pela lista da trilha.',
        molde: null, exemplo: null, marco: '',
        armadilha: 'Erros que voltarem nesta semana vão para o Caderno de Erros e entram na revisão espaçada.',
        frases: bloco.map(b => b.frases[0]),
        montar: bloco.map(b => b.montar[0]),
        transformar: bloco.map(b => b.transformar[1]),
        traduzir: bloco.map(b => b.traduzir[2]),
        lab: ['Escreva um parágrafo curto usando três estruturas destas semanas.', 'Conte algo do seu mês em voz alta e depois escreva as duas melhores frases.']
      });
    }
  });
  return out;
})();
