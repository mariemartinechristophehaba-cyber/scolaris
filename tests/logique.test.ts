// Tests des calculs sans écran : montants, numéros, noms, reprise des anciens paiements.
// Lancer : npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/lib';
import * as R from '../src/reprise-logique';

test('montants affichés', () => {
  L.choisirPays('GN');
  assert.equal(L.nb(1300000), '1 300 000');
  assert.equal(L.nb(null), '0');
  assert.equal(L.gnf(1500000), '1 500 000 GNF');
  L.choisirPays('SN');
  assert.equal(L.gnf(5000), '5 000 FCFA');
  L.choisirPays('GN');
});

test('montants en lettres (reçus)', () => {
  assert.equal(L.enLettres(0), 'zéro');
  assert.equal(L.enLettres(21), 'vingt et un');
  assert.equal(L.enLettres(80), 'quatre-vingts');
  assert.equal(L.enLettres(1500000), 'un million cinq cent mille');
});

test('numéros guinéens', () => {
  L.choisirPays('GN');
  for (const v of ['+224 622 00 00 00', '00224622000000', '622000000']) assert.equal(L.tel(v), '622000000');
  assert.equal(L.erreurTel('622000000'), '');
  assert.match(L.erreurTel('12345'), /9 chiffres/);
});

test('numéros des autres pays : indicatif retiré', () => {
  L.choisirPays('SN');
  assert.equal(L.tel('+221 77 123 45 67'), '771234567');
  assert.equal(L.tel('771234567'), '771234567');
  L.choisirPays('GN');
});

test('tranche de tarif selon le nombre d’élèves', () => {
  assert.equal(L.trancheDe(100), 't_100');
  assert.equal(L.trancheDe(101), 't_200');
  assert.equal(L.trancheDe(5000), 'plus_1000');
});

test('conversion des tarifs', () => {
  assert.equal(L.convertir(10000, 'XOF', {}), 10000);
  assert.equal(L.convertir(10000, 'GNF', {}), null);
  assert.equal(L.convertir(10000, 'GNF', { GNF: 14.6 }), 146000);
});

test('reprise : lecture des montants saisis à la main', () => {
  assert.equal(R.lireMontant('1 300 000'), 1300000);
  assert.equal(R.lireMontant('1.300.000 GNF'), 1300000);
  assert.equal(R.lireMontant('250000,50'), 250000);
  assert.equal(R.lireMontant('abc'), null);
  assert.equal(R.lireMontant(''), null);
});

test('reprise : rapprochement des noms, matricules et classes', () => {
  assert.equal(R.cleNom('Diallo  Aïssatou'), R.cleNom('aissatou diallo'));
  assert.equal(R.cleMat('MAT-0012'), 'mat12');
  assert.equal(R.cleClasse('6ème A'), R.cleClasse('6e A'));
  assert.equal(R.memeNom('Aïssatou Diallo', 'DIALLO Aissatou'), true);
  assert.equal(R.memeNom('Mamadou Bah', 'Alpha Bah'), false);
});

test('reprise : colonnes reconnues dans le fichier', () => {
  const d = R.deviner(['Matricule', 'Nom', 'Prénom', 'Classe', 'Montant']);
  assert.deepEqual(d.m, { matricule: 0, nom: 1, prenom: 2, classe: 3 });
  assert.deepEqual(d.montants, [4]);
});
