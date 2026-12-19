#!/usr/bin/env node
'use strict';

const reason = 'Browser execution is unavailable until isolation and lifecycle safeguards are verified.';
const help = {
  audit: 'medesign-skill Browser Audit Engine\nUsage: medesign-skill audit <file> [--json] [--stress]',
  snapshot: 'medesign-skill Snapshot Engine\nUsage: medesign-skill snapshot <file> [--out <dir>] [--og] [--viewports <list>]'
};

function runBrowserContainment(operation, args) {
  if (Object.hasOwn(help, operation) && args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log(help[operation] + '\n' + reason);
    return 0;
  }
  if (operation === 'audit' && args.includes('--json')) {
    console.log(JSON.stringify({ executionStatus: 'UNSUPPORTED', verdict: 'INCOMPLETE', passed: false, reason }));
  }
  console.error('UNSUPPORTED: ' + reason);
  return 2;
}

const { spawn } = require('node:child_process');
const { mkdtempSync, mkdirSync, rmSync, existsSync, readdirSync } = require('node:fs');
const { setTimeout: delay } = require('node:timers/promises');

function connectPipe(child, deadline) {
  const input = child.stdio[3];
  const output = child.stdio[4];
  const pending = new Map();
  let nextId = 0;
  let buffer = '';
  let failure;
  function disconnect(error) {
    failure ??= error;
    for (const request of pending.values()) request.reject(failure);
    pending.clear();
  }
  child.once('error', disconnect);
  child.once('exit', () => disconnect(new Error('Chromium exited')));
  input.on('error', disconnect);
  output.on('error', disconnect);
  output.once('end', () => disconnect(new Error('Chromium pipe disconnected')));
  output.setEncoding('utf8');
  output.on('data', chunk => {
    buffer += chunk;
    if (buffer.length > 16 * 1024 * 1024) {
      disconnect(new Error('Chromium response exceeded limit'));
      return;
    }
    let end;
    while ((end = buffer.indexOf('\0')) >= 0) {
      const text = buffer.slice(0, end);
      buffer = buffer.slice(end + 1);
      let message;
      try { message = JSON.parse(text); } catch (error) { disconnect(error); return; }
      if (message === null || typeof message !== 'object' || Array.isArray(message)) {
        disconnect(new Error('Invalid Chromium pipe frame'));
        return;
      }
      const request = pending.get(message.id);
      if (!request) continue;
      pending.delete(message.id);
      if (message.error) request.reject(new Error(`CDP error ${message.error.code}`));
      else request.resolve(message.result);
    }
  });

  async function send(method, params = {}, sessionId) {
    if (failure) throw failure;
    const budget = Math.min(4000, deadline - performance.now());
    if (budget <= 0) throw new Error('Chromium operation deadline exceeded');
    const id = ++nextId;
    let timeout;
    try {
      return await new Promise((resolve, reject) => {
        timeout = setTimeout(() => reject(new Error(`${method} timed out`)), budget);
        pending.set(id, { resolve, reject });
        input.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
      });
    } finally {
      clearTimeout(timeout);
      pending.delete(id);
    }
  }

  function close(error = new Error('Chromium pipe closed')) {
    disconnect(error);
    input.destroy();
    output.destroy();
  }
  return { send, close };
}

function groupExists(pid) {
  if (!pid) return false;
  try { process.kill(-pid, 0); return true; } catch (error) {
    if (error.code === 'ESRCH') return false;
    throw error;
  }
}

async function stopGroup(pid) {
  for (const signal of ['SIGTERM', 'SIGKILL']) {
    if (!groupExists(pid)) return;
    try { process.kill(-pid, signal); } catch (error) { if (error.code !== 'ESRCH') throw error; }
    for (let check = 0; check < 15; check++) {
      if (!groupExists(pid)) return;
      await delay(100);
    }
  }
  if (groupExists(pid)) throw new Error('Chromium process group remains');
}

