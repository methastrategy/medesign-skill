#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const root = path.dirname(__dirname);
const isBelow = (directory, candidate) => {
  const relative = path.relative(directory, candidate);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
};
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function directFile(base, name) {
  const resolved = path.resolve(base, name);
  if (!isBelow(base, resolved)) throw new Error('File outside declared root');
  if (fs.realpathSync(resolved) !== resolved) throw new Error('Linked file is unsupported');
  const info = fs.lstatSync(resolved);
  if (!info.isFile() || info.nlink !== 1 || info.size > 2 * 1024 * 1024) throw new Error('Unsupported catalog input');
  return resolved;
}

function recordMap(rows, key, label) {
  if (!Array.isArray(rows) || !rows.length) throw new Error('Missing ' + label);
  const records = new Map();
  for (const row of rows) {
    if (!row || typeof row !== 'object' || typeof row[key] !== 'string' || !row[key] || records.has(row[key])) {
      throw new Error('Invalid or duplicate ' + label + ' identity');
    }
    records.set(row[key], row);
  }
  return records;
}

function assertReference(relative, base) {
  if (typeof relative !== 'string' || !/^references\/[A-Za-z0-9/_-]+\.md$/.test(relative) ||
      !directFile(base, relative)) throw new Error('Invalid reference target');
}

function sourceLocator(group, record, presets) {
  if (group === 'archetypes') return 'references/argon-design-archetypes.md';
  if (group !== 'brands') return record.path;
  if (record.tokenSource !== 'local-preset' || !presets.has(record.presetId)) return 'UNKNOWN';
  return 'presets/' + record.presetId + '/preset.json';
}

function validateCatalog(catalog, base = root) {
  if (!catalog || catalog.name !== 'medesign-catalog' || !/^\d+\.\d+\.\d+$/.test(catalog.version)) {
    throw new Error('Invalid catalog identity');
  }
  const archetypes = recordMap(catalog.archetypes, 'id', 'archetype');
  const brands = recordMap(catalog.brands, 'id', 'brand');
  const references = recordMap(catalog.references, 'path', 'reference');
  const documentModes = recordMap(catalog.documentModes, 'id', 'document mode');
  const groups = { archetypes, brands, references, documentModes };
  const expected = { archetypes:38, brands:75, references:60, documentModes:1 };
  for (const [group, records] of Object.entries(groups)) {
    if (records.size !== expected[group]) throw new Error('BL-002 preservation count drift');
  }
  const provenance = catalog.provenance;
  if (!provenance || provenance.schema !== 'medesign-catalog-provenance/v1' ||
      provenance.authority !== 'This checked-in catalog is the authored authority for existing record fields. Generated copies are derived.' ||
      provenance.recordScope !== 'Local files demonstrate record presence. Original third-party rights are not established by repository presence.') {
    throw new Error('Missing catalog authority or provenance scope');
  }
  const presets = new Set(['apple', 'metha', 'tesla']);
  for (const [group, records] of Object.entries(groups)) {
    if (!Array.isArray(provenance.records[group]) || provenance.records[group].length !== records.size) {
      throw new Error('Provenance coverage is incomplete');
    }
    const identities = recordMap(provenance.records[group], 'id', group + ' provenance');
    for (const [id, record] of records) {
      const entry = identities.get(id);
      const locator = sourceLocator(group, record, presets);
      if (!entry || entry.version !== catalog.version || entry.source !== locator ||
          entry.sourceStatus !== (locator === 'UNKNOWN' ? 'UNKNOWN' : 'LOCAL_RECORD') ||
          entry.redistribution !== 'UNKNOWN') throw new Error('Incomplete or inconsistent source/rights evidence');
      if (locator !== 'UNKNOWN') directFile(base, locator);
    }
  }
  for (const preset of presets) {
    const data = JSON.parse(fs.readFileSync(directFile(base, 'presets/' + preset + '/preset.json'), 'utf8'));
    if (data.id !== preset) throw new Error('Preset identity mismatch');
  }
  for (const [id, entry] of archetypes) {
    if (!/^\d\d$/.test(id) || String(entry.number).padStart(2,'0') !== id || typeof entry.name !== 'string' ||
        !Array.isArray(entry.keywords) || !entry.keywords.every(keyword => typeof keyword === 'string')) throw new Error('Malformed archetype');
    if (entry.presetId != null && !presets.has(entry.presetId)) throw new Error('Unknown archetype preset');
  }
  for (const [id, entry] of brands) {
    if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id) || typeof entry.name !== 'string' ||
        !Array.isArray(entry.keywords) || !entry.keywords.every(keyword=>typeof keyword==='string') || !archetypes.has(entry.archetypeId) ||
        (entry.presetId != null && !presets.has(entry.presetId))) throw new Error('Malformed brand');
  }
  for (const [relative, entry] of references) {
    if (!Number.isInteger(entry.tier) || entry.tier < 1 || entry.tier > 4 || typeof entry.title !== 'string') throw new Error('Malformed reference');
    assertReference(relative, base);
  }
  for (const entry of documentModes.values()) assertReference(entry.path, base);
  return Object.fromEntries(Object.entries(groups).map(([label, values]) => [label, values.size]));
}

function stableCatalog(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

function generateApprovedCopy(outputRoot) {
  if (!path.isAbsolute(outputRoot) || path.normalize(outputRoot) !== outputRoot || isBelow(root, outputRoot) ||
      fs.realpathSync(outputRoot) !== outputRoot || !fs.lstatSync(outputRoot).isDirectory()) {
    throw new Error('Approved direct output directory outside the checkout required');
  }
  const marker = '.medesign-catalog-scratch.json';
  if (fs.readdirSync(outputRoot).join(',') !== marker) throw new Error('Scratch directory is occupied or unapproved');
  const source = fs.readFileSync(directFile(root, 'references/catalog.json'));
  const authority = JSON.parse(fs.readFileSync(directFile(outputRoot, marker), 'utf8'));
  if (authority.scope !== 'WP-10.catalog-ready' || authority.sourceSHA256 !== sha256(source)) throw new Error('Scratch authority does not match the input');
  const data = JSON.parse(source);
  const counts = validateCatalog(data);
  const output = stableCatalog(data);
  const temporary = path.join(outputRoot,'.catalog-'+randomUUID()+'.tmp');
  let ownsTemporary = false;
  try {
    const fd = fs.openSync(temporary,'wx',0o600);
    ownsTemporary = true;
    try { fs.writeFileSync(fd,output); } finally { fs.closeSync(fd); }
    fs.linkSync(temporary,path.join(outputRoot,'catalog.json'));
  } finally {
    if (ownsTemporary) fs.unlinkSync(temporary);
  }
  return { executionStatus:'COMPLETED', sha256:sha256(output), counts, publicationRights:'UNKNOWN' };
}

module.exports = { validateCatalog, stableCatalog };
if (require.main === module) {
  const [flag, dir, ...other] = process.argv.slice(2);
  if (flag === '--help' && dir === undefined) {
    console.log('Usage: node scripts/build-catalog.js --disposable-output <approved-absolute-directory>');
  } else {
    try {
      if (flag !== '--disposable-output' || !dir || other.length) throw new Error('Disposable generation requires explicit authorization');
      console.log(JSON.stringify(generateApprovedCopy(dir)));
    } catch {
      console.error('INCOMPLETE: catalog or approved scratch output failed validation.');
      process.exitCode = 2;
    }
  }
}
