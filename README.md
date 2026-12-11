OCVA

Sistema de gestão da Orquestra: agenda, ensaios, presenças, partituras e avisos em um só lugar

 

 

[![Angular](https://img.shields.io/badge/Angular-20-DD0031?logo=angular)](https://angular.dev/)
[![Ionic](https://img.shields.io/badge/Ionic-8-3880FF?logo=ionic&logoColor=white)](https://ionicframework.com/)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Notificações-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)

Vídeo de exposição: https://www.youtube.com/watch?v=8uXqJUd8bvY

Sobre

O OCVA é um sistema web (que também funciona no celular) feito para organizar a rotina de uma orquestra. Ele reúne em um só lugar a agenda de encontros e eventos, o registro de ensaios e presenças, as partituras e os avisos da coordenação.

Projeto desenvolvido como Trabalho de Conclusão de Curso do curso Técnico em Desenvolvimento de Sistemas do CEFET-MG – Campus Timóteo.

Problema que resolve  

• Avisos e horários espalhados em grupos de mensagem, que se perdem com facilidade.  
• Controle de presença feito em papel ou planilha, difícil de consultar depois.  
• Partituras guardadas em lugares diferentes, sem saber qual é de qual evento.  
• Dificuldade em saber quem vai participar de um ensaio, reunião ou apresentação.  

Diferenciais  

• Três tipos de usuário (Músico, Maestro e Diretoria), cada um com as suas permissões.  
• Enquetes de participação: o músico responde se vai ou não a cada encontro e evento.  
• Conversão automática: quando o horário passa, o encontro do tipo Ensaio vira um ensaio registrado, e o evento marcado vira um evento realizado.  
• Notificações no celular e no computador pelo Firebase, com lembretes 24 h e 2 h antes.  
• Calendário mensal com todos os compromissos da orquestra.  
• Painel de frequência para a diretoria acompanhar presenças e faltas.  
• Tema escuro e layout pensado para celular.  

Funcionalidades

Para Músicos  

Cadastro e conta  
• Cadastro com código de acesso fornecido pela diretoria.  
• Escolha de um ou mais instrumentos.  
• Edição dos próprios dados em Meus Dados.  

Agenda  
• Lista de encontros (ensaios, reuniões e outros tipos) e eventos marcados.  
• Resposta às enquetes: Vou ou Não vou.  
• Calendário mensal com tudo o que está marcado.  

Mural e notificações  
• Mural de avisos da coordenação.  
• Notificações quando há aviso novo, encontro ou evento novo, alterado ou desmarcado.  
• Lembretes automáticos 24 horas e 2 horas antes de cada compromisso.  

Partituras  
• Consulta e download das partituras, organizadas por evento.  

Para o Maestro  

• Marcar, editar e desmarcar encontros e eventos.  
• Registrar ensaios e ajustar presenças e faltas.  
• Publicar avisos no mural.  
• Enviar partituras.  
• Consultar o painel de frequência.  

Para a Diretoria  

Tudo o que o maestro faz e também:

• Gerenciar músicos (ativar, desativar e ver detalhes).  
• Gerenciar códigos de acesso para novos cadastros.  

Tecnologias

Front-end  

• [Angular](https://angular.dev/) 20: Framework da aplicação  
• [Ionic](https://ionicframework.com/) 8: Componentes visuais para web e celular  
• [TypeScript](https://www.typescriptlang.org/) 5.9: Linguagem do front-end  
• [Firebase (Cloud Messaging)](https://firebase.google.com/docs/cloud-messaging) 12: Recebimento das notificações  
• [Capacitor](https://capacitorjs.com/) 8: Base para gerar o app de celular  
• SCSS: Estilos e tema escuro  

Back-end  

• [Java](https://openjdk.org/) 21: Linguagem da API  
• [Spring Boot](https://spring.io/projects/spring-boot) 3.5: Framework da API REST  
• Spring Data JPA / Hibernate: Acesso ao banco de dados  
• [PostgreSQL](https://www.postgresql.org/) 16: Banco de dados  
• [JJWT](https://github.com/jwtk/jjwt) 0.12: Token de login (JWT)  
• Spring Security Crypto (BCrypt): Criptografia das senhas  
• [Firebase Admin](https://firebase.google.com/docs/admin/setup) 9.12: Envio das notificações  
• [Cloudinary](https://cloudinary.com/) 1.36: Armazenamento das partituras  
• [Springdoc OpenAPI (Swagger)](https://springdoc.org/) 2.8: Documentação da API  

Hospedagem e ferramentas  

• Render: hospedagem da API (deploy automático pelo GitHub, com Docker).  
• Git e GitHub: controle de versão.  
• VS Code e IntelliJ / Eclipse: editores.  
• Astah / PlantUML / dbdiagram.io: diagramas da documentação.  

Instalação

Pré-requisitos  

• [Node.js](https://nodejs.org/) 20 ou mais novo  
• [Ionic CLI](https://ionicframework.com/docs/intro/cli): `npm install -g @ionic/cli`  
• [Java 21](https://adoptium.net/) (só para rodar a API no computador)  
• [PostgreSQL](https://www.postgresql.org/download/) (só para rodar a API no computador)  

1. Clone os repositórios  

```bash
git clone https://github.com/matheuspretes/Projeto-OCVA.git
```

```bash
git clone https://github.com/matheuspretes/OCVA-API.git
```

2. Rode o front-end  

```bash
cd "Projeto-OCVA/OCVA Front-end"
```

```bash
npm install
```

```bash
ionic serve
```

O sistema abre em http://localhost:8100. Por padrão, ele usa a API publicada no Render (o endereço fica em `src/environments/environment.ts`).

3. (Opcional) Rode a API no computador  

Crie um banco vazio no PostgreSQL. As tabelas são criadas sozinhas quando a API inicia.

Configure estas variáveis de ambiente:

```env
DB_URL=jdbc:postgresql://localhost:5432/ocva
DB_USER=postgres
DB_PASSWORD=sua_senha
JWT_SECRET=uma_frase_secreta_bem_grande
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
FIREBASE_CREDENTIALS=conteúdo do JSON da conta de serviço do Firebase
```



Depois, dentro da pasta `OCVA-API`:

```bash
./mvnw spring-boot:run
```

A API sobe em http://localhost:8080. Para o front usar essa API local, troque `apiBaseUrl` em `src/environments/environment.ts` para `http://localhost:8080`.

Uso

Primeiro acesso  

Como Músico  
1. Peça um código de acesso para a diretoria.
2. Abra o sistema e clique em Cadastre-se.
3. Preencha seus dados, escolha seus instrumentos e informe o código.
4. Entre com seu login e senha.
5. Em Meus Dados, confira se as notificações estão ativas (se não estiverem, clique em Ativar notificações).

Como Maestro ou Diretoria  
1. Entre com a conta de maestro ou diretoria.
2. O menu mostra as opções extras: Músicos, Códigos de Acesso e Painel.

Funcionalidades principais  

Marcar um encontro (`/marcar-encontro`)  
1. Escolha o título, a data, a hora e o tipo (Ensaio, Reunião etc.).
2. Se o tipo for Ensaio, escolha o evento a que o ensaio pertence.
3. Salve. Todos recebem uma notificação.
4. Quando o horário passar, um encontro do tipo Ensaio vira um ensaio registrado.

Registrar presença (`/ensaios/:id`)  
1. Abra o ensaio na aba Ensaios.
2. Marque quem esteve presente e quem faltou.

Publicar um aviso (`/mural`)  
1. Abra o Mural e preencha o formulário Novo aviso.
2. Escreva o aviso e publique. Os músicos recebem uma notificação.

API

A API REST fica em um repositório separado: [OCVA-API](https://github.com/matheuspretes/OCVA-API).

• Endereço publicado: `https://ocva-api.onrender.com`  
• Documentação interativa (Swagger): `https://ocva-api.onrender.com/swagger-ui/index.html`  

• Músicos e login `/api/v1/musicos`  
• Códigos de acesso `/api/v1/codigos-acesso`  
• Encontros `/api/v1/encontros`  
• Eventos marcados `/api/v1/eventos-marcados`  
• Ensaios `/api/v1/ensaios`  
• Eventos realizados `/api/v1/eventos`  
• Avisos (mural) `/api/v1/avisos`  
• Notificações `/api/v1/notificacoes`  
• Partituras `/api/partituras`  

Autenticação  

O login é feito em `POST /api/v1/musicos/login`. A resposta traz um token JWT, que deve ser enviado nas próximas requisições:

```http
Authorization: Bearer SEU_TOKEN
```

Arquitetura

```
Projeto-OCVA/
└── OCVA Front-end/
    ├── src/
    │   ├── app/
    │   │   ├── components/      # Layout com o menu lateral
    │   │   ├── models/          # Tipos de dados (Músico, Encontro, Ensaio...)
    │   │   ├── pages/           # Telas do sistema
    │   │   │   ├── inicio/  login/  cadastro/  dados/
    │   │   │   ├── encontros/  marcar-encontro/  calendario/
    │   │   │   ├── ensaios/  ensaio-detalhe/  criar-ensaio/
    │   │   │   ├── eventos/  evento-detalhe/  criar-evento/  marcar-evento/
    │   │   │   ├── mural/  partituras/  painel/
    │   │   │   └── musicos/  musico-detalhe/  codigos-acesso/
    │   │   └── services/        # Comunicação com a API e notificações
    │   ├── environments/        # Endereço da API e configuração do Firebase
    │   ├── theme/               # Cores e tema
    │   └── firebase-messaging-sw.js  # Recebe notificações com o site fechado
    ├── angular.json
    └── package.json

OCVA-API/
└── src/main/java/br/cefetmg/ocva/
    ├── config/        # CORS, Cloudinary e Swagger
    ├── controller/    # Rotas da API
    ├── dto/           # Dados que entram e saem da API
    ├── model/         # Entidades (tabelas do banco)
    ├── repository/    # Consultas ao banco
    ├── seguranca/     # Login, token JWT e permissões
    └── service/       # Regras de negócio, notificações e lembretes
```

 Segurança

•  Senhas guardadas com BCrypt (nunca em texto puro).  
•  Login com token JWT enviado em todas as requisições.  
•  Permissões por tipo de usuário (Músico, Maestro, Diretoria) conferidas na API.  
•  Cadastro só com código de acesso válido.  
•  Músico desativado não consegue entrar.  
•  Chaves e senhas em variáveis de ambiente, fora do código.  
•  Limite de 20 MB para envio de arquivos.  

Build Mobile

O projeto já tem o Capacitor. Para gerar o app Android:

```bash
ionic build
```

```bash
npx cap add android
```

```bash
npx cap sync
```

```bash
npx cap open android
```

Contribuindo

Diretrizes  

1. Faça um fork do projeto
2. Crie uma branch para a sua mudança (`git checkout -b minha-mudanca`)
3. Faça o commit (`git commit -m "Descreve a mudança"`)
4. Envie a branch (`git push origin minha-mudanca`)
5. Abra um Pull Request

Reportar Bugs

Abra uma [Issue](https://github.com/matheuspretes/Projeto-OCVA/issues) contando:

• O que aconteceu  
• O que deveria acontecer  
• Os passos para repetir o problema  
• Um print da tela, se possível  

Autores

• Ariel Teixeira Chaves  
• Matheus Pretes Fidelis — [@matheuspretes](https://github.com/matheuspretes)  


