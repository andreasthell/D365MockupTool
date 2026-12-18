import type { ComponentType } from 'react';
import type { ElementType } from '../model/types';
import type { D365Props, Props } from './props';
import { Field } from './Field';
import { Lookup } from './Lookup';
import { EnumField } from './EnumField';
import { DateField } from './DateField';
import { Checkbox } from './Checkbox';
import { Toggle } from './Toggle';
import { FieldGroup } from './FieldGroup';
import { FastTab } from './FastTab';
import { Grid } from './Grid';
import { ActionButton } from './ActionButton';
import { Tab } from './Tab';
import { Label } from './Label';

/** Beskrivning av en redigerbar egenskap i egenskapspanelen. */
export type PropSpec =
  | { key: string; label: string; kind: 'text' }
  | { key: string; label: string; kind: 'textarea'; rows?: number; hint?: string }
  | { key: string; label: string; kind: 'bool' }
  | { key: string; label: string; kind: 'number'; min?: number; max?: number }
  | { key: string; label: string; kind: 'select'; options: [string, string][] };

export type ComponentDef = {
  /** Namn i paletten */
  name: string;
  Component: ComponentType<D365Props>;
  /** Standardstorlek vid 100 % (multipliceras med projektets skalning) */
  size: { w: number; h: number };
  defaults: Props;
  specs: PropSpec[];
};

const fieldSpecs = (valueLabel = 'Värde'): PropSpec[] => [
  { key: 'label', label: 'Etikett', kind: 'text' },
  { key: 'value', label: valueLabel, kind: 'text' },
  { key: 'edit', label: 'Redigeringsläge (ram)', kind: 'bool' },
  { key: 'required', label: 'Obligatoriskt', kind: 'bool' },
  { key: 'readOnly', label: 'Skrivskyddat', kind: 'bool' },
];

