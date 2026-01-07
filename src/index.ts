import { Hono } from 'hono';

const app = new Hono<{ Bindings: CloudflareBindings }>();

const chunks = [
  'Informações de contato: Linkedin: linkedin.com/in/lukas-campos, GitHub: github.com/lukascampos, Email: lukasgomes.campos@gmail.com, Telefone: (12) 99672-6797',
  'Sobre mim: Desenvolvedor Backend com sólida experiência em Node.js, TypeScript e NestJS, garantindo código escalável e manutenível com Clean Architecture, SOLID e testes automatizados. Tenho expertise Docker e PostgreSQL, além de conhecimento em CI/CD. Minha missão é criar soluções tecnológicas que impactam positivamente a sociedade.',
  'Soft Skills: Comunicação Efetiva, Resolução de Problemas, Trabalho em Equipe, Tomada de Decisão, Autogestão, Adaptabilidade, Pensamento Crítico, Mentoria.',
  'Metodologias e Práticas: Scrum, Kanban, Metodologias Ágeis, Clean Architecture, SOLID, DDD, TDD, CI/CD.',
  'Idiomas: inglês avançado.',
  'Experiência de trabalho: Desenvolvedor Backend e Técnico de informática na Secretaria Municipal de Saúde de Ubatuba (Maio de 2022 – Presente). Principal desenvolvedor de um sistema de gestão da fila de consultas especializadas com Node.js, TypeScript, NestJS e PostgreSQL, aplicando Clean Architecture e SOLID. Estruturei testes unitários, de integração e E2E. Utilizei Docker para conteinerização.',
  'Outras atribuições na Secretaria de Saúde de Ubatuba: Geração de relatórios com SQL em banco de dados PostgreSQL (e-SUS APS). Manutenção e suporte de servidores, redes e infraestrutura de TI. Implantação e suporte a sistemas de gestão em saúde. Liderança na implementação de um sistema digital para monitoramento remoto de pacientes com Covid-19, economizando cerca de 300.000 fichas impressas.',
  'Competências da experiência profissional: Node.js, TypeScript, JavaScript, Fastify, Nest.js, PostgreSQL, Prisma, Zod, Vitest, Postman, Docker, Linux, Git, GitHub, DDD, Clean Architecture, SOLID, testes automatizados, testes unitários, testes de integração, testes e2e, e-SUS APS, servidores, redes de computadores, infraestrutura, liderança técnica, metodologias ágeis.',
  'Formação acadêmica: Tecnologia em Análise e Desenvolvimento de Sistemas no Instituto Federal de São Paulo – Campus Caraguatatuba (Janeiro de 2023 – Dezembro de 2025).',
  'Projetos na faculdade: Desenvolvi e apliquei um curso sobre pensamento computacional para estudantes do ensino médio. Atuo como backend techlead em um projeto de plataforma web para artesãos com Nest.JS e PostgreSQL. Desenvolvi um artigo científico publicado em seminário de iniciação científica.',
  'Competências da formação acadêmica: Node.js, JavaScript, TypeScript, Java, C, MySQL, SCRUM, MVC, Nest.js, Next.js, React, HTML, CSS, inglês técnico, COBIT, ITIL, gerenciamento de riscos, API REST, usabilidade, redes de computadores, UML, Jest, testes automatizados, testes unitários, testes de integração, Tailwind, Python, Linux, Windows, segurança.',
  'Formação técnica: Curso de Ensino Médio Integrado à Habilitação Técnica em Informática na E.M. Tancredo de Almeida Neves (Janeiro de 2019 – Dezembro de 2021). Competências: PHP, MySQL, manutenção de computadores, HTML, CSS, JavaScript, lógica computacional, resolução de problemas.',
];

app.get('/', (c) => c.text('Hello Hono!'));

app.get('/seed', async (c) => {
  const ai = c.env.AI;
  const embeddings = await ai.run('@cf/baai/bge-m3', {
    text: chunks,
  });

  const vectors = embeddings.data.map((embedding: string, i: number) => ({
    id: `vec-${i}`,
    values: embedding,
    metadata: { text: chunks[i] },
  }));

  await c.env.VECTORIZE_INDEX.upsert(vectors);

  return c.json({ success: true, count: vectors.length });
});

app.post('/ai', async (c) => {
  const { question } = await c.req.json<{ question: string }>();
  const ai = c.env.AI;

  // 1. Criar embedding para a pergunta do usuário
  const queryEmbedding = await ai.run('@cf/baai/bge-m3', {
    text: [question],
  });

  // 2. Buscar vetores similares no Vectorize
  const similarVectors = await c.env.VECTORIZE_INDEX.query(
    queryEmbedding.data[0],
    { topK: 3, returnMetadata: true },
  );

  // 3. Montar o contexto aumentado com os textos dos vetores encontrados
  const retrievedContext = similarVectors.matches.map((match) => match.metadata?.text ?? '').join('\n\n');

  // 4. Chamar o modelo de chat com o contexto relevante
  const response = await ai.run('@cf/meta/llama-3-8b-instruct', {
    messages: [
      {
        role: 'system',
        content: `Sua tarefa é responder as perguntas do usuário como um assistente pessoal do Lukas. Responda de forma clara e amigável, como que está respondendo perguntas de uma entrevista de emprego. Responda APENAS com base no contexto. Contexto: ${retrievedContext}`,
      },
      { role: 'user', content: question },
    ],
  });

  return c.json({ response, retrievedContext });
});

export default app;