async function proveSandbox(client) {
  const { product } = await client.send('Browser.getVersion');
  const { targetId } = await client.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
  const navigation = await client.send('Page.navigate', { url: 'chrome://sandbox/' }, sessionId);
  if (navigation.errorText) throw new Error('Chromium internal sandbox page navigation failed');
  for (let check = 0; check < 15; check++) {
    const { result } = await client.send('Runtime.evaluate', {
      expression: `(() => {
        if (location.href !== 'chrome://sandbox/' || !document.querySelector('#evaluation')?.innerText) return null;
        return { evaluation: document.querySelector('#evaluation').innerText,
          rows: Object.fromEntries(Array.from(document.querySelectorAll('tr'), row => Array.from(row.cells, cell => cell.innerText.trim()))) };
      })()`,
      returnByValue: true
    }, sessionId);
    if (!result?.value) { await delay(100); continue; }
    const { evaluation, rows } = result.value;
    const verified = /adequately sandboxed\.$/.test(evaluation) && !evaluation.includes('NOT') &&
      (rows['Layer 1 Sandbox'] === 'Namespace' || rows['Namespace Sandbox'] === 'Yes') &&
      rows['PID namespaces'] === 'Yes' && rows['Network namespaces'] === 'Yes' && rows['Seccomp-BPF sandbox'] === 'Yes';
    if (!verified) throw new Error('Chromium sandbox protections not verified');
    return { product, sandbox: rows };
  }
  throw new Error('Sandbox status was not rendered');
}

async function withSandboxedBrowser(observe) {
  const scratch = mkdtempSync('/tmp/medesign-sandbox-');
  const profile = `${scratch}/profile`;
  let child;
  let client;
  let result;
  let interrupted = false;
  const deadline = performance.now() + 18_000;
  const interrupt = () => { interrupted = true; client?.close(new Error('Browser operation interrupted')); };
  process.on('SIGTERM', interrupt);
  process.on('SIGINT', interrupt);
  try {
    mkdirSync(profile, { mode: 0o700 });
    child = spawn(approvedChrome, [
      '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
      '--disable-component-update', '--disable-crash-reporter', '--disable-crashpad-for-testing',
      '--password-store=basic', `--user-data-dir=${profile}`, '--remote-debugging-pipe', 'about:blank'
    ], {
      detached: true,
      env: { HOME: scratch, XDG_CACHE_HOME: `${scratch}/cache`, XDG_CONFIG_HOME: `${scratch}/config`, LANG: 'C.UTF-8' },
      stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']
    });
    client = connectPipe(child, deadline);
    const sandbox = await proveSandbox(client).catch(error => { throw new Error('Sandbox proof failed: ' + error.message); });
    result = { ...sandbox, ...await observe(client) };
    await client.send('Browser.close');
  } finally {
    client?.close();
    try {
      try { await stopGroup(child?.pid); } finally { rmSync(scratch, { recursive: true, force: true }); }
      if (existsSync(scratch)) throw new Error('Temporary profile remains');
      await verifyNoBrowserProcesses();
    } catch (error) {
      throw new Error('RECOVERY_REQUIRED: ' + error.message);
    } finally {
      process.removeListener('SIGTERM', interrupt);
      process.removeListener('SIGINT', interrupt);
    }
  }
  if (interrupted) throw new Error('Browser operation interrupted');
  return result;
}

async function verifyNoBrowserProcesses() {
  for (let attempt = 0; attempt < 15; attempt++) {
    const running = readdirSync('/proc').filter(pid => /^\d+$/.test(pid)).some(pid => {
      try { return /^(chrome|chrome_crashpad)$/.test(readFileSync('/proc/' + pid + '/comm', 'utf8').trim()); }
      catch (error) { if (error.code === 'ENOENT' || error.code === 'ESRCH') return false; throw error; }
    });
    if (!running) return;
    await delay(100);
  }
  throw new Error('Chromium helpers remain after cleanup');
}

const { createHash } = require('node:crypto');
const { linkSync, readFileSync, realpathSync, statSync, writeFileSync } = require('node:fs');

