# Pasta de Imagens

Esta pasta contém as imagens estáticas do sistema, incluindo logos e outros recursos visuais.

## Logo da Empresa - Bioxxi

⚠️ **IMPORTANTE: Use a logo REAL da Bioxxi, não uma versão com texto!**

Para adicionar a logo da Bioxxi:

1. **Salve o arquivo da logo REAL** como `bioxxi-logo.png` nesta pasta (`public/images/`)
2. A logo será automaticamente carregada nos componentes Login e Layout
3. **Formatos suportados:** PNG, JPG, SVG, WEBP
4. **Tamanho recomendado:** 512x512px ou maior (será redimensionado automaticamente)
5. **Fundo:** Preferencialmente transparente (PNG com alpha) para melhor integração

### Estrutura esperada:
```
public/
  images/
    bioxxi-logo.png  <- Coloque a LOGO REAL aqui (imagem, não texto)
```

### Formatos aceitos (em ordem de prioridade):
- `bioxxi-logo.png` (recomendado)
- `bioxxi-logo.jpg`
- `bioxxi-logo.svg`
- `bioxxi-logo.webp`

A logo será exibida em:
- Página de Login
- Sidebar do sistema (Layout)
- Favicon do navegador
- Outros componentes que usam o componente Logo

**Nota:** O sistema tentará carregar a imagem real primeiro. Se não encontrar, mostrará um placeholder.

