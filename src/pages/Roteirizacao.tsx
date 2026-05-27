import { useState, useEffect } from 'react';
import Card from '../components/Card';
import ExportButton from '../components/ExportButton';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Route, Plus, Trash2, Send, MapPin, Calendar, Clock, Edit2, Eye, X, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { exportToExcel, ExportColumn } from '../utils/exportExcel';
import { RoteirizacaoBase, RotaDiaria } from '../types';

const diasSemana = [
  { key: 'segunda', label: 'Segunda-feira' },
  { key: 'terca', label: 'Terça-feira' },
  { key: 'quarta', label: 'Quarta-feira' },
  { key: 'quinta', label: 'Quinta-feira' },
  { key: 'sexta', label: 'Sexta-feira' },
  { key: 'sabado', label: 'Sábado' },
  { key: 'domingo', label: 'Domingo' },
] as const;

const turnos = [
  { key: 'manha', label: 'Manhã' },
  { key: 'tarde', label: 'Tarde' },
  { key: 'noite', label: 'Noite' },
] as const;

// Dados iniciais das rotas da planilha
const rotasIniciais: Omit<RoteirizacaoBase, 'id'>[] = [
  // ROTA CARUARU 1 - MANHÃ
  {
    nome: 'ROTA CARUARU 1',
    codigo: 'CA1',
    turno: 'manha',
    horarioSaida: '5H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['MEMORIAL JABOATÃO', 'ARMINDO MOURA', 'ICIA', 'IMA', 'OFTIVISTA', 'IRIS OFTALMO', 'CMULER', 'DRA ESTER', 'UNIMULLER (ENTREGA)', 'NUCLEO DE ONCOLOGIA', 'BIOXXI'], observacao: 'RIACHO DAS ALMAS APENAS SE HOUVER MATERIAL PARA ENTREGAR' },
      { diaSemana: 'terca', pontos: ['MEMORIAL JABOATÃO', 'ARMINDO MOURA', 'ICIA', 'IMA', 'IRIS OFTALMO', 'CMULLER', 'INSUMOS UNIMED', 'BIOXXI'] },
      { diaSemana: 'quarta', pontos: ['MEMORIAL JABOATÃO', 'ARMINDO MOURA', 'ICIA', 'IMA', 'IRIS OFTALMO', 'HARMONIZE', 'CMULLER', 'DRA ESTER'] },
      { diaSemana: 'quinta', pontos: ['MEMORIAL JABOATÃO', 'INSUMOS JABOATÃO', 'ARMINDO MOURA', 'ICIA', 'IMA', 'CMULLER', 'IRIS OFTALMO', 'STAY CARE', 'IOC'] },
      { diaSemana: 'sexta', pontos: ['MEMORIAL JABOATÃO', 'ARMINDO MOURA', 'ICIA', 'IMA', 'CMULLER', 'IRIS OFTALMO', 'DRA ESTER', 'UNIMULLER (COLETA)'] },
      { diaSemana: 'sabado', pontos: ['POR DEMANDA'] },
    ],
    clientesDemanda: ['HARMONIZE', 'CMULHER', 'DRA. ESTER', 'INSTITUTO DE OLHOS DE CARUARU', 'STAYCARE', 'ORLITO'],
    insumos: ['UNIMED CARUARU', 'MEMORIAL JABOATÃO', 'SANTA EFIGÊNIA (QUINZENAL)'],
  },
  // ROTA CARUARU 2 - TARDE
  {
    nome: 'ROTA CARUARU 2',
    codigo: 'CA2',
    turno: 'tarde',
    horarioSaida: '14H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['DAVITA TEJIPIÓ', 'SANTA EFIGÊNIA', 'IMA', 'ICIA', 'ARMINDO MOURA (18H/19H)', 'MEMORIAL JABOATÃO', 'RITA BARRADAS', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'SABIN 22H'] },
      { diaSemana: 'terca', pontos: ['DAVITA TEJIPIÓ', 'SANTA EFIGÊNIA', 'IMA', 'ICIA', 'ARMINDO MOURA (18H/19H)', 'MEMORIAL JABOATÃO', 'RITA BARRADAS', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'SABIN 22H'] },
      { diaSemana: 'quarta', pontos: ['DAVITA TEJIPIÓ', 'SANTA EFIGÊNIA', 'IMA', 'ICIA', 'ARMINDO MOURA (18H/19H)', 'MEMORIAL JABOATÃO', 'RITA BARRADAS', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'SABIN 22H'] },
      { diaSemana: 'quinta', pontos: ['SANTA EFIGÊNIA', 'INSUMO SANTA EFIGÊNIA', 'IMA', 'ICIA', 'OFTVISTA ATE AS 17H', 'NUCLEO DE ONCOLOGIA', 'ARMINDO MOURA (19H)', 'MEMORIAL JABOATÃO', 'RITA BARRADAS', 'DAVITA TEJIPIO', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'SABIN 22H'] },
      { diaSemana: 'sexta', pontos: ['DAVITA TEJIPIÓ', 'CMULHER SANTA EFIGÊNIA', 'IMA', 'ICIA', 'NUCLEO DE ONCOLOGIA (COLETA)', 'OFTVISTA ATÉ AS 17H', 'ARMINDO MOURA (18H/19H)', 'MEMORIAL JABOATÃO', 'RITA BARRADAS', 'DAVITA TEJIPIO', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'SABIN 22H'] },
      { diaSemana: 'sabado', pontos: ['SANTA EFIGÊNIA', 'IMA', 'ICIA', 'ARMINDO MOURA', 'RITA BARRADAS', 'BIOXXI', 'SABIN 19H'] },
    ],
    clientesDemanda: ['HARMONIZE', 'IRIS OFTALMO', 'DRA. ESTER', 'INSTITUTO DE OLHOS DE CARUARU', 'STAYCARE', 'ORLITO'],
    insumos: ['UNIMED CARUARU - TERÇA', 'SANTA EFIGÊNIA (DEMANDA)', 'MEMORIAL JABOATÃO - QUARTA'],
  },
  // ROTA JOÃO PESSOA 1 - MANHÃ
  {
    nome: 'ROTA JOÃO PESSOA 1',
    codigo: 'JPA1',
    turno: 'manha',
    horarioSaida: '3H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['EDSON RAMALHO', 'SANTA ISABEL', 'PRONTOVIDA', 'VALENTINA', 'MANGABEIRA', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'OFTALMO PREMIUM', 'HOSPITAL SANTA RITA', 'SAMU SANTA RITA', 'CEPATOL'] },
      { diaSemana: 'terca', pontos: ['EDSON RAMALHO', 'SANTA ISABEL', 'PRONTOVIDA', 'VALENTINA', 'MANGABEIRA', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'DAVITA', 'FRESENIUS', 'HOSPITAL SANTA RITA', 'SAMU SANTA RITA'] },
      { diaSemana: 'quarta', pontos: ['EDSON RAMALHO', 'SANTA ISABEL', 'PRONTOVIDA', 'VALENTINA', 'MANGABEIRA', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'HOSPITAL SANTA RITA', 'SAMU SANTA RITA'] },
      { diaSemana: 'quinta', pontos: ['EDSON RAMALHO', 'SANTA ISABEL', 'PRONTOVIDA', 'VALENTINA', 'MANGABEIRA', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'DAVITA', 'HOSPITAL SANTA RITA', 'SAMU SANTA RITA', 'CEPATOL'] },
      { diaSemana: 'sexta', pontos: ['EDSON RAMALHO', 'SANTA ISABEL', 'PRONTOVIDA', 'VALENTINA', 'MANGABEIRA', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'HOSPITAL SANTA RITA', 'SAMU SANTA RITA'] },
      { diaSemana: 'sabado', pontos: ['EDSON RAMALHO', 'SANTA ISABEL', 'MANGABEIRA', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'HOSPITAL SANTA RITA', 'SAMU SANTA RITA'] },
      { diaSemana: 'domingo', pontos: ['EDSON RAMALHO', 'ARMINDO MOURA 14/21 COLETA'] },
    ],
    clientesDemanda: ['OFTALMO PREMIUM', 'DR. ANTONIO PADUA', 'SANTA MADRA', 'MAGNETOMED', 'FRESENIUS JPA', 'DAVITA JPA', 'MARIANA CATHERINE', 'HARMON EASY BEAUTY CARE'],
    insumos: ['SÃO FRANCISCO'],
  },
  // ROTA JOÃO PESSOA 2 - TARDE
  {
    nome: 'ROTA JOÃO PESSOA 2',
    codigo: 'JPA2',
    turno: 'tarde',
    horarioSaida: '15H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['VALENTINA', 'MANGABEIRA', 'EDSON RAMALHO', 'SANTA ISABEL', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'MIGUEL ARRAES', 'BIOXXI'] },
      { diaSemana: 'terca', pontos: ['ALHANDRA', 'VALENTINA', 'MANGABEIRA', 'EDSON RAMALHO', 'SANTA ISABEL', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'MIGUEL ARRAES', 'BIOXXI'] },
      { diaSemana: 'quarta', pontos: ['VALENTINA', 'MANGABEIRA', 'EDSON RAMALHO', 'SANTA ISABEL', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'MIGUEL ARRAES', 'BIOXXI'] },
      { diaSemana: 'quinta', pontos: ['ALHANDRA', 'VALENTINA', 'MANGABEIRA', 'EDSON RAMALHO', 'SANTA ISABEL', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'MIGUEL ARRAES', 'BIOXXI'] },
      { diaSemana: 'sexta', pontos: ['VALENTINA', 'MANGABEIRA', 'EDSON RAMALHO', 'SANTA ISABEL', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'INSUMOS SÃO FRANCISCO', 'MIGUEL ARRAES', 'BIOXXI'] },
      { diaSemana: 'sabado', pontos: ['ALHANDRA', 'VALENTINA', 'MANGABEIRA', 'EDSON RAMALHO', 'SANTA ISABEL', 'CLINICA DIAGNÓSTICO', 'SÃO FRANCISCO', 'MIGUEL ARRAES', 'BIOXXI'] },
      { diaSemana: 'domingo', pontos: ['EDSON RAMALHO (FREELANCER)', 'ARMINDO MOURA 14/21 ENTREGA'] },
    ],
    clientesDemanda: ['OFTALMO PREMIUM', 'DR. ANTONIO PADUA', 'SANTA MADRA', 'MAGNETOMED', 'FRESENIUS JPA', 'DAVITA JPA', 'MARIANA CATHERINE', 'HARMON EASY BEAUTY CARE'],
    insumos: ['SÃO FRANCISCO - SEXTAS'],
  },
  // RMR1 - PLANTÃO MANHÃ
  {
    nome: 'RMR1 - PLANTÃO MANHÃ',
    codigo: 'RMR1',
    turno: 'manha',
    horarioSaida: '6H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['ALBERT SABIN', 'SEOP', 'SOS MAO', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'INSTITUTO FÍGADO', 'BORIS BERENTEIN', 'LUCILO AVILA', 'IMPLACE (ENTREGA)', 'COPE', 'DAVITA UNIMED', 'PRONTOPELE', 'INTERNE', 'AC. BRANDÃO', 'ITORK', 'CENTRO DE REP. HUMANA', 'SABIN 11H (COLETA)', 'BIOXXI', 'ALSCO (ENTREGA)'] },
      { diaSemana: 'terca', pontos: ['ALBERT SABIN', 'SEOP', 'SOS MAO', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'GOT CENTRO', 'INSTITUTO FÍGADO', 'COPE', 'PRONTOPELE', 'INTERNE', 'SPINELLI', 'REPLACE (COLETA)', 'ONCOCLINICA - MULTIHEMO', 'AC. BRANDÃO', 'CENTRO DE REP. HUMANA', 'MEMORIAL OFTALMAMO (BOA VISTA)', 'SABIN 11H (COLETA)', 'BIOXXI'] },
      { diaSemana: 'quarta', pontos: ['ALBERT SABIN', 'SEOP', 'SOS MAO', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'INSTITUTO FÍGADO', 'BORIS BERENTEIN', 'REPLACE (ENTREGA)', 'COPE', 'DAVITA UNIMED', 'PRONTOPELE', 'INTERNE', 'AC. BRANDÃO', 'TRL ROCHA', 'ANGELINA MAIA', 'ITORK', 'CENTRO DE REP. HUMANA', 'MEMORIAL OFTALMO (BOAVISTA)', 'SABIN 11H (COLETA)', 'BIOXXI'] },
      { diaSemana: 'quinta', pontos: ['ALBERT SABIN', 'SEOP', 'SOS MAO', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'GOT CENTRO', 'INSTITUTO FÍGADO', 'COPE', 'PRONTOPELE', 'INTERNE', 'SPINELLI', 'AC. BRANDÃO', 'CENTRO DE REP. HUMANA', 'SABIN 11H (COLETA)', 'BIOXXI'], observacao: 'ALSCO HÁ POSSIBILIDADE DE HAVER COLETA NA QUINTA FEIRA' },
      { diaSemana: 'sexta', pontos: ['ALBERT SABIN', 'SEOP', 'SOS MAO', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'INSTITUTO FÍGADO', 'BORIS BERENTEIN', 'INPLACE (COLETA)', 'COPE', 'DAVITA UNIMED', 'PRONTOPELE', 'INTERNE', 'AC. BRANDÃO', 'PEDRO PITA', 'ITORK', 'DERBI IMAGEM', 'SABIN 11H (COLETA)', 'BIOXXI', 'ALSCO (COLETA)'] },
      { diaSemana: 'sabado', pontos: ['ALBERT SABIN', 'SEOP', 'SOS MAO', 'DASIS', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'HOSP. NOVO', 'CTRENAL', 'DON HELDER', 'UPA SOTAVE', 'MEMORIAL GUARARAPES', 'SANLIFE (COLETA)', 'BIOXXI'] },
      { diaSemana: 'domingo', pontos: ['SABIN', 'SOS MAO', 'JAYME DA FONTE', 'DASIS', 'UPA IMBIRIBEIRA', 'ALFA 7H', 'HOSP. NOVO', 'DON HELDER', 'UPA SOTAVE', 'MEMORIAL GUARARAPES', 'SANLIFE (ENTREGA)', 'BIOXXI', 'ALFA 11H'] },
    ],
    clientesDemanda: ['CLINUR', 'ONCOCLINICA ILHA DO LEITE', 'UROCENTRO', 'REPLACE', 'CLINICA ENDOSCOPICO', 'CLINICA ANGELINA MAIA', 'MULTIHEMO SERVICOS MEDICOS', 'ROBERTA SIQUEIRA', 'TRL DA ROCHA', 'CEOR', 'CLINUR', 'NEFROCLINICA / FRESENIUS', 'PEDRO PITA', 'PRO-ENDO'],
    insumos: ['ALBERT SABIN', 'MEMORIAL JABOATÃO', 'MEMORIAL GUARARAPES'],
  },
  // RMR2 - PLANTÃO TARDE
  {
    nome: 'RMR2 - PLANTÃO TARDE',
    codigo: 'RMR2',
    turno: 'tarde',
    horarioSaida: '13H30',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['LUCILO MARANHÃO', 'INTERNE', 'SOS MAO', 'SEOP', 'MAXDAY', 'SABIN 16H', 'BIOXXI', 'ALFA 17H (ENTREGA E COLETA)'] },
      { diaSemana: 'terca', pontos: ['LUCILO MARANHÃO', 'INTERNE', 'SOS MAO', 'SEOP', 'PRO-ENDO', 'MAXDAY', 'SABIN 16H', 'BIOXXI', 'ALFA 17H (ENTREGA E COLETA)'] },
      { diaSemana: 'quarta', pontos: ['LUCILO MARANHÃO', 'INTERNE', 'SOS MAO', 'SEOP', 'MAXDAY', 'SABIN 16H', 'BIOXXI', 'ALFA 17H (ENTREGA E COLETA)'] },
      { diaSemana: 'quinta', pontos: ['LUCILO MARANHÃO', 'INTERNE', 'SOS MAO', 'SEOP', 'MAXDAY', 'SABIN 16H', 'BIOXXI', 'ALFA 17H (ENTREGA E COLETA)'], observacao: 'ALSCO HÁ POSSIBILIDADE DE HAVER COLETA NA QUINTA FEIRA' },
      { diaSemana: 'sexta', pontos: ['LUCILO MARANHÃO', 'LUCILO ÁVILA (COLETA)', 'INTERNE', 'SOS MAO', 'SEOP', 'MAXDAY', 'SABIN 16H', 'BIOXXI', 'ALFA 17H (ENTREGA E COLETA)'] },
      { diaSemana: 'sabado', pontos: ['JAYME DA FONTE 14H', 'DASIS', 'HOSP. NOVO 15H', 'UPA IMBIRIBEIRA 16H', 'MAX DAY', 'ALFA 17H'] },
      { diaSemana: 'domingo', pontos: ['JAYME DA FONTE 14H', 'RESTAURAÇÃO', 'DASIS', 'HOSP. NOVO 15H', 'UPA IMBIRIBEIRA 16H', 'MAX DAY', 'ALFA 17H'] },
    ],
    clientesDemanda: ['CLINUR', 'ONCOCLINICA ILHA DO LEITE', 'UROCENTRO', 'REPLACE'],
    insumos: ['ALBERT SABIN', 'MEMORIAL JABOATÃO', 'MEMORIAL GUARARAPES'],
  },
  // RMR3 - NORTE - MANHÃ
  {
    nome: 'RMR3 - NORTE',
    codigo: 'RMR3',
    turno: 'manha',
    horarioSaida: '6H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['ORTOCLINICA', 'SANTA CASA', 'REDE VISÃO', 'CORREIA PICANÇO (CME E ODONTO)', 'UNIONCO', 'SOS RENAL', 'SÃO SALVADOR', 'MIGUEL ARRAES', 'UPA RIO DOCE', 'UPA IGARASSU', 'MATERNIDADE ABREU E LIMA', 'UPAE ABREU E LIMA', 'NEFROVIDA'], observacao: 'SETOR DE ODONTOLOGIA CORREIA PICANÇO' },
      { diaSemana: 'terca', pontos: ['SANTA CASA', 'CORREIA PICANÇO', 'REDE VISÃO', 'SÃO SALVADOR', 'MIGUEL ARRAES', 'UPA IGARASSU', 'MATERNIDADE ABREU E LIMA', 'UPAE ABREU E LIMA', 'UPA RIO DOCE', 'ESPAÇO MED', 'NEFROCENTRO', 'CLINICA NOSSA SENHORA DO CARMO', 'INSUMOS HOSP. DO CANCER', 'ODIEVENTS', 'DESCARTEX (ENTREGA)'], observacao: 'SETOR DE ODONTOLOGIA CORREIA PICANÇO' },
      { diaSemana: 'quarta', pontos: ['SANTA CASA', 'CORREIA PICANÇO', 'REDE VISÃO', 'SÃO SALVADOR', 'SOS RENAL', 'MIGUEL ARRAES', 'UPA IGARASSU', 'MATERNIDADE ABREU E LIMA', 'UPAE ABREU E LIMA', 'UPA RIO DOCE', 'UNIONCO', 'NEFROCENTRO', 'NEFROVIDA'], observacao: 'SETOR DE ODONTOLOGIA CORREIA PICANÇO' },
      { diaSemana: 'quinta', pontos: ['SANTA CASA', 'CORREIA PICANÇO', 'REDE VISÃO', 'SÃO SALVADOR', 'MIGUEL ARRAES', 'UPA IGARASSU', 'MATERNIDADE ABREU E LIMA', 'UPAE ABREU E LIMA', 'UPA RIO DOCE', 'ESPAÇO MED', 'NEFROCENTRO', 'CLINICA NOSSA SENHORA DO CARMO', 'DESCARTEX (COLETA)', 'ODIEVENTS', 'JOAB', 'ALINE GONÇALVES'] },
      { diaSemana: 'sexta', pontos: ['ORTOCLINICA', 'SANTA CASA', 'CORREIA PICANÇO', 'REDE VISÃO', 'SÃO SALVADOR', 'SOS RENAL', 'MIGUEL ARRAES', 'UPA IGARASSU', 'MATERNIDADE ABREU E LIMA', 'UPAE ABREU E LIMA', 'UPA RIO DOCE', 'ESPAÇOMED', 'UNIONCO', 'NEFROCENTRO', 'ALPHA HOME CARE', 'NEFROVIDA', 'DESCARTEX (COLETA)'], observacao: 'ALPHA HOME CARE ENTRAR EM CONTATO ANTES!' },
      { diaSemana: 'sabado', pontos: ['MAXDAY', 'SANTA CASA', 'MARIA LUCINDA', 'SÃO SALVADOR', 'MIGUEL ARRAES', 'UPA IGARASSU', 'MATERNIDADE ABREU E LIMA', 'UPA RIO DOCE', 'NEFROCENTRO', 'LUCILO MARANHÃO', 'ALBERT SABIN (COLETA)'] },
      { diaSemana: 'domingo', pontos: ['MAXDAY', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'BIOXXI (DEIXAR MATERIAL DE COLETA RESTAURAÇÃO)', 'ARMINDO MOURA/GLID', 'MEMORIAL JABOATÃO', 'RITA BARRADAS', 'MARIA VITORIA', 'PELOPIDAS', 'UPA RIO DOCE', 'MIGUEL ARRAES', 'UPA IGARASSU', 'ALBERT SABIN 11H'] },
    ],
    clientesDemanda: ['ODI EVENTOS', 'ROBERTO BRAGA', 'FLAVIA LINS BEZERRA', 'REPLACE', 'ORTHO FRATURAS'],
    insumos: ['SANTA CASA', 'HOSPITAL DO CANCER', 'JAYME DA FONTE'],
  },
  // RMR4 - NORTE - TARDE
  {
    nome: 'RMR4 - NORTE',
    codigo: 'RMR4',
    turno: 'tarde',
    horarioSaida: '13H30',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['HOSPITAL ESPECIAL', 'IOR', 'CORREIA PICANÇO ODONTO E CME', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'JAYME DA FONTE', 'DASIS', 'MARIA LUCINDA', 'DAVITA SANTO AMARO', 'SANTA CASA', 'HMAR 16/17H'] },
      { diaSemana: 'terca', pontos: ['HOSPITAL ESPECIAL', 'IOR', 'CORREIA PICANÇO ODONTO E CME', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'JAYME DA FONTE', 'DASIS', 'MARIA LUCINDA', 'DAVITA SANTO AMARO', 'SANTA CASA', 'HMAR 16/17H'] },
      { diaSemana: 'quarta', pontos: ['HOSPITAL ESPECIAL', 'IOR', 'CORREIA PICANÇO ODONTO E CME', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'JAYME DA FONTE', 'DASIS', 'MARIA LUCINDA', 'DAVITA SANTO AMARO', 'SANTA CASA', 'HMAR 16/17H'] },
      { diaSemana: 'quinta', pontos: ['HOSPITAL ESPECIAL', 'IOR', 'CORREIA PICANÇO CME', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'JAYME DA FONTE', 'DASIS', 'MARIA LUCINDA', 'DAVITA SANTO AMARO', 'SANTA CASA', 'HMAR 16/17H'] },
      { diaSemana: 'sexta', pontos: ['HOSPITAL ESPECIAL', 'IOR', 'CORREIA PICANÇO CME', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'JAYME DA FONTE', 'DASIS', 'MARIA LUCINDA', 'DAVITA SANTO AMARO', 'SANTA CASA', 'HMAR 16/17H'] },
      { diaSemana: 'sabado', pontos: ['MARIA LUCINDA', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'ALBERT SABIN 16H', 'SOS MÃO', 'BIOXXI', 'MARIA VITORIA', 'PELOPIDAS', 'DAVITA TEJIPIÓ'] },
      { diaSemana: 'domingo', pontos: ['MARIA LUCINDA', 'ARMINDO MOURA', 'MEMORIAL JABOATÃO', 'BIOXXI', 'RITA BARRADAS', 'MARIA VITORIA', 'PELOPIDAS', 'ALBERT SABIN', 'SOS MÃO'] },
    ],
    clientesDemanda: ['ODI EVENTOS', 'ROBERTO BRAGA', 'FLAVIA LINS BEZERRA', 'REPLACE', 'ORTHO FRATURAS'],
    insumos: ['SANTA CASA', 'HOSPITAL DO CANCER', 'JAYME DA FONTE'],
  },
  // MOTO - DIARISTA MANHÃ
  {
    nome: 'MOTO - DIARISTA MANHÃ',
    codigo: 'MOTO-M',
    turno: 'manha',
    horarioSaida: '6H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['LUCILO MARANHÃO', 'CITOMAXX', 'DR. SAVIO', 'FABIA VALENTE', 'CLINICA CASSI', 'OFTALMAX', 'BORIS BERESTEIN BV (COLETA)', 'ONKOS (ENTREGA)', 'RIOMAR', 'NOVAMED', 'SIMONE ASFORA'] },
      { diaSemana: 'terca', pontos: ['LUCILO MARANHÃO', 'CITOMAXX', 'DRª CAROLINA LINS', 'BORIS (ENTREGA)', 'OFTALMAX', 'RIOMAR', 'RAQUEL KELNER', 'DRª CAROLINA LINS (COLETA)', 'SAEFE (COLETA)'] },
      { diaSemana: 'quarta', pontos: ['LUCILO MARANHÃO', 'CITOMAXX', 'DRª CAROLINA LINS (ENTREGA)', 'DERMA CLASSIQUE', 'FABIA VALENTE', 'OFTALMAX', 'RIOMAR', 'RAQUEL KELNER', 'SAEFE (ENTREGA)'] },
      { diaSemana: 'quinta', pontos: ['LUCILO MARANHÃO', 'CITOMAXX', 'OFTALMAX', 'INSTITUTO PRISCILLA BARROS', 'DR. ROBERTO BRAGA', 'RAQUEL KELNER', 'DR. SAVIO', 'CLINICA CASSI BV'] },
      { diaSemana: 'sexta', pontos: ['LUCILO MARANHÃO', 'CITOMAXX', 'DR. SAVIO', 'FABIA VALENTE', 'CLINICA CASSI', 'OFTALMAX', 'BORIS BERENSTEIN', 'ONKOS (COLETA)', 'RIOMAR', 'NOVAMED', 'ONKOS - CLINICA', 'MEMORIAL OFTAMO BV', 'CLINICA AMIGO'] },
    ],
    clientesDemanda: ['CLINUR', 'CLINICA HELIO E LAURA', 'FLEURY', 'DERMA', 'GUSTAVO XAVIER', 'MEDICAL DERMA', 'AACD'],
    insumos: [],
  },
  // MOTO - DIARISTA TARDE
  {
    nome: 'MOTO - DIARISTA TARDE',
    codigo: 'MOTO-T',
    turno: 'tarde',
    horarioSaida: '14H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['OFTALMO ZONA SUL - APARTIR DAS 14H', 'DAVITA BOA VISTA', 'UPA SOTAVE'] },
      { diaSemana: 'terca', pontos: ['OFTALMO ZONA SUL - APARTIR DAS 14H', 'DAVITA MADALENA', 'UPA SOTAVE'] },
      { diaSemana: 'quarta', pontos: ['OFTALMO ZONA SUL - APARTIR DAS 14H', 'DAVITA BOA VISTA', 'UPA SOTAVE'] },
      { diaSemana: 'quinta', pontos: ['OFTALMO ZONA SUL - APARTIR DAS 14H', 'DAVITA MADALENA', 'UPA SOTAVE'] },
      { diaSemana: 'sexta', pontos: ['OFTALMO ZONA SUL - APARTIR DAS 14H', 'DAVITA BOA VISTA', 'UPA SOTAVE'] },
    ],
    clientesDemanda: ['CLINUR', 'CLINICA HELIO E LAURA', 'FLEURY', 'DERMA', 'GUSTAVO XAVIER', 'MEDICAL DERMA', 'AACD'],
    insumos: [],
  },
  // RMR5 - SUL - DIARISTA
  {
    nome: 'RMR5 - SUL',
    codigo: 'RMR5',
    turno: 'manha',
    horarioSaida: '5H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['MARIA LUCINDA', 'JAYME DA FONTE', 'DASIS', 'BIOXXI', 'ALFA 7H', 'UPA IMBIRIBEIRA', 'RON', 'EDUARDO CAMPOS', 'BIOXXI', 'MARIA VITORIA', 'DAVITA', 'RITA BARRADAS', 'BIOXXI', 'ALFA 11H'] },
      { diaSemana: 'terca', pontos: ['MARIA LUCINDA', 'JAYME DA FONTE', 'DASIS', 'BIOXXI', 'ALFA 7H', 'UPA IMBIRIBEIRA', 'RON', 'EDUARDO CAMPOS', 'BIOXXI', 'MARIA VITORIA', 'DAVITA', 'RITA BARRADAS', 'BIOXXI', 'ALFA 11H'] },
      { diaSemana: 'quarta', pontos: ['MARIA LUCINDA', 'JAYME DA FONTE', 'DASIS', 'BIOXXI', 'ALFA 7H', 'UPA IMBIRIBEIRA', 'RON', 'EDUARDO CAMPOS', 'BIOXXI', 'MARIA VITORIA', 'DAVITA', 'RITA BARRADAS', 'BIOXXI', 'ALFA 11H'] },
      { diaSemana: 'quinta', pontos: ['MARIA LUCINDA', 'JAYME DA FONTE', 'DASIS', 'BIOXXI', 'ALFA 7H', 'UPA IMBIRIBEIRA', 'RON', 'EDUARDO CAMPOS', 'BIOXXI', 'MARIA VITORIA', 'DAVITA', 'RITA BARRADAS', 'BIOXXI', 'ALFA 11H'] },
      { diaSemana: 'sexta', pontos: ['MARIA LUCINDA', 'JAYME DA FONTE', 'DASIS', 'BIOXXI', 'ALFA 7H', 'UPA IMBIRIBEIRA', 'RON', 'EDUARDO CAMPOS', 'BIOXXI', 'MARIA VITORIA', 'DAVITA', 'RITA BARRADAS', 'BIOXXI', 'ALFA 11H'] },
      { diaSemana: 'sabado', pontos: ['MEMORIAL JABOATÃO', 'ARMINDO MOURA', 'JAYME DA FONTE', 'BIOXXI', 'ALFA 7H', 'UPA IMBIRIBEIRA', 'BIOXXI', 'MARIA VITORIA', 'DAVITA TEJIPIO', 'BIOXXI', 'ALFA 11H'] },
    ],
    clientesDemanda: ['ICONE'],
    insumos: ['JAYME DA FONTE'],
  },
  // RMR VOL - CENTRO - DIARISTA
  {
    nome: 'RMR VOL - CENTRO',
    codigo: 'VOL',
    turno: 'manha',
    horarioSaida: '5H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['MARIA LUCINDA 5H', 'BIOXXI', 'MAXDAY 6H', 'BIOXXI', 'RITA BARRADAS', 'DAVITA TEJIPIÓ', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'DEMANDA DA FABRICA 10H'] },
      { diaSemana: 'terca', pontos: ['MARIA LUCINDA 5H', 'BIOXXI', 'MAXDAY 6H', 'BIOXXI', 'RITA BARRADAS', 'DAVITA TEJIPIÓ', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'DEMANDA DA FABRICA 10H'] },
      { diaSemana: 'quarta', pontos: ['MARIA LUCINDA 5H', 'BIOXXI', 'MAXDAY 6H', 'BIOXXI', 'RITA BARRADAS', 'DAVITA TEJIPIÓ', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'DEMANDA DA FABRICA 10H'] },
      { diaSemana: 'quinta', pontos: ['MARIA LUCINDA 5H', 'BIOXXI', 'MAXDAY 6H', 'BIOXXI', 'RITA BARRADAS', 'DAVITA TEJIPIÓ', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'DEMANDA DA FABRICA 10H'] },
      { diaSemana: 'sexta', pontos: ['MARIA LUCINDA 5H', 'BIOXXI', 'MAXDAY 6H', 'BIOXXI', 'RITA BARRADAS', 'DAVITA TEJIPIÓ', 'MARIA VITÓRIA', 'PELOPIDAS SILVEIRA', 'BIOXXI', 'DEMANDA DA FABRICA 10H'] },
      { diaSemana: 'sabado', pontos: ['ARMINDO MOURA 6H', 'MEMORIAL JABOATÃO 7H', 'DEMANDAS DA FABRICA 8H'] },
    ],
    clientesDemanda: [],
    insumos: [],
  },
  // MCZ - CABO ST - MANHÃ
  {
    nome: 'MCZ - CABO ST',
    codigo: 'MCZ',
    turno: 'manha',
    horarioSaida: '6H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['MAXDAY', 'HOSP. NOVO', 'CTRENAL', 'MEMORIAL GUARARAPES', 'CLINICA ALL', 'UPA SOTAVE', 'DOM HELDER', 'DIALISE DO CABO', 'PALMARES'] },
      { diaSemana: 'terca', pontos: ['MAXDAY', 'HOSP. NOVO', 'CTRENAL', 'MEMORIAL GUARARAPES', 'PURPLE CLIN (QUINZENAL)', 'GOT SUL', 'CLINICA ALL', 'CLINICA PAULA BARRADAS', 'UPA SOTAVE', 'DOM HELDER'] },
      { diaSemana: 'quarta', pontos: ['MAXDAY', 'HOSP. NOVO', 'CTRENAL', 'MEMORIAL GUARARAPES', 'CLINICA ALL', 'ITA VILELA', 'UPA SOTAVE', 'DOM HELDER', 'CLINICA PAULA BARRADAS', 'DIALISE DO CABO', 'INSUMO GUARARAPES'] },
      { diaSemana: 'quinta', pontos: ['MAXDAY', 'HOSP. NOVO', 'CTRENAL', 'MEMORIAL GUARARAPES', 'UPA SOTAVE', 'DOM HELDER', 'DIALISE DO CABO', 'PALMARES', 'INSUMOS MACEIÓ'] },
      { diaSemana: 'sexta', pontos: ['MAXDAY', 'HOSP. NOVO', 'CTRENAL', 'MEMORIAL GUARARAPES', 'UPA SOTAVE', 'DOM HELDER', 'DIALISE DO CABO'] },
    ],
    clientesDemanda: ['GOT SUL', 'ITA VILELA', 'SHEYLA RAPOSO', 'PURPLE CLIN'],
    insumos: ['MATRIZ - MACEIÓ', 'FAROL - MACEIÓ', 'MEMORIAL GUARARAPES'],
  },
  // RMR6 - TARDE
  {
    nome: 'RMR6 - TARDE',
    codigo: 'RMR6',
    turno: 'tarde',
    horarioSaida: '14H',
    rotasDiarias: [
      { diaSemana: 'segunda', pontos: ['HOSP. NOVO 15H', 'UPA. IMBIRIBEIRA', 'REDVISÃO', 'BIOXXI', 'MAXDAY 18H', 'RON', 'SEOP 19H', 'HOSP. DA PM', 'JAYME DA FONTE', 'BIOXXI', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'ALFA 22H'] },
      { diaSemana: 'terca', pontos: ['HOSP. NOVO 15H', 'UPA. IMBIRIBEIRA', 'REDVISÃO', 'BIOXXI', 'MAXDAY 18H', 'RON', 'SEOP 19H', 'HOSP. DA PM', 'JAYME DA FONTE', 'BIOXXI', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'ALFA 22H'] },
      { diaSemana: 'quarta', pontos: ['HOSP. NOVO 15H', 'UPA. IMBIRIBEIRA', 'REDVISÃO', 'BIOXXI', 'MAXDAY 18H', 'RON', 'SEOP 19H', 'HOSP. DA PM', 'JAYME DA FONTE', 'BIOXXI', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'ALFA 22H'] },
      { diaSemana: 'quinta', pontos: ['HOSP. NOVO 15H', 'UPA. IMBIRIBEIRA', 'REDVISÃO', 'BIOXXI', 'MAXDAY 18H', 'RON', 'SEOP 19H', 'HOSP. DA PM', 'JAYME DA FONTE', 'BIOXXI', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'ALFA 22H'] },
      { diaSemana: 'sexta', pontos: ['HOSP. NOVO 15H', 'UPA. IMBIRIBEIRA', 'REDVISÃO', 'BIOXXI', 'MAXDAY 18H', 'RON', 'SEOP 19H', 'HOSP. DA PM', 'JAYME DA FONTE', 'BIOXXI', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'ALFA 22H'] },
      { diaSemana: 'sabado', pontos: ['MAXDAY 18H', 'SABIN 19H', 'HOSP. DA PM', 'JAYME DA FONTE', 'BIOXXI', 'RESTAURAÇÃO (ENTREGA/COLETA)', 'ALFA 22H'] },
    ],
    clientesDemanda: [],
    insumos: [],
    observacaoGeral: 'HOSPITAL DO EXÉRCITO: 1 - SETOR DE ODONTO, 2 - BLOCO CIRURGICO, 3 - SETOR CME',
  },
];