const approvedChrome = '/ms-playwright/chromium-1248/chrome-linux64/chrome';
const approvedChromeSHA = '1bcad71ad1bff85955db13c6d8dd9f32374934d5a5cb079b526c46fb51f9bd97';
const approvedFixture = '/medesign-input/Browser-Fixture.html';
const approvedFixtureSHA = 'ae1dc69984a503e73151238d4aa19230e9a6d3cef316b12dca234f72b7055927';
const approvedOutput = '/tmp/medesign-output';
const renderedFixtures = [
  {
    "id": "positive",
    "basename": "wp13-positive.html",
    "sha256": "8e9b43b60f3fad14590d7c88503692349bf6b2fa336948cad4cc396d69597511",
    "checks": [
      "readiness",
      "contrast",
      "keyboard",
      "targets",
      "text-resize",
      "reflow",
      "writing-systems",
      "motion"
    ]
  },
  {
    "id": "seeded",
    "basename": "wp13-seeded.html",
    "sha256": "81b98d021adbde15eba899d8c38f153c10478d825736aabb5fd5ad03b4b93b99",
    "checks": [
      "readiness",
      "contrast",
      "keyboard",
      "targets",
      "text-resize",
      "reflow",
      "writing-systems",
      "motion"
    ]
  },
  {
    "id": "complex",
    "basename": "wp13-complex.html",
    "sha256": "56fbd4d04979cf392aa1c988a058b908807889e1109b2b258eed0bd8dfaf98dc",
    "checks": [
      "readiness",
      "contrast",
      "keyboard",
      "targets",
      "text-resize",
      "reflow",
      "writing-systems",
      "motion"
    ]
  },
  {
    "id": "blank",
    "basename": "wp13-blank.html",
    "sha256": "db7db5206e1843dfac89040c1905fd96b35273b2a8f6b38f8af47c3db157ba0b",
    "checks": [
      "readiness",
      "contrast",
      "keyboard",
      "targets",
      "text-resize",
      "reflow",
      "writing-systems",
      "motion"
    ]
  },
  {
    "id": "asset-fault",
    "basename": "wp13-asset-fault.html",
    "sha256": "1863471cd0a1f8543d9f5f0f45be4a71e6c13f9902c7744caa6517a1fe257fdd",
    "checks": [
      "readiness",
      "contrast",
      "keyboard",
      "targets",
      "text-resize",
      "reflow",
      "writing-systems",
      "motion"
    ]
  },
  {
    "id": "zero-targets",
    "basename": "wp13-zero-targets.html",
    "sha256": "ed41bcede3c1a246cc81d39cef28c0868ed100ab21e20fe8e913b12786d4a46a",
    "checks": [
      "readiness",
      "contrast",
      "keyboard",
      "targets",
      "text-resize",
      "reflow",
      "writing-systems",
      "motion"
    ]
  }
];
const renderedFixturePath = name => '/medesign-input/' + name;
const fixtureSuiteSHA = "8fc52e24282c16525ca1e3c30a50cf589ed174d6fffe59c0942e31ce49de3832";

const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function isIsolatedRuntime(target) {
  if (process.platform !== 'linux' || process.getuid() === 0 || typeof fetch !== 'function' || typeof WebSocket !== 'function') return false;
  try {
    const status = readFileSync('/proc/self/status', 'utf8');
    const interfaces = readFileSync('/proc/net/dev', 'utf8').trim().split('\n').slice(2);
    const mounts = readFileSync('/proc/self/mountinfo', 'utf8').split('\n').map(line => line.split(' '));
    const isReadOnly = mount => mounts.some(fields => fields[4] === mount && fields[5].split(',').includes('ro'));
    return existsSync('/.dockerenv') && /^NoNewPrivs:\s+1$/m.test(status) && /^Seccomp:\s+2$/m.test(status) && /^CapEff:\s+0+$/m.test(status) &&
      interfaces.length === 1 && /^\s*lo:/.test(interfaces[0]) && readFileSync('/proc/net/route', 'utf8').trim().split('\n').length === 1 &&
      isReadOnly('/') && isReadOnly(target) && mounts.some(fields => fields[4] === '/tmp' && fields.join(' ').includes(' - tmpfs ')) &&
      !existsSync('/var/run/docker.sock') && !existsSync('/run/docker.sock');
  } catch {
    return false;
  }
}

