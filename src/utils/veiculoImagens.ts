// Mapeamento de modelos de veículos para URLs de imagens
// Você pode substituir essas URLs por imagens locais ou adicionar mais modelos

export const getVeiculoImagem = (modelo: string, fotoCustomizada?: string): string => {
  // Se houver foto customizada, usar ela
  if (fotoCustomizada) {
    return fotoCustomizada;
  }

  // Normalizar o nome do modelo para busca
  const modeloNormalizado = modelo.toLowerCase().trim();

  // Mapeamento de modelos conhecidos
  const imagensVeiculos: Record<string, string> = {
    'fiorino': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
    'ducato': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    'jumpy': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
    'sprinter': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    'master': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
    'iveco': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    'mercedes': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
    'volkswagen': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
    'ford': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
    'fiat': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop',
  };

  // Buscar por palavras-chave no modelo
  for (const [key, url] of Object.entries(imagensVeiculos)) {
    if (modeloNormalizado.includes(key)) {
      return url;
    }
  }

  // Imagem padrão se não encontrar
  return 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop';
};