const Roteirizacao = () => {
  const { roteirizacoesBase, addRoteirizacaoBase, updateRoteirizacaoBase, deleteRoteirizacaoBase, veiculos, motoristas } = useApp();
  const { canEdit } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedRota, setSelectedRota] = useState<RoteirizacaoBase | null>(null);
  const [selectedDia, setSelectedDia] = useState<string>('segunda');
  const [selectedRotaId, setSelectedRotaId] = useState<string>('');
  const [expandedRotas, setExpandedRotas] = useState<Set<string>>(new Set());
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<RoteirizacaoBase, 'id'> & { motoristaId?: string; veiculoId?: string; data?: string }>({
    nome: '',
    codigo: '',
    turno: 'manha',
    horarioSaida: '',
    rotasDiarias: diasSemana.map(d => ({ diaSemana: d.key, pontos: [] })),
    clientesDemanda: [],
    insumos: [],
    motoristaId: '',
    veiculoId: '',
    data: format(new Date(), 'yyyy-MM-dd'),
  });

  // Carregar rotas iniciais se não houver nenhuma
  useEffect(() => {
    if (roteirizacoesBase.length === 0) {
      rotasIniciais.forEach((rota, index) => {
        setTimeout(() => {
          addRoteirizacaoBase({ ...rota, id: `initial-${index}-${Date.now()}` });
        }, index * 100);
      });
    }
  }, []);

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedRotas);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRotas(newExpanded);
  };

  const handleSubmit = () => {
    if (!formData.nome || !formData.codigo) {
      alert('Preencha o nome e código da rota');
      return;
    }

    if (editingId) {
      updateRoteirizacaoBase(editingId, formData);
    } else {
      addRoteirizacaoBase({ ...formData, id: Date.now().toString() });
    }

    setShowForm(false);
    setEditingId(null);
    setFormData({
      nome: '',
      codigo: '',
      turno: 'manha',
      horarioSaida: '',
      rotasDiarias: diasSemana.map(d => ({ diaSemana: d.key, pontos: [] })),
      clientesDemanda: [],
      insumos: [],
      motoristaId: '',
      veiculoId: '',
      data: format(new Date(), 'yyyy-MM-dd'),
    });
  };

  const handleEdit = (rota: RoteirizacaoBase) => {
    setFormData({
      nome: rota.nome,
      codigo: rota.codigo,
      turno: rota.turno,
      horarioSaida: rota.horarioSaida,
      rotasDiarias: rota.rotasDiarias,
      clientesDemanda: rota.clientesDemanda || [],
      insumos: rota.insumos || [],
    });
    setEditingId(rota.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Deseja excluir esta roteirização?')) {
      deleteRoteirizacaoBase(id);
    }
  };

  const getRotaDoDia = (rota: RoteirizacaoBase, dia: string): RotaDiaria | undefined => {
    return rota.rotasDiarias.find(r => r.diaSemana === dia);
  };

  const copiarRota = (rota: RoteirizacaoBase, dia: string) => {
    const rotaDia = getRotaDoDia(rota, dia);
    if (!rotaDia) return;

    const diaLabel = diasSemana.find(d => d.key === dia)?.label || dia;
    let texto = `📋 ${rota.nome} - ${diaLabel}\n`;
    texto += `⏰ Horário de saída: ${rota.horarioSaida}\n\n`;
    texto += `📍 ROTEIRO:\n`;
    rotaDia.pontos.forEach((ponto, idx) => {
      texto += `${idx + 1} - ${ponto}\n`;
    });
    if (rotaDia.observacao) {
      texto += `\n⚠️ OBSERVAÇÃO:\n${rotaDia.observacao}`;
    }

    navigator.clipboard.writeText(texto);
    setCopiedText(`${rota.codigo}-${dia}`);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const enviarWhatsApp = (rota: RoteirizacaoBase, dia: string, telefone?: string) => {
    const rotaDia = getRotaDoDia(rota, dia);
    if (!rotaDia) return;

    const diaLabel = diasSemana.find(d => d.key === dia)?.label || dia;
    let texto = `📋 ${rota.nome} - ${diaLabel}\n`;
    texto += `⏰ Horário de saída: ${rota.horarioSaida}\n\n`;
    texto += `📍 ROTEIRO:\n`;
    rotaDia.pontos.forEach((ponto, idx) => {
      texto += `${idx + 1} - ${ponto}\n`;
    });
    if (rotaDia.observacao) {
      texto += `\n⚠️ OBSERVAÇÃO:\n${rotaDia.observacao}`;
    }

    const mensagemCodificada = encodeURIComponent(texto);
    const url = telefone 
      ? `https://wa.me/55${telefone.replace(/\D/g, '')}?text=${mensagemCodificada}`
      : `https://wa.me/?text=${mensagemCodificada}`;
    window.open(url, '_blank');
  };

  const handleExport = () => {
    const columns: ExportColumn[] = [
      { header: 'Rota', key: 'rota', width: 25 },
      { header: 'Código', key: 'codigo', width: 10 },
      { header: 'Turno', key: 'turno', width: 10 },
      { header: 'Horário', key: 'horario', width: 10 },
      { header: 'Dia', key: 'dia', width: 15 },
      { header: 'Pontos', key: 'pontos', width: 50 },
      { header: 'Observação', key: 'observacao', width: 30 },
    ];

    const data: any[] = [];
    roteirizacoesBase.forEach(rota => {
      rota.rotasDiarias.forEach(rotaDia => {
        if (rotaDia.pontos.length > 0) {
          data.push({
            rota: rota.nome,
            codigo: rota.codigo,
            turno: rota.turno,
            horario: rota.horarioSaida,
            dia: diasSemana.find(d => d.key === rotaDia.diaSemana)?.label || rotaDia.diaSemana,
            pontos: rotaDia.pontos.join(', '),
            observacao: rotaDia.observacao || '',
          });
        }
      });
    });

    exportToExcel([{ name: 'Roteirização', data, columns }], 'Roteirizacao_Base');
  };

  const getDiaAtual = () => {
    const hoje = new Date();
    const diaSemanaNum = hoje.getDay();
    const mapa: Record<number, string> = {
      0: 'domingo',
      1: 'segunda',
      2: 'terca',
      3: 'quarta',
      4: 'quinta',
      5: 'sexta',
      6: 'sabado',
    };
    return mapa[diaSemanaNum];
  };

  useEffect(() => {
    setSelectedDia(getDiaAtual());
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <Route className="h-8 w-8 mr-3 text-blue-400" />
            Roteirização
          </h1>
          <p className="mt-2 text-sm text-blue-300/70">
            Rotas diárias por dia da semana
          </p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
            >
              <Plus className="h-5 w-5 mr-2" />
              Nova Rota
            </button>
          )}
          <ExportButton onClick={handleExport} />
        </div>
      </div>

      {/* Seletor de Rota */}
      <Card title="Selecione uma Rota">
        <div className="flex flex-col gap-4">
          <select
            value={selectedRotaId}
            onChange={(e) => setSelectedRotaId(e.target.value)}
            className="form-select"
          >
            <option value="">-- Selecione uma rota para ver a programação semanal --</option>
            {roteirizacoesBase.map((rota) => (
              <option key={rota.id} value={rota.id}>
                {rota.codigo} - {rota.nome} ({rota.turno === 'manha' ? 'Manhã' : rota.turno === 'tarde' ? 'Tarde' : 'Noite'})
              </option>
            ))}
          </select>

          {/* Visualização Semanal da Rota Selecionada */}
          {selectedRotaId && (() => {
            const rotaSelecionada = roteirizacoesBase.find(r => r.id === selectedRotaId);
            if (!rotaSelecionada) return null;

            return (
              <div className="mt-4">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-lg font-bold text-white">{rotaSelecionada.codigo} - {rotaSelecionada.nome}</h3>
                  <span className="text-sm text-blue-300/70">Saída: {rotaSelecionada.horarioSaida}</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
                  {diasSemana.map((dia) => {
                    const rotaDia = rotaSelecionada.rotasDiarias.find(r => r.diaSemana === dia.key);
                    const temPontos = rotaDia && rotaDia.pontos.length > 0;
                    
                    return (
                      <div 
                        key={dia.key}
                        className={`p-3 rounded-lg border transition-all ${
                          temPontos 
                            ? 'border-green-500/30 bg-green-500/10' 
                            : 'border-red-500/20 bg-red-500/5'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className={`font-semibold text-sm ${temPontos ? 'text-green-400' : 'text-red-400/70'}`}>
                            {dia.label}
                          </span>
                          {dia.key === getDiaAtual() && (
                            <span className="text-xs bg-yellow-500/30 text-yellow-300 px-1.5 py-0.5 rounded">
                              Hoje
                            </span>
                          )}
                        </div>
                        
                        {temPontos ? (
                          <div className="space-y-1">
                            <p className="text-xs text-blue-300/70">{rotaDia?.pontos.length} pontos</p>
                            <div className="max-h-24 overflow-y-auto text-xs text-secondary space-y-0.5">
                              {rotaDia?.pontos.slice(0, 4).map((ponto, idx) => (
                                <p key={idx} className="truncate">{idx + 1}. {ponto}</p>
                              ))}
                              {rotaDia && rotaDia.pontos.length > 4 && (
                                <p className="text-blue-400/60">+{rotaDia.pontos.length - 4} mais...</p>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-red-400/50">Sem programação</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </Card>

      {/* Filtro por dia da semana */}
      <Card title="Filtrar por Dia">
        <div className="flex flex-wrap gap-2">
          {diasSemana.map((dia) => (
            <button
              key={dia.key}
              onClick={() => setSelectedDia(dia.key)}
              className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                selectedDia === dia.key
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                  : 'text-blue-300 hover:text-white hover:bg-blue-500/20 border border-blue-500/30'
              }`}
            >
              {dia.label}
              {dia.key === getDiaAtual() && (
                <span className="ml-2 text-xs bg-green-500/30 text-green-300 px-2 py-0.5 rounded-full">
                  Hoje
                </span>
              )}
            </button>
          ))}
        </div>
      </Card>

      {/* Título do Dia Selecionado */}
      <div className="flex items-center gap-3">
        <Calendar className="h-6 w-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">
          {diasSemana.find(d => d.key === selectedDia)?.label}
        </h2>
        <span className="text-blue-300/60">
          ({roteirizacoesBase.filter(r => getRotaDoDia(r, selectedDia)?.pontos.length).length} rotas)
        </span>
      </div>

      {/* Lista de Rotas do Dia - Grid Horizontal */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {roteirizacoesBase
          .filter(rota => {
            const rotaDia = getRotaDoDia(rota, selectedDia);
            return rotaDia && rotaDia.pontos.length > 0;
          })
          .map((rota) => {
            const rotaDia = getRotaDoDia(rota, selectedDia);
            const isExpanded = expandedRotas.has(rota.id);
            
            return (
              <div 
                key={rota.id}
                className="rounded-xl border border-blue-500/20 overflow-hidden transition-all duration-300 hover:border-blue-500/40"
                style={{ background: 'linear-gradient(180deg, rgba(15, 30, 55, 0.95) 0%, rgba(10, 22, 40, 0.98) 100%)' }}
              >
                {/* Header compacto */}
                <div className="p-3 border-b border-blue-500/20" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 text-xs font-bold rounded bg-blue-500/30 text-blue-200">
                        {rota.codigo}
                      </span>
                      <span className={`px-2 py-0.5 text-xs rounded ${
                        rota.turno === 'manha' ? 'bg-amber-500/20 text-amber-300' :
                        rota.turno === 'tarde' ? 'bg-orange-500/20 text-orange-300' :
                        'bg-purple-500/20 text-purple-300'
                      }`}>
                        {rota.horarioSaida}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {canEdit && (
                        <>
                          <button
                            onClick={() => handleEdit(rota)}
                            className="p-1.5 text-blue-400 hover:bg-blue-500/20 rounded transition-colors"
                            title="Editar"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(rota.id)}
                            className="p-1.5 text-red-400 hover:bg-red-500/20 rounded transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-white mt-1 truncate" title={rota.nome}>
                    {rota.nome}
                  </h3>
                </div>

                {/* Pontos */}
                <div className="p-3">
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {rotaDia?.pontos.slice(0, isExpanded ? undefined : 6).map((ponto, idx) => (
                      <div key={idx} className="flex items-start text-xs text-white">
                        <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full bg-blue-500/20 text-blue-300 text-xs mr-2">
                          {idx + 1}
                        </span>
                        <span className="leading-5">{ponto}</span>
                      </div>
                    ))}
                  </div>
                  
                  {rotaDia && rotaDia.pontos.length > 6 && (
                    <button
                      onClick={() => toggleExpanded(rota.id)}
                      className="text-xs text-blue-400 hover:text-blue-300 mt-2 w-full text-center"
                    >
                      {isExpanded ? '▲ Mostrar menos' : `▼ +${rotaDia.pontos.length - 6} pontos`}
                    </button>
                  )}

                  {rotaDia?.observacao && (
                    <div className="mt-2 p-2 bg-amber-500/10 border border-amber-500/30 rounded text-xs text-amber-300">
                      ⚠️ {rotaDia.observacao}
                    </div>
                  )}
                </div>

                {/* Ações */}
                <div className="p-3 pt-0 flex gap-2">
                  <button
                    onClick={() => copiarRota(rota, selectedDia)}
                    className={`flex-1 flex items-center justify-center px-2 py-1.5 rounded text-xs transition-all duration-300 ${
                      copiedText === `${rota.codigo}-${selectedDia}`
                        ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                        : 'text-blue-300 hover:bg-blue-500/20 border border-blue-500/30'
                    }`}
                  >
                    <Copy className="h-3.5 w-3.5 mr-1" />
                    {copiedText === `${rota.codigo}-${selectedDia}` ? '✓' : 'Copiar'}
                  </button>
                  <button
                    onClick={() => enviarWhatsApp(rota, selectedDia)}
                    className="flex-1 flex items-center justify-center px-2 py-1.5 bg-green-500/20 text-green-300 border border-green-500/30 rounded text-xs hover:bg-green-500/30 transition-all duration-300"
                  >
                    <Send className="h-3.5 w-3.5 mr-1" />
                    WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {/* Rotas sem programação para o dia */}
      {roteirizacoesBase.filter(r => !getRotaDoDia(r, selectedDia)?.pontos.length).length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-blue-300/50 mb-2">
            Rotas sem programação para {diasSemana.find(d => d.key === selectedDia)?.label}:
          </p>
          <div className="flex flex-wrap gap-2">
            {roteirizacoesBase
              .filter(r => !getRotaDoDia(r, selectedDia)?.pontos.length)
              .map(rota => (
                <span key={rota.id} className="px-2 py-1 text-xs bg-gray-500/20 text-gray-400 rounded">
                  {rota.codigo}
                </span>
              ))}
          </div>
        </div>
      )}

      {roteirizacoesBase.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <Route className="h-12 w-12 text-blue-300/50 mx-auto mb-4" />
            <p className="text-blue-300/70">Nenhuma roteirização cadastrada</p>
            <p className="text-sm text-blue-300/50 mt-2">As rotas iniciais serão carregadas automaticamente</p>
          </div>
        </Card>
      )}

      {/* Modal de Formulário */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => { setShowForm(false); setEditingId(null); }}>
          <div 
            className="rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            style={{ background: 'linear-gradient(180deg, rgba(15, 30, 55, 0.98) 0%, rgba(10, 22, 40, 0.99) 100%)', border: '1px solid rgba(59, 130, 246, 0.3)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">
                  {editingId ? 'Editar Roteirização' : 'Nova Roteirização'}
                </h3>
                <button
                  onClick={() => { setShowForm(false); setEditingId(null); }}
                  className="p-2 hover:bg-blue-500/10 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-blue-300" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Dados básicos */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Nome da Rota *</label>
                    <input
                      type="text"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      placeholder="Ex: ROTA CARUARU 1"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Código *</label>
                    <input
                      type="text"
                      value={formData.codigo}
                      onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                      placeholder="Ex: CA1"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Turno</label>
                    <select
                      value={formData.turno}
                      onChange={(e) => setFormData({ ...formData, turno: e.target.value as any })}
                      className="form-select"
                    >
                      {turnos.map(t => (
                        <option key={t.key} value={t.key}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Horário de Saída</label>
                    <input
                      type="text"
                      value={formData.horarioSaida}
                      onChange={(e) => setFormData({ ...formData, horarioSaida: e.target.value })}
                      placeholder="Ex: 5H, 14H"
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Motorista, Veículo e Data */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Motorista</label>
                    <select
                      value={formData.motoristaId || ''}
                      onChange={(e) => setFormData({ ...formData, motoristaId: e.target.value })}
                      className="form-select"
                    >
                      <option value="">Selecione um motorista</option>
                      {motoristas.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Veículo</label>
                    <select
                      value={formData.veiculoId || ''}
                      onChange={(e) => setFormData({ ...formData, veiculoId: e.target.value })}
                      className="form-select"
                    >
                      <option value="">Selecione um veículo</option>
                      {veiculos.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.modelo} - {v.placa}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">Data</label>
                    <input
                      type="date"
                      value={formData.data || ''}
                      onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Rotas por dia */}
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Rotas por Dia da Semana</h4>
                  <div className="space-y-4">
                    {diasSemana.map((dia) => {
                      const rotaDia = formData.rotasDiarias.find(r => r.diaSemana === dia.key);
                      return (
                        <div key={dia.key} className="p-4 rounded-lg border border-blue-500/20" style={{ background: 'rgba(15, 30, 55, 0.5)' }}>
                          <label className="block text-sm font-medium text-blue-200 mb-2">{dia.label}</label>
                          <textarea
                            value={rotaDia?.pontos.join('\n') || ''}
                            onChange={(e) => {
                              const pontos = e.target.value.split('\n').filter(p => p.trim());
                              setFormData({
                                ...formData,
                                rotasDiarias: formData.rotasDiarias.map(r =>
                                  r.diaSemana === dia.key ? { ...r, pontos } : r
                                ),
                              });
                            }}
                            placeholder="Digite um ponto por linha..."
                            rows={3}
                            className="form-textarea"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Botões */}
                <div className="flex justify-end gap-3 pt-4 border-t border-blue-500/20">
                  <button
                    onClick={() => { setShowForm(false); setEditingId(null); }}
                    className="px-6 py-2.5 border border-blue-500/30 rounded-lg text-blue-200 hover:bg-blue-500/10 transition-all duration-300"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
                  >
                    {editingId ? 'Salvar Alterações' : 'Criar Roteirização'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Roteirizacao;