function isApprovedInvocation(operation, args) {
  const validAudit = args.length === 1 || (args.length === 2 && args[1] === '--json');
  const validSnapshot = args.length === 3 && args[1] === '--out' && args[2] === approvedOutput;
  return ((operation === 'audit' && validAudit) || (operation === 'snapshot' && validSnapshot));
}

function readApprovedFixture(operation, target, expectedSHA) {
  if (realpathSync(target) !== target || realpathSync(approvedChrome) !== approvedChrome ||
      !statSync(target).isFile() || statSync(target).size > 24576 ||
      digest(readFileSync(approvedChrome)) !== approvedChromeSHA) return null;
  const fixture = readFileSync(target);
  if (digest(fixture) !== expectedSHA) return null;
  if (operation === 'snapshot') {
    const output = statSync(approvedOutput);
    if (realpathSync(approvedOutput) !== approvedOutput || !output.isDirectory() ||
        output.uid !== process.getuid() || (output.mode & 0o077) !== 0) return null;
  }
  return fixture;
}

const renderModes = ['PASS', 'FAIL', 'INCOMPLETE', 'NOT_APPLICABLE'];

function renderedCheck(id, status, observed, reason) {
  if (!renderModes.includes(status)) throw new Error('Invalid rendered check status');
  return { id, applicability: status === 'NOT_APPLICABLE' ? 'NOT_APPLICABLE' : 'APPLICABLE', status, observed, reason };
}

function colorValues(text) {
  const parts = text.match(/^rgba?\(\s*([^)]*)\)$/);
  if (parts) {
    const [r,g,b,a=1] = parts[1].split(',').map(Number);
    return [r/255,g/255,b/255,a];
  }
  const srgb = text.match(/^color\(srgb\s+([^)]*)\)$/);
  if (srgb) {
    const [r,g,b,a=1] = srgb[1].replace('/', ' ').trim().split(/\s+/).map(Number);
    return [r,g,b,a];
  }
  return null;
}

function over(source, background) {
  return source.slice(0,3).map((value,index)=>value*source[3]+background[index]*(1-source[3]));
}

