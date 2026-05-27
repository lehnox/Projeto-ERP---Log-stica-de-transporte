import { Download } from 'lucide-react';

interface ExportButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

const ExportButton: React.FC<ExportButtonProps> = ({ 
  onClick, 
  label = 'Exportar Excel',
  className = '' 
}) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg font-medium transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl ${className}`}
    >
      <Download className="h-4 w-4 sm:h-5 sm:w-5" />
      <span className="text-sm sm:text-base">{label}</span>
    </button>
  );
};

export default ExportButton;


