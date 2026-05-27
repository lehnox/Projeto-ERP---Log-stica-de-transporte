import { Calendar, Filter, X } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DateFiltersProps {
  filters: {
    mes?: number;
    ano?: number;
    dia?: number;
  };
  onFiltersChange: (filters: { mes?: number; ano?: number; dia?: number }) => void;
  showVeiculoFilter?: boolean;
  veiculoId?: string;
  veiculos?: Array<{ id: string; modelo: string; placa: string }>;
  onVeiculoChange?: (veiculoId?: string) => void;
}

const DateFilters: React.FC<DateFiltersProps> = ({
  filters,
  onFiltersChange,
  showVeiculoFilter = false,
  veiculoId,
  veiculos = [],
  onVeiculoChange,
}) => {
  const hoje = new Date();
  const anos = Array.from({ length: 5 }, (_, i) => hoje.getFullYear() - 2 + i);
  const mesesOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i,
    label: format(new Date(2024, i, 1), 'MMMM', { locale: ptBR }),
  }));
  const dias = Array.from({ length: 31 }, (_, i) => i + 1);

  const hasFilters = filters.ano !== undefined || filters.mes !== undefined || filters.dia !== undefined || (showVeiculoFilter && veiculoId);

  const clearFilters = () => {
    onFiltersChange({});
    if (showVeiculoFilter && onVeiculoChange) {
      onVeiculoChange(undefined);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="form-label flex items-center">
            <Calendar className="h-4 w-4 mr-2" />
            Ano
          </label>
          <select
            value={filters.ano || ''}
            onChange={(e) => onFiltersChange({ ...filters, ano: e.target.value ? parseInt(e.target.value) : undefined })}
            className="form-select"
          >
            <option value="">Todos os anos</option>
            {anos.map(ano => (
              <option key={ano} value={ano}>{ano}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Mês</label>
          <select
            value={filters.mes !== undefined ? filters.mes : ''}
            onChange={(e) => onFiltersChange({ ...filters, mes: e.target.value ? parseInt(e.target.value) : undefined })}
            className="form-select"
          >
            <option value="">Todos os meses</option>
            {mesesOptions.map(mes => (
              <option key={mes.value} value={mes.value}>{mes.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Dia</label>
          <select
            value={filters.dia || ''}
            onChange={(e) => onFiltersChange({ ...filters, dia: e.target.value ? parseInt(e.target.value) : undefined })}
            className="form-select"
          >
            <option value="">Todos os dias</option>
            {dias.map(dia => (
              <option key={dia} value={dia}>{dia}</option>
            ))}
          </select>
        </div>
        {showVeiculoFilter && (
          <div>
            <label className="form-label">Veículo</label>
            <select
              value={veiculoId || ''}
              onChange={(e) => onVeiculoChange && onVeiculoChange(e.target.value || undefined)}
              className="form-select"
            >
              <option value="">Todos os veículos</option>
              {veiculos.map(v => (
                <option key={v.id} value={v.id}>{v.modelo} - {v.placa}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      {hasFilters && (
        <div className="flex justify-end">
          <button
            onClick={clearFilters}
            className="flex items-center px-4 py-2 text-sm text-secondary hover:text-primary transition-colors"
          >
            <X className="h-4 w-4 mr-2" />
            Limpar Filtros
          </button>
        </div>
      )}
    </div>
  );
};

export default DateFilters;


