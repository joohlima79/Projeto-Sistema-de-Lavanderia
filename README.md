# Sistema de Lavanderia

Sistema completo de gestão de lavanderia desenvolvido com React, Node.js e SQLite.

## ⚠️ Pré-requisitos

**IMPORTANTE:** Antes de começar, você precisa ter o Node.js e npm instalados no seu sistema.

Se você ainda não tem o Node.js instalado, consulte o arquivo **[INSTALACAO.md](./INSTALACAO.md)** para instruções detalhadas de instalação no Manjaro Linux.

## Funcionalidades

- ✅ **Solicitação de Serviço**: Cadastro de clientes e solicitação de serviços de lavanderia
- ✅ **Estado do Serviço**: Acompanhamento e atualização do estado dos serviços
- ✅ **Conclusão do Serviço**: Finalização de serviços e ajuste de valores
- ✅ **Emissão de Nota Fiscal**: Geração de nota fiscal no formato NFC-e
- ⏳ **Relatórios**: Em desenvolvimento (Parte 2)

## Estados do Serviço

O sistema trabalha com os seguintes estados:
1. **SOLICITADO** - Serviço recém-criado
2. **EM_ANDAMENTO** - Serviço em processamento
3. **CONCLUIDO** - Serviço finalizado
4. **NOTA_EMITIDA** - Nota fiscal gerada

## Tecnologias

### Backend
- Node.js
- Express
- SQLite3

### Frontend
- React 18
- React Router
- Axios

## Instalação

### Passo 1: Instalar Dependências do Projeto

1. Navegue até a pasta do projeto:
```bash
cd "/home/eduardo/Documentos/Projetos/Projeto Lavanderia"
```

2. Instale as dependências do backend:
```bash
npm install
```

3. Instale as dependências do frontend:
```bash
cd client
npm install
cd ..
```

Ou use o script de instalação completa:
```bash
npm run install-all
```

## Execução

### Modo Desenvolvimento (Backend e Frontend simultaneamente)
```bash
npm run dev
```

### Executar separadamente

**Backend:**
```bash
npm run server
```
O servidor estará disponível em `http://localhost:5000`

**Frontend:**
```bash
npm run client
```
A aplicação estará disponível em `http://localhost:3000`

## Estrutura do Projeto

```
sistema-lavanderia/
├── server/
│   ├── database.js          # Configuração do SQLite
│   ├── server.js            # Servidor Express
│   └── routes/
│       ├── clientes.js      # Rotas de clientes
│       ├── servicos.js      # Rotas de serviços
│       └── notas.js         # Rotas de notas fiscais
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Menu.jsx
│   │   │   ├── SolicitacaoServico.jsx
│   │   │   ├── EstadoServico.jsx
│   │   │   ├── ConclusaoServico.jsx
│   │   │   ├── NotaFiscal.jsx
│   │   │   └── Relatorios.jsx
│   │   ├── services/
│   │   │   └── api.js        # Cliente HTTP
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
└── package.json
```

## Banco de Dados

O banco de dados SQLite é criado automaticamente na primeira execução em `server/lavanderia.db`.

### Tabelas

- **clientes**: Armazena informações dos clientes
- **servicos**: Armazena os serviços de lavanderia
- **notas_fiscais**: Armazena as notas fiscais geradas

## Uso

1. **Solicitar Serviço**: 
   - Acesse "Solicitação de Serviço"
   - Cadastre um novo cliente ou selecione um existente
   - Preencha os dados do serviço (tipo de roupa, tipo de serviço, peso, etc.)
   - O valor é calculado automaticamente

2. **Acompanhar Estado**:
   - Acesse "Estado do Serviço"
   - Selecione um serviço da lista
   - Atualize o estado conforme o progresso

3. **Concluir Serviço**:
   - Acesse "Conclusão do Serviço"
   - Selecione um serviço
   - Ajuste o valor se necessário
   - Clique em "Concluir Serviço"

4. **Gerar Nota Fiscal**:
   - Após concluir o serviço, clique em "Gerar Nota Fiscal"
   - A nota será exibida no formato NFC-e
   - Use o botão "Imprimir" para imprimir a nota

## Preços dos Serviços

- Lavagem: R$ 5,00/kg
- Secagem: R$ 4,00/kg
- Lavagem + Secagem: R$ 8,00/kg
- Passagem: R$ 3,00/kg

## Nota Fiscal

A nota fiscal é gerada no formato NFC-e (Nota Fiscal de Consumidor Eletrônica) e inclui:
- Dados da empresa (lavanderia)
- Informações do serviço
- Valores e impostos
- Chave de acesso
- QR Code (simulado)
- Informações fiscais conforme legislação

## Observações

- O sistema está configurado para ambiente de homologação
- As notas fiscais geradas são para fins de demonstração
- O QR Code é simulado (não funcional)
- Os dados da empresa na nota fiscal são exemplos e devem ser ajustados

## Licença

ISC