function contrastRatio(a,b) {
  const linear = c => c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4;
  const luminance = rgb => linear(rgb[0])*0.2126+linear(rgb[1])*0.7152+linear(rgb[2])*0.0722;
  const x=luminance(a), y=luminance(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}

function measureContrast(samples) {
  const colors = text => {
    const parsed=colorValues(text);
    return parsed?.every(n=>Number.isFinite(n)&&n>=0&&n<=1)?parsed:null;
  };
  const observed=samples.map(sample=>{
    const foreground=colors(sample.color);
    const backgrounds=sample.layers.map(layer=>colors(layer.background));
    if(!foreground || backgrounds.some(value=>!value) || sample.layers.some(layer=>
      layer.image!=='none' || layer.opacity!=='1' || layer.filter!=='none' || layer.blend!=='normal')) {
      return {subject:sample.subject,status:'INCOMPLETE',reason:'Complex or unresolved rendered background'};
    }
    if(!Number.isFinite(sample.size)||!Number.isFinite(sample.weight)) return {subject:sample.subject,status:'INCOMPLETE',reason:'Unresolved text metrics'};
    const background=backgrounds.reduceRight((behind,front)=>over(front,behind),[1,1,1]);
    const ratio=contrastRatio(over(foreground,background),background);
    const threshold=sample.size>=24 || (sample.size>=14*96/72 && sample.weight>=700)?3:4.5;
    return {subject:sample.subject,ratio,threshold,status:ratio>=threshold?'PASS':'FAIL'};
  });
  const complete=observed.length===22 && !observed.some(row=>row.status==='INCOMPLETE');
  const status=observed.some(row=>row.status==='FAIL')?'FAIL':complete?'PASS':'INCOMPLETE';
  return renderedCheck('contrast',status,observed,'Unrounded computed colors for 21 ordered subjects and one large-text subject');
}

function measureTargets(targets) {
  const tooSmall=target=>target.width<24 || target.height<24;
  const observed=targets.map(target=>{
    if(!tooSmall(target)) return {...target,criterion:'24x24',status:'PASS'};
    const x=target.left+target.width/2, y=target.top+target.height/2;
    const neighbors=targets.filter(other=>other.id!==target.id);
    const violation=neighbors.some(other=>{
      if(tooSmall(other)) return Math.hypot(x-other.left-other.width/2,y-other.top-other.height/2)<24;
      const dx=Math.max(other.left-x,0,x-other.right);
      const dy=Math.max(other.top-y,0,y-other.bottom);
      return Math.hypot(dx,dy)<12;
    });
    return {...target,criterion:'24px diameter spacing circles',status:violation?'FAIL':'PASS'};
  });
  if(!observed.length) return renderedCheck('targets','NOT_APPLICABLE',observed,'Declared no-target fixture');
  return renderedCheck('targets',observed.some(row=>row.status==='FAIL')?'FAIL':'PASS',observed,'Effective target and spacing for fixture controls');
}

async function auditRenderedFixture(client, session, fixture) {
  const send=(method,params={})=>client.send(method,params,session);
  const evaluate=async (expression,awaitPromise=false)=>{
    const result=await send('Runtime.evaluate',{expression,awaitPromise,returnByValue:true});
    if(result.exceptionDetails || !Object.hasOwn(result.result || {},'value')) throw new Error('Fixture evaluation unavailable');
    return result.result.value;
  };
  const inspect=(fn)=>evaluate('('+fn.toString()+')()');
  const checks=[];
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  const ready=await evaluate('(async()=>{await document.fonts.ready;return '+String(function(){
    const sheet=document.querySelector('#suite');
    return {origin:location.href,title:document.title,loaded:document.readyState==='complete',
      content:Boolean(sheet && sheet.querySelector('h1')?.innerText), scriptReady:document.documentElement.dataset.scriptReady==='true',
      assets:[...document.images].map(img=>img.complete&&img.naturalWidth>0),
      fonts:[...document.fonts].map(font=>({family:font.family,status:font.status}))};
  })+'()})()',true);
  const usable=ready.origin==='about:blank' && ready.title==='meDesign WP-13 '+fixture.id && ready.loaded && ready.content && ready.scriptReady &&
    ready.assets.every(Boolean) && ready.fonts.every(font=>font.status!=='error');
  checks.push(renderedCheck('readiness',usable?'PASS':'INCOMPLETE',ready,'Root, document, required fonts and assets'));
  if(!usable){
    for(const check of fixture.checks.slice(1)) checks.push(renderedCheck(check,'INCOMPLETE',null,'Fixture readiness was not established'));
    return {checks,environment:{width:800,height:600,dpr:1}};
  }

  const collected=await inspect(function(){
    const samples=[...document.querySelectorAll('[data-sample],#large')].slice(0,64).map(el=>{
      const style=getComputedStyle(el),layers=[];
      for(let node=el;node;node=node.parentElement){
        const ancestor=getComputedStyle(node);
        layers.push({background:ancestor.backgroundColor,image:ancestor.backgroundImage,
          opacity:ancestor.opacity,filter:ancestor.filter,blend:ancestor.mixBlendMode});
      }
      return {subject:el.id||el.textContent.trim(),size:parseFloat(style.fontSize),weight:parseFloat(style.fontWeight),color:style.color,layers};
    });
    const targets=[...document.querySelectorAll('button')].map(el=>{
      const {x:left,y:top,right,bottom,width,height}=el.getBoundingClientRect();
      return {id:el.id,left,top,right,bottom,width,height};
    });
    return {samples,targets};
  });
  checks.push(measureContrast(collected.samples));
  const key=async name=>{
    const codes={Tab:9,Enter:13};
    for(const type of ['keyDown','keyUp']) await send('Input.dispatchKeyEvent',
      {type,key:name,code:name,windowsVirtualKeyCode:codes[name],nativeVirtualKeyCode:codes[name],
        ...(type==='keyDown' && name==='Enter'?{text:'\r',unmodifiedText:'\r'}:{})});
  };

  if(collected.targets.length){
    await key('Tab');
    const focus=await inspect(function(){
      const el=document.activeElement, style=getComputedStyle(el), bounds=el.getBoundingClientRect();
      const visible=[0.1,0.5,0.9].some(fx=>[0.1,0.5,0.9].some(fy=>
        el.contains(document.elementFromPoint(bounds.x+bounds.width*fx,bounds.y+bounds.height*fy))));
      return {target:el.id,style:style.outlineStyle,width:parseFloat(style.outlineWidth),unobscured:visible,visible:el.matches(':focus-visible')};
    });
    await key('Enter');
    const action=await evaluate('document.querySelector("#action").getAttribute("aria-expanded") === "true"');
    const status=focus.target==='action' && focus.visible && focus.width>0 && focus.style!=='none' && focus.unobscured && action?'PASS':'FAIL';
    checks.push(renderedCheck('keyboard',status,{...focus,action},'Actual Tab and activation on the declared control'));
  } else {
    checks.push(renderedCheck('keyboard',fixture.id==='zero-targets'?'NOT_APPLICABLE':'INCOMPLETE',null,'No declared interactive control to exercise'));
  }
  checks.push(!collected.targets.length&&fixture.id!=='zero-targets'?
    renderedCheck('targets','INCOMPLETE',[],'Required controls missing'):measureTargets(collected.targets));

  const geometry=()=>inspect(function(){
    const element=document.querySelector('#resize');
    return {size:parseFloat(getComputedStyle(element).fontSize),width:innerWidth,scroll:document.documentElement.scrollWidth,
      nestedWidth:element.clientWidth,nestedScroll:element.scrollWidth,content:element.innerText.includes('browser preference')};
  });
  const original=await geometry();
  await send('Page.setFontSizes',{fontSizes:{standard:original.size*2}});
  const enlarged=await geometry();
  const resized=enlarged.size>=original.size*2;
  checks.push(renderedCheck('text-resize',!resized?'INCOMPLETE':enlarged.content&&enlarged.nestedScroll<=enlarged.nestedWidth?'PASS':'FAIL',
    {original,enlarged},'Chromium default text-size change with measured CSS size and nested clipping'));
  await send('Page.setFontSizes',{fontSizes:{standard:original.size}});
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:600,deviceScaleFactor:1,mobile:false});
  const reflow=await geometry();
  checks.push(renderedCheck('reflow',reflow.width!==320?'INCOMPLETE':reflow.scroll<=320&&reflow.nestedScroll<=reflow.nestedWidth?'PASS':'FAIL',
    reflow,'320 CSS px viewport measured separately from text enlargement'));
  await send('Emulation.setDeviceMetricsOverride',{width:800,height:600,deviceScaleFactor:1,mobile:false});

  await send('DOM.enable');
  await send('CSS.enable');
  const dom=await send('DOM.getDocument');
  const fontEvidence=[];
  for(const selector of ['#thai','#rtl']){
    const {nodeId}=await send('DOM.querySelector',{nodeId:dom.root.nodeId,selector});
    const {fonts}=await send('CSS.getPlatformFontsForNode',{nodeId});
    fontEvidence.push({selector,fonts});
  }
  const scripts=await inspect(function(){
    return ['#thai','#rtl'].map(selector=>{
      const el=document.querySelector(selector),style=getComputedStyle(el),range=document.createRange();
      range.selectNodeContents(el);
      return {lang:el.lang,direction:style.direction,textWidth:range.getBoundingClientRect().width,
        height:el.getBoundingClientRect().height,clipped:el.scrollWidth>el.clientWidth};
    });
  });
  const glyphs=fontEvidence.every((row,i)=>row.fonts.some(font=>font.glyphCount>0 && font.familyName===(i===0?'Loma':'FreeSerif')));
  checks.push(renderedCheck('writing-systems',glyphs&&scripts[0].lang==='th'&&scripts[1].direction==='rtl'&&scripts.every(row=>row.textWidth>0&&!row.clipped)?'PASS':'INCOMPLETE',
    {fonts:fontEvidence,scripts},'Measured Thai and RTL separately, including actual glyph-bearing platform fonts'));

  if(!collected.targets.length) {
    checks.push(renderedCheck('motion',fixture.id==='zero-targets'?'NOT_APPLICABLE':'INCOMPLETE',null,'No declared interaction'));
  } else {
    const sample=()=>inspect(function(){
      const panel=document.querySelector('#panel');
      return {time:performance.now(),open:document.querySelector('#action').getAttribute('aria-expanded'),
        animations:panel.getAnimations().length,duration:getComputedStyle(panel).transitionDuration,state:panel.innerText};
    });
    const before=await sample();
    const frames=await evaluate('new Promise(resolve=>{const frames=[];const measure=time=>{frames.push(time);if(frames.length===6) resolve(frames);else requestAnimationFrame(measure);};requestAnimationFrame(measure);})',true);
    await key('Enter');
    const interrupted=await sample();
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await key('Enter');
    const reduced=await sample();
    const observed={before,frames,interrupted,reduced};
    checks.push(renderedCheck('motion',before.open==='true'&&before.animations>0&&frames[1]>frames[0]&&
      interrupted.open==='false'&&interrupted.state==='Panel closed'&&reduced.animations===0&&reduced.duration==='0s'&&
      reduced.open==='true'&&reduced.state==='Panel open'?'PASS':'FAIL',observed,'Task transition, interruption and reduced-motion controls'));
  }

  const domSlop = await inspect(function(){
    const bodySize = parseFloat(getComputedStyle(document.body).fontSize) || 16;
    const h1 = document.querySelector('h1');
    const h1Ratio = h1 ? (parseFloat(getComputedStyle(h1).fontSize) / bodySize) : null;
    const wideParagraphs = [...document.querySelectorAll('p')].filter(p => {
      const style = getComputedStyle(p);
      const fontSize = parseFloat(style.fontSize) || 16;
      return p.textContent.trim().length > 80 && p.getBoundingClientRect().width > fontSize * 45;
    }).length;
    const smallTargets = [...document.querySelectorAll('button, a[href], [role="button"]')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
    }).length;
    return { h1Ratio, wideParagraphs, smallTargets };
  });
  checks.push(renderedCheck('dom-slop-touch-target', domSlop.smallTargets === 0 ? 'PASS' : 'FAIL',
    { smallTargets: domSlop.smallTargets }, 'Computed interactive hit targets >= 44x44px'));
  checks.push(renderedCheck('dom-slop-typography', (domSlop.h1Ratio === null || domSlop.h1Ratio >= 1.25) && domSlop.wideParagraphs === 0 ? 'PASS' : 'WARNING',
    domSlop, 'Computed heading scale (>= 1.25x) and prose measure (<= 80ch)'));

  return {checks,environment:{width:800,height:600,dpr:1,reflowWidth:320,locale:'en-US',input:'keyboard',motion:['no-preference','reduce']}};
}


