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

  // ===== NEW D1 QUESTIONS =====
  {d:1, q:"Qual seção de um formulário ServiceNow exibe o histórico de atualizações, comentários e notas de trabalho de um registro?", o:["Related Links","Activity","Form Header","Related Lists"], a:1, e:"A seção Activity (stream de atividade), localizada na parte inferior do formulário, exibe em ordem cronológica todas as atualizações, comentários adicionais e notas de trabalho registradas em um item."},
  {d:1, q:"Em uma List View do ServiceNow, quais elementos de interface estão disponíveis para realizar ações sobre os registros?", o:["List buttons, list context menu, list choices e list links","Form buttons, form context menu e form links","Breadcrumb, filter bar e column headers apenas","Apenas o botão New e o botão Delete"], a:0, e:"Em uma lista, as ações disponíveis são acessíveis via list buttons (botões acima da lista), list context menu (clique com botão direito em um registro), list choices (dropdown de ações em massa) e list links (links clicáveis nos valores dos campos)."},
  {d:1, q:"No mapa de relacionamentos do CMDB, como um usuário visualiza os detalhes de um relacionamento entre dois CIs?", o:["Clicando duas vezes em um dos CIs","Passando o cursor sobre a linha de conexão entre os CIs","Clicando com botão direito em qualquer CI","Abrindo o formulário do CI e navegando para a aba Relationships"], a:1, e:"No mapa do CMDB, ao passar o cursor (hover) sobre a linha de conexão entre dois CIs, o ServiceNow exibe um tooltip com os detalhes daquele relacionamento, como tipo e direção."},
  {d:1, q:"Qual é o elemento mais básico que compõe um formulário no ServiceNow?", o:["Uma seção","Um relacionamento","Um campo (Field)","Uma aba"], a:2, e:"O elemento mais básico de um formulário ServiceNow é o campo (Field). Campos são agrupados em seções e abas para compor o layout completo de um formulário."},
  {d:1, q:"Ao clicar com o botão direito em um campo de um formulário ServiceNow, qual opção relevante é exibida no menu de contexto?", o:["Delete Field","Configure","Move to Section","Create Relationship"], a:1, e:"O menu de contexto exibido ao clicar com botão direito em um campo de formulário inclui a opção 'Configure', que permite acesso rápido a configurações do campo, como o configurador de formulário e dicionário de dados."},
  {d:1, q:"Quais elementos do banner da instância ServiceNow podem ser configurados via Basic Configuration UI16?", o:["Apenas o logo da empresa","Banner image e banner text","Apenas as cores dos módulos","Apenas o título da aba do navegador"], a:1, e:"Pela Basic Configuration UI16 (em System Properties > Basic Configuration UI16), é possível configurar o banner image (imagem do cabeçalho) e o banner text (texto exibido no banner), além de outros elementos visuais da instância."},
  {d:1, q:"Como um usuário filtra rapidamente uma lista pelo valor de um campo específico no ServiceNow?", o:["Abre System Properties e define o filtro padrão","Digita o valor na barra de busca global","Clica com o botão direito no valor do campo na lista e seleciona 'Show Matching'","Acessa Reports > View/Run e cria um filtro"], a:2, e:"Ao clicar com o botão direito sobre um valor em um campo de lista, o ServiceNow exibe o menu de contexto com a opção 'Show Matching', que filtra a lista exibindo apenas registros com aquele mesmo valor no campo."},
  {d:1, q:"Como filtrar o activity stream de um formulário para exibir apenas Work Notes (notas de trabalho)?", o:["Acessar System Settings > Activity Stream Filter","Clicar no ícone de funil no activity stream e selecionar 'only Work Notes'","Clicar com botão direito na seção Activity e escolher Filter","Usar o Global Search com o filtro 'work notes:'"], a:1, e:"O activity stream possui um ícone de funil (filter) que, ao ser clicado, exibe opções para filtrar os tipos de entradas exibidas. Selecionando 'only Work Notes', apenas as notas de trabalho são mostradas, ocultando comentários e atualizações automáticas."},
  {d:1, q:"Como um usuário salva um novo registro e permanece na mesma tela do formulário no ServiceNow?", o:["Pressiona Ctrl+S no teclado","Clica no triângulo do botão Save e seleciona 'Insert and Stay'","Clica em Submit e depois navega de volta ao formulário","Clica em Save e usa o botão Previous do navegador"], a:1, e:"Ao clicar na seta/triângulo ao lado do botão Save, um menu dropdown é exibido com a opção 'Insert and Stay'. Isso salva o registro como novo (insert) e mantém o usuário no mesmo formulário, útil para continuar preenchendo campos adicionais."},
  {d:1, q:"Por qual caminho de navegação um usuário acessa relatórios existentes para visualizá-los e executá-los no ServiceNow?", o:["System Properties > Reports","Self-Service > My Reports","Reports > View/Run","Modules > All Reports"], a:2, e:"O caminho 'Reports > View/Run' no Application Navigator leva à lista de relatórios disponíveis, onde o usuário pode pesquisar, visualizar e executar relatórios previamente criados."},
  {d:1, q:"Qual módulo do Application Navigator é especialmente destinado a guiar novos usuários na plataforma ServiceNow?", o:["Self-Service","Getting Started","System Overview","Welcome Center"], a:1, e:"O módulo 'Getting Started' é projetado para orientar novos usuários, apresentando recursos básicos da plataforma e links para documentação e tutoriais introdutórios."},
  {d:1, q:"Qual componente de uma lista ServiceNow permite ao usuário definir critérios para filtrar os registros exibidos?", o:["Column Header","Filter (barra de breadcrumb/filtro)","List Title","Related List"], a:1, e:"O componente Filter (também chamado de barra de filtro ou breadcrumb filter) permite ao usuário adicionar condições de filtragem que restringem os registros exibidos na lista, como 'Estado = Em andamento'."},
  {d:1, q:"Quais são duas formas de adicionar um item aos Favoritos no Application Navigator do ServiceNow?", o:["Clicar com botão direito no módulo e escolher 'Add Favorite', ou usar o Global Search","Acessar o menu de ações adicionais no cabeçalho do registro, ou arrastar o número do registro para a seção de Favoritos no Navigator","Pressionar Ctrl+F no módulo desejado, ou editar o perfil do usuário","Clicar no ícone de estrela no módulo, ou acessar System Settings > Favorites"], a:1, e:"Existem duas formas principais: (1) Abrir o registro e acessar o menu Additional Actions no cabeçalho do formulário para adicioná-lo aos favoritos; (2) Arrastar o número/identificador do registro para a área de Favoritos no Application Navigator."},
  {d:1, q:"Qual tipo de campo ServiceNow é utilizado para armazenar texto livre sem formatação especial?", o:["Integer","Reference","String","Choice"], a:2, e:"O tipo de campo 'String' é usado para armazenar texto livre sem formato especial. É o tipo mais comum para campos de texto simples, como nome, descrição curta e outros dados textuais sem restrição de formato."},
  {d:1, q:"Qual elemento da interface ServiceNow representa o logo da empresa e é um componente de branding personalizável?", o:["Content Frame","Instance Logo","Navigation Header","System Banner"], a:1, e:"O Instance Logo é o elemento de branding exibido no canto superior do banner da instância. Ele pode ser personalizado via Basic Configuration UI16 para refletir a identidade visual da organização."},
  {d:1, q:"Quais elementos podem ser customizados através do 'Basic Configuration UI16' em System Properties?", o:["Apenas o logo e as cores dos formulários","Apenas scripts e regras de negócio","Base theme, banner image, browser tab title, module text colour e header background colour","Apenas a fonte e o tamanho dos textos"], a:2, e:"O Basic Configuration UI16 permite customizar a aparência visual da instância, incluindo: base theme (tema base), banner image (imagem do banner), browser tab title (título da aba do navegador), module text colour (cor do texto dos módulos) e header background colour (cor de fundo do cabeçalho)."},
  {d:1, q:"Qual é o caminho correto para acessar o Connect Chat no ServiceNow?", o:["Self-Service > Chat","System > Connect Chat","Connect > Connect Chat","Collaboration > Real-time Chat"], a:2, e:"O Connect Chat é acessado pelo caminho 'Connect > Connect Chat' no Application Navigator. Ele permite comunicação em tempo real entre usuários da plataforma ServiceNow."},
  {d:1, q:"Qual ícone indica, em um registro ServiceNow, que existe um SLA ativo ou uma tarefa agendada associada?", o:["Ícone de estrela","Ícone de sino (bell)","Ícone de relógio (clock)","Ícone de bandeira (flag)"], a:2, e:"O ícone de relógio (clock) aparece em registros para indicar que há um SLA ativo ou uma tarefa agendada associada a ele, permitindo que o usuário identifique rapidamente prazos e compromissos de tempo."},
  {d:1, q:"Como um usuário adiciona uma tag a um registro no ServiceNow?", o:["Abre o menu de contexto do campo desejado e clica em 'Tag'","Acessa System Settings > Tags e cria uma nova tag","Clica no ícone '...' (mais opções) do registro e seleciona 'Add Tag'","Arrasta a tag desejada para o campo correspondente"], a:2, e:"Para adicionar uma tag a um registro, o usuário clica no ícone '...' (três pontos / mais opções) disponível no registro e seleciona 'Add Tag'. As tags facilitam a categorização e busca de registros."},
  {d:1, q:"Quais são as duas formas de acessar o menu de contexto de um registro em uma List View?", o:["Clicar no ícone de lápis ou pressionar F2","Clicar com o botão direito no registro ou clicar no ícone do menu de contexto do registro","Clicar no número do registro ou pressionar Enter","Usar o Global Search ou a barra de filtros"], a:1, e:"O menu de contexto de um registro em uma lista pode ser acessado de duas formas: (1) clicando com o botão direito sobre o registro; (2) clicando no ícone de menu de contexto (geralmente uma seta ou ícone específico) exibido ao lado do registro."},
  {d:1, q:"Qual ícone da interface ServiceNow abre as configurações pessoais do usuário, como fuso horário e preferências de idioma?", o:["Ícone de sino (notificações)","Ícone de lupa (busca)","Ícone de engrenagem (gear)","Ícone de usuário (profile)"], a:2, e:"O ícone de engrenagem (gear) no banner da instância abre as configurações pessoais do usuário (System Settings), onde é possível configurar preferências como fuso horário, idioma, acessibilidade e temas."},
  {d:1, q:"Como um usuário configura seu fuso horário pessoal no ServiceNow?", o:["Acessa System Properties > Date and Time","Solicita ao administrador via formulário de requisição","Usa o ícone de engrenagem (gear) para acessar as configurações pessoais e define o timezone","Edita seu perfil de usuário em Users > User Profile"], a:2, e:"O usuário acessa as configurações pessoais clicando no ícone de engrenagem (gear) no banner e, nas System Settings, localiza a opção de Time Zone para definir seu fuso horário individual, sem depender de um administrador."},
  {d:1, q:"Qual botão em um formulário ServiceNow exibe ações adicionais disponíveis para aquele registro?", o:["Botão Configure","Botão More Options (...)","Botão Related Links","Botão Submit"], a:1, e:"O botão 'More Options' (representado por '...' ou três pontos) exibe um menu com ações adicionais disponíveis para o registro atual, como adicionar tags, favoritar, compartilhar ou acessar funções específicas."},
  {d:1, q:"Em um formulário ServiceNow, onde podem ser encontradas ações adicionais disponíveis para o registro?", o:["Apenas no cabeçalho do formulário","No form context menu, em form links e em form buttons","Apenas na barra de navegação lateral","Apenas em Related Lists na parte inferior do formulário"], a:1, e:"As ações disponíveis para um formulário estão distribuídas em três locais: form context menu (menu de contexto acessado pelo clique direito ou ícone), form links (links clicáveis no formulário) e form buttons (botões de ação como Save, Submit, etc.)."},
  {d:1, q:"Qual área da interface ServiceNow contém o logo da empresa, a barra de busca global e o ícone de perfil do usuário?", o:["Content Frame","Application Navigator","Banner (cabeçalho superior)","Service Portal"], a:2, e:"O Banner (ou Banner Frame) é a área superior da interface ServiceNow que agrupa os elementos de navegação global: logo da instância, campo de busca global, ícone de perfil do usuário e o ícone de configurações."},
  {d:1, q:"Quais ações um usuário pode realizar em artigos da Knowledge Base no ServiceNow?", o:["Apenas visualizar e compartilhar por e-mail","Favoritar, editar e excluir artigos","Sinalizar (flag) o artigo, marcar como útil, adicionar comentários e avaliar com estrelas","Apenas criar novos artigos e categorias"], a:2, e:"Os usuários podem interagir com artigos da Knowledge Base de diversas formas: sinalizar o artigo (flag article) se o conteúdo for inadequado, marcar como útil (tag as helpful), adicionar comentários e avaliar o artigo com estrelas."},
  {d:1, q:"Como um usuário filtra registros em uma lista ServiceNow digitando palavras-chave?", o:["Usando o Global Search no banner superior","Digitando uma frase diretamente na barra de filtros (filter bar) da lista","Acessando Reports > View/Run e criando um filtro","Clicando com botão direito em um campo e selecionando 'Search'"], a:1, e:"O usuário pode filtrar registros de uma lista digitando uma frase ou palavra-chave diretamente na barra de filtros (filter bar) da lista. O ServiceNow exibe apenas os registros que correspondem ao critério digitado."},
  {d:1, q:"Quais são as opções de visibilidade ao compartilhar um relatório ou uma homepage no ServiceNow?", o:["Public, Private e Restricted","Everyone, Groups and Users, e Me","Admin Only, Team e All Users","Shared, Personal e Global"], a:1, e:"Ao compartilhar um relatório ou homepage no ServiceNow, as opções de visibilidade disponíveis são: 'Everyone' (todos os usuários da instância), 'Groups and Users' (grupos e usuários específicos selecionados) e 'Me' (apenas o próprio usuário)."},
  {d:1, q:"O que é 'Dot Walking' no ServiceNow?", o:["Uma técnica de navegação pelo Application Navigator usando atalhos de teclado","Uma técnica para acessar campos de registros relacionados através de campos de referência, usando ponto como separador","Um método de arrastar e soltar campos no configurador de formulário","Um recurso para navegar entre registros de uma lista usando as teclas de seta"], a:1, e:"Dot Walking é uma técnica que permite acessar campos de registros relacionados usando a notação de ponto (.) para navegar através de campos de referência. Por exemplo, em um Incident, é possível acessar 'caller_id.department' para obter o departamento do usuário que abriu o chamado."},
  {d:1, q:"Por qual caminho no Application Navigator um administrador configura a aparência visual da instância, como logo, banner e cores?", o:["User Administration > Themes","System UI > Styles","System Properties > Basic Configuration UI16","Administration > Branding Settings"], a:2, e:"O caminho 'System Properties > Basic Configuration UI16' no Application Navigator leva às configurações de aparência visual da instância, onde é possível definir logo, imagem do banner, cores do cabeçalho e outros elementos de branding."},
  {d:1, q:"Quais tipos de gráficos estão disponíveis para visualização de dados em relatórios do ServiceNow?", o:["Apenas Bar, Line e Pie","Semi-donut, Speedometer, Donut, Pie e Horizontal Bar, entre outros","Apenas tabelas e gráficos de linha","Apenas Pie Chart e Bar Chart"], a:1, e:"O ServiceNow oferece diversos tipos de visualização para relatórios, incluindo Semi-donut, Speedometer, Donut, Pie (pizza), Horizontal Bar, além de outros como Bar, Line, Area, Funnel e tabelas. Essa variedade permite representar dados de formas adequadas a cada necessidade."},
  {d:1, q:"Como usar o caractere curinga para buscar registros em uma lista no ServiceNow?", o:["Digitar % seguido do termo na barra de filtros","Clicar na lupa da lista, digitar * seguido do termo e pressionar Enter","Usar aspas duplas ao redor do termo no Global Search","Clicar em Advanced Filter e marcar a opção 'wildcard'"], a:1, e:"Para usar curinga em uma busca de lista, o usuário clica no ícone de lupa (magnifier) da lista, digita o asterisco (*) seguido do termo de busca (ex: *email) e pressiona Enter. O asterisco funciona como curinga, retornando registros que contenham o termo em qualquer posição."},
  {d:1, q:"Como acessar o activity stream de uma tarefa diretamente a partir da lista 'My Work'?", o:["Clicar no número da tarefa para abrir o formulário completo","Selecionar o ícone de activity stream ao lado da tarefa na lista My Work","Clicar com botão direito na tarefa e escolher 'View Activity'","Acessar Connect > My Activities"], a:1, e:"Na lista 'My Work', cada tarefa possui um ícone de activity stream (stream de atividade) ao seu lado. Clicar nesse ícone abre o activity stream daquela tarefa sem precisar abrir o formulário completo, agilizando a visualização de atualizações."},
  {d:1, q:"Qual ícone em uma List View do ServiceNow indica que um campo pode ser editado diretamente na lista (edição inline)?", o:["Ícone de engrenagem (gear)","Ícone de lápis (pencil)","Ícone de mais (+)","Ícone de olho (eye)"], a:1, e:"O ícone de lápis (pencil) aparece ao passar o cursor sobre um campo em uma lista, indicando que aquele campo suporta edição inline. Clicar nele permite editar o valor diretamente na lista, sem precisar abrir o formulário do registro."},
  {d:1, q:"Quais são duas formas de acessar o configurador de layout de formulário (Form Layout/Form Design) no ServiceNow?", o:["Clicar no botão Configure no banner, ou acessar System UI > Forms","Clicar com botão direito no cabeçalho do formulário e escolher Configure > Form Layout, ou acessar o menu de contexto e selecionar Configure > Form Design","Pressionar Ctrl+Alt+F, ou acessar System Properties > Form Design","Acessar o Application Navigator em System Definition > Forms, ou usar o Global Search por 'Form Layout'"], a:1, e:"O configurador de formulário pode ser acessado de duas formas principais: (1) clicar com botão direito no cabeçalho do formulário e navegar em Configure > Form Layout (ou Form Design); (2) acessar o menu de contexto do formulário e selecionar Configure > Form Design ou Form Layout, dependendo da versão da UI."},

  // ===== NEW D2 QUESTIONS =====
  {d:2, q:"No Service Catalog e no Flow Designer, qual é o significado do valor especial 'Offering.None'?", o:["Indica que a oferta do catálogo está desativada temporariamente","Indica que nenhuma oferta (offering) está associada ao item do catálogo","Representa uma oferta padrão criada automaticamente pelo sistema","Indica que a oferta está aguardando aprovação do administrador"], a:1, e:"'Offering.None' é um valor especial usado quando um item de catálogo não possui nenhuma oferta (offering) configurada. Ele é utilizado no Flow Designer e no Service Catalog para indicar a ausência de associação com uma oferta específica."},
  {d:2, q:"Qual botão ou ação é utilizado para executar um script background no ServiceNow?", o:["Execute","Submit","Run","Process"], a:2, e:"O botão 'Run' é utilizado para executar scripts background e relatórios no ServiceNow. Scripts background são acessados via System Definition > Scripts - Background e permitem executar código Groovy/JavaScript diretamente na instância."},
  {d:2, q:"Quais são dois benefícios de utilizar Update Sets separados por funcionalidade em vez de um único Update Set grande?", o:["Reduzir o tamanho dos arquivos de exportação e acelerar a transmissão entre instâncias","Reduzir conflitos potenciais e facilitar a identificação e revisão das alterações","Permitir que múltiplos administradores exportem ao mesmo tempo e aumentar a segurança","Automatizar a implantação entre ambientes e eliminar a necessidade de aprovação"], a:1, e:"Utilizar Update Sets separados por funcionalidade ajuda a reduzir conflitos potenciais (pois as mudanças são isoladas por área) e facilita a identificação e revisão das alterações (pois cada Update Set tem um escopo claro e definido)."},
  {d:2, q:"Qual ferramenta do ServiceNow é utilizada para orquestrar processos de múltiplas etapas que envolvem diferentes departamentos?", o:["Flow Designer","Workflow Editor","Process Automation Designer","Orchestration Studio"], a:2, e:"O Process Automation Designer é a ferramenta do ServiceNow para orquestrar processos complexos e de múltiplas etapas que cruzam departamentos. Ele é diferente do Flow Designer, que é mais adequado para automações simples dentro de um único fluxo."},
  {d:2, q:"Por que um administrador precisa adicionar manualmente uma homepage a um Update Set?", o:["Porque homepages são protegidas por escopo de aplicação e não podem ser exportadas automaticamente","Porque homepages não são capturadas automaticamente nos Update Sets pelo ServiceNow","Porque homepages precisam ser recriadas manualmente em cada instância de destino","Porque homepages dependem de permissões de usuário que variam entre instâncias"], a:1, e:"Homepages não são capturadas automaticamente nos Update Sets pelo ServiceNow. Assim como Schedules e Scheduled Jobs, as homepages precisam ser adicionadas manualmente ao Update Set pelo administrador para serem transportadas entre instâncias."},
  {d:2, q:"Onde um administrador do ServiceNow pode encontrar aplicações certificadas e plug-ins para instalar em sua instância?", o:["ServiceNow Community","ServiceNow Developer Portal","ServiceNow Store","ServiceNow Knowledge Base"], a:2, e:"A ServiceNow Store é o marketplace oficial onde administradores podem encontrar, avaliar e instalar aplicações certificadas e plug-ins para suas instâncias. Ela oferece tanto aplicações gratuitas quanto pagas, todas verificadas pela ServiceNow."},
  {d:2, q:"Qual é uma característica importante dos plugins no ServiceNow que os administradores devem conhecer?", o:["Plugins podem ser instalados e desinstalados a qualquer momento sem impacto no sistema","Plugins uma vez instalados não podem ser desinstalados","Plugins requerem reinicialização da instância após a instalação","Plugins são instalados automaticamente com base nas licenças adquiridas"], a:1, e:"Uma característica fundamental dos plugins no ServiceNow é que, uma vez instalados, eles não podem ser desinstalados. Por isso, é importante avaliar cuidadosamente antes de ativar um plugin, especialmente em instâncias de produção."},
  {d:2, q:"Qual tipo de métrica o Performance Analytics do ServiceNow é projetado para gerenciar e monitorar?", o:["SLA (Service Level Agreements)","KPIs (Key Performance Indicators)","ROI (Return on Investment)","TCO (Total Cost of Ownership)"], a:1, e:"O Performance Analytics do ServiceNow é projetado para gerenciar e monitorar KPIs (Indicadores-Chave de Desempenho). Ele permite acompanhar tendências ao longo do tempo, diferentemente de Reports, que fornece snapshots pontuais dos dados."},
  {d:2, q:"Como um administrador pode configurar o sistema para registrar automaticamente quando ocorre um impersonamento (impersonation) de usuário?", o:["Habilitar a propriedade glide.security.audit em System Properties","Ativar o script 'activate glide.sys.log_impersonation' no sistema","Configurar uma Business Rule na tabela sys_user para monitorar impersonamento","Criar um Scheduled Job que verifica os logs de acesso diariamente"], a:1, e:"Para registrar quando um administrador realiza impersonamento de usuário, é necessário ativar o script 'activate glide.sys.log_impersonation'. Isso garante auditoria e rastreabilidade das ações realizadas sob impersonamento."},
  {d:2, q:"Qual módulo do ServiceNow é utilizado para análise de tendências e acompanhamento de KPIs ao longo do tempo?", o:["Reports","Performance Analytics","Service Analytics","Operational Intelligence"], a:1, e:"O Performance Analytics é o módulo do ServiceNow específico para análise de tendências e acompanhamento de KPIs ao longo do tempo. Diferente dos Reports (que são snapshots pontuais), o Performance Analytics coleta dados historicamente e permite visualizar evolução e tendências."},
  {d:2, q:"Qual é o mecanismo principal utilizado para transportar customizações entre instâncias no ServiceNow?", o:["Application Scope Export","System Clone","Update Sets","Configuration Backup"], a:2, e:"Update Sets são o mecanismo principal para transportar customizações entre instâncias do ServiceNow (por exemplo, de desenvolvimento para teste e produção). Eles capturam alterações de configuração e permitem aplicá-las em outras instâncias de forma controlada."},
  {d:2, q:"Quais dos seguintes itens NÃO são capturados automaticamente em Update Sets pelo ServiceNow?", o:["Business Rules e Client Scripts","Schedules, Scheduled Jobs e Home Pages","UI Policies e UI Actions","Tabelas e campos customizados"], a:1, e:"Schedules, Scheduled Jobs e Home Pages são exemplos de itens que NÃO são capturados automaticamente em Update Sets. O administrador precisa adicioná-los manualmente ao Update Set antes de exportar, caso precise transportá-los entre instâncias."},
  {d:2, q:"Qual é o primeiro passo que um desenvolvedor deve realizar quando precisa trabalhar com uma aplicação que ainda não está ativada em sua instância de desenvolvimento pessoal?", o:["Solicitar ao administrador que instale a aplicação via ServiceNow Store","Criar uma cópia local da aplicação usando o Application Manager","Ativar o plugin da aplicação na instância de desenvolvimento pessoal","Importar o Update Set da aplicação a partir da instância de produção"], a:2, e:"Quando um desenvolvedor precisa trabalhar com uma aplicação ainda não ativada, o primeiro passo é ativar o plugin da aplicação em sua instância de desenvolvimento pessoal (Personal Developer Instance - PDI). Isso disponibiliza a aplicação para que o desenvolvimento possa ser iniciado."},
  {d:2, q:"Como funcionalidades adicionais são entregues e instaladas no ServiceNow para expandir as capacidades da plataforma?", o:["Mediante atualizações automáticas da plataforma (upgrades)","Através de plugins que são ativados na instância","Por meio de importação de scripts XML da ServiceNow Community","Via integração direta com APIs externas configuradas pelo administrador"], a:1, e:"No ServiceNow, funcionalidades adicionais são entregues e instaladas por meio de plugins. Os plugins são componentes modulares que estendem as capacidades da plataforma e podem ser ativados conforme a necessidade, geralmente a partir da ServiceNow Store ou do Plugin Manager."},
  {d:2, q:"Qual recurso de pesquisa avançada do ServiceNow permite que os usuários realizem buscas utilizando linguagem natural?", o:["Advanced Search Filter","Natural Language Query","Global Text Search","Smart Search Assistant"], a:1, e:"O recurso de Natural Language Query (Consulta em Linguagem Natural) permite que os usuários pesquisem no ServiceNow usando frases em linguagem cotidiana, em vez de filtros técnicos estruturados. Isso facilita o acesso a informações para usuários não técnicos."},
  {d:2, q:"Qual é uma boa prática importante em relação ao Default Update Set no ServiceNow?", o:["O Default Update Set deve ser usado para todas as alterações de configuração em produção","O Default Update Set não deve ser utilizado para transportar customizações entre instâncias","O Default Update Set deve ser completado e exportado ao final de cada sprint","O Default Update Set é o único tipo de Update Set compatível com instâncias de versões anteriores"], a:1, e:"Uma boa prática fundamental é não utilizar o Default Update Set para mover customizações entre instâncias. O Default Update Set é um conjunto genérico e pode conter alterações mistas e não relacionadas, o que dificulta o gerenciamento e aumenta o risco de problemas na implantação."},
  {d:2, q:"Ao aplicar Update Sets remotos na instância de destino, quais são os dois modos disponíveis?", o:["Import e Export","Preview e Batch","Validate e Deploy","Test e Promote"], a:1, e:"Ao aplicar Update Sets remotos, existem dois modos disponíveis: Preview (Visualização), que permite verificar possíveis problemas e conflitos antes de aplicar as alterações, e Batch, que permite aplicar múltiplos Update Sets de uma só vez na instância de destino."},
  {d:2, q:"Qual é a finalidade principal do módulo Performance Analytics em comparação com os Reports tradicionais do ServiceNow?", o:["Performance Analytics gera relatórios em tempo real, enquanto Reports trabalha apenas com dados históricos","Performance Analytics acompanha tendências ao longo do tempo, enquanto Reports fornece snapshots pontuais dos dados","Performance Analytics é voltado para gestores, enquanto Reports é destinado apenas a técnicos","Performance Analytics suporta exportação para Excel, ao contrário dos Reports tradicionais"], a:1, e:"A principal diferença é que o Performance Analytics é projetado para acompanhar tendências e evolução de KPIs ao longo do tempo, coletando dados históricos sistematicamente. Já os Reports tradicionais fornecem snapshots pontuais dos dados no momento da execução, sem análise de tendências temporais."},

  // ===== NEW D3 QUESTIONS (batch 1) =====
  {d:3, q:"Qual ferramenta do ServiceNow permite automatizar lógica de negócio sem escrever código, usando uma interface visual de arrastar e soltar?", o:["Workflow Editor","Flow Designer","Business Rules","Script Include"], a:1, e:"O Flow Designer é a ferramenta no-code/low-code do ServiceNow que permite criar automações de processos de negócio usando uma interface visual, sem necessidade de escrever código. O Workflow Editor é a alternativa legada."},
  {d:3, q:"Qual tipo de item do Service Catalog deve ser criado quando se deseja permitir que os usuários solicitem múltiplos catalog items em uma única transação?", o:["Record Producer","Catalog Item","Order Guide","Content Item"], a:2, e:"O Order Guide (Guia de Pedido) permite agrupar múltiplos catalog items em uma única solicitação, facilitando pedidos que envolvem vários produtos ou serviços ao mesmo tempo."},
  {d:3, q:"Quando uma Knowledge Base no ServiceNow não possui critérios de acesso (User Criteria) configurados, quem pode acessá-la?", o:["Apenas usuários com role knowledge_admin","Apenas usuários do grupo de suporte","Qualquer usuário ativo na instância","Apenas usuários que fazem parte de um grupo específico"], a:2, e:"Se uma Knowledge Base não tem User Criteria configurado, ela fica acessível a qualquer usuário ativo da instância por padrão. User Criteria são necessários para restringir o acesso."},
  {d:3, q:"Qual permissão de Knowledge Base permite que um usuário crie e edite artigos dentro dela?", o:["can read","can contribute","can manage","can publish"], a:1, e:"A permissão 'can contribute' habilita o usuário a criar e editar artigos dentro da Knowledge Base. 'can read' é somente leitura, 'can manage' dá controle total, e 'can publish' permite publicar artigos."},
  {d:3, q:"Qual é o status do Workflow Editor no ServiceNow em relação ao Flow Designer?", o:["O Workflow Editor é a ferramenta recomendada para novos desenvolvimentos","O Workflow Editor é legado e não é recomendado para novos desenvolvimentos","O Workflow Editor foi completamente removido da plataforma","O Workflow Editor e o Flow Designer têm funcionalidades idênticas"], a:1, e:"O Workflow Editor é uma ferramenta legada de automação de processos. A ServiceNow recomenda o uso do Flow Designer para novos desenvolvimentos, pois oferece interface moderna, melhor manutenção e integração com IntegrationHub."},
  {d:3, q:"Qual módulo do ServiceNow é utilizado para análise de tendências de dados ao longo do tempo, com dashboards e scorecards de KPIs?", o:["Report Designer","Performance Analytics","Dashboards","Analytics Hub"], a:1, e:"O Performance Analytics é o módulo do ServiceNow dedicado à análise histórica de dados ao longo do tempo, permitindo acompanhar tendências por meio de scorecards, widgets e dashboards com KPIs."},
  {d:3, q:"Como configurar uma notificação de email para que ela seja enviada ao gerente do solicitante (caller) de um incidente?", o:["Adicionar o campo Manager na aba 'Who will receive' diretamente","Na aba 'Who will receive', adicionar o campo Caller e fazer dot-walk até o campo Manager","Criar um Business Rule para enviar o email via script","Adicionar o gerente manualmente em cada notificação"], a:1, e:"No ServiceNow, para enviar uma notificação ao gerente do solicitante, deve-se acessar a aba 'Who will receive' da notificação, adicionar o campo Caller e usar dot-walk (navegar pelo relacionamento) até o campo Manager do registro do usuário."},
  {d:3, q:"Qual tipo de evento (When) deve ser selecionado em uma notificação para que ela seja disparada quando uma tarefa é atribuída a um usuário ou grupo?", o:["Created","Updated","Assignment","Approval"], a:2, e:"O tipo de evento 'Assignment' dispara a notificação especificamente quando uma tarefa é atribuída a um usuário ou grupo, informando o responsável pelo trabalho."},
  {d:3, q:"Quais das seguintes opções são definições corretas do que é um Grupo (Group) no ServiceNow? (Selecione duas)", o:["Um conjunto de roles de sistema","Uma equipe de usuários com responsabilidades compartilhadas","Uma coleção de usuários usada para atribuição de trabalho e segurança","Uma lista de Configuration Items relacionados"], a:2, e:"No ServiceNow, um Grupo é definido como uma equipe de usuários e também como uma coleção de usuários, ambos usados para atribuir tarefas, conceder acesso e organizar responsabilidades na plataforma."},
  {d:3, q:"Qual pré-requisito é necessário para ativar o módulo Performance Analytics em uma instância ServiceNow?", o:["Ter o role security_admin","Concluir o curso de Performance Analytics no Now Learning","Ter pelo menos 1.000 registros na instância","Possuir o plugin de ITSM ativado"], a:1, e:"Para ativar o Performance Analytics, é necessário que o administrador conclua o curso de Performance Analytics no Now Learning (plataforma de treinamento da ServiceNow), garantindo o conhecimento necessário para configurá-lo corretamente."},
  {d:3, q:"Quais são os dois componentes principais que iniciam a execução de um Flow no Flow Designer?", o:["Action e Step","Trigger e Condition","Script e Subflow","Input e Output"], a:1, e:"Um Flow no Flow Designer começa com um Trigger (evento que inicia o flow, como criação de registro ou agendamento) e uma Condition (condição opcional que filtra quando o flow deve executar)."},
  {d:3, q:"Qual combinação de componentes é usada para controlar o comportamento dinâmico de campos em formulários no ServiceNow?", o:["Business Rules e Script Includes","UI Policies e UI Actions","UI Policies e UI Policy Actions","Client Scripts e Server Scripts"], a:2, e:"UI Policies definem as condições para mudar o comportamento dos campos, enquanto UI Policy Actions especificam o que acontece (tornar campo obrigatório, somente leitura ou visível/invisível) quando a condição é atendida."},
  {d:3, q:"Quais ferramentas são usadas para implementar lógica de validação e comportamento no lado cliente (navegador) no ServiceNow?", o:["Business Rules e Script Includes","UI Policies e Client Scripts","Server Scripts e Workflows","Data Policies e Transform Maps"], a:1, e:"UI Policies e Client Scripts são as ferramentas do lado cliente (client-side): UI Policies controlam comportamento de campos sem código, e Client Scripts permitem lógica JavaScript personalizada que executa no navegador do usuário."},
  {d:3, q:"Qual tipo de critério define um User Criteria complexo com múltiplas condições, como 'membros do grupo ACME Manager, que também fazem parte de RH e da região ACME América do Norte'?", o:["Role-based Criteria","Simple User Criteria","Advanced User Criteria com condições AND/OR","Group Membership Criteria"], a:2, e:"User Criteria avançados permitem combinar múltiplas condições usando operadores AND/OR, possibilitando configurar regras complexas baseadas em grupo, departamento, localização e outras propriedades do usuário."},
  {d:3, q:"Quais são exemplos de módulos/aplicações disponíveis na plataforma ServiceNow além do ITSM tradicional?", o:["Human Resources (HR) e Security Operations","Word Processor e Spreadsheet","Email Client e Video Conferencing","Asset Tracker e GPS Navigation"], a:0, e:"O ServiceNow oferece aplicações além do ITSM, incluindo Human Resources Service Delivery (HRSD) para gestão de RH e Security Operations (SecOps) para resposta a incidentes de segurança, entre outras aplicações para diferentes departamentos."},
  {d:3, q:"Quais são duas maneiras de aprovar um registro de aprovação no ServiceNow?", o:["Clicar em 'Submit' no formulário e enviar um email de confirmação","Clicar com botão direito no número da aprovação e selecionar 'Approve', ou selecionar o registro marcando a caixa de seleção e clicar no ícone verde de aprovação","Acionar um flow de aprovação e aguardar confirmação automática","Enviar SMS para o sistema e usar autenticação de dois fatores"], a:1, e:"No ServiceNow existem múltiplas formas de aprovar: clicar com botão direito no número do registro de aprovação e selecionar 'Approve' no menu contextual, ou selecionar o registro via checkbox na lista e clicar no ícone verde (checkmark) de aprovação em lote."},
  {d:3, q:"Qual módulo do ServiceNow é responsável por gerenciar, organizar e publicar artigos de conhecimento para autoatendimento?", o:["Service Catalog","Problem Management","Knowledge Management","Service Portal"], a:2, e:"O módulo Knowledge Management é responsável por gerenciar o ciclo de vida completo dos artigos de conhecimento, desde a criação até a publicação e retirada, organizando-os em Knowledge Bases para acesso pelos usuários."},
  {d:3, q:"Qual role é necessária para gerenciar as configurações de uma Knowledge Base no ServiceNow, como critérios de acesso e configurações gerais?", o:["itil","knowledge_user","knowledge_admin","admin"], a:2, e:"A role 'knowledge_admin' concede permissão para gerenciar configurações de uma Knowledge Base, incluindo critérios de acesso (User Criteria), fluxos de aprovação, categorias e outras configurações da base de conhecimento."},
  {d:3, q:"Como adicionar campos personalizados a um Catalog Item no Service Catalog do ServiceNow?", o:["Criar novas colunas diretamente na tabela sc_cat_item","Adicionar variáveis (variables) ao Catalog Item","Usar um Business Rule para injetar campos adicionais","Modificar o formulário padrão de Task"], a:1, e:"Campos personalizados em um Catalog Item são adicionados por meio de Variáveis (Variables). Cada variável representa um campo de entrada que o usuário preenche ao solicitar o item, como caixas de texto, listas suspensas, checkboxes, etc."},
  {d:3, q:"Quando múltiplos Catalog Items compartilham os mesmos campos de entrada, qual é a boa prática recomendada no ServiceNow?", o:["Duplicar as variáveis em cada Catalog Item individualmente","Criar um Variable Set único com as variáveis compartilhadas e reutilizá-lo nos Catalog Items","Criar uma tabela customizada para armazenar as variáveis compartilhadas","Usar um Record Producer em vez de Catalog Items"], a:1, e:"Variable Sets permitem agrupar variáveis reutilizáveis que podem ser associadas a múltiplos Catalog Items, evitando duplicação e facilitando a manutenção: alterar o Variable Set reflete automaticamente em todos os itens que o utilizam."},
  {d:3, q:"No contexto do Service Catalog, qual ferramenta é usada para automatizar o fulfillment (atendimento) de um Catalog Item?", o:["Workflow Editor","Email Notifications","Flows (Flow Designer)","Business Rules"], a:2, e:"Os Flows do Flow Designer são a ferramenta recomendada para automatizar o processo de fulfillment de Catalog Items, orquestrando ações como criação de tarefas, aprovações, notificações e integrações quando um item é solicitado."},
  {d:3, q:"Quais ações um usuário com a role 'knowledge_admin' pode executar no ServiceNow?", o:["Criar tabelas de banco de dados e modificar ACLs","Escrever artigos de conhecimento e criar uma fonte de dados (data source) para importação","Gerenciar usuários do sistema e configurar plugins","Escrever artigos de conhecimento e gerenciar configurações da Knowledge Base"], a:3, e:"Um usuário com role 'knowledge_admin' pode escrever e gerenciar artigos de conhecimento, além de gerenciar configurações da Knowledge Base como User Criteria, categorias e fluxos de aprovação. Criar data sources ou gerenciar plugins requer roles administrativas de maior escopo."},
  {d:3, q:"Quais critérios podem ser usados pelo Assignment Lookup Rules para atribuir tarefas automaticamente no ServiceNow?", o:["Apenas categoria e subcategoria","Grupos por escalonamento, habilidades, disponibilidade, prioridade e técnico preferido","Apenas localização geográfica e horário","Apenas o histórico de atendimento do técnico"], a:1, e:"O Assignment Lookup Rules pode usar múltiplos critérios para atribuir tarefas: grupo on-call, habilidades (skills) do técnico, disponibilidade, prioridade mais alta e técnico preferido do solicitante, entre outros fatores configuráveis."},
  {d:3, q:"Qual seção de um registro no ServiceNow exibe tarefas relacionadas e registros filhos vinculados ao registro principal?", o:["Activity Section","Notes Tab","Related Items","Work Notes"], a:2, e:"A seção 'Related Items' (ou Related Lists) exibe registros relacionados ao registro principal, como tarefas filhas, aprovações, CIs associados e outros registros vinculados por relacionamento."},
  {d:3, q:"Qual é a principal diferença entre uma Notification do tipo 'Email' baseada em 'Record Insert' versus 'Record Update' no ServiceNow?", o:["Não há diferença, ambas enviam emails da mesma forma","'Record Insert' dispara apenas na criação do registro; 'Record Update' dispara quando campos específicos são alterados em um registro existente","'Record Insert' é mais rápida que 'Record Update'","'Record Update' envia para mais destinatários que 'Record Insert'"], a:1, e:"Uma Notification baseada em 'Record Insert' é disparada apenas quando um novo registro é criado na tabela configurada, enquanto 'Record Update' é disparada quando um registro existente é atualizado, podendo ser filtrada por campos específicos que mudaram."},

  // ===== NEW D3 QUESTIONS (batch 2) =====
  {d:3, q:"Qual tabela do ServiceNow armazena os itens individuais solicitados dentro de uma requisição do Service Catalog (também conhecidos como RITMs)?", o:["sc_request","sc_req_item","sc_task","sc_catalog_item"], a:1, e:"A tabela 'sc_req_item' (Requested Item) armazena cada item individual solicitado pelo usuário. Cada RITM é um registro separado nessa tabela e está associado a uma requisição pai (sc_request)."},
  {d:3, q:"Ao customizar o layout de um formulário no ServiceNow, como um administrador pode criar uma nova seção com título personalizado?", o:["Arrastar um campo especial de seção para o formulário","Clicar com o botão direito no cabeçalho do formulário e selecionar 'Add Section'","Selecionar 'Name the section' ao adicionar uma nova seção no Form Layout","Criar uma nova view no Form Designer e nomear a view"], a:2, e:"No Form Layout, ao adicionar uma nova seção, o administrador pode usar a opção 'Name the section' para definir um título personalizado para aquela seção, organizando visualmente os campos do formulário."},
  {d:3, q:"Quais são os principais benefícios de utilizar o IntegrationHub e o Flow Designer em vez de criar integrações customizadas com scripts no ServiceNow?", o:["Permite apenas integrações com produtos ServiceNow","Reduz a necessidade de scripting manual, diminui a dívida técnica e facilita integrações","Elimina completamente a necessidade de configuração","Funciona apenas com REST APIs públicas"], a:1, e:"O IntegrationHub e o Flow Designer reduzem o scripting manual, diminuem a dívida técnica (menos código para manter) e proporcionam integrações mais suaves e padronizadas com sistemas externos, usando spokes pré-construídos."},
  {d:3, q:"Uma empresa precisa oferecer um laptop no Service Catalog em três configurações diferentes (básica, intermediária e avançada). Qual é a abordagem recomendada?", o:["Criar três catalog items separados, um para cada configuração","Criar um catalog item com um Variable Set para capturar a configuração desejada","Criar um catalog item com variáveis do tipo checkbox para cada opção","Todas as alternativas anteriores são abordagens válidas"], a:3, e:"Existem múltiplas abordagens válidas: criar itens separados para cada variação, usar um Variable Set para reutilizar variáveis em diferentes itens, ou usar variáveis checkbox. A melhor depende do contexto e da complexidade das variações."},
  {d:3, q:"Um administrador percebe que determinadas customizações, como homepages personalizadas, não estão sendo capturadas automaticamente pelo Update Set ativo. O que deve ser feito para incluí-las?", o:["Ativar a opção 'Track all changes' nas configurações do Update Set","Adicionar manualmente esses itens ao Update Set","Criar um novo Update Set específico para esse tipo de customização","Usar o Export XML e importar no Update Set"], a:1, e:"Nem todas as customizações são capturadas automaticamente pelos Update Sets. Itens como homepages precisam ser adicionados manualmente ao Update Set ativo, acessando o registro e selecionando a opção de adicionar ao Update Set."},
  {d:3, q:"No modelo de dados do Service Catalog do ServiceNow, qual das afirmações a seguir descreve corretamente um relacionamento existente?", o:["Um fornecedor vende apenas um produto","Um produto pode ser vendido por múltiplos fornecedores","Uma requisição pode conter apenas um item solicitado","Um item solicitado pertence a múltiplas requisições"], a:1, e:"No modelo de dados do Service Catalog, um produto pode ser vendido por múltiplos fornecedores (relação muitos-para-muitos entre produtos e fornecedores). Além disso, fornecedores podem vender múltiplos produtos e uma requisição pode conter muitos itens."},
  {d:3, q:"Para criar emails corporativos padronizados no ServiceNow, com logotipo e rodapé padrão da empresa, quais dois componentes são necessários?", o:["Email template e Email script","Email notification e Email relay","Email template da empresa e Email header/footer da empresa","Email layout e Email trigger"], a:2, e:"Para padronizar emails corporativos no ServiceNow, são necessários dois componentes: o 'Email Template' (que define o conteúdo reutilizável) e o 'Email Header and Footer' (que define o cabeçalho e rodapé visuais com a identidade da empresa)."},
  {d:3, q:"Qual ferramenta do ServiceNow permite criar e gerenciar catalog items de forma visual e guiada, sem necessidade de navegar por múltiplos menus?", o:["Service Portal Designer","Flow Designer","Catalog Builder","Form Designer"], a:2, e:"O Catalog Builder é a ferramenta visual do ServiceNow para criar e gerenciar catalog items de forma intuitiva. Ele guia o administrador por todas as etapas necessárias (variáveis, fluxos, aprovações) em uma interface unificada."},
  {d:3, q:"Um usuário precisa navegar até o registro pai de uma tarefa de catálogo (Catalog Task). Por qual caminho ele deve acessar?", o:["Catalog Task > Related Items","Catalog Task > Parent","Catalog Task > Origin Record","Catalog Task > Linked Request"], a:1, e:"Para acessar o registro pai de uma Catalog Task, o usuário deve usar o campo 'Parent' no registro da tarefa, que aponta para o RITM (Requested Item) ao qual essa tarefa pertence."},
  {d:3, q:"Como um administrador do ServiceNow pode controlar quais usuários têm permissão para visualizar artigos específicos em uma Knowledge Base?", o:["Configurando roles diretamente no artigo","Usando User Criteria associados à Knowledge Base ou aos artigos","Definindo ACLs na tabela kb_knowledge","Criando grupos de acesso no Active Directory"], a:1, e:"O mecanismo de 'User Criteria' permite definir regras baseadas em usuários, grupos, roles e outras condições para controlar quem pode ler, contribuir ou gerenciar artigos em uma Knowledge Base do ServiceNow."},
  {d:3, q:"Um administrador precisa restringir a leitura de artigos de uma Knowledge Base apenas para membros do grupo de RH. Quais são duas formas de implementar isso?", o:["Adicionar User Criteria no grupo RH e remover o campo público do artigo","Adicionar User Criteria na lista 'Can Read' do artigo e adicionar User Criteria na lista 'Can Read' da categoria","Criar uma ACL para a tabela kb_knowledge e configurar scripted restrictions","Definir o artigo como rascunho e compartilhar o link apenas com o grupo de RH"], a:1, e:"É possível restringir o acesso a artigos de duas formas: adicionando User Criteria diretamente na lista 'Can Read' do artigo específico, ou adicionando User Criteria na lista 'Can Read' da categoria de artigos, aplicando a restrição a todos os artigos daquela categoria."},
  {d:3, q:"No ServiceNow, a quais tipos de entidade é possível atribuir roles diretamente?", o:["Apenas a usuários individuais","Apenas a grupos","A usuários e a grupos","A usuários, grupos e departamentos"], a:2, e:"No ServiceNow, roles podem ser atribuídas diretamente a usuários individuais (User records) e a grupos (Group records). Quando atribuída a um grupo, todos os membros do grupo herdam automaticamente a role."},
  {d:3, q:"Ao testar o fluxo de aprovação de um catalog item no ServiceNow, quais passos o administrador deve seguir para simular o processo corretamente?", o:["Usar a conta de admin, impersonar o solicitante e garantir que o registro do solicitante tenha um gerente definido","Criar um usuário de teste, atribuir a role 'approver_user' e submeter o pedido","Desativar temporariamente as aprovações e reativar após o teste","Usar o modo de simulação do Flow Designer com dados de teste"], a:0, e:"Para testar o fluxo de aprovação corretamente, o administrador deve: usar a conta de admin (com permissões), impersonar o usuário solicitante para simular a experiência real, e garantir que o registro desse usuário tenha um gerente especificado (pois o fluxo de aprovação geralmente encaminha para o gerente)."},
  {d:3, q:"No Flow Designer do ServiceNow, como é possível utilizar um dado capturado pelo gatilho (trigger) em uma ação subsequente do fluxo?", o:["Declarar uma variável global no script da ação","Arrastar o data pill do trigger para o campo da ação desejada","Copiar e colar o valor do campo entre as etapas","Usar um step de 'Set Variables' antes da ação"], a:1, e:"No Flow Designer, os dados disponíveis no contexto do fluxo (como campos do registro que disparou o trigger) são representados por 'data pills'. Para usar esses dados em uma ação, basta arrastar o data pill correspondente até o campo desejado na configuração da ação."},
  {d:3, q:"Quais dos itens a seguir são exemplos de ações disponíveis nativamente no Flow Designer do ServiceNow?", o:["Send Email, Run Script, Query Database, Update Table","Wait for Condition, Create Record, Look Up Record, Ask for Approval","Start Timer, Merge Records, Archive Data, Publish Event","Call REST API, Execute Query, Transform Data, Send Push Notification"], a:1, e:"O Flow Designer oferece ações nativas como: Wait for Condition (aguardar uma condição), Create Record (criar registro), Look Up Record (buscar registro) e Ask for Approval (solicitar aprovação), que permitem construir fluxos complexos sem scripting."},
  {d:3, q:"Qual recurso do ServiceNow utiliza inteligência artificial conversacional para automatizar interações de suporte e atendimento ao usuário?", o:["Service Portal","Now Assist","Virtual Agent","Performance Analytics"], a:2, e:"O Virtual Agent é a ferramenta do ServiceNow que usa IA conversacional (NLU - Natural Language Understanding) para automatizar interações de suporte, permitindo que usuários resolvam problemas e façam solicitações através de conversas em linguagem natural."},
  {d:3, q:"Em qual seção do registro de um CI no CMDB é possível visualizar os outros CIs com os quais ele possui relacionamentos?", o:["Dependências","Relacionamentos (Relationships)","Conexões","Hierarquia"], a:1, e:"A seção 'Relationships' (Relacionamentos) em um registro de CI no CMDB exibe todos os CIs relacionados, mostrando o tipo de relacionamento (depende de, usado por, hospedado em, etc.) e permitindo navegar pela topologia do ambiente."},
  {d:3, q:"Quais são os benefícios de utilizar o IntegrationHub do ServiceNow em vez de desenvolver integrações customizadas?", o:["Limita as integrações a APIs REST públicas e reduz custos de licença","Disponibiliza spokes gratuitos na ServiceNow Store, reduz a necessidade de código e automatiza o gerenciamento de eventos","Elimina a necessidade de autenticação em sistemas externos","Funciona apenas com produtos da suite Now Platform"], a:1, e:"O IntegrationHub oferece spokes gratuitos disponíveis na ServiceNow Store para conectar sistemas populares, reduz a necessidade de escrever código personalizado e automatiza o gerenciamento de eventos de sistemas externos de forma padronizada."},
  {d:3, q:"Ao criar a navegação (menus e módulos) para uma nova tabela personalizada no ServiceNow, quais passos são necessários?", o:["Criar um Application Menu com o mesmo nome da tabela e criar um Module com o plural do label da tabela","Editar o arquivo navigation.xml e adicionar as entradas manualmente","Criar uma nova Application Scope e publicar os módulos","Usar o App Engine Studio para gerar automaticamente os menus"], a:0, e:"Ao criar navegação para uma nova tabela, o administrador deve: criar um Application Menu (com o mesmo nome da tabela ou do aplicativo) e criar um Module dentro desse menu usando o plural do label da tabela como título, apontando para a list view da tabela."},
  {d:3, q:"Onde no ServiceNow um administrador configura notificações de email para serem enviadas automaticamente quando determinados eventos ocorrem?", o:["User Administration > Notifications","System Properties > Email Settings","System Notification > Email > Notifications","Setup > Communication > Email Templates"], a:2, e:"As notificações de email no ServiceNow são configuradas em 'System Notification > Email > Notifications'. Nessa seção, o administrador define quando a notificação é enviada (evento ou condição), para quem é enviada e qual o conteúdo (usando templates)."},

  // ===== NEW D4 QUESTIONS =====
  {d:4, q:"No Flow Designer, o que representa um 'Data Pill'?", o:["Um valor fixo definido em tempo de design","O valor em tempo de execução de um campo de um registro, passado dinamicamente entre etapas","Um componente de interface para exibir dados no formulário","Um campo obrigatório do catálogo de serviços"], a:1, e:"Um Data Pill representa o valor em tempo de execução (runtime value) de um campo de um registro. Ao contrário de valores estáticos, ele é resolvido dinamicamente quando o flow é executado, permitindo passar informações entre triggers e ações."},
  {d:4, q:"Qual ferramenta do ServiceNow permite testar se um usuário específico atende aos critérios de acesso configurados em portais e knowledge bases?", o:["Access Control List Debugger","User Criteria Diagnostics","Impersonation Tool","Role Checker"], a:1, e:"User Criteria Diagnostics é a ferramenta que permite ao administrador testar se um usuário específico satisfaz os critérios de acesso (user criteria) configurados, sendo muito útil para depurar problemas de visibilidade no Service Portal e na knowledge base."},
  {d:4, q:"Como renomear apenas o rótulo (label) exibido de um campo no formulário sem alterar seu nome técnico no banco de dados?", o:["Editar diretamente o dicionário de dados na tabela sys_dictionary","Clicar com o botão direito no campo e selecionar 'Configure Label' ou 'Configure Dictionary'","Criar um novo campo com o nome desejado e desativar o antigo","Usar um UI Script para sobrescrever o label em tempo de execução"], a:1, e:"Ao clicar com o botão direito no rótulo de um campo no formulário e selecionar 'Configure Label' (ou 'Configure Dictionary'), é possível alterar o texto exibido para o usuário sem modificar o nome técnico do campo (column name), que permanece intacto no banco de dados."},
  {d:4, q:"Quais são os quatro tipos de Business Rule disponíveis no ServiceNow?", o:["Before, After, Async e Display","onCreate, onUpdate, onDelete e onQuery","Server, Client, Hybrid e Async","Insert, Update, Delete e Query"], a:0, e:"Os quatro tipos de Business Rule são: Before (executa antes de salvar no BD), After (executa após salvar no BD), Async (executa de forma assíncrona em segundo plano) e Display (executa antes de o formulário ser exibido ao usuário, podendo popular scratchpad)."},
  {d:4, q:"Qual linguagem de programação é usada para escrever scripts no ServiceNow (Business Rules, Client Scripts, etc.)?", o:["Python","Java","JavaScript","TypeScript"], a:2, e:"O ServiceNow utiliza JavaScript como linguagem de scripting em todos os seus componentes programáveis, incluindo Business Rules, Client Scripts, UI Scripts, Script Includes e mais. No servidor, é executado pelo motor Rhino/Nashorn da plataforma."},
  {d:4, q:"Onde um Client Script é executado no ServiceNow?", o:["No servidor de aplicação do ServiceNow","Em um worker assíncrono dedicado","No navegador do usuário (cliente)","Em um servidor intermediário de cache"], a:2, e:"Client Scripts são executados no navegador do usuário (lado cliente). Isso os diferencia das Business Rules, que executam no servidor. Por isso, Client Scripts têm acesso ao DOM e ao comportamento do formulário em tempo real, mas não devem ser usados para lógica sensível de negócio."},
  {d:4, q:"Qual é a principal diferença entre um Client Script e uma Business Rule?", o:["Client Scripts suportam mais tipos de operação que Business Rules","Client Script executa no navegador do usuário; Business Rule executa no servidor","Business Rules são configuradas por UI; Client Scripts só por código","Não há diferença funcional relevante entre eles"], a:1, e:"A diferença fundamental é o local de execução: Client Scripts rodam no navegador do usuário (lado cliente) e manipulam a interface do formulário, enquanto Business Rules rodam no servidor e interagem diretamente com o banco de dados, sendo mais seguras para lógica de negócio crítica."},
  {d:4, q:"Qual é a tabela base da hierarquia do CMDB no ServiceNow, da qual todos os tipos de CI herdam?", o:["cmdb_rel_ci","cmdb_ci_server","cmdb_ci","task_ci"], a:2, e:"A tabela cmdb_ci (Configuration Item) é a tabela-base do CMDB no ServiceNow. Todos os tipos específicos de CI (servidores, aplicações, hardware, etc.) são extensões (filhas) dessa tabela, herdando seus campos fundamentais como Name, Status e Assigned To."},
  {d:4, q:"Durante uma importação no ServiceNow, o que são 'Coalesce Fields'?", o:["Campos que mesclam duas colunas em uma durante a transformação","Campos usados como chave para identificar se um registro já existe na tabela destino, evitando duplicatas","Campos calculados automaticamente após a importação","Campos que agrupam registros relacionados em um único import set"], a:1, e:"Coalesce Fields são campos marcados como chave de correspondência (matching key) em um Transform Map. Quando o valor do campo coalesce coincide com um registro existente na tabela destino, o sistema atualiza esse registro em vez de criar um novo, evitando duplicatas."},
  {d:4, q:"O que é um 'Transform Map' no contexto de importação de dados no ServiceNow?", o:["Um mapa visual de relacionamento entre tabelas do CMDB","O componente que define como os campos da tabela de staging (Import Set) são mapeados para os campos da tabela de destino","Um relatório que exibe o resultado de uma importação","Uma política de transformação de formato de dados aplicada automaticamente"], a:1, e:"O Transform Map define o mapeamento entre as colunas da tabela de staging (Import Set table) e os campos da tabela de destino no ServiceNow. Ele também pode conter scripts de transformação, coalesce fields e scripts de limpeza de dados."},
  {d:4, q:"Como acessar o Flow Designer no ServiceNow via navegação de aplicativo?", o:["Service Management > Flow Designer","System Definition > Flow Designer","Process Automation > Flow Designer","Automation > Designer > Flows"], a:2, e:"O Flow Designer é acessado pelo menu de navegação em 'Process Automation > Flow Designer'. Essa ferramenta visual permite criar, editar e gerenciar flows, subflows e ações reutilizáveis sem necessidade de codificação extensiva."},
  {d:4, q:"Qual ferramenta do ServiceNow garante a qualidade e consistência dos dados independentemente do canal de entrada (formulário, API ou importação)?", o:["UI Policy","Business Rule","Data Policy","ACL (Access Control List)"], a:2, e:"Data Policies aplicam regras de obrigatoriedade e somente-leitura diretamente no nível do banco de dados, garantindo que as regras sejam respeitadas independentemente de como o dado é inserido: via formulário, web service, importação em lote ou qualquer outra interface."},
  {d:4, q:"Quais são os três componentes que formam uma condição de filtro no ServiceNow?", o:["Tabela, Coluna e Valor","Campo, Operador e Valor","Filtro, Condição e Regra","Chave, Comparador e Resultado"], a:1, e:"Uma condição de filtro no ServiceNow é composta por três elementos: Campo (o atributo do registro a ser avaliado), Operador (a relação de comparação, como 'is', 'contains', 'greater than') e Valor (o dado de referência para a comparação)."},
  {d:4, q:"Em um filtro de lista no ServiceNow, qual componente define a relação entre o campo e o valor (por exemplo, 'is', 'contains', 'greater than')?", o:["Condição","Critério","Operador","Parâmetro"], a:2, e:"O Operador é o componente que define como o campo se relaciona com o valor na condição de filtro. Exemplos comuns de operadores são: 'is', 'is not', 'contains', 'starts with', 'greater than', 'before' (para datas), entre outros."},
  {d:4, q:"Qual é a sequência correta de passos para criar um filtro com múltiplas condições (filtro composto) em uma lista no ServiceNow?", o:["Definir a primeira condição; clicar em 'AND'; definir a segunda condição; clicar em 'Run'","Abrir o filtro; clicar em 'New Group'; definir todas as condições; salvar","Usar o menu 'Advanced' para escrever o filtro em GlideRecord","Definir ambas as condições em um único campo separadas por vírgula"], a:0, e:"Para criar um filtro composto, o processo é: definir a primeira condição no filtro, clicar no botão 'AND' (ou 'OR') para adicionar outra linha, definir a segunda condição e, por fim, clicar em 'Run' para aplicar o filtro. Esse processo pode ser repetido para adicionar mais condições."},
  {d:4, q:"O que são 'UI Actions' no ServiceNow?", o:["Ações de configuração da interface administrativa","Componentes que adicionam botões e links personalizados em formulários e listas","Scripts que controlam animações e transições de tela","Regras que definem o layout visual dos módulos de navegação"], a:1, e:"UI Actions são elementos configuráveis que adicionam botões, links e opções de menu contextuais em formulários e listas. Podem executar scripts client-side ou server-side e são usados para acionar operações personalizadas, como iniciar um flow ou executar uma ação de negócio específica."},
  {d:4, q:"Qual é a tabela do ServiceNow que armazena os grupos de usuários?", o:["sys_user_group_member","sys_user_group","cmn_department","sys_group_has_role"], a:1, e:"A tabela sys_user_group (exibida como 'Group' na interface) armazena os grupos de usuários no ServiceNow. Grupos são usados para atribuição de tarefas, aprovações, definição de filas de trabalho e controle de acesso a recursos."},
  {d:4, q:"Quais são os benefícios do uso do Flow Designer e IntegrationHub em comparação com scripts customizados?", o:["Maior desempenho de banco de dados e menor uso de CPU","Redução de dívida técnica, menos scripting manual e integração mais simples com sistemas externos","Elimina completamente a necessidade de administradores ServiceNow","Permite criar interfaces de usuário sem uso de HTML ou CSS"], a:1, e:"O uso do Flow Designer e IntegrationHub oferece: redução de dívida técnica (menos código customizado para manter), menor dependência de scripting manual (interface visual no-code/low-code) e integração mais suave com sistemas externos através de spokes pré-construídos, facilitando manutenção e auditoria."},
  {d:4, q:"Qual ferramenta do ServiceNow é usada para controlar dinamicamente a visibilidade, obrigatoriedade e somente-leitura de campos no formulário sem escrever scripts?", o:["Business Rule com operação 'Display'","Script Include","UI Policy","Form Layout Editor"], a:2, e:"UI Policy permite definir condições que, quando atendidas, alteram dinamicamente o comportamento de campos no formulário (torná-los visíveis/ocultos, obrigatórios ou somente-leitura) sem a necessidade de Client Scripts. Para lógica mais complexa, UI Policy pode opcionalmente ter scripts associados."},
  {d:4, q:"Dois benefícios do Discovery no contexto do CMDB são:", o:["Automatiza o preenchimento de dependências de CIs e facilita criar relacionamentos entre eles","Cria relatórios de disponibilidade e gera alertas de SLA automaticamente","Importa dados de planilhas Excel e mapeia campos automaticamente","Atualiza contratos de fornecedores e renova licenças de software"], a:0, e:"O Discovery automatiza o carregamento da visão de dependências de CIs (CI dependency view) e facilita o relacionamento entre CIs no CMDB, eliminando a necessidade de atualização manual. Isso garante que o CMDB reflita com precisão o ambiente real de TI."},
  {d:4, q:"O que diferencia uma 'Data Policy' de uma 'UI Policy' no ServiceNow?", o:["Data Policy é mais rápida de configurar; UI Policy requer scripting","Data Policy aplica regras em todos os pontos de entrada de dados (inclusive API e importação); UI Policy se aplica apenas ao formulário na interface web","UI Policy funciona no servidor; Data Policy funciona no cliente","Não há diferença: ambas aplicam regras apenas no formulário web"], a:1, e:"A diferença fundamental é o escopo de aplicação: UI Policy age apenas no formulário web (lado cliente), enquanto Data Policy aplica suas regras no nível do banco de dados, garantindo obrigatoriedade e somente-leitura independentemente do canal de entrada — seja formulário, REST API, importação em lote ou outro mecanismo."},
  {d:4, q:"No contexto de uma Business Rule do tipo 'Display', qual é a finalidade principal desse tipo?", o:["Executar após a exibição do registro para auditar quem o visualizou","Executar antes de o formulário ser renderizado para popular o scratchpad com dados acessíveis ao Client Script","Exibir notificações pop-up ao usuário ao abrir um registro","Controlar quais campos são exibidos com base em permissão de role"], a:1, e:"Business Rules do tipo 'Display' executam antes de o formulário ser enviado ao navegador. Sua principal finalidade é popular o objeto 'g_scratchpad' com dados do servidor que precisam estar disponíveis para Client Scripts, criando uma ponte entre server-side e client-side sem expor lógica sensível."},

  // ===== NEW D5 QUESTIONS =====
  {d:5, q:"Qual role é necessária para criar e modificar ACLs (Access Control Lists) no ServiceNow?", o:["admin","itil","security_admin","sn_admin"], a:2, e:"O role 'security_admin' é necessário para criar e modificar ACLs. Este é um privilege elevado que mesmo usuários com role 'admin' precisam ativar explicitamente antes de gerenciar regras de controle de acesso."},
  {d:5, q:"Quais são as quatro operações fundamentais que as ACLs controlam no ServiceNow?", o:["Read, Write, Execute, Delete","Create, Read, Write, Delete","View, Edit, Create, Remove","Read, Update, Insert, Delete"], a:1, e:"As ACLs controlam quatro operações fundamentais: Create (criar registros), Read (leitura), Write (edição) e Delete (exclusão). Toda regra de controle de acesso é definida para uma ou mais dessas operações."},
  {d:5, q:"Um administrador precisa impedir que usuários comuns deletem registros de uma tabela customizada. Qual operação de ACL deve ser configurada?", o:["Operação 'write'","Operação 'delete'","Operação 'create'","Operação 'read'"], a:1, e:"A operação 'delete' nas ACLs controla a permissão de exclusão de registros. Para impedir deleções, o administrador deve criar uma ACL na tabela com operação 'delete' e negar o acesso para o grupo desejado."},
  {d:5, q:"Qual é a permissão mínima que um usuário precisa ter em uma ACL para conseguir visualizar um campo em um formulário?", o:["write","create","read","delete"], a:2, e:"A permissão 'read' é a mínima necessária para que um usuário consiga visualizar um campo. Sem a permissão de leitura na ACL correspondente ao campo, ele ficará oculto ou não será exibido no formulário."},
  {d:5, q:"Qual configuração de ACL permite que usuários com o role 'itil' criem novos incidentes no ServiceNow?", o:["Nome: incident; Operação: write; Role: itil","Nome: incident.none; Operação: create; Role: itil","Nome: incident.*; Operação: create; Role: admin","Nome: task; Operação: create; Role: itil"], a:1, e:"A ACL correta para permitir criação de incidentes tem: Name = 'incident.none' (indica operação de nível de tabela sem campo específico), Operation = 'create' e o Role = 'itil'. A convenção 'tabela.none' é usada para ACLs de criação de registro."},
  {d:5, q:"Qual é a ordem correta de avaliação das ACLs no ServiceNow, da mais geral para a mais específica?", o:["table.field ACL → table ACL → parent table.field ACL","parent table.field ACL → table ACL → table.field ACL","table ACL → table.field ACL → parent table.field ACL","table ACL → parent table.field ACL → table.field ACL"], a:2, e:"As ACLs são avaliadas da mais geral para a mais específica: primeiro a table ACL (acesso à tabela), depois a table.field ACL (acesso ao campo na tabela), e por último a parent table.field ACL (campo herdado da tabela pai). Todas devem ser satisfeitas."},
  {d:5, q:"Quais das seguintes afirmações sobre a avaliação de ACLs no ServiceNow são corretas? (escolha a mais completa)", o:["ACLs são avaliadas do mais específico para o mais geral; basta uma ser verdadeira","ACLs são avaliadas do mais geral para o mais específico; a regra de tabela deve estar ativa; se houver ACL de linha e de campo, ambas devem ser verdadeiras","Apenas a ACL mais específica é verificada, ignorando ACLs de tabela","ACLs de campo têm prioridade sobre ACLs de tabela em todos os casos"], a:1, e:"As regras de avaliação de ACLs são: (1) avaliadas do geral ao específico, (2) a ACL de nível de tabela deve estar ativa para o acesso ser avaliado, e (3) se existirem ACLs de nível de registro (row) e de campo, ambas precisam retornar verdadeiro para que o acesso seja concedido."},
  {d:5, q:"Por que o ServiceNow avalia a ACL de tabela antes de avaliar a ACL de campo?", o:["Para melhorar a performance do sistema","Para garantir que o usuário tem acesso à tabela antes de verificar o acesso ao campo","Para simplificar a configuração de segurança","Porque ACLs de tabela são sempre mais restritivas"], a:1, e:"A avaliação hierárquica garante que o usuário tenha acesso à tabela antes de verificar o campo específico. Isso assegura que um campo nunca seja acessível se o usuário não tem acesso à tabela que o contém — uma prática fundamental de segurança em camadas."},
  {d:5, q:"Um usuário consegue visualizar um campo em um formulário, mas não consegue editá-lo. Qual é a causa mais provável?", o:["O campo está oculto por um UI Policy","O usuário tem o role de leitura mas não o role de escrita na ACL do campo","O campo não existe na tabela","O formulário está em modo somente-leitura para todos os usuários"], a:1, e:"Quando um usuário tem permissão 'read' mas não tem permissão 'write' na ACL do campo, o campo aparece visível porém em modo somente-leitura (read-only). O usuário pode ver mas não alterar o valor."},
  {d:5, q:"Qual é a definição correta de 'Role' no ServiceNow?", o:["Um cargo ou função de emprego do usuário","Uma coleção de permissões que determina o acesso a funcionalidades e dados","Um grupo de usuários com responsabilidades similares","Um nível de acesso baseado em hierarquia organizacional"], a:1, e:"Um Role no ServiceNow é uma coleção de permissões. Roles são atribuídos a usuários ou grupos e controlam o acesso a módulos, tabelas, registros e funcionalidades da plataforma. Um único role pode agrupar múltiplas permissões relacionadas."},
  {d:5, q:"Quais são os dois roles de administração principal no ServiceNow?", o:["admin e security_admin","System Administrator [admin] e Admin [sn_admin]","itil e admin","superuser e admin"], a:1, e:"Os dois roles de administração principal são 'System Administrator [admin]' — que concede acesso administrativo completo — e 'Admin [sn_admin]' — um role de administração de escopo mais restrito. Ambos são usados em contextos diferentes de governança."},
  {d:5, q:"Quais condições impedem que o ServiceNow atribua automaticamente uma tarefa a um usuário ou grupo via Assignment Lookup Rules?", o:["O usuário está offline ou em férias","Não existe grupo com o role ITIL configurado, ou o usuário não possui o role itil atribuído","A tarefa não tem prioridade definida","O grupo tem mais de 10 membros"], a:1, e:"A atribuição automática de tarefas falha quando: (1) não existe grupo com o role ITIL configurado para as condições da regra, ou (2) o usuário não possui o role itil atribuído. Essas condições precisam ser atendidas para que a atribuição automática funcione corretamente."},
  {d:5, q:"Por que a atribuição automática de uma tarefa pode falhar para um usuário gerente no ServiceNow?", o:["Gerentes não podem receber tarefas no ServiceNow","O gerente não é membro dos grupos de hardware e rede necessários para a atribuição","Gerentes precisam de aprovação especial antes de receber tarefas","O sistema prioriza técnicos antes de gerentes"], a:1, e:"A atribuição automática falha para o gerente porque ele não é membro dos grupos (como hardware group ou network group) que são critérios nas Assignment Lookup Rules. A pertença ao grupo é verificada durante a resolução da regra de atribuição."},
  {d:5, q:"Quais são os passos típicos para provisionar acesso para um novo funcionário no ServiceNow?", o:["Criar conta de usuário, definir senha, atribuir role admin","Adicionar ao grupo de hardware, criar conta de usuário, adicionar ao grupo de rede","Criar conta de usuário, configurar VPN, ativar MFA","Importar via LDAP, adicionar à lista de distribuição, configurar email"], a:1, e:"O processo padrão de provisionamento envolve: (1) adicionar o usuário ao grupo de hardware (para acesso a equipamentos), (2) criar a conta de usuário na instância, e (3) adicionar ao grupo de rede. Essa sequência garante que as permissões e acessos necessários sejam configurados corretamente."},
  {d:5, q:"Como criar uma tabela personalizada chamada 'Inventory' que herde campos e comportamentos da tabela Task?", o:["Criar a tabela normalmente e copiar os campos manualmente","Criar a tabela de inventário configurando a herança para estender a tabela Task","Duplicar a tabela Task e renomear para Inventory","Criar uma Database View combinando as duas tabelas"], a:1, e:"Para criar uma tabela personalizada que herde campos e comportamentos da Task, deve-se configurar o campo 'Extends table' para apontar para a tabela Task ao criar a nova tabela. Assim, a tabela Inventory herda automaticamente campos como number, state, priority e description, além de business rules e ACLs da tabela pai."},
  {d:5, q:"Qual é a hierarquia correta de herança entre as tabelas User, Task e Incident no ServiceNow?", o:["User → Task → Incident","Incident estende Task; Task não estende User — são hierarquias separadas","Task → Incident → User","User → Incident → Task"], a:1, e:"No ServiceNow, Incident estende (herda de) Task — portanto Incident tem todos os campos de Task. A tabela User (sys_user) pertence a uma hierarquia completamente separada. Task e sys_user não têm relação de herança entre si."},
  {d:5, q:"Quais características descrevem corretamente a herança de tabelas no ServiceNow?", o:["A tabela filha pode estender múltiplas tabelas pai simultaneamente","A tabela base (pai raiz) não estende nenhuma outra tabela; uma tabela pai pode ser estendida por múltiplas tabelas filhas","Apenas tabelas do escopo global podem ser estendidas","Tabelas filhas não podem ter campos adicionais além dos herdados"], a:1, e:"Na herança de tabelas do ServiceNow: a tabela base (classe raiz) não estende nenhuma outra tabela, e uma tabela pai pode ser estendida por múltiplas tabelas filhas (ex: Task é estendida por Incident, Problem, Change). Cada herança é única (herança simples, não múltipla)."},
  {d:5, q:"Quais combinações de escopo de herança são IMPOSSÍVEIS no ServiceNow?", o:["Global extending global, e scoped extending scoped","Custom extending core, e parent extending child","Scoped extending global, e global extending scoped","Core extending core, e custom extending custom"], a:1, e:"As combinações impossíveis no ServiceNow são: (1) 'custom extending core' — tabelas de aplicações customizadas não podem estender tabelas core do sistema dessa forma, e (2) 'parent extending child' — a direção da herança é sempre de baixo para cima (filho estende pai), nunca o contrário."},
  {d:5, q:"Qual é o caminho correto para visualizar o Schema Map de uma tabela no ServiceNow?", o:["System Definition > Tables > selecionar tabela > Related Links > Show Schema Map","System Properties > Database > Schema Viewer > selecionar tabela","Reports > Schema > Table Schema > selecionar tabela","System Security > Tables > Schema Map > selecionar tabela"], a:0, e:"Para visualizar o Schema Map: navegar para System Definition > Tables, selecionar a tabela desejada, e clicar em 'Show Schema Map' na seção Related Links. O Schema Map exibe visualmente as tabelas relacionadas, campos de referência e hierarquia de herança."},
  {d:5, q:"Em qual escopo (namespace) uma tabela pertence no ServiceNow?", o:["Domain","Module","Application","Instance"], a:2, e:"Uma tabela pertence a um 'Application' scope (escopo de aplicação). O escopo determina qual aplicação é dona da tabela e controla quem pode modificar sua estrutura. Tabelas podem pertencer ao escopo global ou a um escopo de aplicação específico."},
  {d:5, q:"Em quais tipos de tabelas um scoped application pode criar ou modificar registros?", o:["Apenas tabelas dentro do seu próprio escopo de aplicação","Tabelas de escopo de aplicação e tabelas do sistema (system tables)","Qualquer tabela na instância sem restrições","Apenas tabelas do escopo global"], a:1, e:"Um scoped application pode criar e modificar registros em: (1) suas próprias tabelas de escopo de aplicação (scoped application tables), e (2) tabelas do sistema (system tables) que explicitamente permitem acesso de escopo cruzado. Isso garante isolamento enquanto permite interação controlada com o sistema."},
  {d:5, q:"Onde scripts em um Scoped Business Rule podem criar ou modificar registros?", o:["Apenas em tabelas do escopo global","Em tabelas dentro do escopo da aplicação, no escopo global, e em tabelas que permitem acesso de escrita","Em qualquer tabela da instância sem restrições","Apenas nas tabelas criadas pelo próprio business rule"], a:1, e:"Scripts em um Scoped Business Rule têm acesso para criar ou modificar registros em: tabelas dentro do próprio escopo da aplicação, tabelas no escopo global (global scope), e tabelas que explicitamente permitem acesso de escrita por outros escopos. Isso mantém o isolamento de escopo sem bloquear integrações legítimas."},
  {d:5, q:"Quais módulos estão disponíveis no ServiceNow para gerenciar a estrutura do banco de dados?", o:["'Database Manager' e 'Schema Editor'","'Tables and Columns' e 'Tables'","'DB Admin' e 'Field Manager'","'Data Structure' e 'Column Manager'"], a:1, e:"Os módulos disponíveis para gerenciar a estrutura do banco de dados são 'Tables and Columns' (que permite gerenciar tanto tabelas quanto colunas/campos de forma combinada) e 'Tables' (focado na gestão de tabelas). Ambos estão acessíveis em System Definition."},
  {d:5, q:"Qual é o elemento fundamental que compõe a estrutura de uma tabela no ServiceNow?", o:["Record","Row","Field","Schema"], a:2, e:"Uma tabela no ServiceNow é composta por Fields (campos). Cada campo define um tipo de dado armazenado (texto, número, referência, etc.) e corresponde a uma coluna no banco de dados. Campos são configurados via Dictionary Entry."},
  {d:5, q:"Um administrador precisa criar um relatório que combine dados de duas tabelas sem relação direta. Qual é a solução recomendada?", o:["Criar um novo campo de referência entre as tabelas","Criar uma Database View que combine as duas tabelas","Exportar os dados para Excel e combinar manualmente","Criar uma tabela intermediária com dados duplicados"], a:1, e:"A Database View é a solução recomendada quando se precisa combinar dados de múltiplas tabelas sem uma relação direta entre elas. Uma Database View une virtualmente as tabelas para fins de relatório e consulta, sem duplicar dados nem criar relacionamentos permanentes."},
  {d:5, q:"Qual é o nome da tabela que armazena os grupos de usuários no ServiceNow?", o:["sys_user_group","sys_group","user_groups","sys_user_list"], a:0, e:"A tabela 'sys_user_group' armazena todos os grupos de usuários na instância ServiceNow. Cada registro representa um grupo com seus membros, roles e configurações. Esta tabela é fundamental para controle de acesso e atribuição de tarefas."},
  {d:5, q:"Em quais locais as configurações de segurança do ServiceNow podem ser gerenciadas?", o:["System Admin > Security, System Tools > ACL Manager, System Security > Roles","System Properties > Security, System Security > High Security Settings, System Security > Access Control (ACL)","Security Manager > Settings, Platform Security > ACL, Admin Console > Security","System Configuration > Security, Security Center > Policies, User Management > Roles"], a:1, e:"As configurações de segurança podem ser gerenciadas em: (1) System Properties > Security — para propriedades gerais de segurança, (2) System Security > High Security Settings — para controles avançados, e (3) System Security > Access Control (ACL) — para gerenciar as regras de controle de acesso individuais."},
  {d:5, q:"Qual tipo de relacionamento existe entre fornecedores (vendors) e produtos (products) no ServiceNow?", o:["Um para um (one-to-one)","Um para muitos (one-to-many)","Muitos para muitos (many-to-many)","Hierárquico (parent-to-child)"], a:2, e:"O relacionamento entre vendors e products é do tipo many-to-many (muitos para muitos): um fornecedor pode oferecer múltiplos produtos, e um mesmo produto pode ser fornecido por múltiplos fornecedores. No ServiceNow, esse tipo de relacionamento é implementado via tabela de relacionamento intermediária (M2M table)."},
  {d:5, q:"O que é 'Field Mapping' no contexto de um Transform Map no ServiceNow?", o:["Um mapa visual de campos do formulário","O tipo de mapeamento que associa campos da tabela de staging (Import Set) com campos da tabela de destino","Uma configuração de layout de formulário","Um relatório de campos disponíveis em uma tabela"], a:1, e:"Field Mapping é o tipo de mapeamento dentro de um Transform Map que define a correspondência entre cada campo da Import Set Table (tabela de staging) e o campo equivalente na tabela de destino. Sem os field mappings configurados, os dados importados não serão transferidos corretamente para a tabela destino."},
  {d:5, q:"Como o ServiceNow controla quem pode visualizar e solicitar itens no Service Catalog?", o:["Por meio de ACLs na tabela sc_cat_item","Por meio de User Criteria que define regras baseadas em usuário, grupo, role, empresa ou departamento","Por meio de roles atribuídas diretamente a cada item do catálogo","Por meio de Domain Separation aplicada ao catálogo"], a:1, e:"O ServiceNow usa 'User Criteria' para controlar a visibilidade e o acesso a itens do Service Catalog. User Criteria permite definir regras baseadas em atributos como usuário específico, grupo, role, empresa ou departamento, determinando quem pode ver e solicitar cada item do catálogo."},
  {d:5, q:"Como um administrador encerra uma sessão de impersonation e retorna à sua própria conta no ServiceNow?", o:["Fecha o navegador e faz login novamente","Clica em 'End Impersonation' no menu do perfil do usuário","Executa o comando /exit-impersonation no console de debug","Aguarda o timeout automático da sessão de impersonation"], a:1, e:"Para encerrar uma sessão de impersonation, o administrador deve clicar em 'End Impersonation' no menu do perfil (ícone de usuário no banner). Isso encerra imediatamente a sessão de impersonation e restaura o acesso com as credenciais e permissões do administrador original."},
  {d:5, q:"Qual é o nome da tabela que armazena os registros de usuários no ServiceNow?", o:["sys_user_profile","user_account","sys_user","platform_user"], a:2, e:"A tabela 'sys_user' (também exibida como 'User [sys_user]') é a tabela central que armazena todos os registros de usuários da instância ServiceNow, incluindo informações pessoais, departamento, manager, roles e configurações de conta."},
  {d:5, q:"Quais tabelas compõem a estrutura fundamental do CMDB no ServiceNow?", o:["cmdb_rel_ci, cmdb_ci, cmdb","sys_ci, sys_rel, sys_cmdb","configuration_item, ci_relationship, cmdb_base","task, cmdb, ci_record"], a:0, e:"A estrutura do CMDB é baseada em três tabelas principais: 'cmdb' (tabela base de todos os CIs), 'cmdb_ci' (Configuration Items — estende cmdb) e 'cmdb_rel_ci' (armazena os relacionamentos entre CIs). Todas as classes de CI específicas (servidores, aplicações, etc.) estendem a tabela cmdb_ci."},
  {d:5, q:"No ServiceNow, se um registro 'Super Incident' é pai de um registro 'Incident', como esse relacionamento é representado?", o:["Por um campo de referência no Incident apontando para o Super Incident","Por uma relação parent-child entre os registros, onde o campo 'parent' do Incident aponta para o Super Incident","Por uma Database View que combina os dois registros","Por uma tabela intermediária M2M entre os dois tipos"], a:1, e:"O relacionamento parent-child entre registros é representado pelo campo 'parent' no registro filho (Incident) que aponta para o registro pai (Super Incident). Esse padrão é usado para agrupar registros relacionados em hierarquias, permitindo rastrear relacionamentos entre registros do mesmo tipo ou de tipos diferentes que compartilham a herança da tabela Task."},

  // ===== NEW D6 QUESTIONS =====
  {d:6, q:"Durante um processo de importação com Import Sets no ServiceNow, onde os dados importados são armazenados temporariamente antes de serem transformados?", o:["Na tabela de destino final diretamente","Na tabela de staging (import set row table)","No Log de Importação do sistema","No banco de dados de auditoria"], a:1, e:"O Import Set utiliza uma tabela de staging intermediária (import set row table) onde os dados brutos são armazenados temporariamente. Após a carga, um transform map é aplicado para migrar os dados para a tabela de destino final."},
  {d:6, q:"Qual é a sequência correta de etapas para importar dados externos para o ServiceNow usando Import Sets?", o:["Criar transform map → Carregar dados → Transformar dados → Limpar tabela de importação","Carregar dados → Criar transform map → Transformar dados → Limpar tabela de importação","Transformar dados → Carregar dados → Criar transform map → Limpar tabela de importação","Limpar tabela de importação → Carregar dados → Criar transform map → Transformar dados"], a:1, e:"A sequência correta é: (1) Load data — carregar os dados brutos na tabela de staging; (2) Create transform map — definir o mapeamento de campos; (3) Transform data — executar a transformação para a tabela de destino; (4) Clean up import table — remover os dados temporários da tabela de staging."},
  {d:6, q:"O que são os dois componentes fundamentais de uma integração via REST API no ServiceNow?", o:["Header e body","Request e response","Endpoint e payload","Autenticação e autorização"], a:1, e:"Em uma integração REST, o cliente envia um request (requisição) contendo método HTTP, endpoint, headers e body, e o servidor retorna uma response (resposta) com status code e os dados solicitados. Esses são os dois pilares fundamentais do protocolo REST."},
  {d:6, q:"Qual boa prática deve ser observada ANTES de iniciar uma importação de dados em lote no ServiceNow?", o:["Criar todos os campos customizados na tabela de destino","Ativar o modo de manutenção do sistema","Planejar a remoção de dados obsoletos antes de iniciar a importação","Desativar todos os Business Rules da tabela de destino"], a:2, e:"Uma boa prática essencial ao realizar importações de dados é planejar a limpeza de dados obsoletos antes de iniciar o processo. Isso evita conflitos, duplicidade e garante que a tabela de destino esteja em estado consistente para receber os novos dados."},
  {d:6, q:"O que é o Common Service Data Model (CSDM) no ServiceNow?", o:["Um módulo para criar relatórios de SLA","Um modelo de dados padrão que fornece estrutura comum para organizar serviços, aplicações e infraestrutura no CMDB","Um conector de integração para sistemas SAP","Uma ferramenta para migração de dados entre instâncias ServiceNow"], a:1, e:"O CSDM (Common Service Data Model) é o modelo de dados padrão do ServiceNow que define como serviços, aplicações e infraestrutura devem ser modelados e relacionados no CMDB. Ele fornece uma estrutura comum que alinha a TI ao negócio, facilitando governança e visibilidade."},
  {d:6, q:"O que acontece quando um transform map é executado sem nenhum campo configurado como coalesce?", o:["A transformação falha com erro de validação","Somente registros duplicados são atualizados","Todos os registros são tratados como novos, sem atualização de registros existentes","A importação é pausada aguardando configuração manual"], a:2, e:"Quando nenhum campo está marcado como coalesce no transform map, o sistema não consegue identificar registros existentes para atualizar. Como resultado, cada linha da tabela de staging é tratada como um novo registro, podendo causar duplicação de dados na tabela de destino."},
  {d:6, q:"Qual ferramenta do ServiceNow auxilia automaticamente no mapeamento de campos durante a criação de um transform map, sugerindo correspondências entre a tabela de staging e a tabela de destino?", o:["Schema Map","Mapping Assist","Data Policy","Field Normalizer"], a:1, e:"O Mapping Assist é um utilitário do ServiceNow que analisa os campos da tabela de staging e da tabela de destino e sugere mapeamentos automáticos com base na similaridade de nomes e tipos de dados, acelerando a configuração do transform map."},
  {d:6, q:"Em um transform map, o que é um 'field mapping'?", o:["Uma regra de negócio aplicada durante a transformação","Um script que valida os dados antes da importação","Um mapeamento que associa um campo da tabela de staging a um campo da tabela de destino","Uma condição que filtra registros durante a transformação"], a:2, e:"Field mapping é o tipo de mapeamento em um transform map que define a correspondência entre um campo específico da tabela de staging (import set table) e um campo da tabela de destino. Cada field mapping instrui o sistema sobre como transferir o valor de um campo para outro."},
  {d:6, q:"Quais tipos de Data Sources podem ser configurados para Import Sets no ServiceNow?", o:["Apenas arquivos CSV e Excel","Apenas APIs REST e SOAP","JDBC, DataHub, conexão LDAP e fontes locais (arquivos)","Apenas bancos de dados relacionais via ODBC"], a:2, e:"O ServiceNow suporta múltiplos tipos de Data Sources para Import Sets, incluindo: conexões JDBC (bancos de dados), DataHub, conexões LDAP e fontes locais como arquivos CSV, XML e Excel. Essa flexibilidade permite integrar dados de diversas origens."},
  {d:6, q:"O que é o 'automatic mapping' em um transform map do ServiceNow?", o:["Um processo que transforma dados automaticamente sem necessidade de transform map","Uma funcionalidade que mapeia automaticamente campos com o mesmo nome entre a tabela de staging e a tabela de destino","Um agendamento automático da importação em horários de baixo uso","Uma regra que cria campos ausentes na tabela de destino automaticamente"], a:1, e:"O automatic mapping é uma funcionalidade que identifica e mapeia automaticamente campos que possuem o mesmo nome (ou nome correspondente) entre a tabela de Import Set e a tabela de destino, reduzindo o trabalho manual de configuração do transform map."},
  {d:6, q:"No processo de importação de dados no ServiceNow, para que serve o Import Set?", o:["Para armazenar definitivamente os dados importados","Como área de staging intermediária durante a importação de dados externos","Para configurar permissões de acesso aos dados importados","Para gerar relatórios sobre o histórico de importações"], a:1, e:"O Import Set funciona como uma área de staging (intermediária) durante a importação de dados externos. Os dados são primeiro carregados nessa área temporária, onde podem ser inspecionados e transformados via transform map antes de serem enviados para a tabela de destino definitiva."},
  {d:6, q:"O que é o CI Health Dashboard no CMDB do ServiceNow?", o:["Um painel que exibe o desempenho de servidores em tempo real","Um relatório de disponibilidade de serviços de TI","Um dashboard que fornece visibilidade sobre a qualidade e saúde dos CIs, identificando CIs órfãos, duplicados e sem relacionamentos","Uma ferramenta para criar novos Configuration Items automaticamente"], a:2, e:"O CI Health Dashboard é um recurso do CMDB que permite visualizar a qualidade dos dados dos Configuration Items (CIs). Ele identifica problemas como CIs órfãos (sem relacionamentos), CIs duplicados, CIs sem classe definida e outros indicadores de saúde do CMDB."},
  {d:6, q:"Qual é a primeira etapa do processo de importação utilizando Import Sets no ServiceNow?", o:["Criar o transform map","Configurar o coalesce","Carregar os dados (load data) na tabela de Import Set","Limpar a tabela de staging"], a:2, e:"A primeira etapa do processo de importação com Import Sets é o 'Load Data' — carregar os dados brutos na tabela de staging (Import Set table). Somente após essa carga é possível criar e executar o transform map para mover os dados para a tabela de destino."},
  {d:6, q:"A partir de um CI no CMDB do ServiceNow, quais ações um administrador pode realizar para entender o impacto desse CI?", o:["Criar incidentes, alterar dados de usuários e gerar scripts de automação","Visualizar CIs afetados, visualizar tarefas relacionadas e visualizar interrupções recentes","Exportar dados para Excel, criar relatórios e enviar notificações por e-mail","Ativar monitoramento, configurar alertas e criar SLAs"], a:1, e:"A partir de um CI no CMDB, o administrador pode: visualizar CIs afetados (quais outros CIs dependem dele), visualizar tarefas relacionadas (incidentes, problemas, mudanças associadas) e visualizar interrupções recentes (outages) — informações essenciais para avaliar o impacto de mudanças ou falhas."},
  {d:6, q:"Onde são gerenciados os Import Sets, Data Sources e Transform Maps no ServiceNow?", o:["Em System Definition > Tables","Em Configuration > CMDB","Em System Import Sets","Em Integration Hub > Connections"], a:2, e:"O módulo 'System Import Sets' é onde o administrador gerencia todos os componentes relacionados à importação de dados: Import Sets (tabelas de staging), Data Sources (origens de dados) e Transform Maps (mapeamentos de transformação)."},
  {d:6, q:"Qual visualização do CMDB exibe graficamente as dependências entre Configuration Items, mostrando quais CIs dependem de outros?", o:["CI Class Manager","Dependency View","CI Health Dashboard","Service Map"], a:1, e:"A Dependency View é a visualização do CMDB que apresenta graficamente as relações de dependência entre CIs. Ela permite ao administrador visualizar, de forma intuitiva, quais CIs dependem de outros e como uma falha em um CI pode impactar outros elementos da infraestrutura."},
  {d:6, q:"Qual visão específica do Common Service Data Model (CSDM) é focada em produtos e serviços oferecidos pela TI?", o:["CSDM Business View","CSDM Technical View","CSDM Product View","CSDM Infrastructure View"], a:2, e:"O CSDM Product View é a visão do Common Service Data Model focada em produtos e serviços. Ela organiza como os serviços e produtos de TI são definidos e relacionados no CMDB, alinhando a perspectiva técnica com a visão de negócio dos serviços entregues."},
  {d:6, q:"Como o CSDM (Common Service Data Model) contribui para a gestão de serviços no ServiceNow?", o:["Automatiza a criação de incidentes com base em alertas de monitoramento","Define como modelar serviços e relacionamentos no CMDB para alinhar a TI ao negócio","Gera relatórios financeiros sobre o custo dos serviços de TI","Controla permissões de acesso a serviços no Service Portal"], a:1, e:"O CSDM é um framework que define como serviços, aplicações e infraestrutura devem ser modelados e seus relacionamentos estabelecidos no CMDB do ServiceNow. Seu principal objetivo é alinhar a TI ao negócio, garantindo que os dados de serviço sigam uma estrutura padronizada e governável."},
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

