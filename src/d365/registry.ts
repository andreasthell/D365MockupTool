import type { ComponentType } from 'react';
import type { ElementType } from '../model/types';
import type { D365Props, Props } from './props';
import type { HintKey, OptionKey, PropLabel } from '../i18n/sv';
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
import { NavPane } from './NavPane';
import { MenuTree } from './MenuTree';
import { Tile } from './Tile';
import { IconElement } from './IconElement';
import { DrawShape } from '../draw/DrawShape';
import { DrawText } from '../draw/DrawText';

/** Beskrivning av en redigerbar egenskap i egenskapspanelen. */
/** `label`, `hint` och alternativens text är nycklar i språkfilerna (src/i18n). */
export type PropSpec =
  | { key: string; label: PropLabel; kind: 'text' }
  | { key: string; label: PropLabel; kind: 'textarea'; rows?: number; hint?: HintKey }
  | { key: string; label: PropLabel; kind: 'bool' }
  | { key: string; label: PropLabel; kind: 'number'; min?: number; max?: number }
  | { key: string; label: PropLabel; kind: 'select'; options: [string, OptionKey][] }
  | { key: string; label: PropLabel; kind: 'color' }
  /** Ikonväljare (rutnät utan text); allowNone = alternativet "ingen ikon" */
  | { key: string; label: PropLabel; kind: 'icon'; allowNone?: boolean };

export type ComponentDef = {
  Component: ComponentType<D365Props>;
  /** Standardstorlek vid 100 % (multipliceras med projektets skalning) */
  size: { w: number; h: number };
  defaults: Props;
  specs: PropSpec[];
};

const fieldSpecs = (valueLabel: PropLabel = 'value'): PropSpec[] => [
  { key: 'label', label: 'label', kind: 'text' },
  { key: 'value', label: valueLabel, kind: 'text' },
  { key: 'edit', label: 'edit', kind: 'bool' },
  { key: 'required', label: 'required', kind: 'bool' },
  { key: 'readOnly', label: 'readOnly', kind: 'bool' },
];