async function inspectFixture(client, fixture, operation, subject) {
  const { targetId } = await client.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await client.send('Target.attachToTarget', { targetId, flatten: true });
  await client.send('Target.activateTarget', { targetId });
  await client.send('Page.enable', {}, sessionId);
  const { frameTree } = await client.send('Page.getFrameTree', {}, sessionId);
  if (frameTree.frame.url !== 'about:blank') throw new Error('Unapproved fixture target origin');
  if (subject) await client.send('Emulation.setLocaleOverride', { locale: 'en-US' }, sessionId);
  await client.send('Page.setDocumentContent', { frameId: frameTree.frame.id, html: fixture.toString('utf8') }, sessionId);
  await client.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1, mobile: false }, sessionId);
  if (subject && operation === 'audit') return auditRenderedFixture(client, sessionId, subject);
  for (let attempt = 0; attempt < 12; attempt++) {
    const { result, exceptionDetails } = await client.send('Runtime.evaluate', {
      expression: `(() => {
        if (location.href !== 'about:blank' || document.readyState !== 'complete') return null;
        const button = document.querySelector('button');
        return { title: document.title, heading: document.querySelector('h1')?.innerText,
          buttonLabel: button?.innerText, buttonHeight: button?.getBoundingClientRect().height };
      })()`, returnByValue: true
    }, sessionId);
    if (exceptionDetails) throw new Error('Unable to read rendered fixture');
    if (!result?.value) { await delay(100); continue; }
    const ready = subject ? subject.id === 'positive' && result.value.title === 'meDesign WP-13 positive' &&
      result.value.heading === 'Restricted rendered evidence fixture' : result.value.title === 'meDesign isolated browser evidence' &&
      result.value.heading === 'Isolated browser evidence' && result.value.buttonLabel === 'Local fixture' && result.value.buttonHeight >= 44;
    if (!ready) throw new Error('Rendered fixture evidence incomplete');
    if (operation === 'audit') return { observation: result.value };
    const { data } = await client.send('Page.captureScreenshot', { format: 'png' }, sessionId);
    const png = Buffer.from(data, 'base64');
    if (png.length < 33 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
        png.toString('ascii', 12, 16) !== 'IHDR' || png.readUInt32BE(16) !== 800 || png.readUInt32BE(20) !== 600) {
      throw new Error('Snapshot is not the expected PNG');
    }
    return { png };
  }
  throw new Error('Rendered fixture did not become ready');
}

