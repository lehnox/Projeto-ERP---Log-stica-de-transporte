const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Para Windows, precisamos criar um arquivo .ico
// O electron-builder pode gerar automaticamente, mas vamos criar manualmente
// usando o icon-256.png como base

async function createICO() {
  const icon256Path = path.join(__dirname, 'icon-256.png');
  const icoPath = path.join(__dirname, 'icon.ico');
  
  console.log('Criando icon.ico para Windows...');
  
  // O sharp não suporta ICO diretamente, mas o electron-builder pode usar PNG
  // Vamos copiar o icon-256.png e renomear temporariamente
  // Na verdade, vamos criar múltiplos tamanhos e o electron-builder vai gerar o .ico
  
  // Para Windows, o electron-builder precisa de um arquivo .ico ou .png
  // Se usarmos .png, ele converte automaticamente
  // Mas vamos criar um .ico usando uma abordagem diferente
  
  try {
    // Ler o PNG de 256x256
    const pngBuffer = await sharp(icon256Path)
      .resize(256, 256)
      .png()
      .toBuffer();
    
    // Criar um arquivo .ico básico
    // Nota: Sharp não suporta ICO diretamente, então vamos usar uma biblioteca ou
    // simplesmente copiar o PNG e deixar o electron-builder fazer a conversão
    
    // Por enquanto, vamos criar um arquivo placeholder
    // O electron-builder vai gerar o .ico automaticamente a partir do PNG
    console.log('✓ Preparando ícone para Windows');
    console.log('  O electron-builder irá gerar o icon.ico automaticamente durante a compilação');
    console.log('  usando o icon-256.png como base.');
    
  } catch (error) {
    console.error('Erro ao criar ícone:', error);
  }
}

createICO().catch(console.error);


