import React, { useState, useEffect } from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
}

const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  size = 'md',
  showTagline = false
}) => {
  const [currentSrc, setCurrentSrc] = useState<string>('');
  const [imageError, setImageError] = useState(false);
  
  // Lista de formatos para tentar carregar (em ordem de prioridade)
  const logoSources = [
    '/images/bioxxi-logo.png',
    '/images/bioxxi-logo.jpg',
    '/images/bioxxi-logo.webp',
    '/images/bioxxi-logo.svg',
    '/images/bioxxi-logo.jpeg'
  ];
  
  const sizeStyles = {
    sm: { maxHeight: '48px', maxWidth: '120px' },
    md: { maxHeight: '64px', maxWidth: '160px' },
    lg: { maxHeight: '120px', maxWidth: '300px' },
    xl: { maxHeight: '160px', maxWidth: '400px' }
  };
  
  // Tentar carregar a imagem, testando cada formato
  useEffect(() => {
    let currentIndex = 0;
    let isMounted = true;
    
    const tryLoadImage = (index: number) => {
      if (index >= logoSources.length) {
        if (isMounted) {
          setImageError(true);
        }
        return;
      }
      
      const img = new Image();
      img.onload = () => {
        if (isMounted) {
          setCurrentSrc(logoSources[index]);
          setImageError(false);
        }
      };
      img.onerror = () => {
        tryLoadImage(index + 1);
      };
      img.src = logoSources[index];
    };
    
    tryLoadImage(0);
    
    return () => {
      isMounted = false;
    };
  }, []);
  
  if (imageError || !currentSrc) {
    return (
      <div className={`flex flex-col items-center ${className}`}>
        <div 
          className="flex items-center justify-center rounded-lg border-2 border-dashed border-blue-400/30 text-blue-300/50"
          style={sizeStyles[size]}
        >
          <div className="text-center px-4">
            <p className="text-sm font-medium">Logo Bioxxi</p>
            <p className="text-xs mt-1 opacity-70">Adicione a imagem em</p>
            <p className="text-xs opacity-70">public/images/</p>
          </div>
        </div>
        {showTagline && (
          <p className="text-xs text-center mt-2 text-blue-200/70 font-medium">
            EXCELÊNCIA EM ESTERILIZAÇÃO
          </p>
        )}
      </div>
    );
  }
  
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <img
        src={currentSrc}
        alt="Bioxxi - Excelência em Esterilização"
        className="object-contain"
        style={sizeStyles[size]}
        onError={() => setImageError(true)}
      />
      {showTagline && (
        <p className="text-xs text-center mt-2 text-blue-200/70 font-medium">
          EXCELÊNCIA EM ESTERILIZAÇÃO
        </p>
      )}
    </div>
  );
};

export default Logo;

