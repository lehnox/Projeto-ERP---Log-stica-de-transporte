import React from 'react';

interface BioxxiLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
}

const BioxxiLogo: React.FC<BioxxiLogoProps> = ({ 
  className = '', 
  size = 'md',
  showTagline = true 
}) => {
  const sizeClasses = {
    sm: { width: 120, height: 60 },
    md: { width: 200, height: 100 },
    lg: { width: 300, height: 150 },
    xl: { width: 400, height: 200 }
  };

  const dimensions = sizeClasses[size];
  const scale = dimensions.width / 400; // Baseado no tamanho xl
  
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        width={dimensions.width}
        height={showTagline ? dimensions.height : dimensions.height * 0.6}
        viewBox="0 0 400 200"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-lg"
      >
        {/* Texto "Bioxxi" - com contorno, sem fundo */}
        <text
          x="200"
          y={showTagline ? "85" : "125"}
          textAnchor="middle"
          fontSize={64 * scale}
          fontWeight="900"
          fontFamily="Inter, 'Arial Black', Arial, sans-serif"
          fill="#1A4B7A"
          stroke="#E0E0E0"
          strokeWidth={2.5 * scale}
          paintOrder="stroke fill"
          letterSpacing="0.02em"
          style={{ textRendering: 'optimizeLegibility' }}
        >
          Bioxxi
        </text>
        
        {/* Tagline "EXCELÊNCIA EM ESTERILIZAÇÃO" */}
        {showTagline && (
          <text
            x="200"
            y="150"
            textAnchor="middle"
            fontSize={20 * scale}
            fontWeight="600"
            fontFamily="Inter, Arial, sans-serif"
            fill="#7F7F7F"
            stroke="#E0E0E0"
            strokeWidth={1.8 * scale}
            paintOrder="stroke fill"
            letterSpacing="0.12em"
            style={{ textRendering: 'optimizeLegibility' }}
          >
            EXCELÊNCIA EM ESTERILIZAÇÃO
          </text>
        )}
      </svg>
    </div>
  );
};

export default BioxxiLogo;

