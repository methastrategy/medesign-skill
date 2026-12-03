#!/usr/bin/env node
'use strict';

const { runBrowserOperation } = require('./browser-audit.js');
runBrowserOperation('snapshot', process.argv.slice(2)).then(code => { process.exitCode = code; });
