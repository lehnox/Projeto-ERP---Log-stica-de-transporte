# Dashboard Gerencial de Frota

Sistema completo de gestão de frota com painéis gerenciais, KPIs, rankings e geração de rotas otimizadas.

## 🚀 Funcionalidades

### Painéis Disponíveis

1. **Dashboard Principal**
   - Visão geral com métricas principais
   - Acesso rápido a todos os módulos

2. **Combustível Disponibilizado**
   - Controle de abastecimentos do mês
   - Gráficos de consumo mensal
   - Registro de novos abastecimentos

3. **KPIs de Desempenho**
   - Gasto diário, semanal e mensal (KM/L) por veículo
   - Gráficos comparativos
   - Análise de eficiência

4. **Gastos de Manutenção**
   - Registro de manutenções (pneus, óleo, filtros, revisões)
   - KPIs por tipo e por veículo
   - Histórico completo com motorista responsável

5. **Ranking de Veículos**
   - Melhores e piores veículos
   - Baseado em gastos, quebras e revisões
   - Score de desempenho

6. **Organograma da Equipe**
   - Estrutura organizacional
   - Gestores, assistentes e motoristas
   - Informações de contato

7. **Ranking de Motoristas**
   - Cards detalhados com foto
   - Categoria CNH, selos (Ouro, Prata, Bronze)
   - Escala de trabalho (12x36, 6x1, 5x2)
   - Quantidade de multas, rotas, horários
   - Veículo atribuído

8. **Gerenciamento de Frota**
   - KPIs completos de produtividade
   - Status dos veículos
   - Gráficos de desempenho

9. **Gerador de Rota**
   - Criação de rotas otimizadas
   - Integração com API de roteirização
   - Envio automático para WhatsApp do motorista
   - Formato padronizado conforme especificação

## 🛠️ Tecnologias

- **React 18** - Framework frontend
- **TypeScript** - Tipagem estática
- **Vite** - Build tool
- **Tailwind CSS** - Estilização
- **Recharts** - Gráficos
- **React Router** - Navegação
- **Lucide React** - Ícones
- **date-fns** - Manipulação de datas
- **Axios** - Requisições HTTP

## 📦 Instalação

1. Clone o repositório
2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` e adicione sua API Key do Google Maps:
```
VITE_GOOGLE_MAPS_API_KEY=sua_api_key_aqui
```

4. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

## 🔑 Configuração da API do Google Maps

Para usar a funcionalidade de roteirização otimizada:

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Ative a API "Directions API"
4. Crie uma chave de API
5. Adicione a chave no arquivo `.env`

**Nota:** A aplicação funciona sem a API Key, mas a roteirização será feita na ordem original dos pontos.

## 📱 Uso

### Cadastrar Veículo
1. Acesse "Gerenciamento de Frota"
2. Clique em "Novo Veículo"
3. Preencha os dados e salve

### Registrar Abastecimento
1. Acesse "Combustível"
2. Clique em "Novo Abastecimento"
3. Preencha os dados do abastecimento

### Registrar Manutenção
1. Acesse "Manutenções"
2. Clique em "Nova Manutenção"
3. Selecione veículo e motorista
4. Preencha tipo, descrição e valor

### Gerar Rota
1. Acesse "Gerador de Rota"
2. Configure veículo e motorista
3. Adicione os pontos de entrega
4. Clique em "Gerar Rota Otimizada"
5. Envie para o WhatsApp do motorista

## 💾 Armazenamento

Os dados são armazenados localmente no navegador usando `localStorage`. Para produção, recomenda-se integrar com um backend.

## 📄 Licença

Este projeto é de uso interno.


