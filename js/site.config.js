// Konfiguration der EF-Seite für den Kern (core/). Inhalte liegen in js/data/, hier steht nur, was die Seite ausmacht.
import { profile as es } from '../core/langpacks/es/profile.js';
import { profile as de } from '../core/langpacks/de/profile.js';
import { createSatzcheck } from '../core/langpacks/es/satzcheck.js';
import * as languagetool from '../core/langpacks/es/languagetool.js';
import * as topics from './data/topics.js';
import * as vocab from './data/vocab.js';
import * as exercises from './data/exercises.js';
import * as exercises2 from './data/exercises2.js';
import * as checkin from './data/checkin.js';
import * as hoeren from './data/hoeren.js';
import * as schreiben from './data/schreiben.js';
import * as probe from './data/probe.js';
import * as probeHoeren from './data/probe-hoeren.js';

// Abzeichen: Texte und Symbole der Seite (die Bedingungen stehen im Kern, core/js/store.js)
const BADGES = [
  { id: 'primer-paso', icon: '👣', es: 'Primer paso', de: 'Die erste Aufgabe gelöst' },
  { id: 'checkin', icon: '🧭', es: 'Brújula', de: 'Den Check-in gemacht' },
  { id: 'meta', icon: '🎯', es: 'Meta cumplida', de: 'Das Tagesziel erreicht' },
  { id: 'racha3', icon: '🔥', es: 'Tres días', de: '3 Tage in Folge geübt' },
  { id: 'racha7', icon: '🌋', es: 'Una semana', de: '7 Tage in Folge geübt' },
  { id: 'repaso25', icon: '🔁', es: 'Repetidor', de: '25 fällige Vokabeln wiederholt' },
  { id: 'repaso100', icon: '🏋️', es: 'Memoria de hierro', de: '100 fällige Vokabeln wiederholt' },
  { id: 'palabras50', icon: '📚', es: '50 palabras', de: '50 Vokabeln sicher gekonnt' },
  { id: 'palabras150', icon: '🗺️', es: '150 palabras', de: '150 Vokabeln sicher gekonnt' },
  { id: 'errores5', icon: '🩹', es: 'Aprendo de mis errores', de: '5 Fehler überwunden (3 Wiederholungen an verschiedenen Tagen richtig)' },
  { id: 'errores20', icon: '🛡️', es: 'Cazador de errores', de: '20 Fehler überwunden' },
  { id: 'escritor', icon: '✍️', es: 'Pluma de oro', de: 'Drei Schreibaufgaben abgeschlossen' },
  { id: 'oyente', icon: '🎧', es: 'Buen oído', de: 'Alle Hörtexte bearbeitet' },
  { id: 'dominado1', icon: '⭐', es: 'Primer tema dominado', de: 'Ein Grammatikthema an zwei Tagen sicher' },
  { id: 'dominado6', icon: '🌟', es: 'Seis temas', de: 'Sechs Grammatikthemen dominado' },
  { id: 'dominado-todo', icon: '🏆', es: '¡Todo dominado!', de: 'Alle Grammatikthemen dominado' },
];

export const config = {
  id: 'ef',
  title: '¡A practicar! Spanisch Unidad 2',
  // Schlüssel des Lernstands: darf sich nie ändern (SuS nutzen die Seite, siehe docs/DATENFORMATE.md im Kern)
  storageKey: 'ef-espanol-unidad2-v1',
  features: { hoeren: true, schreiben: true, checkin: true, jetzt: true, errores: true, probe: true, languagetool: true },
  texts: { downloadPrefix: 'spanisch-unidad2-' },
  badges: BADGES,
  extraState: { probe: [] },
  lang: { profile: es, native: de, languagetool, satz: createSatzcheck({ VOCAB: vocab.VOCAB, EX: exercises.EX, EX2: exercises2.EX2 }) },
  data: { topics, vocab, exercises, exercises2, checkin, hoeren, schreiben, probe, probeHoeren },
};