export const REGISTRY: Record<ElementType, ComponentDef> = {
  field: {
    Component: Field, size: { w: 164, h: 50 },
    defaults: { label: 'Field label', value: '', edit: true },
    specs: [...fieldSpecs(), { key: 'alignRight', label: 'alignRight', kind: 'bool' }],
  },
  lookup: {
    Component: Lookup, size: { w: 164, h: 50 },
    defaults: { label: 'Lookup field', value: '', edit: true }, specs: fieldSpecs(),
  },
  enum: {
    Component: EnumField, size: { w: 164, h: 50 },
    defaults: { label: 'Enum field', value: 'Value', edit: true }, specs: fieldSpecs(),
  },
  date: {
    Component: DateField, size: { w: 164, h: 50 },
    defaults: { label: 'Date', value: '1/1/2026', edit: true }, specs: fieldSpecs('dateValue'),
  },
  checkbox: {
    Component: Checkbox, size: { w: 164, h: 50 },
    defaults: { label: 'Checkbox', on: false },
    specs: [
      { key: 'label', label: 'label', kind: 'text' },
      { key: 'on', label: 'checked', kind: 'bool' },
      { key: 'text', label: 'textBeside', kind: 'text' },
      { key: 'required', label: 'required', kind: 'bool' },
    ],
  },
  toggle: {
    Component: Toggle, size: { w: 164, h: 50 },
    defaults: { label: 'Toggle', on: false },
    specs: [
      { key: 'label', label: 'label', kind: 'text' },
      { key: 'on', label: 'toggleOn', kind: 'bool' },
      { key: 'readOnly', label: 'readOnlyGrey', kind: 'bool' },
      { key: 'onText', label: 'onText', kind: 'text' },
      { key: 'offText', label: 'offText', kind: 'text' },
    ],
  },
  fieldGroup: {
    Component: FieldGroup, size: { w: 220, h: 16 },
    defaults: { title: 'Group' },
    specs: [{ key: 'title', label: 'heading', kind: 'text' }],
  },
  fastTab: {
    Component: FastTab, size: { w: 600, h: 44 },
    defaults: { title: 'New FastTab', summary: '', expanded: false },
    specs: [
      { key: 'title', label: 'title', kind: 'text' },
      { key: 'summary', label: 'summary', kind: 'textarea', rows: 2, hint: 'summary' },
      { key: 'expanded', label: 'expanded', kind: 'bool' },
    ],
  },
  grid: {
    Component: Grid, size: { w: 600, h: 140 },
    defaults: {
      columns: 'Column 1:160\nColumn 2:160\nAmount:100:#',
      rows: 'Value A | Text | 100.00\nValue B | Text | 250.00\nValue C | Text | 75.00',
      selectedRow: 1, checkColumn: true, sortColumn: 1, linkColumn: 1, rowLines: false,
    },
    specs: [
      { key: 'columns', label: 'columns', kind: 'textarea', rows: 4, hint: 'columns' },
      { key: 'rows', label: 'rows', kind: 'textarea', rows: 5, hint: 'rows' },
      { key: 'selectedRow', label: 'selectedRow', kind: 'number', min: 0 },
      { key: 'sortColumn', label: 'sortColumn', kind: 'number', min: 0 },
      { key: 'sortDesc', label: 'sortDesc', kind: 'bool' },
      { key: 'linkColumn', label: 'linkColumn', kind: 'number', min: 0 },
      { key: 'checkColumn', label: 'checkColumn', kind: 'bool' },
      { key: 'rowLines', label: 'rowLines', kind: 'bool' },
    ],
  },
  actionButton: {
    Component: ActionButton, size: { w: 80, h: 32 },
    defaults: { text: 'Button', icon: 'add' },
    specs: [
      { key: 'text', label: 'text', kind: 'text' },
      { key: 'icon', label: 'icon', kind: 'icon', allowNone: true },
      { key: 'disabled', label: 'disabled', kind: 'bool' },
    ],
  },
  tab: {
    Component: Tab, size: { w: 72, h: 36 },
    defaults: { text: 'Tab', active: false },
    specs: [
      { key: 'text', label: 'text', kind: 'text' },
      { key: 'active', label: 'active', kind: 'bool' },
    ],
  },
  navPane: {
    Component: NavPane, size: { w: 254, h: 368 },
    defaults: {
      items: '[home] Home\n+ [star] Favorites\n+ [clock] Recent\n+ [workspace] Workspaces\n- [modules] Modules\n  Accounts payable\n  Accounts receivable\n  General ledger\n  Inventory management',
    },
    specs: [{ key: 'items', label: 'items', kind: 'textarea', rows: 9, hint: 'navItems' }],
  },
  menuTree: {
    Component: MenuTree, size: { w: 420, h: 252 },
    defaults: {
      items: '- Workspaces\n  [workspace] System administration\n  [workspace] Data management\n+ Users\n+ Security\n- Setup\n  License configuration\n  System parameters',
    },
    specs: [{ key: 'items', label: 'items', kind: 'textarea', rows: 9, hint: 'menuItems' }],
  },
  tile: {
    Component: Tile, size: { w: 120, h: 120 },
    defaults: { text: 'Tile', icon: 'gear' },
    specs: [
      { key: 'text', label: 'text', kind: 'textarea', rows: 2 },
      { key: 'icon', label: 'icon', kind: 'icon', allowNone: true },
      { key: 'focused', label: 'focused', kind: 'bool' },
    ],
  },
  icon: {
    Component: IconElement, size: { w: 16, h: 16 },
    defaults: { icon: 'add', color: 'accent' },
    specs: [
      { key: 'icon', label: 'icon', kind: 'icon' },
      {
        key: 'color', label: 'color', kind: 'select',
        options: [['accent', 'accent'], ['text', 'text'], ['secondary', 'secondary'], ['disabled', 'disabledColor'], ['white', 'white'], ['red', 'red']],
      },
    ],
  },
  drawShape: {
    Component: DrawShape, size: { w: 120, h: 80 },
    defaults: { kind: 'rect', color: '#d13438', width: 4, fill: 'none' },
    specs: [
      { key: 'color', label: 'color', kind: 'color' },
      { key: 'width', label: 'lineWidth', kind: 'number', min: 1, max: 40 },
      { key: 'fill', label: 'shapeFill', kind: 'select', options: [['none', 'none'], ['tint', 'tint'], ['solid', 'solid']] },
    ],
  },
  drawText: {
    Component: DrawText, size: { w: 220, h: 30 },
    defaults: { text: '', color: '#d13438', size: 16, bold: false, bg: 'none' },
    specs: [
      { key: 'text', label: 'text', kind: 'textarea', rows: 3 },
      { key: 'color', label: 'color', kind: 'color' },
      { key: 'size', label: 'fontSize', kind: 'number', min: 6, max: 120 },
      { key: 'bold', label: 'bold', kind: 'bool' },
      { key: 'bg', label: 'background', kind: 'select', options: [['none', 'none'], ['white', 'white'], ['yellow', 'yellow']] },
    ],
  },
  label: {
    Component: Label, size: { w: 160, h: 20 },
    defaults: { text: 'Text', size: 14, color: 'text' },
    specs: [
      { key: 'text', label: 'text', kind: 'textarea', rows: 2 },
      { key: 'size', label: 'size', kind: 'number', min: 8, max: 48 },
      { key: 'bold', label: 'bold', kind: 'bool' },
      { key: 'color', label: 'color', kind: 'select', options: [['text', 'text'], ['secondary', 'secondary'], ['link', 'link']] },
    ],
  },
};

/** Ordning i paletten. */
export const PALETTE: ElementType[] = [
  'field', 'lookup', 'enum', 'date', 'checkbox', 'toggle',
  'fieldGroup', 'fastTab', 'grid', 'actionButton', 'tab', 'tile', 'menuTree', 'navPane', 'label',
];
