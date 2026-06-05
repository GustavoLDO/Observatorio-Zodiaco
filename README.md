# Observatório Zodiacal

Projeto Next.js para guardar links de dashboards por constelação do zodíaco.

## Como rodar

```powershell
npm install
npm run dev
```

Depois acesse:

```text
http://localhost:3000
```

## Onde os links ficam salvos

Os links são persistidos no arquivo `dashboards.json`.

A tela usa a API `app/api/dashboards/route.js` para ler e salvar esse arquivo.

## Login e segurança

O usuário informa apenas o e-mail corporativo.

O backend valida duas coisas:

1. O e-mail precisa terminar com:

```text
@superinfoproducts.com
```

2. O e-mail precisa estar autorizado no `users.json`.

## Perfis de acesso

As permissões ficam em `users.json`.

```json
{
  "editors": [
    {
      "email": "gustavooliveira@superinfoproducts.com",
      "name": "Gustavo Oliveira"
    },
    {
      "email": "fernanda@superinfoproducts.com",
      "name": "Fernanda"
    },
    {
      "email": "lucasnoronha@superinfoproducts.com",
      "name": "Lucas Noronha"
    },
    {
      "email": "evelyn@superinfoproducts.com",
      "name": "Evelyn"
    }
  ],
  "viewers": [
    {
      "email": "arturpc@superinfoproducts.com",
      "name": "Artur Pc"
    },
    {
      "email": "bernadoteles@superinfoproducts.com",
      "name": "Bernado Teles"
    }
  ]
}
```

Editores visualizam e alteram todos os dashboards.

Visualizadores apenas visualizam os dashboards.

Qualquer outro e-mail, mesmo sendo da empresa, não consegue acessar.

## Variáveis de ambiente

Crie `.env.local` com:

```text
AUTH_SECRET=troque-por-uma-chave-grande-e-aleatoria
```
