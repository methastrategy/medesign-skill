#!/usr/bin/env node

/**
 * ME-DESIGN CLI — Autonomous Design Engineering Toolkit & Linter
 * 
 * Commands:
 *   medesign lint <file> [--format text|json|sarif] [--preset <name>] [--config <path>]
 *   medesign audit <file> [--json]
 *   medesign search <query> [--json]
 *   medesign refs [query] [--tier 1|2|3] [--json]
 *   polish <file>
 *   bolder <file>
 *   quiet <file>
 *   medesign tokens [--preset <name>] [--format tailwind|dtcg|css|all|dtcg-2025.10] [--out <dir>]
 *   medesign presets [list | get <name>]
 *   medesign test [--browser]
 *   medesign doctor
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const pkg = require('../package.json');

const rootDir = path.join(__dirname, '..');
const rawArgs = process.argv.slice(2);
const invokedBin = path.basename(process.argv[1] || '', path.extname(process.argv[1] || '')).toLowerCase();

let args = rawArgs;
let command = rawArgs[0] || 'help';

const aliasMap = {
  mepolish: 'polish',
  mebolder: 'bolder',
  mequiet: 'quiet',
  melint: 'lint',
  mesearch: 'search',
  mesnapshot: 'snapshot'
};

if (aliasMap[invokedBin] && rawArgs[0] !== aliasMap[invokedBin]) {
  command = aliasMap[invokedBin];
  args = [command, ...rawArgs];
}

const ANSI_RESET = '\x1b[0m';
const ANSI_BOLD = '\x1b[1m';
const ANSI_CYAN = '\x1b[36m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_RED = '\x1b[31m';
const ANSI_GRAY = '\x1b[90m';

const childOptions = {
  audit: { flags: ['--json', '--stress'], values: {}, target: 'optional' },
  snapshot: { flags: ['--og'], values: { '--out': null, '--viewports': null }, target: 'required' },
  tokens: { flags: [], values: { '--preset': null, '--format': ['tailwind', 'dtcg', 'css', 'all', 'dtcg-2025.10'], '--out': null }, target: 'none' },
  test: { flags: ['--browser'], values: {}, target: 'none' }
};

function childArgumentsError(operation, argv) {
  if (argv.length === 1 && ['--help', '-h'].includes(argv[0])) return null;

  const { flags, values, target } = childOptions[operation];
  let targets = 0;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (flags.includes(arg)) continue;
    if (Object.hasOwn(values, arg)) {
      const value = argv[++i];
      if (!value?.trim() || value.startsWith('-')) return 'Missing value for ' + arg + '.';
      if (values[arg] && !values[arg].includes(value.toLowerCase())) return 'Invalid value for ' + arg + '.';
    } else if (arg.startsWith('-')) {
      return 'Unknown option ' + arg + '.';
    } else if (!arg.trim() || ++targets > (target === 'none' ? 0 : 1)) {
      return 'Unexpected positional argument.';
    }
  }
  return target === 'required' && targets === 0 ? 'A target file is required.' : null;
}

function runChild(operation, script, argv) {
  // The linter owns argument parsing and reports usage errors in the requested format.
  const invalid = operation === 'lint' ? null : childArgumentsError(operation, argv);
  if (invalid) {
    console.error(operation + ': ' + invalid + ' Run with --help for usage.');
    process.exitCode = 1;
    return;
  }
  const child = spawnSync(process.execPath, [path.join(rootDir, script), ...argv], {
    stdio: 'inherit',
    cwd: process.cwd()
  });
  if (child.error || child.signal || !Number.isInteger(child.status)) {
    const detail = child.error ? (child.error.code || child.error.message) :
      child.signal ? 'signal ' + child.signal : 'no exit status';
    console.error(operation + ': child execution incomplete (' + detail + ').');
    process.exitCode = 1;
    return;
  }
  process.exitCode = child.status;
}

function runBrowserOperation(operation, argv) {
  const invalid = childArgumentsError(operation, argv);
  if (invalid) {
    console.error(operation + ': ' + invalid + ' Run with --help for usage.');
    process.exitCode = 1;
    return;
  }
  const { runBrowserOperation: run } = require('../tests/browser-audit.js');
  run(operation, argv).then(code => { process.exitCode = code; }, error => {
    console.error(operation + ': ' + error.message);
    process.exitCode = 2;
  });
}

const discoveryFormat = 'v2';
const domainAliases = Object.freeze({
  'สำรวจแปลงที่ดิน': 'cadastral survey',
  'รังวัดที่ดิน': 'cadastral survey',
  'สำรวจภาคสนาม': 'field survey',
  'แผนที่ภูมิสารสนเทศ': 'geospatial gis',
  'ตรวจสอบพิกัด': 'cadastre coordinates',
  'ตรวจสอบจุดสำรวจ': 'survey verification',
  'พิกัดรังวัด': 'cadastre survey coordinates',
  'แดชบอร์ด': 'dashboard',
  'ผลการทดสอบย้อนหลัง': 'backtest comparison',
  'ผลทดสอบย้อนหลัง': 'backtest comparison',
  'ทดสอบย้อนหลัง': 'backtest',
  'ผลการทดสอบ ea': 'ea backtest',
  'ผลทดสอบ ea': 'ea backtest',
  'ea ผลการทดสอบ': 'ea backtest',
  'ea ผลทดสอบ': 'ea backtest',
  'ระบบเตือนภัย': 'alarms',
  'ตัวอักษรไทย': 'thai typography',
  'ฟอนต์ภาษาไทย': 'thai typography',
  'ฟอนต์ไทย': 'thai typography',
  'สระและวรรณยุกต์': 'thai typography',
  'ตรวจสอบคอนทราสต์': 'contrast',
  'ลดการเคลื่อนไหว': 'reduced motion',
  'ออกแบบโลโก้': 'logo design',
  'โหมดมืด': 'dark mode'
});
const normalizeLookup = value => value.normalize('NFKC').toLowerCase().trim();
const words = value => normalizeLookup(value).match(/[\p{L}\p{N}\p{M}]+/gu) || [];
const wordSet = fields => new Set(fields.filter(field=>typeof field==='string').flatMap(words));
const stableText = (a,b) => a<b?-1:a>b?1:0;

function parseDiscoveryArgs(operation, values) {
  const parsed={json:false,help:false,tier:null,query:''};
  const positional=[];
  const seen=new Set();
  for(let i=0;i<values.length;i++){
    const value=values[i];
    if(value==='--json'||value==='--help'||value==='-h'){
      parsed[value==='--json'?'json':'help']=true;
    }else if(value==='--tier'||value==='--result-format'){
      if(seen.has(value)) throw Error('Duplicate discovery option');
      seen.add(value);
      const option=values[++i];
      if(value==='--result-format'){
        if(option!==discoveryFormat) throw Error('Expected --result-format v2');
      }else{
        if(operation!=='refs'||!['1','2','3'].includes(option)) throw Error('Expected --tier 1, 2 or 3 for refs');
        parsed.tier=Number(option);
      }
    }else if(value.startsWith('-')){
      throw Error('Unknown discovery option');
    }else positional.push(value);
  }
  parsed.query=positional.join(' ').trim();
  if(parsed.query.length>256) throw Error('Query exceeds the supported length');
  if(operation==='search'&&!parsed.query&&!parsed.help) throw Error('A search query is required');
  return parsed;
}

function readDiscoveryCatalog() {
  const file=path.join(rootDir,'references','catalog.json');
  let info;
  try { info=fs.statSync(file); } catch { throw Error('Catalog unavailable'); }
  if(!info.isFile()||info.size>2*1024*1024) throw Error('Catalog exceeds the supported size');
  let catalog;
  try{catalog=JSON.parse(fs.readFileSync(file,'utf8'));}catch{throw Error('Catalog is unavailable or malformed');}
  for(const [group,key] of [['archetypes','id'],['brands','id'],['references','path']]){
    const records=catalog?.[group];
    if(!Array.isArray(records)||!records.length||records.length>1024||
      records.some(record=>!record||typeof record[key]!=='string'||!record[key]||
        !Array.isArray(record.keywords)||!record.keywords.every(keyword=>typeof keyword==='string'))||
      new Set(records.map(record=>record[key])).size!==records.length) throw Error('Catalog record identities or fields are invalid');
  }
  const archetypeIds=new Set(catalog.archetypes.map(record=>record.id));
  if(catalog.archetypes.some(record=>typeof record.name!=='string')||
    catalog.brands.some(record=>typeof record.name!=='string'||!archetypeIds.has(record.archetypeId))||
    catalog.references.some(record=>typeof record.title!=='string'||![1,2,3,4].includes(record.tier)||
      !/^references\/[A-Za-z0-9/_-]+\.md$/.test(record.path))) throw Error('Catalog relationships or reference fields are invalid');
  return catalog;
}

const discoveryStops = new Set([
  'a','an','and','for','the','of','with','design','ui','website','web','page','app','about','interface','find',
  'in','on','is','are','or','to','at','by','be','as','from','can','could','would','should','what','which','where',
  'need','want','help','please','make','like','using','use','notes','reference','manual','guide','documentation',
  'but','rather','instead'
]);
const meaningfulWords = value => words(value).filter(word=>word.length>=2&&!discoveryStops.has(word));
const applyDiscoveryAliases = value => {
  for(const [alias,meaning] of Object.entries(domainAliases)) value=value.split(normalizeLookup(alias)).join(' '+meaning+' ');
  return value;
};

function positiveDiscoveryTerms(query) {
  const normalized=normalizeLookup(query);
  const excluded=[];
  let hedged=false;
  const explicitIntent=normalized.replace(/\b(?:not sure|not certain|not yet decided|not decided|undecided|can't decide|cannot decide|unsure)\b|(?:ยัง)?ไม่(?:แน่ใจ|รู้ว่าจะ|รู้ว่า|ได้เลือก|ได้ตัดสินใจ)/gu,()=>{
    hedged=true;
    return ' ';
  });
  const edited=explicitIntent.replace(/(?:\b(?:not|no|without|except|exclude)\b\s+|ไม่(?:ต้องการ|ต้องใช้|ต้อง|เอา|ใช้)\s*|ไม่\s+)(.*?)(?=[,;.!?]|\b(?:but|instead|rather)\b|แต่|$)/gu,(_match,clause)=>{
    const terms=[...new Set(meaningfulWords(applyDiscoveryAliases(clause)))];
    if(terms.length) excluded.push(terms);
    return ' ';
  });
  const sequence=meaningfulWords(applyDiscoveryAliases(edited));
  return {normalized,terms:[...new Set(sequence)],excluded,hedged,phrase:' '+sequence.join(' ')+' ',
    explicitAlternatives:/\bor\b|หรือ/u.test(edited)};
}

function rankDiscovery(records, parsed, adapter) {
  const ranked=[];
  for(const record of records){
    const {identity,heading,fields,tier}=adapter(record);
    const core=wordSet([heading,...record.keywords]);
    const secondary=wordSet(fields);
    if(parsed.excluded.some(clause=>clause.every(term=>core.has(term)))) continue;
    const canonical=[identity,heading].some(value=>typeof value==='string'&&normalizeLookup(value)===parsed.normalized);
    const exactPhrase=record.keywords.some(keyword=>normalizeLookup(keyword)===parsed.normalized);
    const knownPhrase=record.keywords.some(keyword=>{
      const terms=meaningfulWords(keyword);
      return terms.length>=2&&parsed.phrase.includes(' '+terms.join(' ')+' ');
    });
    const coreHits=parsed.terms.filter(term=>core.has(term));
    const extraHits=parsed.terms.filter(term=>!core.has(term)&&secondary.has(term));
    if(!canonical&&!exactPhrase&&!coreHits.length&&!extraHits.length) continue;
    const score=(canonical?1000:0)+(exactPhrase?50:knownPhrase?8:0)+coreHits.length*12+extraHits.length*3;
    ranked.push({record,identity,tier:tier||0,score,canonical,exactPhrase,knownPhrase,coreHits,extraHits});
  }
  return ranked.sort((a,b)=>b.score-a.score||a.tier-b.tier||stableText(a.identity,b.identity));
}

function discoveryStatus(ranking, parsed) {
  if(!ranking.length) return 'NO_MATCH';
  const [best,other]=ranking;
  if(parsed.hedged) return 'UNCERTAIN';
  if(best.canonical) return 'MATCH';
  if(best.score<12 || (other && best.score-other.score<4)) return 'UNCERTAIN';
  if(best.exactPhrase) return 'MATCH';
  if(parsed.explicitAlternatives&&other&&other.coreHits.length) return 'UNCERTAIN';
  if(!best.knownPhrase&&parsed.terms.length>2&&best.coreHits.length<2) return 'UNCERTAIN';
  if(!best.knownPhrase&&other&&best.coreHits.length===other.coreHits.length&&best.score-other.score<9) return 'UNCERTAIN';
  const matched=new Set([...best.coreHits,...best.extraHits]);
  if(matched.size<parsed.terms.length&&ranking.slice(1,4).some(row=>row.coreHits.some(term=>!matched.has(term)) &&
    row.coreHits.length>=Math.max(1,best.coreHits.length-1))) return 'UNCERTAIN';
  return 'MATCH';
}

function discover(operation, args) {
  const json=args.includes('--json');
  try{
    const {tier,query,help}=parseDiscoveryArgs(operation,args);
    const usage='medesign '+operation+' '+(operation==='refs'?'[query] [--tier 1|2|3]':'<query>')+' --result-format v2 [--json]';
    if(help){
      console.log(json?JSON.stringify({usage}):usage);
      return 0;
    }
    const catalog=readDiscoveryCatalog();
    const parsed=positiveDiscoveryTerms(query);
    const refs=catalog.references.filter(record=>tier===null||record.tier===tier);
    const refRanking=rankDiscovery(refs,parsed,record=>({
      identity:record.path,heading:record.title,tier:record.tier,
      fields:[record.category,...(Array.isArray(record.techniques)?record.techniques:[])]
    }));
    const explain=ranking=>ranking.slice(0,5).map(({record,score,coreHits,extraHits})=>({...record,score,evidenceTerms:[...coreHits,...extraHits]}));
    let result;
    if(operation==='refs'){
      const references=query?explain(refRanking):[...refs].sort((a,b)=>a.tier-b.tier||stableText(a.path,b.path));
      const status=query?discoveryStatus(refRanking,parsed):'LIST';
      result={query:query||null,tier,status,count:references.length,references};
    }else{
      const archetypes=rankDiscovery(catalog.archetypes,parsed,record=>({
        identity:record.id,heading:record.name,fields:[record.archetypeTitle,record.group,record.spatialModel,record.vibe]
      }));
      const brands=rankDiscovery(catalog.brands,parsed,record=>({
        identity:record.id,heading:record.name,fields:[record.category]
      }));
      const exactBrand=brands[0]?.canonical?brands[0].record:null;
      const selectedBrandArchetype=exactBrand&&catalog.archetypes.find(record=>record.id===exactBrand.archetypeId);
      const status=selectedBrandArchetype?(parsed.hedged?'UNCERTAIN':'MATCH'):discoveryStatus(archetypes,parsed);
      const ranked=explain(archetypes);
      const linked=selectedBrandArchetype?{...selectedBrandArchetype,score:brands[0].score,evidenceTerms:[exactBrand.id]}:null;
      const topMatches=linked?[linked,...ranked.filter(record=>record.id!==linked.id)].slice(0,5):ranked;
      const bestMatch=status==='MATCH'?topMatches[0]:null;
      result={query,status,bestMatch,topMatches,matchedBrands:explain(brands),recommendedReferences:explain(refRanking)};
    }
    result={formatVersion:discoveryFormat,executionStatus:'COMPLETED',...result,
      rationale:result.status==='NO_MATCH'?'No positive evidence in the requested record set.':
        result.status==='UNCERTAIN'?'Evidence is weak or multiple candidates have similar relevance.':
        'Ranked local record fields by positive terms and exact identities.'};
    if(json){
      console.log(JSON.stringify(result,null,2));
    }else{
      console.log(result.status+' · '+result.rationale);
      const rows=operation==='refs'?result.references:result.bestMatch?[result.bestMatch]:result.topMatches;
      for(const row of rows) console.log('  '+(row.path||row.id)+'  '+(row.title||row.name));
    }
    return 0;
  }catch(error){
    if(json) console.log(JSON.stringify({formatVersion:discoveryFormat,executionStatus:'ERROR',status:'INCOMPLETE',reason:error.message}));
    else console.error('INCOMPLETE: '+error.message);
    return 2;
  }
}


function printHelp() {
  console.log(`
${ANSI_BOLD}ME-DESIGN CLI v${pkg.version}${ANSI_RESET}
Autonomous Design Engineering Toolkit & Automated Linter for AI Coding Assistants

${ANSI_BOLD}USAGE:${ANSI_RESET}
  medesign <command> [options]

${ANSI_BOLD}COMMANDS:${ANSI_RESET}
  ${ANSI_CYAN}search${ANSI_RESET} <query>         Search packaged design examples and guides
                        Options: --json

  ${ANSI_CYAN}refs${ANSI_RESET} [query]           Browse or filter Tier 1-3 engineering reference modules
                        Options: --tier <1|2|3>, --json

  ${ANSI_CYAN}polish${ANSI_RESET} <file>          Repair diagnostic. Apply and preview unavailable.

  ${ANSI_CYAN}bolder${ANSI_RESET} <file>          Density diagnostic. Apply and preview unavailable.

  ${ANSI_CYAN}quiet${ANSI_RESET} <file>           Density diagnostic. Apply and preview unavailable.

  Repair commands and aliases are diagnostic-only. See <command> --help.

  ${ANSI_CYAN}lint${ANSI_RESET} <file>            Lint HTML/CSS/JSX file with static AST & semantic rules
                        Options: --format <text|json|sarif>
                                 --preset <apple|tesla|metha>
                                 --config <path> (unsupported in trust-floor mode)

  ${ANSI_CYAN}audit${ANSI_RESET} <file>           Browser audit currently unavailable
                        Options: --json, --stress

  ${ANSI_CYAN}snapshot${ANSI_RESET} <file>        Browser snapshot currently unavailable
                        Options: --out <dir>, --og (1200x630 banner), --viewports <list>

  ${ANSI_CYAN}tokens${ANSI_RESET} [export]        Export preset tokens to Tailwind, CSS, legacy JSON or DTCG 2025.10
                        Options: --preset <apple|tesla|metha|all>
                                 --format <tailwind|dtcg|css|all|dtcg-2025.10>
                                 --out <directory>

  ${ANSI_CYAN}presets${ANSI_RESET} [list|get]     Inspect available design system presets
                        Usage: medesign presets list
                               medesign presets get <preset-name>

  ${ANSI_CYAN}test${ANSI_RESET} [options]         Run source-checkout static test fixtures
                        Options: --browser (currently unavailable)

  ${ANSI_CYAN}doctor${ANSI_RESET}                  Verify local environment, Node.js, and Chrome/CDP availability

  ${ANSI_CYAN}help${ANSI_RESET}                    Display this help message
`);
}

switch (command) {
  case 'search': {
    if (args.includes('--result-format')) {
      process.exitCode = discover('search', args.slice(1));
      break;
    }
    const isJson = args.includes('--json');
    const isHelp = args.includes('--help') || args.includes('-h');
    const query = args.slice(1).filter(a => !a.startsWith('--') && a !== '-h').join(' ').trim();

    if (!query || isHelp) {
      if (isJson) {
        console.log(JSON.stringify({ usage: 'medesign search <query> [--json]' }));
      } else {
        console.log(`\n${ANSI_BOLD}ME-DESIGN Search Engine${ANSI_RESET}`);
        console.log(`${ANSI_GRAY}Discover packaged design examples and presets${ANSI_RESET}\n`);
        console.log(`${ANSI_BOLD}Usage:${ANSI_RESET} medesign search "<query>" [--json]`);
        console.log(`       mesearch "<query>" [--json]\n`);
        console.log(`Example: medesign search "cadastre survey"\n`);
      }
      process.exit(isHelp ? 0 : 1);
    }

    const catalogPath = path.join(rootDir, 'references', 'catalog.json');
    if (!fs.existsSync(catalogPath)) {
      console.error('Error: references/catalog.json not found.');
      process.exit(1);
    }
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

    const presetsDir = path.join(rootDir, 'presets');
    const presetFolders = fs.existsSync(presetsDir)
      ? fs.readdirSync(presetsDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
      : [];
    const presets = [];
    presetFolders.forEach(name => {
      const pPath = path.join(presetsDir, name, 'preset.json');
      if (fs.existsSync(pPath)) {
        try {
          presets.push(JSON.parse(fs.readFileSync(pPath, 'utf8')));
        } catch (e) {}
      }
    });

    const queryTerms = query.toLowerCase().split(/[\s,+/]+/).filter(Boolean);

    // Score archetypes based on query relevance
    const scored = catalog.archetypes.map(arch => {
      let score = 0;
      const nameLower = (arch.name || '').toLowerCase();
      const titleLower = (arch.archetypeTitle || '').toLowerCase();
      const groupLower = (arch.group || '').toLowerCase();
      const vibeLower = (arch.vibe || '').toLowerCase();
      const spatialLower = (arch.spatialModel || '').toLowerCase();
      const colorLower = (arch.primaryColor || '').toLowerCase();
      const typoLower = (arch.typography || '').toLowerCase();
      const keywords = (arch.keywords || []).map(k => k.toLowerCase());
      const presetId = (arch.presetId || '').toLowerCase();
      const presetLink = (arch.presetLink || '').toLowerCase();

      // Check entire query phrase match
      const qLower = query.toLowerCase();
      if (nameLower.includes(qLower) || titleLower.includes(qLower)) {
        score += 40;
      }

      let titleTermsMatched = 0;
      queryTerms.forEach(term => {
        const stem = term.length > 4 ? term.replace(/(?:al|ic|ing|e|s)$/i, '') : term;
        // Name / Title match
        if (nameLower.includes(term) || titleLower.includes(term)) {
          score += 20;
          titleTermsMatched++;
        } else if (stem.length >= 4 && (nameLower.includes(stem) || titleLower.includes(stem))) {
          score += 16;
          titleTermsMatched++;
        }
        // Keywords exact or substring match
        keywords.forEach(kw => {
          if (kw === term) score += 15;
          else if (kw.includes(term) || term.includes(kw)) score += 10;
          else if (stem.length >= 4 && (kw.includes(stem) || stem.includes(kw))) score += 8;
        });
        // Vibe match
        if (vibeLower.includes(term) || (stem.length >= 4 && vibeLower.includes(stem))) score += 6;
        // Spatial / color / typography / group match
        if (spatialLower.includes(term)) score += 5;
        if (colorLower.includes(term)) score += 5;
        if (typoLower.includes(term)) score += 5;
        if (groupLower.includes(term)) score += 4;
        // Preset id / link match
        if (presetId.includes(term) || presetLink.includes(term)) score += 12;
      });

      // Bonus if multiple query terms directly match the title
      if (titleTermsMatched > 1) {
        score += titleTermsMatched * 15;
      }

      // Match against presets definitions
      presets.forEach(p => {
        const pName = (p.name || '').toLowerCase();
        const pDesc = (p.description || '').toLowerCase();
        const pId = (p.id || '').toLowerCase();
        const pArch = (p.archetype || '').toLowerCase();
        let presetMatches = false;
        queryTerms.forEach(term => {
          if (pName.includes(term) || pDesc.includes(term) || pId === term || pArch.includes(term)) {
            presetMatches = true;
          }
        });
        if (presetMatches && (arch.presetId === p.id || (arch.presetLink && arch.presetLink.includes(p.id)))) {
          score += 25;
        }
      });

      return { ...arch, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const best = scored[0] || catalog.archetypes[0];

    // Score brands
    const scoredBrands = (catalog.brands || []).map(brand => {
      let score = 0;
      const qLower = query.toLowerCase();
      const bId = (brand.id || '').toLowerCase();
      const bName = (brand.name || '').toLowerCase();
      const bCat = (brand.category || '').toLowerCase();
      const bLayout = (brand.layoutPairing || '').toLowerCase();
      const bKeywords = (brand.keywords || []).map(k => k.toLowerCase());
      if (bId === qLower || bName === qLower) score += 60;
      else if (bName.includes(qLower) || bId.includes(qLower)) score += 35;
      queryTerms.forEach(term => {
        if (bId === term || bName === term) score += 35;
        else if (bId.includes(term) || bName.includes(term)) score += 20;
        bKeywords.forEach(kw => {
          if (kw === term) score += 18;
          else if (kw.includes(term) || term.includes(kw)) score += 10;
        });
        if (bCat.includes(term)) score += 6;
        if (bLayout.includes(term)) score += 5;
      });
      return { ...brand, score };
    }).filter(b => b.score > 0).sort((a, b) => b.score - a.score);
    const matchedBrands = scoredBrands.slice(0, 3);

    // Score knowledge references
    const refsList = catalog.references || [];
    const scoredRefs = refsList.map(ref => {
      let score = 0;
      const qLower = query.toLowerCase();
      const rPath = (ref.path || '').toLowerCase();
      const rTitle = (ref.title || '').toLowerCase();
      const rCat = (ref.category || '').toLowerCase();
      const rWhen = (ref.whenToLoad || '').toLowerCase();
      const rKws = (ref.keywords || []).map(k => k.toLowerCase());
      const rTechs = (ref.techniques || []).map(t => t.toLowerCase());
      if (rTitle.includes(qLower) || rPath.includes(qLower)) score += 30;
      queryTerms.forEach(term => {
        const stem = term.length > 4 ? term.replace(/(?:al|ic|ing|e|s)$/i, '') : term;
        if (rTitle.includes(term) || rPath.includes(term)) score += 18;
        else if (stem.length >= 4 && (rTitle.includes(stem) || rPath.includes(stem))) score += 12;
        rKws.forEach(kw => {
          if (kw === term) score += 16;
          else if (kw.includes(term) || term.includes(kw)) score += 10;
          else if (stem.length >= 4 && (kw.includes(stem) || stem.includes(kw))) score += 7;
        });
        rTechs.forEach(t => {
          if (t.includes(term) || (stem.length >= 4 && t.includes(stem))) score += 6;
        });
        if (rCat.includes(term) || rWhen.includes(term)) score += 4;
      });
      return { ...ref, score };
    }).filter(r => r.score > 0).sort((a, b) => (b.score - a.score) || (a.tier - b.tier));

    const recommendedReferences = (scoredRefs.length > 0
      ? scoredRefs
      : refsList.filter(r => r.tier === 1).map(r => ({ ...r, score: 1 }))
    ).slice(0, 5);

    const activePreset = (matchedBrands[0] && matchedBrands[0].presetId) || best.presetId || null;
    const recommendedCommands = [];
    if (activePreset) {
      recommendedCommands.push(`medesign tokens export --preset ${activePreset} --format tailwind`);
    }
    recommendedCommands.push('medesign lint <file>');
    recommendedCommands.push('medesign polish <file> --diff');

    if (isJson) {
      console.log(JSON.stringify({
        query,
        bestMatch: {
          id: best.id,
          number: best.number,
          name: best.name,
          archetypeTitle: best.archetypeTitle,
          group: best.group,
          presetLink: best.presetLink,
          spatialModel: best.spatialModel,
          primaryColor: best.primaryColor,
          secondaryColor: best.secondaryColor,
          surfaceContrast: best.surfaceContrast,
          typography: best.typography,
          motionProfile: best.motionProfile,
          score: best.score
        },
        topMatches: scored.slice(0, 5).map(a => ({
          number: a.number,
          name: a.name,
          score: a.score,
          presetLink: a.presetLink
        })),
        matchedBrands: matchedBrands.map(b => ({
          id: b.id,
          name: b.name,
          category: b.category,
          presetId: b.presetId,
          archetypeId: b.archetypeId,
          layoutPairing: b.layoutPairing,
          tokenSource: b.tokenSource,
          score: b.score
        })),
        recommendedReferences: recommendedReferences.map(r => ({
          path: r.path,
          tier: r.tier,
          title: r.title,
          category: r.category,
          techniques: r.techniques,
          whenToLoad: r.whenToLoad,
          score: r.score
        })),
        recommendedCommands
      }, null, 2));
      process.exit(0);
    }

    console.log(`
${ANSI_BOLD}ME-DESIGN Discovery Engine${ANSI_RESET}
${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}
${ANSI_BOLD}Query${ANSI_RESET}               "${ANSI_CYAN}${query}${ANSI_RESET}"
${ANSI_BOLD}Best Match${ANSI_RESET}          Archetype ${best.number < 10 ? '0' + best.number : best.number}: ${ANSI_GREEN}${ANSI_BOLD}${best.name}${ANSI_RESET}
${ANSI_BOLD}Preset Link${ANSI_RESET}         ${best.presetLink ? ANSI_CYAN + best.presetLink + ANSI_RESET : ANSI_GRAY + 'Standard Catalog' + ANSI_RESET}

${ANSI_BOLD}DESIGN ARCHETYPE RECOMMENDATION${ANSI_RESET}
  ${ANSI_BOLD}Archetype${ANSI_RESET}         ${best.archetypeTitle || best.name}
  ${ANSI_BOLD}Spatial Model${ANSI_RESET}     ${best.spatialModel || '16:10 / 100dvh Map-Centric with Split Data Grid'}
  ${ANSI_BOLD}Primary Color${ANSI_RESET}     ${best.primaryColor || 'Electric Cyan (oklch(0.85 0.18 200))'}
  ${ANSI_BOLD}Secondary Color${ANSI_RESET}   ${best.secondaryColor || 'Passed Emerald (oklch(0.72 0.18 145))'}
  ${ANSI_BOLD}Surface Contrast${ANSI_RESET}  ${best.surfaceContrast || 'Ultra-Dark Obsidian (#0a0d14)'}
  ${ANSI_BOLD}Typography${ANSI_RESET}        ${best.typography || 'JetBrains Mono + IBM Plex Sans Thai'}
  ${ANSI_BOLD}Motion Profile${ANSI_RESET}    ${best.motionProfile || 'Precision Linear (120ms max)'}`);

    if (matchedBrands.length > 0) {
      console.log(`\n${ANSI_BOLD}MATCHED BRAND SYSTEMS${ANSI_RESET}`);
      matchedBrands.forEach(b => {
        const sourceTag = b.presetId ? `local preset: ${b.presetId}` : b.tokenSource;
        console.log(`  ${ANSI_CYAN}${b.id.padEnd(14)}${ANSI_RESET} ${b.name} (${sourceTag})`);
        console.log(`  ${' '.repeat(14)} ${ANSI_GRAY}${b.layoutPairing}${ANSI_RESET}`);
      });
    }

    if (recommendedReferences.length > 0) {
      console.log(`\n${ANSI_BOLD}RECOMMENDED REFERENCES (LOAD BEFORE CODING)${ANSI_RESET}`);
      recommendedReferences.forEach(r => {
        console.log(`  ${ANSI_GREEN}[Tier ${r.tier}]${ANSI_RESET} ${ANSI_CYAN}${r.path}${ANSI_RESET} ${ANSI_GRAY}- ${r.title}${ANSI_RESET}`);
      });
    }

    console.log(`\n${ANSI_BOLD}RECOMMENDED COMMANDS${ANSI_RESET}`);
    recommendedCommands.forEach(c => console.log(`  ${ANSI_GRAY}$${ANSI_RESET} ${c}`));
    console.log(`${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}\n`);
    break;
  }

  case 'polish':
  case 'bolder':
  case 'quiet': {
    const repairArgs = args.slice(1);
    if (repairArgs.length === 1 && ['--help', '-h'].includes(repairArgs[0])) {
      console.log(`Usage: medesign ${command} <file> [--diff] [--dry-run]
Alias: me${command}
Repair is diagnostic-only. Automatic apply is disabled.
--diff and --dry-run report preview unavailable and do not inspect or write the target.
--apply is rejected.`);
      break;
    }

    const targets = repairArgs.filter(arg => !arg.startsWith('-'));
    const flags = repairArgs.filter(arg => arg.startsWith('-'));
    const allowedFlags = ['--diff', '--dry-run', '--apply'];
    const hasApply = flags.includes('--apply');

    process.exitCode = 1;
    if (targets.length !== 1 || !targets[0].trim() ||
        flags.some(flag => !allowedFlags.includes(flag)) || new Set(flags).size !== flags.length ||
        (hasApply && flags.length > 1)) {
      console.error('Invalid repair arguments. Run with --help for usage.');
      break;
    }

    if (flags.length === 0 || hasApply) {
      console.error('Automatic apply is disabled. Repair is diagnostic-only.');
      break;
    }

    console.error('Preview is unavailable. No repair candidate or diff was generated.');
    break;
  }

  case 'refs': {
    if (args.includes('--result-format')) {
      process.exitCode = discover('refs', args.slice(1));
      break;
    }
    const isJson = args.includes('--json');
    const isHelp = args.includes('--help') || args.includes('-h');
    let tierFilter = null;
    const queryParts = [];
    for (let i = 1; i < args.length; i++) {
      if (args[i] === '--tier' && args[i + 1]) {
        const parsedTier = parseInt(args[++i], 10);
        if ([1, 2, 3].includes(parsedTier)) tierFilter = parsedTier;
      } else if (!args[i].startsWith('--') && args[i] !== '-h') {
        queryParts.push(args[i]);
      }
    }
    const query = queryParts.join(' ').trim();

    if (isHelp) {
      console.log(`
${ANSI_BOLD}ME-DESIGN Knowledge Reference Browser${ANSI_RESET}
${ANSI_GRAY}List and filter Tier 1-3 engineering & design references${ANSI_RESET}

${ANSI_BOLD}Usage:${ANSI_RESET}
  medesign refs [query] [--tier 1|2|3] [--json]
`);
      process.exit(0);
    }

    const catalogPath = path.join(rootDir, 'references', 'catalog.json');
    if (!fs.existsSync(catalogPath)) {
      console.error('Error: references/catalog.json not found.');
      process.exit(1);
    }
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    let refs = catalog.references || [];
    if (tierFilter !== null) {
      refs = refs.filter(r => r.tier === tierFilter);
    }
    if (query) {
      const terms = query.toLowerCase().split(/[\s,+/]+/).filter(Boolean);
      refs = refs.map(ref => {
        let score = 0;
        const blob = [
          ref.path,
          ref.title,
          ref.category,
          ref.whenToLoad,
          ...(ref.keywords || []),
          ...(ref.techniques || [])
        ].join(' ').toLowerCase();
        terms.forEach(term => {
          if (blob.includes(term)) score += 10;
        });
        return { ...ref, score };
      }).filter(r => r.score > 0).sort((a, b) => (b.score - a.score) || (a.tier - b.tier));
    }

    if (isJson) {
      console.log(JSON.stringify({
        query: query || null,
        tier: tierFilter,
        count: refs.length,
        references: refs.map(({ score, ...rest }) => rest)
      }, null, 2));
      process.exit(0);
    }

    console.log(`\n${ANSI_BOLD}ME-DESIGN Knowledge References (${refs.length})${ANSI_RESET}`);
    console.log(`${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}`);
    refs.forEach(r => {
      console.log(`  ${ANSI_GREEN}[Tier ${r.tier}]${ANSI_RESET} ${ANSI_CYAN}${r.path.padEnd(48)}${ANSI_RESET} ${r.title}`);
    });
    console.log('');
    process.exit(0);
  }

  case 'lint':
    runChild(command, 'tests/linter.js', args.slice(1));
    break;
  case 'audit':
  case 'snapshot':
    runBrowserOperation(command, args.slice(1));
    break;
  case 'tokens':
    runChild(command, 'scripts/export-tokens.js', args.slice(args[1] === 'export' ? 2 : 1));
    break;

  case 'presets': {
    const sub = args[1] || 'list';
    if (sub === '--help' || sub === '-h' || sub === 'help') {
      console.log(`
${ANSI_BOLD}ME-DESIGN Presets Inspector${ANSI_RESET}
${ANSI_GRAY}Inspect available design system presets${ANSI_RESET}

${ANSI_BOLD}Usage:${ANSI_RESET}
  medesign presets list
  medesign presets get <preset-name>
`);
      process.exit(0);
    }
    const presetsDir = path.join(rootDir, 'presets');
    if (sub === 'list') {
      console.log(`\n${ANSI_BOLD}AVAILABLE ME-DESIGN PRESETS:${ANSI_RESET}\n`);
      const folders = fs.readdirSync(presetsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name);
      folders.forEach(f => {
        const pJson = path.join(presetsDir, f, 'preset.json');
        if (fs.existsSync(pJson)) {
          const data = JSON.parse(fs.readFileSync(pJson, 'utf8'));
          console.log(`  ${ANSI_CYAN}${data.id.padEnd(10)}${ANSI_RESET} ${data.name}`);
          console.log(`             ${ANSI_GRAY}${data.archetype}${ANSI_RESET}`);
        }
      });
      console.log('');
    } else if (sub === 'get') {
      const name = args[2];
      if (!name) {
        console.error('Error: Please specify preset name (e.g. medesign presets get apple)');
        process.exit(1);
      }
      const pJson = path.join(presetsDir, name.toLowerCase(), 'preset.json');
      if (!fs.existsSync(pJson)) {
        console.error(`Error: Preset '${name}' not found.`);
        process.exit(1);
      }
      console.log(fs.readFileSync(pJson, 'utf8'));
    }
    break;
  }

  case 'test': {
    if (args.length === 2 && ['--help', '-h'].includes(args[1])) {
      console.log(`
${ANSI_BOLD}ME-DESIGN Test Runner${ANSI_RESET}
${ANSI_GRAY}Run source-checkout static rule tests${ANSI_RESET}

${ANSI_BOLD}Usage:${ANSI_RESET}
  medesign test
  medesign test --browser (currently unavailable)
`);
      process.exit(0);
    }
    if (args.includes('--browser')) runBrowserOperation(command, args.slice(1));
    else if (!fs.existsSync(path.join(rootDir, 'tests/runner.js'))) {
      console.error('INCOMPLETE: test fixtures are available in a source checkout.');
      process.exitCode = 1;
    } else runChild(command, 'tests/runner.js', args.slice(1));
    break;
  }

  case 'doctor': {
    if (args.length > 1 && !(args.length === 2 && ['--help', '-h'].includes(args[1]))) {
      console.error('doctor: Unexpected arguments. Run with --help for usage.');
      process.exitCode = 1;
      break;
    }
    if (args[1] === '--help' || args[1] === '-h') {
      console.log(`
${ANSI_BOLD}ME-DESIGN Environment Doctor${ANSI_RESET}
${ANSI_GRAY}Verify local environment, Node.js, and Chrome/CDP availability${ANSI_RESET}

${ANSI_BOLD}Usage:${ANSI_RESET}
  medesign doctor
`);
      process.exit(0);
    }
    console.log(`\n${ANSI_BOLD}ME-DESIGN System Health & Environment Doctor${ANSI_RESET}`);
    console.log(`${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}\n`);

    // 1. Node.js Version Check
    const nodeVer = process.version;
    const major = parseInt(nodeVer.slice(1).split('.')[0], 10);
    const nodeOk = major >= 18;
    console.log(`Node.js Runtime:    ${nodeOk ? ANSI_GREEN + nodeVer + ' (Supported)' : ANSI_RED + nodeVer + ' (Requires >= 18.0.0)'}${ANSI_RESET}`);
    const hasWs = typeof WebSocket !== 'undefined';
    console.log(`Native WebSocket:   ${hasWs ? ANSI_GREEN + 'Available (browser prerequisite only)' : ANSI_YELLOW + 'Unavailable (Browser Audits Require Node >= 20.10.0)'}${ANSI_RESET}`);

    const chromeCandidates = [
      process.env.CHROME_PATH,
      process.env.CHROME_BIN,
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe'),
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium'
    ].filter(Boolean);

    let foundChrome = null;
    for (const c of chromeCandidates) {
      if (fs.existsSync(c)) {
        foundChrome = c;
        break;
      }
    }
    console.log(`Headless Browser:   ${foundChrome ? ANSI_GREEN + 'Found (' + path.basename(foundChrome) + ')' : ANSI_YELLOW + 'Not found in default paths'}${ANSI_RESET}`);
    if (foundChrome) {
      console.log(`                    ${ANSI_GRAY}${foundChrome}${ANSI_RESET}`);
    }

    // 3. Presets Check
    const presetsDir = path.join(rootDir, 'presets');
    const presets = fs.readdirSync(presetsDir, { withFileTypes: true })
      .filter(d => d.isDirectory() && fs.existsSync(path.join(presetsDir, d.name, 'preset.json')));
    console.log(`Installed Presets:  ${ANSI_GREEN}${presets.length} valid presets (${presets.map(p => p.name).join(', ')})${ANSI_RESET}`);

    // 4. Test Suite Fixtures
    const fixturesDir = path.join(rootDir, 'tests', 'fixtures');
    const validCount = fs.existsSync(path.join(fixturesDir, 'valid')) ? fs.readdirSync(path.join(fixturesDir, 'valid')).length : 0;
    const invalidCount = fs.existsSync(path.join(fixturesDir, 'invalid')) ? fs.readdirSync(path.join(fixturesDir, 'invalid')).length : 0;
    console.log(`Test Fixtures:      ${ANSI_GREEN}${validCount} valid, ${invalidCount} invalid test fixtures${ANSI_RESET}\n`);

    console.log(`${ANSI_GRAY}────────────────────────────────────────${ANSI_RESET}`);
    if (!nodeOk) {
      console.error('STATUS: UNSUPPORTED ENVIRONMENT (Node.js >= 18.0.0 required)');
      process.exitCode = 1;
    } else {
      console.log('Static runtime version check: available.');
      console.log('Browser readiness: UNVERIFIED. Executable discovery and WebSocket availability do not verify a browser session.');
    }
    break;
  }

  case 'help':
  case '--help':
  case '-h':
    printHelp();
    break;
  default:
    console.error('Unknown command. Run medesign --help for usage.');
    process.exitCode = 1;
    break;
}
