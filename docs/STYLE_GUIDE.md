# ResolvAI · Guia visual e Design System do contratante

Sistema visual unificado do portal do contratante (`Resolvai_Cliente`), estruturado sobre **Tailwind CSS v4**, primitivos acessíveis **Radix UI**, ícones **Lucide React** e notificações **Sonner**.

## Arquitetura de estilos

- **Tokens globais:** centralizados em [`src/styles/theme.css`](../src/styles/theme.css) via diretiva `@theme` do Tailwind CSS v4.
- **Primitivos de UI:** centralizados em [`src/components/ui/`](../src/components/ui/) (`Button`, `Card`, `Badge`, `Input`, `Textarea`, `NativeSelect`, `Label`, `Alert`, `Skeleton`, `Popover`, `Accordion`, `Dialog`, `Avatar`), usando `class-variance-authority`, `clsx` e `tailwind-merge` ([`src/lib/utils.ts`](../src/lib/utils.ts)).
- **Ícones:** [`lucide-react`](https://lucide.dev/) com traço óptico uniforme (`strokeWidth={1.8}`), incluindo o adaptador [`src/components/Icon.tsx`](../src/components/Icon.tsx).
- **Notificações:** [`sonner`](https://sonner.emilkowal.ski/) montado em [`src/App.tsx`](../src/App.tsx) (`<Toaster position="bottom-right" richColors closeButton />`).

## Identidade e cores

| Token / Escala | Hex | Uso |
| --- | --- | --- |
| `navy-950` / `navy-900` | `#091220` / `#0F1C2E` | Sidebar, painel de marca na autenticação e hero |
| `brand-600` / `brand-700` | `#14478B` / `#103970` | Ação primária, navegação ativa, links e destaque de preço |
| `brand-50` / `brand-200` | `#EEF5FF` / `#BFD8FC` | Superfícies suaves e bordas de destaque |
| `accent-500` / `accent-600` | `#FF5C1A` / `#E54A0B` | Símbolo da marca, badge de alertas não lidos e CTA principal do hero |
| Fundo / Superfície | `#F8FAFC` / `#FFFFFF` | Fundo geral (`bg-slate-50`) e cartões (`bg-white`, `border-slate-200/80`) |
| Texto principal / apoio | `#0F172A` / `#475569` | Leitura primária (`text-slate-900`) e secundária (`text-slate-500/600`) |
| Semântica | `emerald` / `amber` / `red` | Status de sucesso, aguardando e erros/ações destrutivas (sempre com versão suave, borda e texto de alto contraste) |

## Tipografia

- **Logo (`font-brand`):** **Rajdhani 700** exclusiva para o wordmark `ResolvAI` em [`src/components/Logo.tsx`](../src/components/Logo.tsx).
- **Títulos e indicadores (`font-display`):** **Plus Jakarta Sans** (600 e 700) em `h1`–`h4`, valores monetários destacados e KPIs com `tabular-nums`.
- **Interface e leitura (`font-sans`):** **Inter** (400, 500, 600 e 700) no corpo, navegação, botões, formulários e metadados.
- Todas as fontes são servidas localmente via `@fontsource`.

## Padrões de componentes e telas

- **Autenticação (`AuthLayout`):** split-screen no desktop (painel de marca + pilares de confiança à esquerda e formulário limpo à direita), toggle de visibilidade de senha e ícones semânticos.
- **App Shell:** sidebar fixa (`256px`) no desktop e drawer deslizante no mobile (`< 768px`), topbar translúcida (`64px`) com breadcrumb, campo de busca estilizado, sino de alertas em `Popover` Radix e avatar.
- **Dashboard:** hero compacto orientado à ação, 4 KPI cards interativos, painel de pedidos com abas acessíveis, serviços concluídos e `Skeleton` loaders reais.
- **Jornada do pedido:** stepper visual de 5 etapas (`Publicado → Proposta → Contrato → Pagamento → Concluído`), abas unificadas, comparação de propostas lado a lado, documento de contrato com cartões de assinatura, checkout Pix com QR Code/copia e cola/contador regressivo e avaliação interativa por estrelas.
- **Acessibilidade:** suporte a teclado, `aria-current`, `aria-live`/`role="status"`/`role="alert"`, `<dialog>` nativo nos modais e respeito a `prefers-reduced-motion`.

## Validação

Validar alterações com `npm run lint`, `npm test` e `npm run build`.
