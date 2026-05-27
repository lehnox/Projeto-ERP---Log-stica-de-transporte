const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function generateIcons() {
  const svgPath = path.join(__dirname, 'icon.svg');
  const outputDir = __dirname;
  
  console.log('Gerando ícones...');
  
  // Gerar PNG de alta resolução (512x512) para electron-builder
  await sharp(svgPath)
    .resize(512, 512)
    .png()
    .toFile(path.join(outputDir, 'icon.png'));
  
  console.log('✓ icon.png criado (512x512)');
  
  // Gerar também um .ico básico (electron-builder pode gerar automaticamente)
  // Mas vamos criar múltiplos tamanhos para melhor qualidade
  const sizes = [16, 32, 48, 64, 128, 256, 512];
  
  for (const size of sizes) {
    await sharp(svgPath)
      .resize(size, size)
      .png()
      .toFile(path.join(outputDir, `icon-${size}.png`));
  }
  
  console.log('✓ Ícones PNG gerados em múltiplos tamanhos');
  console.log('');
  console.log('Para criar o .ico, você pode:');
  console.log('1. Usar online: https://convertio.co/png-ico/ (faça upload de icon-256.png ou icon-512.png)');
  console.log('2. Ou o electron-builder pode gerar automaticamente a partir do icon.png');
  console.log('');
  console.log('Arquivos gerados em:', outputDir);
}

generateIcons().catch(console.error);