export const REGISTRY: Record<ElementType, ComponentDef> = {
  field: {
    name: 'Textfält', Component: Field, size: { w: 164, h: 50 },
    defaults: { label: 'Field label', value: '', edit: true },
    specs: [...fieldSpecs(), { key: 'alignRight', label: 'Högerjusterat (numeriskt)', kind: 'bool' }],
  },
  lookup: {
    name: 'Lookup', Component: Lookup, size: { w: 164, h: 50 },
    defaults: { label: 'Lookup field', value: '', edit: true }, specs: fieldSpecs(),
  },
  enum: {
    name: 'Enum (dropdown)', Component: EnumField, size: { w: 164, h: 50 },
    defaults: { label: 'Enum field', value: 'Value', edit: true }, specs: fieldSpecs(),
  },
  date: {
    name: 'Datum', Component: DateField, size: { w: 164, h: 50 },
    defaults: { label: 'Date', value: '1/1/2026', edit: true }, specs: fieldSpecs('Datum'),
  },
  checkbox: {
    name: 'Kryssruta', Component: Checkbox, size: { w: 164, h: 50 },
    defaults: { label: 'Checkbox', on: false },
    specs: [
      { key: 'label', label: 'Etikett', kind: 'text' },
      { key: 'on', label: 'Ikryssad', kind: 'bool' },
      { key: 'text', label: 'Text bredvid', kind: 'text' },
      { key: 'required', label: 'Obligatoriskt', kind: 'bool' },
    ],
  },
  toggle: {
    name: 'Växel (Yes/No)', Component: Toggle, size: { w: 164, h: 50 },
    defaults: { label: 'Toggle', on: false },
    specs: [
      { key: 'label', label: 'Etikett', kind: 'text' },
      { key: 'on', label: 'På', kind: 'bool' },
      { key: 'readOnly', label: 'Skrivskyddad (grå)', kind: 'bool' },
      { key: 'onText', label: 'Text för på', kind: 'text' },
      { key: 'offText', label: 'Text för av', kind: 'text' },
    ],
  },
  fieldGroup: {
    name: 'Fältgruppsrubrik', Component: FieldGroup, size: { w: 220, h: 16 },
    defaults: { title: 'Group' },
    specs: [{ key: 'title', label: 'Rubrik', kind: 'text' }],
  },
  fastTab: {
    name: 'FastTab', Component: FastTab, size: { w: 600, h: 44 },
    defaults: { title: 'New FastTab', summary: '', expanded: false },
    specs: [
      { key: 'title', label: 'Titel', kind: 'text' },
      { key: 'summary', label: 'Sammanfattning', kind: 'textarea', rows: 2, hint: 'Separera med |. Inled med * för länkfärg, t.ex. *ea | *ALL | 0.00' },
      { key: 'expanded', label: 'Utfälld (dra elementet högre för innehåll)', kind: 'bool' },
    ],
  },
  grid: {
    name: 'Grid', Component: Grid, size: { w: 600, h: 140 },
    defaults: {
      columns: 'Column 1:160\nColumn 2:160\nAmount:100:#',
      rows: 'Value A | Text | 100.00\nValue B | Text | 250.00\nValue C | Text | 75.00',
      selectedRow: 1, checkColumn: true, sortColumn: 1, linkColumn: 1, rowLines: false,
    },
    specs: [
      { key: 'columns', label: 'Kolumner', kind: 'textarea', rows: 4, hint: 'En per rad. Namn:bredd, lägg till :# för högerjusterat.' },
      { key: 'rows', label: 'Rader', kind: 'textarea', rows: 5, hint: 'En per rad, celler separerade med | (eller klistra in från Excel).' },
      { key: 'selectedRow', label: 'Markerad rad (0 = ingen)', kind: 'number', min: 0 },
      { key: 'sortColumn', label: 'Sorterad kolumn (0 = ingen)', kind: 'number', min: 0 },
      { key: 'sortDesc', label: 'Fallande sortering', kind: 'bool' },
      { key: 'linkColumn', label: 'Länkkolumn (0 = ingen)', kind: 'number', min: 0 },
      { key: 'checkColumn', label: 'Markeringskolumn', kind: 'bool' },
      { key: 'rowLines', label: 'Radlinjer', kind: 'bool' },
    ],
  },
  actionButton: {
    name: 'Knapp (action pane)', Component: ActionButton, size: { w: 80, h: 32 },
    defaults: { text: 'Button', icon: 'add' },
    specs: [
      { key: 'text', label: 'Text', kind: 'text' },
      {
        key: 'icon', label: 'Ikon', kind: 'select',
        options: [['none', 'Ingen'], ['add', 'Ny (+)'], ['edit', 'Redigera'], ['delete', 'Ta bort'], ['save', 'Spara'], ['search', 'Sök'], ['refresh', 'Uppdatera']],
      },
      { key: 'disabled', label: 'Inaktiverad', kind: 'bool' },
    ],
  },
  tab: {
    name: 'Flik (action pane)', Component: Tab, size: { w: 72, h: 36 },
    defaults: { text: 'Tab', active: false },
    specs: [
      { key: 'text', label: 'Text', kind: 'text' },
      { key: 'active', label: 'Aktiv', kind: 'bool' },
    ],
  },
  label: {
    name: 'Text', Component: Label, size: { w: 160, h: 20 },
    defaults: { text: 'Text', size: 14, color: 'text' },
    specs: [
      { key: 'text', label: 'Text', kind: 'textarea', rows: 2 },
      { key: 'size', label: 'Storlek (px vid 100 %)', kind: 'number', min: 8, max: 48 },
      { key: 'bold', label: 'Fet', kind: 'bool' },
      { key: 'color', label: 'Färg', kind: 'select', options: [['text', 'Text'], ['secondary', 'Grå (etikett)'], ['link', 'Länk']] },
    ],
  },
};

/** Ordning i paletten. */
export const PALETTE: ElementType[] = [
  'field', 'lookup', 'enum', 'date', 'checkbox', 'toggle',
  'fieldGroup', 'fastTab', 'grid', 'actionButton', 'tab', 'label',
];
