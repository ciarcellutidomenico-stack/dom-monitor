/**
 * Calcoli agevolazioni per Bando ON Invitalia
 */

/**
 * Calcola fondo perduto e mutuo agevolato
 * @param {number} investimentoTotale - Investimento totale in euro
 * @param {number} macchinari - Importo macchinari/attrezzature
 * @param {number} software - Importo software/licenze
 * @param {string} capo - 'II' (20% FP) o 'III' (15% FP)
 * @returns {object} - { fondo_perduto, mutuo_agevolato, copertura_totale, dettaglio }
 */
export function calcolaAgevolazioni(investimentoTotale, macchinari, software = 0, capo = 'III') {
  // Percentuale fondo perduto in base al Capo
  const percentualeFP = capo === 'II' ? 0.20 : 0.15;
  
  // Base calcolo fondo perduto: macchinari + software
  const baseCalcolo = macchinari + software;
  
  // Fondo perduto
  const fondoPerduto = Math.floor(baseCalcolo * percentualeFP);
  
  // Copertura totale max 90%
  const coperturaTotale = Math.floor(investimentoTotale * 0.90);
  
  // Mutuo agevolato = copertura - fondo perduto
  const mutuoAgevolato = coperturaTotale - fondoPerduto;
  
  return {
    fondo_perduto: fondoPerduto,
    mutuo_agevolato: Math.max(0, mutuoAgevolato),
    copertura_totale: coperturaTotale,
    percentuale_fp: percentualeFP * 100,
    dettaglio: {
      investimento_totale: investimentoTotale,
      base_calcolo_fp: baseCalcolo,
      capo: capo
    }
  };
}

/**
 * Valida limiti investimento secondo regole Bando ON
 * @param {object} investimento - { totale, opere_murarie, macchinari, software, consulenze }
 * @returns {object} - { valido, errori, warnings }
 */
export function validaInvestimento(investimento) {
  const { totale, opere_murarie = 0, macchinari = 0, software = 0, consulenze = 0 } = investimento;
  const errori = [];
  const warnings = [];

  // Limite opere murarie: max 30%
  const maxOpereMurarie = totale * 0.30;
  if (opere_murarie > maxOpereMurarie) {
    errori.push(`Opere murarie (€${opere_murarie.toLocaleString()}) superano il 30% (max €${maxOpereMurarie.toLocaleString()})`);
  }

  // Limite software: max 5%
  const maxSoftware = totale * 0.05;
  if (software > maxSoftware) {
    warnings.push(`Software (€${software.toLocaleString()}) supera il 5% consigliato (max €${maxSoftware.toLocaleString()})`);
  }

  // Limite consulenze: max 5%
  const maxConsulenze = totale * 0.05;
  if (consulenze > maxConsulenze) {
    warnings.push(`Consulenze (€${consulenze.toLocaleString()}) superano il 5% (max €${maxConsulenze.toLocaleString()})`);
  }

  // Verifica somma componenti
  const somma = opere_murarie + macchinari + software + consulenze;
  if (Math.abs(somma - totale) > 1) { // Tolleranza 1 euro per arrotondamenti
    warnings.push(`Somma componenti (€${somma.toLocaleString()}) diversa da totale (€${totale.toLocaleString()})`);
  }

  return {
    valido: errori.length === 0,
    errori,
    warnings
  };
}

/**
 * Calcola percentuali componenti investimento
 * @param {object} investimento 
 * @returns {object} - Percentuali per ogni componente
 */
export function calcolaPercentuali(investimento) {
  const { totale, opere_murarie = 0, macchinari = 0, software = 0, consulenze = 0 } = investimento;
  
  if (totale === 0) {
    return { opere_murarie: 0, macchinari: 0, software: 0, consulenze: 0 };
  }

  return {
    opere_murarie: ((opere_murarie / totale) * 100).toFixed(1),
    macchinari: ((macchinari / totale) * 100).toFixed(1),
    software: ((software / totale) * 100).toFixed(1),
    consulenze: ((consulenze / totale) * 100).toFixed(1)
  };
}

/**
 * Stima rate mutuo agevolato
 * @param {number} importo - Importo mutuo
 * @param {number} anni - Durata in anni (default 8)
 * @param {number} tassoAnnuo - Tasso interesse annuo (default 0% per mutuo agevolato)
 * @returns {object} - { rata_mensile, totale_interessi, totale_rimborso }
 */
export function stimaRateMutuo(importo, anni = 8, tassoAnnuo = 0) {
  const mesi = anni * 12;
  const tassoMensile = tassoAnnuo / 12;
  
  let rataMensile;
  
  if (tassoAnnuo === 0) {
    rataMensile = importo / mesi;
  } else {
    rataMensile = importo * (tassoMensile * Math.pow(1 + tassoMensile, mesi)) / 
                  (Math.pow(1 + tassoMensile, mesi) - 1);
  }

  const totaleRimborso = rataMensile * mesi;
  const totaleInteressi = totaleRimborso - importo;

  return {
    rata_mensile: Math.ceil(rataMensile),
    totale_interessi: Math.ceil(totaleInteressi),
    totale_rimborso: Math.ceil(totaleRimborso),
    durata_mesi: mesi
  };
}

export default {
  calcolaAgevolazioni,
  validaInvestimento,
  calcolaPercentuali,
  stimaRateMutuo
};

