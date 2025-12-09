# 🔎 Fulltext Search NCM

Este projeto implementa um motor de busca fulltext para códigos NCM (Nomenclatura Comum do Mercosul) utilizando Elasticsearch, com uma API em FastAPI e uma interface em React + Vite.

[![Watch the video](https://img.youtube.com/vi/8z8ZCVRxdS0/maxresdefault.jpg)](https://youtu.be/8z8ZCVRxdS0)

Ele permite:

- Buscar NCM por descrição (com fuzzy search)
- Buscar NCM por código exato
- Visualizar a hierarquia do código
- Consultar os desdobramentos (filhos) de um NCM
- Tudo isso com dados oficiais da Receita Federal

---

## 📦 Dataset

Fonte oficial dos dados:

https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/classificacao-fiscal-de-mercadorias/download-ncm-nomenclatura-comum-do-mercosul

O dataset é carregado automaticamente para o Elasticsearch através de um serviço de indexação dentro do Docker Compose.

---

## 🐳 Como Subir o Projeto com Docker

Pré-requisitos:

- Docker
- Docker Compose

Na raiz do projeto, execute o seguinte comando:

```bash
docker compose up --build
```

Esse processo realiza automaticamente as seguintes etapas:

1. Sobe o Elasticsearch
2. Aguarda o Elasticsearch ficar saudável
3. Executa o serviço de indexação dos NCMs
4. Sobe o Backend (FastAPI)
5. Sobe o Frontend (React)

Todo o processo é automatizado e não exige nenhuma ação manual adicional.

---

## 🌐 Acessos Após Subir

Após a inicialização completa, os serviços ficam disponíveis nos seguintes endereços:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Elasticsearch: http://localhost:9200

---

## 🧪 Testes Rápidos

Você pode validar o funcionamento do sistema de três formas principais:

Testar a saúde da API:

```bash
curl http://localhost:8000/api/v1/ncm/health
```

Testar busca por descrição:

```bash
curl "http://localhost:8000/api/v1/ncm/search?q=vinho"
```

Testar busca por código NCM:

```bash
curl "http://localhost:8000/api/v1/ncm/2204.10"
```

Esses testes garantem que o Elasticsearch, o backend e o frontend estão integrados corretamente.

---

## 🎯 Objetivo do Projeto

Este projeto tem como objetivo principal:

- Demonstrar uma arquitetura moderna de busca fulltext
- Integrar ETL, Elasticsearch, API e Frontend em um fluxo completo
- Servir como base para:
  - Sistemas de classificação fiscal
  - Catálogos inteligentes
  - Buscadores técnicos de mercadorias

Também pode ser utilizado como projeto de estudo ou base para produtos reais.

---

## 🚀 Tecnologias Utilizadas

- Elasticsearch 8
- FastAPI
- Python 3.11
- React
- Vite
- Docker
- Docker Compose
