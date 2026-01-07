# Requisitos Funcionais - Backend Portfólio & Assistente IA

## 1. Módulo de Autenticação (Admin)
Responsável por garantir que apenas o administrador (você) possa gerenciar o conteúdo do site.

*   [ ] **RF01 - Login Administrativo:** O sistema deve permitir autenticação (via senha fixa, chave de API ou OAuth) para gerar um token de acesso (JWT).
*   [ ] **RF02 - Proteção de Rotas:** O sistema deve bloquear tentativas de escrita (POST, PUT, DELETE) em rotas protegidas caso o usuário não esteja autenticado.

## 2. Módulo de Gestão de Projetos (Portfólio)
Responsável pelo gerenciamento dos projetos exibidos no portfólio.

*   [ ] **RF03 - Listagem de Projetos:** O sistema deve fornecer um endpoint público para listar todos os projetos cadastrados (com paginação opcional).
*   [ ] **RF04 - Detalhes do Projeto:** O sistema deve permitir buscar os detalhes de um único projeto pelo ID ou Slug.
*   [ ] **RF05 - CRUD de Projetos:** O sistema deve permitir ao admin Criar, Editar e Excluir projetos.
    *   *Dados:* Título, Descrição Curta, Descrição Longa (Markdown/Rich Text), Tecnologias (tags), Link do Repositório, Link do Deploy, Data de realização, Imagens.
*   [ ] **RF06 - Upload de Imagens:** O sistema deve permitir o upload de imagens (capa e galeria) e retornar a URL pública (integração com Cloudflare R2).

## 3. Módulo de Gestão de Currículo (CV)
Responsável por gerenciar os dados estruturados do currículo e gerar versões para download.

*   [ ] **RF07 - CRUD de Seções do Currículo:** O sistema deve permitir gerenciar itens de:
    *   Experiência Profissional
    *   Formação Acadêmica
    *   Habilidades (Hard/Soft Skills)
    *   Idiomas
*   [ ] **RF08 - Obtenção de Dados do Currículo:** Endpoint público que retorna todo o currículo estruturado em JSON. Exemplo de estrutura: 
    ```json
    {
        "contactInfo": {
            "fullName": "",
            "email": "",
            "phone": "",
            "linkedinUrl": "",
            "githubUrl": "",
            "websiteUrl": ""
        },
        "summary": "", 
        "languages": [
            {
                "name": "",
                "proficiency": ""
            }
        ],
        "experience": [
            {
                "id": "",
                "company": "",
                "role": "",
                "startDate": "", // Formato ISO: "YYYY-MM-DD"
                "endDate": null, // null indica "Atualmente"
                "location": "",
                "description": "", // Texto principal das atribuições
                "projects": [
                    {
                        "name": "",
                        "description": "",
                        "relatedUrl": "" // Opcional
                    }
                ],
                "skills": [
                    "" 
                ]
            }
        ],
        "education": [
            {
                "id": "",
                "institution": "",
                "degree": "", 
                "startDate": "",
                "endDate": null,
                "description": "",
                "projects": [
                    {
                        "name": "",
                        "description": ""
                    }
                ],
                "skills": [
                    "" 
                ]
            }
        ],
        "softSkills": [
            "" 
        ]
    }
    ```

*   [ ] **RF09 - Geração de PDF:** O sistema deve possuir um endpoint que utiliza os dados estruturados para gerar um arquivo PDF formatado profissionalmente para download.

## 4. Módulo Assistente IA (RAG)
Responsável pela inteligência do chat, integrando os dados do portfólio e currículo.

*   [ ] **RF10 - Sincronização Automática:** Ao atualizar o currículo ou adicionar projetos (Módulos 2 e 3), o sistema deve atualizar automaticamente os vetores no banco vetorial (Vectorize).

## 5. Módulo de Contato
Responsável pela comunicação entre visitantes e o administrador.

*   [ ] **RF11 - Envio de Email:** O sistema deve receber dados de um formulário (Nome, Email, Assunto, Mensagem) e disparar um email para o administrador.
*   [ ] **RF12 - Validação Anti-Spam:** O sistema deve validar tokens de Captcha (ex: Cloudflare Turnstile) antes do envio.
*   [ ] **RF13 - Rate Limiting:** O sistema deve limitar o número de emails que um mesmo IP pode enviar por período de tempo.

---

## Resumo da Arquitetura de Dados Sugerida (Cloudflare)

1.  **Cloudflare D1 (SQL):** Armazenamento de dados estruturados (Projetos, Experiências, Usuário Admin).
2.  **Cloudflare R2 (Storage):** Armazenamento de arquivos estáticos (Imagens dos projetos, PDFs gerados).
3.  **Cloudflare Vectorize:** Banco de dados vetorial para busca semântica da IA.
4.  **Cloudflare KV:** Cache de respostas e armazenamento de sessões de chat (histórico temporário).