function generateExamAllEqual(n = 75) {
  const shuffled = shuffleArray(QUESTIONS_DB);
  const selected = shuffled.slice(0, n);
  const questions = selected.map(sq => {
    const correctText = sq.o[sq.a];
    const indices = sq.o.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const newOptions = indices.map(i => sq.o[i]);
    const newCorrect = newOptions.indexOf(correctText);
    return { ...sq, o: newOptions, a: newCorrect, userAnswer: null, flagged: false };
  });
  return questions;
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
  const [examMode, setExamMode] = useState("domains");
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
    const qs = examMode === "all"
      ? generateExamAllEqual(75)
      : generateExam(examHistory.length + 1);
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

          {/* Mode selector */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <button
                onClick={() => setExamMode("domains")}
                style={{
                  ...s.btn("default"),
                  flex: 1,
                  background: examMode === "domains" ? palette.accentGlow : palette.cardHover,
                  border: `1.5px solid ${examMode === "domains" ? palette.accent : palette.border}`,
                  color: examMode === "domains" ? palette.accent : palette.textMuted,
                }}
              >
                Por Domínios
              </button>
              <button
                onClick={() => setExamMode("all")}
                style={{
                  ...s.btn("default"),
                  flex: 1,
                  background: examMode === "all" ? palette.warnBg : palette.cardHover,
                  border: `1.5px solid ${examMode === "all" ? palette.warn : palette.border}`,
                  color: examMode === "all" ? palette.warn : palette.textMuted,
                }}
              >
                Modo Livre
              </button>
            </div>
            {examMode === "all" && (
              <p style={{ margin: 0, fontSize: 12, color: palette.textMuted, textAlign: "center", lineHeight: 1.6 }}>
                Seleciona 75 questões aleatórias de todo o banco, sem peso por domínio.
              </p>
            )}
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
              {examMode === "all" && !reviewMode && (
                <span style={{ ...s.badge, background: palette.warnBg, color: palette.warn }}>
                  Modo Livre
                </span>
              )}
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
