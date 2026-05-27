import { useState } from 'react';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/databaseService';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Shield } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useApp } from '../context/AppContext';

const ImportarPlanilha = () => {
  const { isAdmin } = useAuth();
  const { veiculos, motoristas, abastecimentos, manutencoes, setVeiculos, setMotoristas, setAbastecimentos, setManutencoes } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [preview, setPreview] = useState<any>(null);

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <Card>
          <div className="text-center py-12">
            <Shield className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-primary mb-2">Acesso Negado</h2>
            <p className="text-secondary">Apenas administradores podem importar planilhas.</p>
          </div>
        </Card>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setSuccess('');
      previewFile(selectedFile);
    }
  };

  const previewFile = async (file: File) => {
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheets: any = {};
      
      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        sheets[sheetName] = jsonData.slice(0, 10); // Primeiras 10 linhas para preview
      });
      
      setPreview({ sheets, fileName: file.name });
    } catch (err) {
      setError('Erro ao ler arquivo. Verifique se é um arquivo Excel válido.');
    }
  };

  const processData = (jsonData: any[], headers: string[]) => {
    return jsonData.map((row: any) => {
      const item: any = {};
      headers.forEach((header, index) => {
        if (header && row[index] !== undefined) {
          item[header.toLowerCase().trim()] = row[index];
        }
      });
      return item;
    });
  };

  const handleImport = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const importedData: any = {};

      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length > 0) {
          const headers = jsonData[0] as string[];
          const rows = jsonData.slice(1).filter((row: any) => row.some((cell: any) => cell !== null && cell !== undefined));
          
          importedData[sheetName] = {
            headers,
            data: processData(rows, headers),
          };
        }
      });

      // Salvar no banco de dados
      await db.imported.save('planilha_importada', importedData);

      // Adaptar dados para o formato do sistema
      await adaptDataToSystem(importedData);

      setSuccess('Planilha importada com sucesso! Os dados foram adaptados ao sistema.');
      setFile(null);
      setPreview(null);
    } catch (err: any) {
      setError(err.message || 'Erro ao importar planilha');
    } finally {
      setLoading(false);
    }
  };

  const adaptDataToSystem = async (importedData: any) => {
    try {
      // Procurar por sheets que possam conter dados conhecidos
      const sheets = Object.keys(importedData);
      
      for (const sheetName of sheets) {
        const sheet = importedData[sheetName];
        const headers = sheet.headers.map((h: string) => h.toLowerCase().trim());
        const data = sheet.data;

        // Detectar tipo de dados pela primeira linha e headers
        if (headers.some((h: string) => h.includes('veiculo') || h.includes('placa') || h.includes('modelo'))) {
          // Dados de veículos
          const veiculosAdaptados = data.map((row: any, index: number) => ({
            id: `imported_${Date.now()}_${index}`,
            modelo: row[headers.findIndex((h: string) => h.includes('modelo') || h.includes('veiculo'))] || `Veículo ${index + 1}`,
            placa: row[headers.findIndex((h: string) => h.includes('placa'))] || `PLACA${index + 1}`,
            ano: row[headers.findIndex((h: string) => h.includes('ano'))] || new Date().getFullYear(),
            tipo: row[headers.findIndex((h: string) => h.includes('tipo'))] || 'caminhao',
            kmAtual: parseFloat(row[headers.findIndex((h: string) => h.includes('km') || h.includes('quilometragem'))]) || 0,
            status: row[headers.findIndex((h: string) => h.includes('status'))] || 'ativo',
          })).filter((v: any) => v.modelo && v.placa);
          
          if (veiculosAdaptados.length > 0) {
            setVeiculos([...veiculos, ...veiculosAdaptados]);
          }
        }

        if (headers.some((h: string) => h.includes('motorista') || h.includes('nome') && headers.some((h2: string) => h2.includes('cnh')))) {
          // Dados de motoristas
          const motoristasAdaptados = data.map((row: any, index: number) => ({
            id: `imported_${Date.now()}_${index}`,
            nome: row[headers.findIndex((h: string) => h.includes('nome') || h.includes('motorista'))] || `Motorista ${index + 1}`,
            cnh: row[headers.findIndex((h: string) => h.includes('cnh'))] || `CNH${index + 1}`,
            categoriaCNH: row[headers.findIndex((h: string) => h.includes('categoria'))] || 'B',
            telefone: row[headers.findIndex((h: string) => h.includes('telefone') || h.includes('fone'))] || '',
            selo: row[headers.findIndex((h: string) => h.includes('selo'))] || null,
            escala: row[headers.findIndex((h: string) => h.includes('escala'))] || '5x2',
            multas: parseInt(row[headers.findIndex((h: string) => h.includes('multa'))]) || 0,
            rotas: [],
          })).filter((m: any) => m.nome);
          
          if (motoristasAdaptados.length > 0) {
            setMotoristas([...motoristas, ...motoristasAdaptados]);
          }
        }

        if (headers.some((h: string) => h.includes('litro') || h.includes('combustivel') || h.includes('abastecimento'))) {
          // Dados de abastecimentos
          const abastecimentosAdaptados = data.map((row: any, index: number) => {
            const dataAbast = row[headers.findIndex((h: string) => h.includes('data'))];
            return {
              id: `imported_${Date.now()}_${index}`,
              veiculoId: row[headers.findIndex((h: string) => h.includes('veiculo') || h.includes('placa'))] || veiculos[0]?.id || '',
              data: dataAbast ? new Date(dataAbast) : new Date(),
              litros: parseFloat(row[headers.findIndex((h: string) => h.includes('litro') || h.includes('quantidade'))]) || 0,
              valor: parseFloat(row[headers.findIndex((h: string) => h.includes('valor') || h.includes('preco'))]) || 0,
              kmAtual: parseFloat(row[headers.findIndex((h: string) => h.includes('km'))]) || 0,
              posto: row[headers.findIndex((h: string) => h.includes('posto'))] || '',
            };
          }).filter((a: any) => a.litros > 0 && a.valor > 0);
          
          if (abastecimentosAdaptados.length > 0) {
            setAbastecimentos([...abastecimentos, ...abastecimentosAdaptados]);
          }
        }

        if (headers.some((h: string) => h.includes('manutencao') || h.includes('gasto') || h.includes('revisao'))) {
          // Dados de manutenções
          const manutencoesAdaptadas = data.map((row: any, index: number) => {
            const dataManut = row[headers.findIndex((h: string) => h.includes('data'))];
            return {
              id: `imported_${Date.now()}_${index}`,
              veiculoId: row[headers.findIndex((h: string) => h.includes('veiculo') || h.includes('placa'))] || veiculos[0]?.id || '',
              motoristaId: row[headers.findIndex((h: string) => h.includes('motorista'))] || motoristas[0]?.id || '',
              data: dataManut ? new Date(dataManut) : new Date(),
              tipo: row[headers.findIndex((h: string) => h.includes('tipo'))] || 'outros',
              descricao: row[headers.findIndex((h: string) => h.includes('descricao'))] || 'Manutenção importada',
              valor: parseFloat(row[headers.findIndex((h: string) => h.includes('valor') || h.includes('gasto'))]) || 0,
              kmVeiculo: parseFloat(row[headers.findIndex((h: string) => h.includes('km'))]) || 0,
            };
          }).filter((m: any) => m.valor > 0);
          
          if (manutencoesAdaptadas.length > 0) {
            setManutencoes([...manutencoes, ...manutencoesAdaptadas]);
          }
        }
      }
    } catch (err) {
      console.error('Erro ao adaptar dados:', err);
      throw new Error('Erro ao processar dados da planilha');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Importar Planilha</h1>
          <p className="mt-2 text-sm text-secondary">
            Importe dados de uma planilha Excel e adapte automaticamente ao sistema
          </p>
        </div>
      </div>

      <Card title="Upload de Planilha">
        <div className="space-y-6">
          <div>
            <label className="form-label flex items-center">
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Selecione o arquivo Excel (.xlsx, .xls)
            </label>
            <div className="mt-2">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-cyan-500/50 transition-colors bg-white/5 hover:bg-white/10">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="h-10 w-10 text-muted mb-2" />
                  <p className="mb-2 text-sm text-secondary">
                    <span className="font-semibold">Clique para selecionar</span> ou arraste o arquivo
                  </p>
                  <p className="text-xs text-muted">Excel (.xlsx, .xls)</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </label>
            </div>
            {file && (
              <div className="mt-3 flex items-center space-x-2 text-sm text-secondary">
                <FileSpreadsheet className="h-4 w-4" />
                <span>{file.name}</span>
                <span className="text-muted">({(file.size / 1024).toFixed(2)} KB)</span>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg text-sm flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500/20 border border-green-500/50 text-green-300 px-4 py-3 rounded-lg text-sm flex items-center">
              <CheckCircle className="h-4 w-4 mr-2" />
              {success}
            </div>
          )}

          {preview && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-primary mb-4">Preview da Planilha</h3>
              <div className="space-y-4">
                {Object.keys(preview.sheets).map((sheetName) => (
                  <div key={sheetName} className="glass-dark p-4 rounded-lg">
                    <h4 className="font-semibold text-primary mb-2">{sheetName}</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/10">
                            {preview.sheets[sheetName][0]?.map((header: any, idx: number) => (
                              <th key={idx} className="px-3 py-2 text-left text-muted font-medium">
                                {header || `Coluna ${idx + 1}`}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {preview.sheets[sheetName].slice(1, 6).map((row: any, rowIdx: number) => (
                            <tr key={rowIdx} className="border-b border-white/5">
                              {row.map((cell: any, cellIdx: number) => (
                                <td key={cellIdx} className="px-3 py-2 text-secondary">
                                  {cell !== null && cell !== undefined ? String(cell) : '-'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            {file && (
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                  setError('');
                  setSuccess('');
                }}
                className="px-6 py-2.5 border border-white/30 rounded-lg text-secondary hover:bg-white/10 hover:border-white/50 transition-all duration-300 flex items-center"
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </button>
            )}
            <button
              onClick={handleImport}
              disabled={!file || loading}
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Importando...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Importar Planilha
                </>
              )}
            </button>
          </div>
        </div>
      </Card>

      <Card title="Instruções">
        <div className="space-y-3 text-sm text-secondary">
          <p>• O sistema detecta automaticamente o tipo de dados pela estrutura da planilha</p>
          <p>• Suporta múltiplas abas (sheets) na mesma planilha</p>
          <p>• Os dados são adaptados automaticamente ao formato do sistema</p>
          <p>• Colunas reconhecidas:</p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li><strong>Veículos:</strong> modelo, placa, ano, tipo, km, status</li>
            <li><strong>Motoristas:</strong> nome, cnh, categoria, telefone, selo, escala, multas</li>
            <li><strong>Abastecimentos:</strong> data, litros, valor, km, posto, veículo</li>
            <li><strong>Manutenções:</strong> data, tipo, descrição, valor, km, veículo, motorista</li>
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default ImportarPlanilha;

