import { cva, type VariantProps } from 'class-variance-authority';

export const dialogVariants = cva('dialog', {
  variants: {
    size: {
      sm: '',
      md: 'box-border w-[min(480px,calc(100vw-24px))] max-h-[calc(100dvh-24px)]',
      lg: 'min-[601px]:box-border min-[601px]:w-[min(560px,80vw)] min-[601px]:max-h-[calc(100dvh-var(--space-24))] min-[601px]:overflow-y-auto',
      wide: 'min-[601px]:box-border min-[601px]:w-[80vw] min-[601px]:max-h-[calc(100dvh-var(--space-24))] min-[601px]:overflow-y-auto',
      board: 'relative w-[min(96vw,52rem)] max-h-[96dvh]',
      boardWide: 'relative w-[min(96vw,64rem)] max-h-[96dvh]',
    },
    layout: {
      stack: '',
      scroll: 'overflow-y-auto',
      column: 'flex flex-col',
    },
  },
  defaultVariants: { size: 'sm', layout: 'stack' },
});

export type DialogVariants = VariantProps<typeof dialogVariants>;
