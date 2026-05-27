#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando projeto para Android...\n');

// Verificar se já existe configuração do Capacitor
if (!fs.existsSync('capacitor.config.ts')) {
  console.log('📝 Criando configuração do Capacitor...');
  // O arquivo já foi criado, então apenas continuar
}

// Verificar se Android já foi adicionado
if (!fs.existsSync('android')) {
  console.log('📱 Adicionando plataforma Android...');
  try {
    execSync('npx cap add android', { stdio: 'inherit' });
    console.log('✅ Android adicionado com sucesso!\n');
  } catch (error) {
    console.error('❌ Erro ao adicionar Android:', error.message);
    process.exit(1);
  }
} else {
  console.log('✅ Android já está configurado\n');
}

// Sincronizar
console.log('🔄 Sincronizando com Android...');
try {
  execSync('npx cap sync', { stdio: 'inherit' });
  console.log('✅ Sincronização concluída!\n');
} catch (error) {
  console.error('❌ Erro ao sincronizar:', error.message);
  process.exit(1);
}

console.log('✨ Configuração concluída!');
console.log('\n📋 Próximos passos:');
console.log('1. Execute: npm run build');
console.log('2. Execute: npm run capacitor:sync');
console.log('3. Execute: npm run capacitor:open:android');
console.log('4. No Android Studio, clique em Run (▶️)\n');


