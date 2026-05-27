import React from 'react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
  glow?: boolean;
}

const Card: React.FC<CardProps> = ({ title, children, className = '', headerAction, glow = false }) => {
  return (
    <div 
      className={`group relative rounded-xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10 ${glow ? 'glow-effect' : ''} ${className}`}
      style={{
        background: 'linear-gradient(180deg, rgba(15, 30, 55, 0.95) 0%, rgba(10, 22, 40, 0.98) 100%)',
        border: '1px solid rgba(59, 130, 246, 0.2)'
      }}
    >
      {/* Efeito de brilho animado */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-600/0 animate-gradient bg-[length:200%_100%]"></div>
      </div>
      
      {/* Conteúdo */}
      <div className="relative z-10">
        {title && (
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-blue-500/20 flex justify-between items-center backdrop-blur-sm">
            <h3 className="text-base sm:text-lg font-bold text-white">{title}</h3>
            {headerAction && <div className="flex items-center">{headerAction}</div>}
          </div>
        )}
        <div className="p-4 sm:p-6">{children}</div>
      </div>
      
      {/* Borda animada */}
      <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute inset-0 rounded-xl border border-blue-500/40"></div>
      </div>
    </div>
  );
};

export default Card;
