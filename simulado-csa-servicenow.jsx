import { useState, useEffect, useCallback, useRef } from "react";

const DOMAINS = [
  { id: 1, name: "Visão geral da plataforma e navegação", weight: 7, count: 5 },
  { id: 2, name: "Configuração de instância", weight: 10, count: 8 },
  { id: 3, name: "Configuração de aplicativos colaborativo", weight: 20, count: 15 },
  { id: 4, name: "Autoatendimento e automação", weight: 20, count: 15 },
  { id: 5, name: "Gerenciamento de banco de dados e segurança da plataforma", weight: 30, count: 22 },
  { id: 6, name: "Migração e integração da plataforma", weight: 13, count: 10 },
];

const QUESTIONS_DB = [
  // ===== DOMAIN 1: Visão geral da plataforma e navegação (7%) =====
  {d:1, q:"Qual é o propósito principal do Application Navigator no ServiceNow?", o:["Gerenciar usuários do sistema","Navegar entre módulos e aplicações","Configurar regras de negócio","Criar relatórios personalizados"], a:1, e:"O Application Navigator (menu lateral esquerdo) permite aos usuários localizar e acessar rapidamente módulos e aplicações dentro da plataforma ServiceNow."},
  {d:1, q:"O que é uma instância no contexto do ServiceNow?", o:["Um servidor físico dedicado","Uma implementação única da plataforma ServiceNow com URL própria","Uma cópia de segurança do banco de dados","Um módulo de aplicação específico"], a:1, e:"Uma instância é uma implementação individual da plataforma ServiceNow, acessível via URL única (ex: empresa.service-now.com), contendo dados, configurações e customizações próprias."},
  {d:1, q:"Qual componente da interface permite ao usuário personalizar o layout da página inicial?", o:["Content Frame","Homepage Admin","Banner Frame","Service Portal"], a:1, e:"O recurso de Homepage permite que administradores e usuários personalizem o layout da página inicial com diferentes widgets e conteúdos."},
  {d:1, q:"O que é o 'Global Search' no ServiceNow?", o:["Um mecanismo de busca que pesquisa em todas as tabelas da instância","Uma ferramenta de busca limitada a incidentes","Um plugin de terceiros","Uma funcionalidade exclusiva do ITSM"], a:0, e:"O Global Search permite pesquisar registros em múltiplas tabelas simultaneamente, facilitando a localização rápida de informações em toda a instância."},
  {d:1, q:"Qual é a função do 'Connect Chat' no ServiceNow?", o:["Integrar com ferramentas externas de chat","Permitir comunicação em tempo real entre usuários da plataforma","Configurar chatbots automatizados","Gerenciar filas de atendimento"], a:1, e:"O Connect Chat é uma ferramenta nativa que permite comunicação em tempo real entre usuários dentro da plataforma ServiceNow."},
  {d:1, q:"Qual recurso permite aos usuários favoritar módulos para acesso rápido?", o:["Quick Links","Star Favorites","Favorites","Pinned Modules"], a:2, e:"O recurso Favorites permite que usuários marquem módulos frequentemente usados para acesso rápido através do Application Navigator."},
  {d:1, q:"O que acontece quando você clica no ícone de 'lupa' na barra superior do ServiceNow?", o:["Abre o filtro de lista","Ativa o Global Search","Abre as configurações do sistema","Mostra notificações pendentes"], a:1, e:"O ícone de lupa na barra superior ativa o Global Search, permitindo buscar registros em toda a instância."},
  {d:1, q:"Qual é o papel do 'Banner Frame' na interface do ServiceNow?", o:["Exibir propagandas do sistema","Conter elementos de navegação global como logo, busca e perfil","Mostrar alertas de sistema","Gerenciar temas visuais"], a:1, e:"O Banner Frame é a área superior da interface que contém elementos globais de navegação como logo da empresa, barra de busca, ícone de perfil e configurações."},
  {d:1, q:"O que é a 'List View' no ServiceNow?", o:["Uma visualização em formato de calendário","Uma exibição tabular de registros de uma tabela","Um dashboard personalizado","Uma view de workflow"], a:1, e:"A List View exibe registros de uma tabela em formato tabular, permitindo filtrar, ordenar e realizar ações em massa nos registros."},
  {d:1, q:"Qual funcionalidade permite ao usuário alternar entre diferentes 'Update Sets'?", o:["System Settings","Update Set Picker no Banner Frame","Application Navigator","System Properties"], a:1, e:"O Update Set Picker, localizado no Banner Frame, permite alternar rapidamente entre diferentes Update Sets para controlar em qual conjunto as mudanças serão registradas."},
  {d:1, q:"O que é o 'Next Experience UI' (Polaris)?", o:["Um plugin de terceiros para melhorar a interface","A interface de usuário moderna e redesenhada do ServiceNow","Uma ferramenta de automação","Um módulo de relatórios avançados"], a:1, e:"O Next Experience UI (codinome Polaris) é a interface moderna do ServiceNow, introduzida para oferecer uma experiência mais intuitiva, com componentes UI atualizados e melhor usabilidade."},
  {d:1, q:"Qual é a diferença entre 'Form View' e 'List View'?", o:["Form View mostra um registro individual, List View mostra múltiplos registros","Form View é para administradores, List View para usuários finais","Não há diferença, são sinônimos","Form View é read-only, List View permite edição"], a:0, e:"Form View exibe os detalhes de um único registro para visualização/edição, enquanto List View exibe múltiplos registros de uma tabela em formato tabular."},

  // ===== DOMAIN 2: Configuração de instância (10%) =====
  {d:2, q:"Qual módulo é usado para personalizar a aparência visual da instância ServiceNow?", o:["System UI > Themes","System Properties > CSS","System Configuration > Branding","System Properties > Basic Configuration UI16"], a:3, e:"System Properties > Basic Configuration UI16 permite personalizar elementos visuais como banner, cores, logo e texto do banner da instância."},
  {d:2, q:"O que são 'System Properties' no ServiceNow?", o:["Propriedades de hardware do servidor","Configurações que controlam o comportamento do sistema","Plugins instalados na instância","Regras de acesso ao sistema"], a:1, e:"System Properties são configurações de nível de sistema que controlam diversos comportamentos e funcionalidades da plataforma ServiceNow."},
  {d:2, q:"Qual é a finalidade dos 'Update Sets' no ServiceNow?", o:["Atualizar a versão da instância","Agrupar e transportar customizações entre instâncias","Fazer backup automático do banco de dados","Sincronizar usuários com o Active Directory"], a:1, e:"Update Sets agrupam customizações e configurações feitas em uma instância, permitindo transportá-las para outras instâncias (ex: de desenvolvimento para produção)."},
  {d:2, q:"O que é um 'Application Scope' no ServiceNow?", o:["O escopo de permissões de um usuário","Um namespace lógico que protege artefatos de aplicação","A região geográfica do data center","O tamanho máximo de armazenamento"], a:1, e:"Application Scope é um namespace lógico que isola e protege os artefatos (tabelas, scripts, etc.) de uma aplicação, evitando conflitos com outras aplicações."},
  {d:2, q:"Quais são os tipos de Update Sets disponíveis?", o:["Local e Remoto","Default e Custom","Completo e Parcial","Automático e Manual"], a:0, e:"Existem Update Sets Locais (criados na própria instância) e Remotos (recebidos de outra instância para aplicação)."},
  {d:2, q:"O que acontece ao 'Completar' um Update Set?", o:["Ele é excluído permanentemente","Ele é fechado e novas mudanças não são adicionadas a ele","Ele é automaticamente publicado em produção","Todas as mudanças são revertidas"], a:1, e:"Ao completar um Update Set, ele é fechado e nenhuma nova customização será adicionada a ele. Ele fica pronto para ser transportado para outra instância."},
  {d:2, q:"Qual módulo permite gerenciar plugins na instância ServiceNow?", o:["System Applications > All Available Applications","System Definition > Plugins","System Configuration > Plugins","System Update > Plugin Manager"], a:1, e:"O módulo System Definition > Plugins permite ativar, desativar e gerenciar plugins disponíveis na instância."},
  {d:2, q:"O que é o 'Default Update Set'?", o:["O Update Set usado para mudanças de emergência","O Update Set padrão que captura todas as mudanças quando nenhum outro está selecionado","O primeiro Update Set criado na instância","Um Update Set que não pode ser transportado"], a:1, e:"O Default Update Set é o conjunto padrão que captura customizações quando nenhum Update Set específico está selecionado. Não é recomendado usá-lo para customizações de transporte."},
  {d:2, q:"Como transportar um Update Set de uma instância para outra?", o:["Via email automático","Exportando como XML e importando na instância destino","Copiando arquivos do servidor","Usando o módulo de replicação de banco"], a:1, e:"Update Sets podem ser transportados exportando-os como arquivos XML da instância origem e importando na instância destino, ou via conexão direta entre instâncias."},
  {d:2, q:"O que é um 'Collision' ao aplicar um Update Set remoto?", o:["Um erro de rede durante o transporte","Um conflito quando a customização já existe na instância destino","Um problema de permissão","Um limite de armazenamento atingido"], a:1, e:"Uma Collision ocorre quando um registro no Update Set remoto já existe na instância destino com versão diferente, exigindo resolução manual do conflito."},
  {d:2, q:"Qual é a ordem correta das instâncias no pipeline de deploy?", o:["Produção > Teste > Desenvolvimento","Desenvolvimento > Teste > Produção","Teste > Desenvolvimento > Produção","Desenvolvimento > Produção > Teste"], a:1, e:"O pipeline correto é Desenvolvimento → Teste → Produção, garantindo que mudanças sejam validadas antes de chegar ao ambiente produtivo."},
  {d:2, q:"O que o módulo 'System Diagnostics' permite fazer?", o:["Diagnosticar problemas de hardware","Verificar o status e saúde do sistema, incluindo logs e estatísticas","Configurar backups automáticos","Gerenciar licenças de software"], a:1, e:"System Diagnostics fornece ferramentas para verificar a saúde do sistema, incluindo logs de transações, estatísticas de performance e informações de debug."},
  {d:2, q:"Qual é a funcionalidade do 'Guided Setup' no ServiceNow?", o:["Um assistente para instalar plugins","Um processo guiado para configuração inicial de aplicações e funcionalidades","Uma ferramenta de treinamento de usuários","Um wizard para criar relatórios"], a:1, e:"O Guided Setup é um processo passo-a-passo que orienta administradores na configuração inicial de aplicações e funcionalidades da plataforma."},

  // ===== DOMAIN 3: Configuração de aplicativos colaborativo (20%) =====
  {d:3, q:"Qual aplicação do ServiceNow é usada para gerenciar incidentes de TI?", o:["Problem Management","Incident Management","Change Management","Service Catalog"], a:1, e:"O Incident Management é a aplicação ITSM responsável por gerenciar o ciclo de vida de incidentes, desde o registro até a resolução."},
  {d:3, q:"O que é um 'Task' no ServiceNow?", o:["Um relatório pendente","Um registro base que representa um trabalho a ser realizado","Uma notificação de sistema","Um tipo de campo de formulário"], a:1, e:"Task é uma tabela base (task) que representa trabalho a ser realizado. Incidentes, problemas, mudanças e requisições são extensões da tabela Task."},
  {d:3, q:"Qual é a diferença entre um Incidente e um Problema no ITSM?", o:["São a mesma coisa com nomes diferentes","Incidente é uma interrupção não planejada; Problema é a causa raiz de um ou mais incidentes","Incidente é para TI; Problema é para negócios","Incidente é urgente; Problema não é urgente"], a:1, e:"Um Incidente é uma interrupção não planejada de um serviço de TI, enquanto um Problema é a causa raiz subjacente que pode gerar um ou mais incidentes."},
  {d:3, q:"O que é o 'Assignment Group' em um registro de tarefa?", o:["O grupo de usuários que pode visualizar a tarefa","O grupo responsável por resolver a tarefa","O grupo que aprova a tarefa","O grupo que criou a tarefa"], a:1, e:"O Assignment Group é o grupo de trabalho responsável por resolver/completar a tarefa atribuída."},
  {d:3, q:"Qual módulo gerencia o processo de Change Management?", o:["Change > All","Change > Create New","Change Management > Change Requests","Change > Open"], a:2, e:"O módulo Change Management > Change Requests permite visualizar e gerenciar todas as requisições de mudança no ambiente."},
  {d:3, q:"O que é um 'Knowledge Base' no ServiceNow?", o:["Um banco de dados técnico","Um repositório organizado de artigos informativos para autoatendimento","Uma ferramenta de treinamento online","Um sistema de FAQ estático"], a:1, e:"A Knowledge Base é um repositório estruturado de artigos que fornece informações e soluções, promovendo o autoatendimento e reduzindo o volume de chamados."},
  {d:3, q:"Qual é o propósito do 'Visual Task Board' (VTB)?", o:["Criar diagramas de fluxo","Gerenciar tarefas visualmente em formato de quadro Kanban","Desenhar mapas de processo","Monitorar SLAs visualmente"], a:1, e:"O Visual Task Board apresenta tarefas em formato Kanban, permitindo arrastar e soltar cards entre lanes para gerenciamento visual do trabalho."},
  {d:3, q:"O que define a 'Priority' de um incidente?", o:["Apenas o impacto do incidente","Apenas a urgência do incidente","A combinação de Impacto e Urgência","A decisão do gerente de TI"], a:2, e:"A Priority é calculada automaticamente com base na combinação de Impact (quantos usuários afetados) e Urgency (quão rápido precisa ser resolvido)."},
  {d:3, q:"O que é um 'SLA' (Service Level Agreement) no ServiceNow?", o:["Um contrato de licenciamento de software","Um acordo que define metas de tempo para resolução de tarefas","Uma política de segurança","Um tipo de relatório de performance"], a:1, e:"SLA é um acordo que define metas de tempo para atividades como resposta e resolução de incidentes, garantindo níveis de serviço comprometidos."},
  {d:3, q:"Quais são os tipos de Change Request no ServiceNow?", o:["Normal, Emergency e Standard","Alta, Média e Baixa","Interna e Externa","Planejada e Não-planejada"], a:0, e:"Os três tipos de Change Request são: Normal (requer aprovação completa), Emergency (urgente, com aprovação acelerada) e Standard (pré-aprovada, de baixo risco)."},
  {d:3, q:"O que é um 'Configuration Item' (CI)?", o:["Um item configurável da interface","Um componente de infraestrutura ou serviço registrado no CMDB","Um campo personalizado em um formulário","Uma configuração de sistema"], a:1, e:"Um Configuration Item (CI) é qualquer componente (servidor, aplicação, roteador, etc.) que precisa ser gerenciado e está registrado no CMDB."},
  {d:3, q:"Qual é a função do módulo 'Service Catalog'?", o:["Catalogar serviços de terceiros","Oferecer um portal de autoatendimento com itens e serviços para solicitação","Gerenciar contratos de fornecedores","Listar assets de hardware"], a:1, e:"O Service Catalog oferece um portal onde usuários podem solicitar serviços e itens (como acesso a software, equipamentos, etc.) de forma padronizada."},
  {d:3, q:"O que é o 'CMDB' no ServiceNow?", o:["Central Management Database","Configuration Management Database","Change Management Data Backup","Customer Management Database"], a:1, e:"CMDB (Configuration Management Database) é o banco de dados que armazena informações sobre Configuration Items (CIs) e seus relacionamentos."},
  {d:3, q:"Qual é a diferença entre 'Requested Item' e 'Catalog Task'?", o:["São sinônimos","Requested Item é o pedido completo; Catalog Task é uma tarefa individual dentro do pedido","Requested Item é para hardware; Catalog Task é para software","Requested Item é automático; Catalog Task é manual"], a:1, e:"O Requested Item (RITM) representa o pedido completo de um item do catálogo, enquanto Catalog Tasks são as tarefas individuais necessárias para cumprir esse pedido."},
  {d:3, q:"O que são 'Approval Rules' no contexto de Change Management?", o:["Regras para aprovação automática de mudanças standard","Regras que definem quem deve aprovar uma Change Request e em que condições","Regras para rejeição automática de mudanças","Regras de escalonamento de mudanças"], a:1, e:"Approval Rules definem automaticamente quem precisa aprovar uma Change Request com base em critérios como tipo, risco, categoria e impacto da mudança."},
  {d:3, q:"O que é 'Major Incident Management'?", o:["Gerenciamento de incidentes com prioridade baixa","Um processo acelerado para incidentes de alto impacto que requerem coordenação especial","Gerenciamento de incidentes antigos","Processo de escalação para o CEO"], a:1, e:"Major Incident Management é um processo específico para incidentes de alto impacto que requerem comunicação ampla, coordenação de equipes e resolução acelerada."},
  {d:3, q:"O que é um 'Problem Task'?", o:["A mesma coisa que um Problem Record","Uma tarefa subordinada a um Problem Record para investigação da causa raiz","Um incidente reaberto","Uma tarefa de manutenção preventiva"], a:1, e:"Problem Task é uma tarefa filha criada dentro de um Problem Record, usada para delegar atividades específicas de investigação e resolução da causa raiz."},
  {d:3, q:"Como funciona o 'Known Error Database' (KEDB)?", o:["Armazena erros de código da plataforma","Registra problemas conhecidos com workarounds documentados","Lista erros comuns de usuários","Armazena logs de erro do sistema"], a:1, e:"O KEDB é um repositório de Known Errors — problemas cuja causa raiz foi identificada e que possuem workarounds documentados, ajudando na resolução mais rápida de incidentes."},
  {d:3, q:"Qual é o conceito de 'Service Level Management' no ServiceNow?", o:["Gerenciar níveis de acesso ao sistema","Definir, monitorar e reportar metas de nível de serviço para garantir a qualidade","Gerenciar escalações de incidentes","Configurar prioridades de atendimento"], a:1, e:"Service Level Management envolve definir SLAs, monitorar seu cumprimento e gerar relatórios para garantir que os serviços atendam às metas acordadas."},
  {d:3, q:"O que são 'Inactivity Monitors' em SLAs?", o:["Monitores que detectam falhas de hardware","Temporizadores que pausam o SLA quando o registro fica inativo (ex: aguardando resposta do usuário)","Alertas de inatividade de login","Monitores de sessão expirada"], a:1, e:"Inactivity Monitors pausam a contagem do SLA quando um registro entra em estado de espera, como quando está aguardando informações do solicitante."},
  {d:3, q:"O que é 'Release Management' no ServiceNow?", o:["Gerenciar liberação de licenças","Planejar, construir, testar e implantar releases de serviços de TI","Gerenciar versões da plataforma ServiceNow","Controlar releases de patches de segurança"], a:1, e:"Release Management é o processo de planejar, construir, testar e implantar releases que entregam novas funcionalidades ou mudanças nos serviços de TI."},
  {d:3, q:"O que é a 'Task SLA' no ServiceNow?", o:["Um relatório de SLA por tarefa","O registro que acompanha o progresso de um SLA específico associado a uma tarefa","Uma meta global de SLA","Um tipo de notificação de SLA"], a:1, e:"Task SLA é o registro individual que rastreia o progresso de um SLA específico aplicado a uma tarefa, incluindo tempo gasto, tempo restante e status."},
  {d:3, q:"O que é 'Assignment Lookup Rules'?", o:["Regras para pesquisar usuários","Regras que determinam automaticamente o grupo e técnico responsável por uma tarefa","Regras de validação de formulário","Regras de notificação por email"], a:1, e:"Assignment Lookup Rules permitem automatizar a atribuição de tarefas ao grupo e técnico corretos com base em critérios como categoria, localização e CI."},

  // ===== DOMAIN 4: Autoatendimento e Automação (20%) =====
  {d:4, q:"O que é o 'Service Portal' no ServiceNow?", o:["Um portal para técnicos de TI","Uma interface de autoatendimento voltada para usuários finais","Um painel administrativo","Uma ferramenta de desenvolvimento"], a:1, e:"O Service Portal é uma interface web moderna e amigável voltada para usuários finais, oferecendo acesso ao catálogo de serviços, knowledge base e acompanhamento de solicitações."},
  {d:4, q:"O que são 'Notifications' no ServiceNow?", o:["Pop-ups no navegador","Comunicações automatizadas (email, SMS) disparadas por eventos do sistema","Mensagens internas entre técnicos","Alertas de segurança"], a:1, e:"Notifications são comunicações automatizadas, geralmente por email, disparadas por eventos específicos (como criação ou atualização de registros) configuradas no sistema."},
  {d:4, q:"Qual é a finalidade de um 'Flow' no Flow Designer?", o:["Desenhar diagramas de processo","Automatizar processos de negócio sem código","Criar fluxos de navegação na interface","Gerenciar fluxos de dados entre tabelas"], a:1, e:"O Flow Designer permite criar automações de processos de negócio usando uma interface visual no-code/low-code, com triggers, ações e condições."},
  {d:4, q:"O que é um 'Business Rule' no ServiceNow?", o:["Uma regra de negócio documentada em knowledge article","Um script server-side que executa quando um registro é exibido, inserido, atualizado ou deletado","Uma regra de validação client-side","Uma política de aprovação"], a:1, e:"Business Rule é um script que executa no servidor quando operações de banco de dados (insert, update, delete, query) ocorrem em uma tabela específica."},
  {d:4, q:"Qual é a diferença entre 'Before' e 'After' Business Rules?", o:["Before executa mais rápido que After","Before executa antes de salvar no BD e pode alterar dados; After executa depois","Before é para leitura; After para escrita","Não há diferença funcional"], a:1, e:"Before Business Rules executam antes da operação no banco de dados (podem modificar o registro antes de salvar), enquanto After executam após a operação ser concluída."},
  {d:4, q:"O que é um 'Client Script' no ServiceNow?", o:["Um script que roda no servidor","Um script JavaScript que executa no navegador do usuário para manipular formulários","Um script de migração de dados","Um script de integração com APIs"], a:1, e:"Client Scripts são scripts JavaScript que executam no navegador do usuário, permitindo manipular formulários (validar campos, ocultar seções, definir valores, etc.)."},
  {d:4, q:"Quais são os tipos de Client Script disponíveis?", o:["onLoad, onChange, onSubmit, onCellEdit","onCreate, onUpdate, onDelete","onOpen, onClose, onRefresh","onDisplay, onBefore, onAfter"], a:0, e:"Os tipos de Client Script são: onLoad (ao carregar formulário), onChange (ao alterar campo), onSubmit (ao submeter formulário) e onCellEdit (ao editar célula em lista)."},
  {d:4, q:"O que é um 'UI Policy' no ServiceNow?", o:["Uma política de interface para mobile","Uma regra que altera dinamicamente o comportamento de campos no formulário sem código","Uma configuração de tema visual","Uma política de acesso à UI"], a:1, e:"UI Policy permite definir condições que alteram dinamicamente a visibilidade, obrigatoriedade e somente-leitura de campos em formulários, sem necessidade de scripting."},
  {d:4, q:"O que são 'Scheduled Jobs' no ServiceNow?", o:["Trabalhos agendados que executam scripts ou fluxos em horários programados","Jobs de manutenção de hardware","Tarefas agendadas para técnicos","Rotinas de backup de dados"], a:0, e:"Scheduled Jobs são rotinas automatizadas que executam scripts, flows ou outras ações em horários programados (diariamente, semanalmente, etc.)."},
  {d:4, q:"O que é o 'Catalog Item' e como é diferente de um 'Record Producer'?", o:["São a mesma coisa","Catalog Item oferece serviços/produtos; Record Producer cria registros em tabelas específicas","Catalog Item é para TI; Record Producer para RH","Catalog Item é automático; Record Producer é manual"], a:1, e:"Catalog Item é um item do catálogo para solicitar serviços/produtos, enquanto Record Producer é um tipo especial que cria registros diretamente em tabelas do sistema."},
  {d:4, q:"Qual é a função de um 'Workflow' no ServiceNow?", o:["Desenhar diagramas de fluxo estáticos","Automatizar processos multi-etapa com atividades e transições","Criar relatórios de fluxo de trabalho","Gerenciar fluxos de aprovação apenas"], a:1, e:"Workflows automatizam processos multi-etapa, definindo sequências de atividades (aprovações, notificações, tarefas, scripts) com transições condicionais."},
  {d:4, q:"O que é 'Event Management' no contexto de notificações?", o:["Gerenciamento de eventos corporativos","Um sistema onde eventos do sistema disparam ações como notificações","Monitoramento de eventos de segurança","Gerenciamento de eventos de calendário"], a:1, e:"Events são registros gerados por ações do sistema que podem disparar notificações, scripts e outras ações automatizadas quando processados pelo Event Manager."},
  {d:4, q:"Qual é a diferença entre Flow Designer e Workflow Editor?", o:["São ferramentas idênticas","Flow Designer é a ferramenta moderna e recomendada; Workflow Editor é legado","Workflow Editor é mais poderoso que Flow Designer","Flow Designer é para administradores; Workflow Editor para desenvolvedores"], a:1, e:"O Flow Designer é a ferramenta moderna e recomendada pela ServiceNow para automação, enquanto o Workflow Editor é a ferramenta legada, ainda suportada mas não recomendada para novos desenvolvimentos."},
  {d:4, q:"O que é um 'Trigger' no Flow Designer?", o:["Um botão de interface","O evento que inicia a execução de um Flow","Um campo obrigatório","Uma ação final do flow"], a:1, e:"Um Trigger é a condição ou evento que inicia a execução de um Flow, como a criação de um registro, atualização de campo ou evento agendado."},
  {d:4, q:"O que é uma 'Data Policy' no ServiceNow?", o:["Uma política de backup de dados","Regras que garantem qualidade e consistência de dados independente do ponto de entrada","Uma política de retenção de dados","Regras de migração de dados"], a:1, e:"Data Policies aplicam regras de qualidade de dados (obrigatoriedade e somente-leitura) que são válidas independentemente de como o dado é inserido (formulário, importação, web service)."},
  {d:4, q:"O que são 'Approval Rules' e como funcionam?", o:["Regras manuais definidas por gerentes","Configurações automáticas que determinam quem deve aprovar e em que condições","Regras de acesso ao sistema","Configurações de SLA de aprovação"], a:1, e:"Approval Rules são configurações que automaticamente geram registros de aprovação baseados em condições definidas, determinando quem precisa aprovar e quando."},
  {d:4, q:"Qual recurso permite criar formulários personalizados para o Service Catalog?", o:["Form Designer","Variable Sets e Catalog Variables","UI Builder","Page Designer"], a:1, e:"Variable Sets e Catalog Variables permitem criar campos personalizados e agrupamentos de campos para formulários de itens do Service Catalog."},
  {d:4, q:"O que é o 'IntegrationHub' no ServiceNow?", o:["Um hub de conexão de rede","Uma extensão do Flow Designer para integrar com sistemas externos via spokes","Um módulo de VPN","Uma ferramenta de monitoramento"], a:1, e:"O IntegrationHub é uma extensão do Flow Designer que permite integrar o ServiceNow com sistemas externos usando Spokes (conectores pré-construídos ou customizados)."},
  {d:4, q:"O que é 'Process Automation Designer' (PAD)?", o:["Um editor de diagramas","Uma ferramenta para orquestrar processos complexos cross-departamentais","Um desenhador de relatórios","Um configurador de workflows legados"], a:1, e:"O Process Automation Designer permite criar e gerenciar processos complexos que envolvem múltiplos departamentos, combinando playbooks com fluxos automatizados."},
  {d:4, q:"Como funciona a 'Email Notification' no ServiceNow?", o:["É enviada manualmente por administradores","É disparada automaticamente por eventos, com templates configuráveis e condições","Usa apenas SMTP externo sem configuração","É limitada a 10 emails por dia"], a:1, e:"Email Notifications são disparadas automaticamente quando eventos específicos ocorrem, usando templates HTML configuráveis com condições who/what/when para controlar o envio."},
  {d:4, q:"O que é um 'Subflow' no Flow Designer?", o:["Um flow que executa em segundo plano","Um flow reutilizável que pode ser chamado dentro de outros flows","Um flow de menor prioridade","Um flow para tarefas simples"], a:1, e:"Um Subflow é um conjunto reutilizável de ações no Flow Designer que pode ser invocado dentro de múltiplos flows, promovendo reuso e padronização."},

  // ===== DOMAIN 5: Gerenciamento de banco de dados e segurança (30%) =====
  {d:5, q:"O que é uma 'Table' no ServiceNow?", o:["Uma visualização de dados temporária","Uma estrutura de banco de dados que armazena registros com colunas e linhas","Um tipo de relatório","Uma lista filtrada de registros"], a:1, e:"Uma Table é a estrutura fundamental de armazenamento no ServiceNow, organizada em colunas (campos) e linhas (registros), semelhante a tabelas de banco de dados relacional."},
  {d:5, q:"O que é 'Table Inheritance' no ServiceNow?", o:["Herança de permissões entre tabelas","Um mecanismo onde tabelas filhas herdam campos e configurações da tabela pai","Cópia automática de dados entre tabelas","Sincronização de tabelas entre instâncias"], a:1, e:"Table Inheritance permite que tabelas filhas herdem campos, business rules e outras configurações da tabela pai (ex: Incident herda de Task)."},
  {d:5, q:"O que é um 'ACL' (Access Control List) no ServiceNow?", o:["Uma lista de auditoria de acessos","Uma regra que define quem pode ler, escrever, criar ou deletar registros","Uma lista de contatos autorizados","Um log de acesso ao sistema"], a:1, e:"ACLs são regras de segurança que controlam o acesso a registros, campos e operações (read, write, create, delete) baseadas em roles, condições e scripts."},
  {d:5, q:"Qual é a ordem de avaliação das ACLs no ServiceNow?", o:["Campo > Registro > Tabela","Tabela > Registro > Campo","Mais restritiva primeiro","Aleatória, baseada em prioridade"], a:0, e:"As ACLs são avaliadas na ordem: Table-level → Record-level → Field-level. O sistema verifica primeiro se o usuário tem acesso à tabela, depois ao registro, e por fim ao campo."},
  {d:5, q:"O que são 'Roles' no ServiceNow?", o:["Funções de emprego de um usuário","Conjuntos de permissões que controlam o acesso a funcionalidades e dados","Tipos de conta de usuário","Grupos de trabalho"], a:1, e:"Roles são conjuntos de permissões atribuídas a usuários ou grupos que determinam o acesso a módulos, tabelas, registros e funcionalidades do sistema."},
  {d:5, q:"Qual é a diferença entre o role 'admin' e 'itil'?", o:["São o mesmo role com nomes diferentes","'admin' tem acesso total ao sistema; 'itil' dá acesso às funcionalidades ITSM","'itil' é mais poderoso que 'admin'","'admin' é para leitura; 'itil' para escrita"], a:1, e:"O role 'admin' concede acesso administrativo completo ao sistema, enquanto 'itil' concede acesso às funcionalidades ITSM como gerenciamento de incidentes, problemas e mudanças."},
  {d:5, q:"O que é o 'Schema Map' no ServiceNow?", o:["Um mapa de rede da infraestrutura","Uma representação visual das tabelas e seus relacionamentos no banco de dados","Um diagrama de fluxo de dados","Um mapa de navegação da interface"], a:1, e:"O Schema Map é uma ferramenta visual que exibe as tabelas do banco de dados e seus relacionamentos (referências, extensões), facilitando o entendimento da estrutura de dados."},
  {d:5, q:"O que é um 'Dictionary Entry' no ServiceNow?", o:["Uma entrada em um glossário de termos","A definição de um campo em uma tabela, incluindo tipo, tamanho e atributos","Um registro de auditoria","Uma entrada de knowledge base"], a:1, e:"Dictionary Entry define as propriedades de um campo em uma tabela, incluindo tipo de dados, tamanho máximo, valor padrão, referência e outros atributos."},
  {d:5, q:"O que é 'Data Import' usando Import Sets?", o:["Importação de plugins","O processo de importar dados externos para tabelas do ServiceNow via tabela staging","Importação de configurações de interface","Download de dados do ServiceNow"], a:1, e:"Import Sets permitem importar dados de fontes externas (CSV, Excel, JDBC, etc.) para uma tabela staging temporária, e depois transformar e mapear para tabelas destino."},
  {d:5, q:"O que é um 'Transform Map' no ServiceNow?", o:["Um mapa de navegação transformável","Configuração que define como dados da Import Set Table são mapeados para a tabela destino","Uma transformação visual de relatórios","Um conversor de formatos de dados"], a:1, e:"Transform Map define as regras de mapeamento entre os campos da Import Set Table (staging) e os campos da tabela destino no ServiceNow."},
  {d:5, q:"O que é o módulo 'Tables & Columns'?", o:["Um editor de planilhas","O módulo que permite criar e gerenciar tabelas e campos do banco de dados","Uma ferramenta de exportação de dados","Um viewer de schema de banco externo"], a:1, e:"O módulo Tables & Columns (System Definition > Tables) permite administradores criar, visualizar e gerenciar a estrutura de tabelas e campos do banco de dados."},
  {d:5, q:"O que é 'Row Level Security' no ServiceNow?", o:["Segurança baseada em linhas de código","Um mecanismo que restringe acesso a registros específicos baseado em condições","Criptografia de linhas do banco de dados","Segurança de registros por nível de prioridade"], a:1, e:"Row Level Security restringe o acesso a registros específicos baseado em condições definidas, funcionando como uma camada adicional de segurança além das ACLs."},
  {d:5, q:"Qual é a função do 'Data Dictionary'?", o:["Armazenar definições de termos de negócio","Conter metadados sobre todas as tabelas e campos do sistema","Gerenciar dicionários de idiomas","Armazenar regras de validação de dados"], a:1, e:"O Data Dictionary contém os metadados de todas as tabelas e campos do sistema, incluindo tipos de dados, atributos, referências e configurações."},
  {d:5, q:"O que são 'Domain Separation' no ServiceNow?", o:["Separação de domínios de email","Isolamento de dados e processos entre diferentes domínios/organizações em uma mesma instância","Separação de ambientes dev e prod","Isolamento de rede entre servidores"], a:1, e:"Domain Separation permite isolar dados e processos entre diferentes organizações ou domínios dentro de uma mesma instância ServiceNow, comum em ambientes MSP."},
  {d:5, q:"Como funciona o campo 'Reference' no ServiceNow?", o:["É um campo de texto que armazena URLs","Um campo que cria um relacionamento entre tabelas, referenciando registros de outra tabela","Um campo de referência bibliográfica","Um campo de link para documentos"], a:1, e:"O campo Reference cria um relacionamento entre tabelas, armazenando o sys_id de um registro em outra tabela e permitindo navegação entre registros relacionados."},
  {d:5, q:"O que é 'sys_id' no ServiceNow?", o:["Um ID sequencial numérico","Um identificador único global (GUID) de 32 caracteres atribuído a cada registro","O ID do sistema operacional do servidor","Um código de sessão do usuário"], a:1, e:"O sys_id é um GUID (Globally Unique Identifier) de 32 caracteres hexadecimais atribuído automaticamente a cada registro, garantindo unicidade em toda a instância."},
  {d:5, q:"O que é um 'Scripted REST API' no ServiceNow?", o:["Uma API REST gerada automaticamente","Uma API REST customizada criada com scripts para endpoints específicos","Uma ferramenta de teste de APIs","Um módulo de documentação de APIs"], a:1, e:"Scripted REST API permite criar endpoints REST customizados com scripts server-side para atender necessidades específicas de integração."},
  {d:5, q:"O que são 'Before Query' Business Rules?", o:["Rules que executam antes de mostrar um formulário","Rules que adicionam condições à query antes de exibir resultados de lista","Rules que validam dados antes da inserção","Rules que verificam permissões antes do acesso"], a:1, e:"Before Query Business Rules executam antes de uma query ser processada, permitindo adicionar condições que filtram os resultados que o usuário pode ver."},
  {d:5, q:"O que é 'Contextual Security' no ServiceNow?", o:["Segurança baseada no contexto geográfico","Mecanismo que avalia segurança com base no contexto do usuário, incluindo role, grupo e condições","Segurança de contexto de menu","Segurança baseada no tipo de navegador"], a:1, e:"Contextual Security avalia o acesso com base no contexto completo do usuário, combinando roles, grupo, departamento e outras condições para determinar permissões."},
  {d:5, q:"Como funcionam os 'Groups' no ServiceNow?", o:["São apenas listas de email","Conjuntos de usuários com roles compartilhados, usados para atribuição de trabalho e segurança","São divisões organizacionais fixas","São equipes temporárias de projeto"], a:1, e:"Groups agrupam usuários com roles e responsabilidades compartilhadas, sendo usados para atribuição de tarefas, aprovações e controle de acesso."},
  {d:5, q:"O que é 'Field Level Security' no ServiceNow?", o:["Criptografia de campos individuais","ACLs que controlam acesso de leitura e escrita em campos específicos de uma tabela","Segurança de campos de formulário via JavaScript","Bloqueio de campos por tipo de dado"], a:1, e:"Field Level Security usa ACLs para controlar quem pode ler ou escrever em campos específicos de uma tabela, oferecendo controle granular de acesso a dados."},
  {d:5, q:"O que é uma 'Derived Table' no ServiceNow?", o:["Uma tabela criada por cálculos","Uma tabela que herda sua estrutura de outra tabela (extends)","Uma tabela temporária para relatórios","Uma view de banco de dados"], a:1, e:"Uma Derived Table (ou Extended Table) é uma tabela que herda campos e configurações de uma tabela pai através do mecanismo de herança de tabelas do ServiceNow."},
  {d:5, q:"O que é a tabela 'sys_user' no ServiceNow?", o:["Uma tabela de logs do sistema","A tabela principal que armazena registros de todos os usuários da instância","Uma tabela de configurações do sistema","Uma tabela de roles disponíveis"], a:1, e:"A tabela sys_user é a tabela central que armazena informações de todos os usuários da instância, incluindo nome, email, departamento, roles e outras propriedades."},
  {d:5, q:"O que é 'Encryption Context' no ServiceNow?", o:["O contexto de criptografia do navegador","Configuração que define quais chaves de criptografia são usadas para proteger dados sensíveis","Um contexto de autenticação","Uma configuração de SSL"], a:1, e:"Encryption Context define o conjunto de chaves de criptografia usado para proteger campos sensíveis, permitindo que diferentes campos usem diferentes níveis de criptografia."},
  {d:5, q:"O que é 'Delegated Administration' no ServiceNow?", o:["Administração por delegação geográfica","Permitir que administradores limitem e deleguem funções administrativas específicas a outros usuários","Administração automática por IA","Delegação de tarefas entre instâncias"], a:1, e:"Delegated Administration permite que administradores concedam permissões administrativas limitadas a outros usuários para gerenciar áreas específicas da plataforma."},
  {d:5, q:"O que é um 'Application File' no contexto de segurança?", o:["Um arquivo executável","Um registro que pertence a um Application Scope e é protegido por suas regras de acesso","Um arquivo de log da aplicação","Um arquivo de configuração XML"], a:1, e:"Application Files são registros pertencentes a um Application Scope específico, protegidos pelas regras de acesso do escopo que limitam quem pode modificá-los."},
  {d:5, q:"Como funcionam os 'Elevated Privileges' no ServiceNow?", o:["São privilégios automáticos para administradores","Roles de segurança que requerem ativação explícita pelo usuário para acesso temporário a funções críticas","Privilégios concedidos por tempo limitado","Acesso VPN especial"], a:1, e:"Elevated Privileges são roles de segurança (como security_admin) que precisam ser explicitamente ativadas pelo administrador para executar operações críticas, como modificar ACLs."},
  {d:5, q:"O que é um 'Coalesce Field' em Import Sets?", o:["Um campo que combina valores","Um campo usado para identificar registros existentes e evitar duplicatas durante importação","Um campo calculado","Um campo de mesclagem de tabelas"], a:1, e:"O Coalesce Field é o campo usado durante a importação para determinar se um registro já existe na tabela destino (atualizar) ou se é novo (inserir), evitando duplicatas."},
  {d:5, q:"O que é 'Mid Server' no ServiceNow?", o:["Um servidor intermediário de balanceamento de carga","Um componente Java que facilita comunicação entre a instância ServiceNow e recursos internos da rede","Um servidor de middleware de banco de dados","Um servidor de monitoramento de performance"], a:1, e:"O MID Server é um componente Java instalado na rede local que atua como proxy entre a instância cloud do ServiceNow e recursos internos como Active Directory, SCCM e bancos de dados."},
  {d:5, q:"O que é a funcionalidade 'Audit' no ServiceNow?", o:["Uma ferramenta de auditoria financeira","Rastreamento automático de mudanças em registros, incluindo quem alterou, quando e qual valor mudou","Auditoria de código-fonte","Verificação de integridade de arquivos"], a:1, e:"A funcionalidade Audit rastreia automaticamente alterações em campos de registros, registrando quem fez a mudança, quando e os valores anterior e novo."},
  {d:5, q:"O que são 'Access Control Rules' do tipo 'Conditional'?", o:["ACLs que dependem do horário do dia","ACLs que incluem condições baseadas em valores de campos do registro além de roles","ACLs que se aplicam apenas em condições de rede","ACLs condicionais ao tipo de licença"], a:1, e:"ACLs Condicionais permitem definir condições adicionais baseadas em valores de campos do registro, além de roles, para controlar acesso de forma mais granular."},
  {d:5, q:"O que é 'High Security Settings' no ServiceNow?", o:["Configurações de firewall","Um plugin que habilita controles de segurança avançados como restrição de IP e políticas de senha fortes","Configurações de criptografia AES","Configurações de autenticação biométrica"], a:1, e:"High Security Settings é um plugin que habilita controles de segurança adicionais como restrição de IP, políticas de senha mais rígidas e outras proteções avançadas."},

  // ===== DOMAIN 6: Migração e integração da plataforma (13%) =====
  {d:6, q:"O que é uma 'REST API' no contexto de integrações ServiceNow?", o:["Uma API que funciona apenas em modo repouso","Uma interface de programação baseada em HTTP para comunicação entre sistemas","Uma API de backup e restauração","Uma API interna do banco de dados"], a:1, e:"REST API (Representational State Transfer) é uma interface baseada em HTTP que permite a comunicação e troca de dados entre o ServiceNow e sistemas externos."},
  {d:6, q:"O que é a 'Table API' no ServiceNow?", o:["Uma API para criar tabelas","Uma API REST que permite operações CRUD em qualquer tabela do ServiceNow","Uma API de importação de dados","Uma API de geração de relatórios"], a:1, e:"A Table API é uma API REST nativa que permite realizar operações CRUD (Create, Read, Update, Delete) em registros de qualquer tabela do ServiceNow."},
  {d:6, q:"O que são 'Web Services' no ServiceNow?", o:["Serviços de hospedagem web","Mecanismos de integração que permitem comunicação entre ServiceNow e sistemas externos via SOAP ou REST","Serviços de design de websites","Serviços de monitoramento web"], a:1, e:"Web Services são mecanismos que permitem comunicação entre o ServiceNow e sistemas externos, suportando protocolos SOAP e REST para troca de dados."},
  {d:6, q:"Qual é a função do 'Import Set' no processo de migração de dados?", o:["Importar configurações do sistema","Servir como área de staging para dados importados antes de serem mapeados para tabelas destino","Importar plugins e aplicações","Importar templates de email"], a:1, e:"Import Sets servem como tabelas de staging onde dados importados são armazenados temporariamente antes de serem transformados e carregados nas tabelas destino."},
  {d:6, q:"O que é 'LDAP Integration' no ServiceNow?", o:["Integração com redes LAN","Integração com serviços de diretório como Active Directory para sincronizar usuários e grupos","Integração com bancos de dados legados","Integração com ferramentas de log"], a:1, e:"LDAP Integration permite sincronizar dados de usuários e grupos de serviços de diretório como Microsoft Active Directory com a instância ServiceNow."},
  {d:6, q:"O que é o 'CMDB Integration'?", o:["Integração de gerenciamento de conteúdo","Processos de importar e manter dados de Configuration Items de fontes externas no CMDB","Integração de banco de dados central","Integração de monitoramento de cloud"], a:1, e:"CMDB Integration envolve importar dados de CIs de diversas fontes (discovery tools, SCCM, cloud providers) e manter o CMDB atualizado e preciso."},
  {d:6, q:"O que é um 'Outbound REST Message' no ServiceNow?", o:["Uma mensagem de erro do sistema","Configuração que define como o ServiceNow envia requisições HTTP para APIs externas","Uma notificação de email de saída","Uma mensagem de log exportada"], a:1, e:"Outbound REST Message é uma configuração que define endpoints, autenticação e parâmetros para que o ServiceNow envie requisições HTTP a APIs externas."},
  {d:6, q:"O que é 'Data Source' no contexto de Import Sets?", o:["O banco de dados principal do ServiceNow","A configuração que define de onde os dados são importados (arquivo, JDBC, LDAP, etc.)","A origem de relatórios","A fonte de dados para dashboards"], a:1, e:"Data Source define a origem dos dados para Import Sets, podendo ser arquivos (CSV, Excel, XML), conexões JDBC, LDAP ou outras fontes externas."},
  {d:6, q:"O que são 'Spokes' no IntegrationHub?", o:["Raios de alcance de rede","Conectores pré-construídos que facilitam a integração com sistemas específicos como Slack, Jira, AWS","Componentes de infraestrutura","Plugins de monitoramento"], a:1, e:"Spokes são conectores pré-construídos no IntegrationHub que fornecem ações prontas para integrar com sistemas específicos como Slack, Jira, AWS, Azure, etc."},
  {d:6, q:"Qual é a diferença entre 'Inbound' e 'Outbound' integrations?", o:["Inbound é mais seguro que Outbound","Inbound recebe dados de sistemas externos; Outbound envia dados para sistemas externos","Inbound é síncrono; Outbound é assíncrono","Não há diferença prática"], a:1, e:"Inbound integrations recebem dados de sistemas externos para o ServiceNow, enquanto Outbound integrations enviam dados do ServiceNow para sistemas externos."},
  {d:6, q:"O que é 'SSO' (Single Sign-On) no ServiceNow?", o:["Um protocolo de backup seguro","Um mecanismo que permite autenticação única para acessar múltiplos sistemas incluindo ServiceNow","Um sistema de sign-off automático","Um protocolo de sincronização"], a:1, e:"SSO permite que usuários façam login uma vez e acessem múltiplos sistemas (incluindo ServiceNow) sem precisar autenticar novamente em cada um."},
  {d:6, q:"O que é 'OAuth' no contexto de integrações ServiceNow?", o:["Um tipo de criptografia de dados","Um protocolo de autorização que permite acesso seguro a APIs sem compartilhar credenciais","Um método de autenticação por biometria","Um padrão de formatação de dados"], a:1, e:"OAuth é um protocolo de autorização que permite que aplicações de terceiros acessem APIs do ServiceNow (e vice-versa) de forma segura sem compartilhar senhas."},
  {d:6, q:"O que é 'Service Graph Connector'?", o:["Um editor de grafos visuais","Integrações certificadas pela ServiceNow para popular o CMDB com dados de fontes externas","Um conector de redes sociais","Uma ferramenta de mapeamento de serviços manuais"], a:1, e:"Service Graph Connectors são integrações certificadas pela ServiceNow que automatizam a importação de dados de CIs e relacionamentos de fontes externas para o CMDB."},
  {d:6, q:"O que é 'ATF' (Automated Test Framework)?", o:["Uma ferramenta de automação de tarefas","Um framework nativo para criar e executar testes automatizados de configurações e customizações","Uma ferramenta de análise de tráfego","Um framework de autenticação"], a:1, e:"O ATF é um framework nativo do ServiceNow que permite criar e executar testes automatizados para validar configurações, customizações e upgrades da plataforma."},
  {d:6, q:"O que são 'Scheduled Import Sets'?", o:["Importações feitas durante manutenção","Import Sets configurados para executar automaticamente em intervalos programados","Importações de dados agendadas por email","Sets de importação com data de expiração"], a:1, e:"Scheduled Import Sets executam importações de dados automaticamente em intervalos programados (diário, semanal, etc.), mantendo dados sincronizados com fontes externas."},
  {d:6, q:"O que é 'Robust Transform Engine' (RTE)?", o:["Um motor de renderização gráfica","Um mecanismo melhorado de transformação de dados que oferece performance e confiabilidade superiores ao importar dados","Um motor de tradução de idiomas","Um engine de relatórios em tempo real"], a:1, e:"O Robust Transform Engine é o mecanismo aprimorado de transformação de dados do ServiceNow que oferece melhor performance, tratamento de erros e confiabilidade nas importações."},
];

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateExam(examNumber) {
  const questions = [];
  DOMAINS.forEach(domain => {
    const domainQs = QUESTIONS_DB.filter(q => q.d === domain.id);
    const shuffled = shuffleArray(domainQs);
    const selected = shuffled.slice(0, Math.min(domain.count, shuffled.length));
    selected.forEach(sq => {
      const shuffledOptions = [...sq.o];
      const correctText = sq.o[sq.a];
      const indices = shuffledOptions.map((_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      const newOptions = indices.map(i => shuffledOptions[i]);
      const newCorrect = newOptions.indexOf(correctText);
      questions.push({ ...sq, o: newOptions, a: newCorrect, userAnswer: null, flagged: false });
    });
  });
  return shuffleArray(questions);
}

const TOTAL_TIME = 90 * 60;

const palette = {
  bg: "#0a0f1a",
  card: "#111827",
  cardHover: "#1a2236",
  border: "#1e293b",
  borderLight: "#334155",
  accent: "#3b82f6",
  accentDim: "#1e40af",
  accentGlow: "rgba(59,130,246,0.15)",
  success: "#10b981",
  successDim: "#065f46",
  successBg: "rgba(16,185,129,0.1)",
  danger: "#ef4444",
  dangerDim: "#991b1b",
  dangerBg: "rgba(239,68,68,0.1)",
  warn: "#f59e0b",
  warnBg: "rgba(245,158,11,0.1)",
  text: "#f1f5f9",
  textMuted: "#94a3b8",
  textDim: "#64748b",
  snow: "#e2e8f0",
};

export default function CSASimulator() {
  const [screen, setScreen] = useState("home");
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [examFinished, setExamFinished] = useState(false);
  const [examHistory, setExamHistory] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [showNav, setShowNav] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (screen === "exam" && !examFinished && !reviewMode) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) { clearInterval(timerRef.current); finishExam(); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [screen, examFinished, reviewMode]);

  const startExam = () => {
    const qs = generateExam(examHistory.length + 1);
    setExamQuestions(qs);
    setCurrentQ(0);
    setTimeLeft(TOTAL_TIME);
    setExamFinished(false);
    setShowExplanation(false);
    setReviewMode(false);
    setShowNav(false);
    setScreen("exam");
  };

  const finishExam = useCallback(() => {
    clearInterval(timerRef.current);
    setExamFinished(true);
    setScreen("result");
  }, []);

  const handleAnswer = (idx) => {
    if (examFinished || reviewMode) return;
    const updated = [...examQuestions];
    updated[currentQ].userAnswer = idx;
    setExamQuestions(updated);
  };

  const toggleFlag = () => {
    const updated = [...examQuestions];
    updated[currentQ].flagged = !updated[currentQ].flagged;
    setExamQuestions(updated);
  };

  const getScore = () => examQuestions.filter(q => q.userAnswer === q.a).length;
  const getPercentage = () => Math.round((getScore() / examQuestions.length) * 100);
  const passed = () => getPercentage() >= 70;

  const getDomainScores = () => {
    return DOMAINS.map(d => {
      const qs = examQuestions.filter(q => q.d === d.id);
      const correct = qs.filter(q => q.userAnswer === q.a).length;
      return { ...d, total: qs.length, correct, pct: qs.length ? Math.round((correct / qs.length) * 100) : 0 };
    });
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const saveResult = () => {
    const result = {
      date: new Date().toLocaleDateString("pt-BR"),
      score: getScore(),
      total: examQuestions.length,
      pct: getPercentage(),
      passed: passed(),
      domains: getDomainScores(),
      timeUsed: TOTAL_TIME - timeLeft,
    };
    setExamHistory(prev => [...prev, result]);
  };

  useEffect(() => {
    if (screen === "result" && examFinished) {
      const alreadySaved = examHistory.length > 0 && examHistory[examHistory.length - 1].timeUsed === (TOTAL_TIME - timeLeft);
      if (!alreadySaved) saveResult();
    }
  }, [screen, examFinished]);

  const startReview = () => {
    setReviewMode(true);
    setCurrentQ(0);
    setShowExplanation(true);
    setScreen("exam");
  };

  const s = {
    app: { minHeight: "100vh", background: palette.bg, color: palette.text, fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace", position: "relative", overflow: "hidden" },
    gridBg: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundImage: `linear-gradient(${palette.border} 1px, transparent 1px), linear-gradient(90deg, ${palette.border} 1px, transparent 1px)`, backgroundSize: "60px 60px", opacity: 0.3, pointerEvents: "none", zIndex: 0 },
    content: { position: "relative", zIndex: 1, maxWidth: 920, margin: "0 auto", padding: "24px 20px" },
    badge: { display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 6, fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "inherit" },
    card: { background: palette.card, border: `1px solid ${palette.border}`, borderRadius: 12, padding: 24, marginBottom: 16 },
    btn: (variant = "default") => ({
      padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14, fontFamily: "inherit", letterSpacing: "0.02em", transition: "all 0.2s",
      ...(variant === "primary" ? { background: palette.accent, color: "#fff" } :
        variant === "success" ? { background: palette.success, color: "#fff" } :
        variant === "danger" ? { background: palette.danger, color: "#fff" } :
        variant === "ghost" ? { background: "transparent", color: palette.textMuted, border: `1px solid ${palette.border}` } :
        { background: palette.cardHover, color: palette.text, border: `1px solid ${palette.border}` })
    }),
  };

  // === HOME SCREEN ===
  if (screen === "home") {
    return (
      <div style={s.app}>
        <div style={s.gridBg} />
        <div style={s.content}>
          <div style={{ textAlign: "center", marginBottom: 48, paddingTop: 32 }}>
            <div style={{ ...s.badge, background: palette.accentGlow, color: palette.accent, margin: "0 auto 16px", justifyContent: "center", width: "fit-content" }}>
              ⬡ ServiceNow CSA
            </div>
            <h1 style={{ fontSize: 36, fontWeight: 700, margin: "0 0 8px", letterSpacing: "-0.02em", color: palette.text }}>
              Simulado CSA
            </h1>
            <p style={{ color: palette.textMuted, fontSize: 14, margin: 0, maxWidth: 500, marginLeft: "auto", marginRight: "auto", lineHeight: 1.6 }}>
              Certified System Administrator — 75 questões, 90 minutos, 70% para aprovação
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 32 }}>
            {[
              { label: "Questões", value: "75", icon: "◈" },
              { label: "Duração", value: "90 min", icon: "◷" },
              { label: "Aprovação", value: "70%", icon: "◆" },
            ].map((item, i) => (
              <div key={i} style={{ ...s.card, textAlign: "center", padding: 20 }}>
                <div style={{ fontSize: 20, marginBottom: 8, opacity: 0.5 }}>{item.icon}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: palette.text }}>{item.value}</div>
                <div style={{ fontSize: 11, color: palette.textDim, textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 4 }}>{item.label}</div>
              </div>
            ))}
          </div>

          <div style={{ ...s.card, padding: 0, overflow: "hidden", marginBottom: 32 }}>
            <div style={{ padding: "16px 24px", borderBottom: `1px solid ${palette.border}`, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: palette.accent, fontSize: 14 }}>▦</span>
              <span style={{ fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: palette.textMuted }}>Domínios do exame</span>
            </div>
            {DOMAINS.map((d, i) => (
              <div key={i} style={{ padding: "14px 24px", borderBottom: i < DOMAINS.length - 1 ? `1px solid ${palette.border}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 11, color: palette.textDim, width: 20 }}>0{d.id}</span>
                  <span style={{ fontSize: 13, color: palette.snow }}>{d.name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 80, height: 4, background: palette.border, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ width: `${d.weight}%`, height: "100%", background: palette.accent, borderRadius: 2, transition: "width 0.5s" }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: palette.accent, minWidth: 32, textAlign: "right" }}>{d.weight}%</span>
                </div>
              </div>
            ))}
          </div>

          <button onClick={startExam} style={{ ...s.btn("primary"), width: "100%", padding: "16px 24px", fontSize: 15, borderRadius: 10 }}>
            Iniciar simulado #{examHistory.length + 1}
          </button>

          {examHistory.length > 0 && (
            <div style={{ ...s.card, marginTop: 32, padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "16px 24px", borderBottom: `1px solid ${palette.border}`, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: palette.textDim, fontSize: 14 }}>◈</span>
                <span style={{ fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: palette.textMuted }}>Histórico</span>
              </div>
              {examHistory.map((h, i) => (
                <div key={i} style={{ padding: "14px 24px", borderBottom: i < examHistory.length - 1 ? `1px solid ${palette.border}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 11, color: palette.textDim }}>#{i + 1}</span>
                    <span style={{ fontSize: 13, color: palette.textMuted }}>{h.date}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 13, color: palette.snow }}>{h.score}/{h.total}</span>
                    <span style={{ ...s.badge, background: h.passed ? palette.successBg : palette.dangerBg, color: h.passed ? palette.success : palette.danger }}>
                      {h.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // === EXAM SCREEN ===
  if (screen === "exam") {
    const q = examQuestions[currentQ];
    const domain = DOMAINS.find(d => d.id === q.d);
    const answered = examQuestions.filter(q => q.userAnswer !== null).length;
    const flagged = examQuestions.filter(q => q.flagged).length;
    const isTimeWarning = timeLeft < 600 && !reviewMode;

    return (
      <div style={s.app}>
        <div style={s.gridBg} />
        <div style={s.content}>
          {/* Top bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {reviewMode && <span style={{ ...s.badge, background: palette.accentGlow, color: palette.accent }}>Revisão</span>}
              <span style={{ fontSize: 12, color: palette.textDim }}>
                {answered}/{examQuestions.length} respondidas
                {flagged > 0 && <span style={{ color: palette.warn }}> · {flagged} marcadas</span>}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {!reviewMode && (
                <span style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: isTimeWarning ? palette.danger : palette.text }}>
                  {formatTime(timeLeft)}
                </span>
              )}
              <button onClick={() => setShowNav(!showNav)} style={{ ...s.btn("ghost"), padding: "6px 12px", fontSize: 12 }}>
                ▦ Mapa
              </button>
              {!reviewMode && (
                <button onClick={() => { if (window.confirm("Deseja finalizar o simulado?")) finishExam(); }} style={{ ...s.btn("danger"), padding: "6px 12px", fontSize: 12 }}>
                  Finalizar
                </button>
              )}
              {reviewMode && (
                <button onClick={() => setScreen("result")} style={{ ...s.btn("ghost"), padding: "6px 12px", fontSize: 12 }}>
                  Voltar
                </button>
              )}
            </div>
          </div>

          {/* Question nav */}
          {showNav && (
            <div style={{ ...s.card, marginBottom: 20, padding: 16 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {examQuestions.map((eq, i) => {
                  let bg = palette.cardHover;
                  let border = palette.border;
                  let color = palette.textMuted;
                  if (reviewMode) {
                    if (eq.userAnswer === eq.a) { bg = palette.successBg; border = palette.success; color = palette.success; }
                    else if (eq.userAnswer !== null) { bg = palette.dangerBg; border = palette.danger; color = palette.danger; }
                  } else {
                    if (eq.userAnswer !== null) { bg = palette.accentGlow; border = palette.accent; color = palette.accent; }
                  }
                  if (eq.flagged && !reviewMode) { border = palette.warn; }
                  if (i === currentQ) { border = palette.text; color = palette.text; }
                  return (
                    <button key={i} onClick={() => { setCurrentQ(i); setShowExplanation(reviewMode); }}
                      style={{ width: 36, height: 36, borderRadius: 6, background: bg, border: `1.5px solid ${border}`, color, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Progress bar */}
          <div style={{ height: 3, background: palette.border, borderRadius: 2, marginBottom: 24, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${((currentQ + 1) / examQuestions.length) * 100}%`, background: `linear-gradient(90deg, ${palette.accentDim}, ${palette.accent})`, borderRadius: 2, transition: "width 0.3s" }} />
          </div>

          {/* Question */}
          <div style={s.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: palette.accent }}>Q{currentQ + 1}</span>
                <span style={{ ...s.badge, background: palette.cardHover, color: palette.textMuted, fontSize: 10 }}>
                  {domain.name}
                </span>
              </div>
              {!reviewMode && (
                <button onClick={toggleFlag} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: q.flagged ? palette.warn : palette.textDim, transition: "color 0.2s" }}>
                  {q.flagged ? "★" : "☆"}
                </button>
              )}
            </div>

            <p style={{ fontSize: 15, lineHeight: 1.7, color: palette.snow, margin: "0 0 24px" }}>{q.q}</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {q.o.map((opt, i) => {
                let optBg = palette.cardHover;
                let optBorder = palette.border;
                let optColor = palette.snow;
                let indicator = String.fromCharCode(65 + i);
                let indicatorBg = palette.card;
                let indicatorColor = palette.textMuted;

                if (reviewMode) {
                  if (i === q.a) { optBg = palette.successBg; optBorder = palette.success; optColor = palette.success; indicatorBg = palette.success; indicatorColor = "#fff"; }
                  else if (i === q.userAnswer && i !== q.a) { optBg = palette.dangerBg; optBorder = palette.danger; optColor = palette.danger; indicatorBg = palette.danger; indicatorColor = "#fff"; }
                } else {
                  if (q.userAnswer === i) { optBg = palette.accentGlow; optBorder = palette.accent; optColor = palette.accent; indicatorBg = palette.accent; indicatorColor = "#fff"; }
                }

                return (
                  <button key={i} onClick={() => handleAnswer(i)}
                    style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", background: optBg, border: `1.5px solid ${optBorder}`, borderRadius: 10, cursor: reviewMode ? "default" : "pointer", transition: "all 0.15s", textAlign: "left", fontFamily: "inherit" }}>
                    <span style={{ width: 30, height: 30, borderRadius: 8, background: indicatorBg, border: `1px solid ${optBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: indicatorColor, flexShrink: 0 }}>
                      {indicator}
                    </span>
                    <span style={{ fontSize: 14, lineHeight: 1.5, color: optColor }}>{opt}</span>
                  </button>
                );
              })}
            </div>

            {reviewMode && showExplanation && (
              <div style={{ marginTop: 20, padding: 16, background: palette.accentGlow, borderRadius: 10, border: `1px solid ${palette.accentDim}` }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: palette.accent, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Explicação</div>
                <p style={{ fontSize: 13, lineHeight: 1.7, color: palette.snow, margin: 0 }}>{q.e}</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <button onClick={() => { setCurrentQ(prev => Math.max(0, prev - 1)); if (reviewMode) setShowExplanation(true); }}
              disabled={currentQ === 0}
              style={{ ...s.btn("ghost"), opacity: currentQ === 0 ? 0.3 : 1 }}>
              ← Anterior
            </button>
            {currentQ < examQuestions.length - 1 ? (
              <button onClick={() => { setCurrentQ(prev => prev + 1); if (reviewMode) setShowExplanation(true); }}
                style={s.btn("default")}>
                Próxima →
              </button>
            ) : !reviewMode ? (
              <button onClick={() => { if (window.confirm("Deseja finalizar o simulado?")) finishExam(); }}
                style={s.btn("primary")}>
                Finalizar simulado
              </button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  // === RESULT SCREEN ===
  if (screen === "result") {
    const score = getScore();
    const pct = getPercentage();
    const pass = passed();
    const domainScores = getDomainScores();
    const timeUsed = TOTAL_TIME - timeLeft;
    const unanswered = examQuestions.filter(q => q.userAnswer === null).length;

    return (
      <div style={s.app}>
        <div style={s.gridBg} />
        <div style={s.content}>
          <div style={{ textAlign: "center", marginBottom: 32, paddingTop: 24 }}>
            <div style={{ width: 120, height: 120, borderRadius: "50%", border: `3px solid ${pass ? palette.success : palette.danger}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", background: pass ? palette.successBg : palette.dangerBg }}>
              <div>
                <div style={{ fontSize: 32, fontWeight: 700, color: pass ? palette.success : palette.danger }}>{pct}%</div>
                <div style={{ fontSize: 11, color: palette.textMuted }}>{score}/{examQuestions.length}</div>
              </div>
            </div>
            <span style={{ ...s.badge, background: pass ? palette.successBg : palette.dangerBg, color: pass ? palette.success : palette.danger, fontSize: 13, padding: "6px 20px" }}>
              {pass ? "✓ APROVADO" : "✗ REPROVADO"}
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
            {[
              { label: "Tempo usado", value: formatTime(timeUsed) },
              { label: "Corretas", value: `${score}` },
              { label: "Sem resposta", value: `${unanswered}` },
            ].map((item, i) => (
              <div key={i} style={{ ...s.card, textAlign: "center", padding: 16 }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: palette.text }}>{item.value}</div>
                <div style={{ fontSize: 11, color: palette.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 4 }}>{item.label}</div>
              </div>
            ))}
          </div>

          <div style={{ ...s.card, padding: 0, overflow: "hidden", marginBottom: 24 }}>
            <div style={{ padding: "16px 24px", borderBottom: `1px solid ${palette.border}`, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: palette.accent, fontSize: 14 }}>▦</span>
              <span style={{ fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: palette.textMuted }}>Desempenho por domínio</span>
            </div>
            {domainScores.map((ds, i) => (
              <div key={i} style={{ padding: "14px 24px", borderBottom: i < domainScores.length - 1 ? `1px solid ${palette.border}` : "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: palette.snow, flex: 1 }}>{ds.name}</span>
                  <span style={{ fontSize: 12, color: palette.textMuted, marginLeft: 8 }}>{ds.correct}/{ds.total}</span>
                  <span style={{ ...s.badge, marginLeft: 8, background: ds.pct >= 70 ? palette.successBg : palette.dangerBg, color: ds.pct >= 70 ? palette.success : palette.danger, minWidth: 42, justifyContent: "center" }}>
                    {ds.pct}%
                  </span>
                </div>
                <div style={{ height: 4, background: palette.border, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ width: `${ds.pct}%`, height: "100%", background: ds.pct >= 70 ? palette.success : palette.danger, borderRadius: 2, transition: "width 0.5s" }} />
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={startReview} style={{ ...s.btn("primary"), flex: 1 }}>
              Revisar questões
            </button>
            <button onClick={() => setScreen("home")} style={{ ...s.btn("ghost"), flex: 1 }}>
              Voltar ao início
            </button>
          </div>
          <button onClick={startExam} style={{ ...s.btn("success"), width: "100%", marginTop: 12 }}>
            Novo simulado #{examHistory.length + 1}
          </button>
        </div>
      </div>
    );
  }

  return null;
}