async function runBrowserOperation(operation, args) {
  const json = operation === 'audit' && args.includes('--json');
  const target = args[0];
  const subject = renderedFixtures.find(fixture => renderedFixturePath(fixture.basename) === target);
  if (process.env.MEDESIGN_BROWSER_READY !== '1' || (!subject && target !== approvedFixture) ||
      (subject && operation === 'snapshot' && subject.id !== 'positive') || !isApprovedInvocation(operation, args) || !isIsolatedRuntime(target)) {
    return runBrowserContainment(operation, args);
  }
  let fixture;
  try { fixture = readApprovedFixture(operation, target, subject?.sha256 ?? approvedFixtureSHA); } catch { /* An unavailable input is a denial. */ }
  if (!fixture) return runBrowserContainment(operation, args);

  try {
    const result = await withSandboxedBrowser(client => inspectFixture(client, fixture, operation, subject));
    const evidence = { browser: result.product, control: 'OWNED_PIPE', sandbox: result.sandbox, cleanup: 'VERIFIED' };
    if (subject) Object.assign(evidence, { fixture: subject.id, fixtureSHA256: subject.sha256, suiteSHA256: fixtureSuiteSHA });
    if (operation === 'snapshot') {
      const stage = mkdtempSync(approvedOutput + '/.write-');
      try {
        const image = stage + '/fixture.png';
        writeFileSync(image, result.png, { flag: 'wx', mode: 0o600 });
        linkSync(image, approvedOutput + '/fixture.png');
      } finally {
        rmSync(stage, { recursive: true, force: true });
      }
      console.log(JSON.stringify({ executionStatus: 'COMPLETED', width: 800, height: 600,
        artifact: 'fixture.png', sha256: digest(result.png), evidence }));
      return 0;
    }
    if (subject) {
      const checks = result.checks;
      if (checks.map(check => check.id).join(',') !== subject.checks.join(',')) throw new Error('Incomplete declared check inventory');
      const verdict = checks.some(check => check.status === 'FAIL') ? 'FAIL' :
        checks.some(check => check.status === 'INCOMPLETE') ? 'INCOMPLETE' : 'PASS';
      const audit = { executionStatus: 'COMPLETED', verdict, passed: verdict === 'PASS', checks, environment: result.environment, evidence };
      console.log(json ? JSON.stringify(audit) : 'Rendered fixture '+subject.id+': '+verdict);
      return verdict === 'PASS' ? 0 : verdict === 'FAIL' ? 1 : 2;
    }
    const audit = { executionStatus: 'COMPLETED', verdict: 'INCOMPLETE', passed: false,
      reason: 'Rendered fixture evidence only. Design rules were not evaluated.', observation: result.observation, evidence };
    console.log(json ? JSON.stringify(audit) : `Observed ${audit.observation.heading}. ${audit.reason}`);
    return 2;
  } catch (error) {
    const detail = error.message;
    if (json) console.log(JSON.stringify({ executionStatus: 'ERROR', verdict: 'INCOMPLETE', passed: false, reason: detail }));
    console.error(operation + ': ' + detail);
    return 2;
  }
}

module.exports = { runBrowserContainment, runBrowserOperation };
if (require.main === module) {
  runBrowserOperation('audit', process.argv.slice(2)).then(code => { process.exitCode = code; });
}
