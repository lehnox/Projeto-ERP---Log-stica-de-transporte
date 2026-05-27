// Script para criar ícone .ico a partir de SVG
// Requer: sharp (npm install sharp --save-dev)
const fs = require('fs');
const path = require('path');

// Este script será executado se sharp estiver instalado
// Caso contrário, vamos usar uma solução alternativa

console.log('Para criar o ícone .ico, você pode:');
console.log('1. Usar um conversor online (ex: convertio.co, cloudconvert.com)');
console.log('2. Instalar sharp: npm install --save-dev sharp');
console.log('3. Usar ImageMagick se instalado');
console.log('');
console.log('O arquivo icon.svg foi criado em build/icon.svg');
console.log('Você pode convertê-lo manualmente para .ico usando:');
console.log('- Online: https://convertio.co/svg-ico/');
console.log('- Ou usar o script abaixo se sharp estiver instalado');

// Tentar usar sharp se disponível
try {
  const sharp = require('sharp');
  
  async function createIcon() {
    const svgBuffer = fs.readFileSync(path.join(__dirname, 'icon.svg'));
    
    // Criar diferentes tamanhos para o .ico
    const sizes = [16, 32, 48, 64, 128, 256];
    
    console.log('Criando ícone .ico...');
    
    // Para Windows, precisamos de um .ico com múltiplos tamanhos
    // Sharp não suporta .ico diretamente, então vamos criar PNGs
    for (const size of sizes) {
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(path.join(__dirname, `icon-${size}.png`));
    }
    
    console.log('PNGs criados! Agora você precisa converter para .ico usando:');
    console.log('- Online: https://convertio.co/png-ico/');
    console.log('- Ou instalar imagemagick e usar: magick convert icon-*.png icon.ico');
  }
  
  createIcon().catch(console.error);
} catch (e) {
  console.log('Sharp não está instalado. Use um conversor online ou instale sharp.');
}

