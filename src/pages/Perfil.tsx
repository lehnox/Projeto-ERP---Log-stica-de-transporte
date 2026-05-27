import { useState, useRef, useEffect } from 'react';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Camera, 
  Save, 
  X, 
  LogOut, 
  Mail, 
  Shield, 
  Eye,
  Edit,
  Upload
} from 'lucide-react';

const Perfil = () => {
  const { user, logout, isAdmin, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nome: user?.nome || user?.username || '',
    email: user?.email || '',
    telefone: user?.telefone || '',
    foto: user?.foto || '',
  });
  const [previewFoto, setPreviewFoto] = useState<string | null>(user?.foto || null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        nome: user?.nome || user?.username || '',
        email: user?.email || '',
        telefone: user?.telefone || '',
        foto: user?.foto || '',
      });
      setPreviewFoto(user?.foto || null);
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de arquivo
      if (!file.type.startsWith('image/')) {
        setError('Por favor, selecione um arquivo de imagem');
        return;
      }

      // Validar tamanho (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('A imagem deve ter no máximo 5MB');
        return;
      }

      // Converter para base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreviewFoto(base64String);
        setFormData({ ...formData, foto: base64String });
        setError('');
      };
      reader.onerror = () => {
        setError('Erro ao ler o arquivo');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    try {
      updateUser({
        ...user,
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
        foto: formData.foto,
      });
      setSuccess('Perfil atualizado com sucesso!');
      setIsEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erro ao atualizar perfil');
    }
  };

  const handleCancel = () => {
    setFormData({
      nome: user?.nome || user?.username || '',
      email: user?.email || '',
      telefone: user?.telefone || '',
      foto: user?.foto || '',
    });
    setPreviewFoto(user?.foto || null);
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleRemovePhoto = () => {
    setPreviewFoto(null);
    setFormData({ ...formData, foto: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Meu Perfil</h1>
          <p className="mt-2 text-sm text-secondary">
            Gerencie suas informações pessoais e preferências
          </p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Edit className="h-5 w-5 mr-2" />
            Editar Perfil
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg text-sm animate-fade-in">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-500/20 border border-green-500/50 text-green-300 px-4 py-3 rounded-lg text-sm animate-fade-in">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card de Foto e Informações Básicas */}
        <Card className="lg:col-span-1" glow>
          <div className="text-center space-y-4">
            <div className="relative inline-block">
              <div className="relative w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-cyan-500/30">
                {previewFoto ? (
                  <img
                    src={previewFoto}
                    alt={user?.nome || user?.username || 'Usuário'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                    <User className="h-16 w-16 text-white" />
                  </div>
                )}
              </div>
              {isEditing && (
                <div className="absolute bottom-0 right-0">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-full hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg"
                    title="Alterar foto"
                  >
                    <Camera className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            
            <div>
              <h2 className="text-2xl font-bold text-primary">
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="form-input text-center text-2xl font-bold"
                    placeholder="Seu nome"
                  />
                ) : (
                  user?.nome || user?.username || 'Usuário'
                )}
              </h2>
              <div className="flex items-center justify-center mt-2">
                {isAdmin ? (
                  <Shield className="h-5 w-5 text-cyan-400 mr-2" />
                ) : (
                  <Eye className="h-5 w-5 text-purple-400 mr-2" />
                )}
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isAdmin 
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                }`}>
                  {isAdmin ? 'ADMINISTRADOR' : 'VISUALIZADOR'}
                </span>
              </div>
            </div>

            {isEditing && previewFoto && (
              <button
                onClick={handleRemovePhoto}
                className="text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                Remover foto
              </button>
            )}
          </div>
        </Card>

        {/* Card de Informações Detalhadas */}
        <Card className="lg:col-span-2" glow>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-primary mb-4">Informações Pessoais</h3>
              <div className="space-y-4">
                <div>
                  <label className="form-label flex items-center">
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="form-input"
                      placeholder="seu@email.com"
                    />
                  ) : (
                    <div className="px-4 py-2.5 glass-dark rounded-lg text-secondary">
                      {formData.email || 'Não informado'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="form-label flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    Telefone
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={formData.telefone}
                      onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                      className="form-input"
                      placeholder="(00) 00000-0000"
                    />
                  ) : (
                    <div className="px-4 py-2.5 glass-dark rounded-lg text-secondary">
                      {formData.telefone || 'Não informado'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="form-label">Usuário</label>
                  <div className="px-4 py-2.5 glass-dark rounded-lg text-secondary">
                    {user?.username || 'N/A'}
                  </div>
                  <p className="text-xs text-muted mt-1">O nome de usuário não pode ser alterado</p>
                </div>

                <div>
                  <label className="form-label">Tipo de Conta</label>
                  <div className="px-4 py-2.5 glass-dark rounded-lg">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      isAdmin 
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    }`}>
                      {isAdmin ? 'Administrador - Acesso completo' : 'Visualizador - Apenas visualização'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
                <button
                  onClick={handleCancel}
                  className="px-6 py-2.5 border border-white/30 rounded-lg text-secondary hover:bg-white/10 hover:border-white/50 transition-all duration-300 flex items-center"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Alterações
                </button>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Card de Ações */}
      <Card title="Ações da Conta" glow>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 glass-dark rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-red-500/20">
                <LogOut className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <h4 className="font-semibold text-primary">Sair da Conta</h4>
                <p className="text-sm text-secondary">Encerrar sua sessão atual</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all duration-300 border border-red-500/30"
            >
              Sair
            </button>
          </div>

          <div className="p-4 glass-dark rounded-lg">
            <h4 className="font-semibold text-primary mb-2">Sobre o Sistema</h4>
            <p className="text-sm text-secondary">
              Gerencial Logística - Sistema de gestão de frota e logística
            </p>
            <p className="text-xs text-muted mt-2">
              Versão 1.0.0
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Perfil;

