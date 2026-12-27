#!/usr/bin/env node
'use strict';

/**
 * policy-system-alignment — cross-platform installer for the OpenCode agent + skill.
 *
 *   npx policy-system-alignment                install for the current user (global)
 *   npx policy-system-alignment --project      install into ./.opencode (team repo)
 *   npx policy-system-alignment --uninstall    remove the agent + skill
 *   npx policy-system-alignment --help
 *
 * Uses Node built-ins only (fs, os, path) — works on macOS, Linux and Windows.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const AGENT_ID = 'policy-system-alignment';
const SKILL_ID = 'policy-system-alignment';
const ROOT = path.join(__dirname, '..');
const SRC_AGENT = path.join(ROOT, 'agents', AGENT_ID + '.md');
const SRC_SKILL = path.join(ROOT, 'skills', SKILL_ID);

function version() {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
  } catch {
    return 'unknown';
  }
}

function help() {
  console.log(`
policy-system-alignment ${version()} — OpenCode agent + skill installer

Installs the "Policy <-> System Alignment" agent and its companion skill
(SKILL.md, templates, reference anchors) into OpenCode.

Usage
  npx policy-system-alignment [options]

Options
  --global            Install for the current user (default)
                      -> <config>/opencode/agents + <config>/opencode/skills
                      (config = $XDG_CONFIG_HOME or ~/.config)
  --project, -p       Install into ./.opencode of the current directory
                      (commit it to a repo so the whole team gets it)
  --dir <path>        Install into <path> (treated as the .opencode folder)
  --uninstall, -u     Remove the agent and skill from the target location
  --dry-run           Show what would be copied/removed, change nothing
  --help, -h          Show this help
  --version, -v       Show the package version

After install: open OpenCode and select the agent "policy-system-alignment"
(or tell any agent to use it). Run /reload in OpenCode if it is not listed yet.

Requirements: OpenCode v2; MCP servers ARL-Source + ARL-MCP connected
(G-Mail / G-Drive optional — used only for the email signature, Drive links and sending).
`.trim());
}

function parseArgs(argv) {
  const out = { project: false, uninstall: false, dryRun: false, dir: null, help: false, version: false, unknown: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--project' || a === '-p') out.project = true;
    else if (a === '--global') out.project = false;
    else if (a === '--uninstall' || a === '-u') out.uninstall = true;
    else if (a === '--dry-run') out.dryRun = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--version' || a === '-v') out.version = true;
    else if (a === '--dir') { out.dir = argv[++i]; if (!out.dir) throw new Error('--dir needs a path'); }
    else out.unknown.push(a);
  }
  return out;
}

function globalConfigDir() {
  if (process.env.OPENCODE_CONFIG_DIR) return process.env.OPENCODE_CONFIG_DIR;
  const xdg = process.env.XDG_CONFIG_HOME;
  return xdg ? path.join(xdg, 'opencode') : path.join(os.homedir(), '.config', 'opencode');
}

function copyDir(src, dest, dryRun) {
  if (!dryRun) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const e of entries) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(s, d, dryRun);
    else if (!dryRun) fs.copyFileSync(s, d);
  }
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error('Error: ' + e.message);
    process.exitCode = 1;
    return;
  }
  if (opts.help) { help(); return; }
  if (opts.version) { console.log(version()); return; }
  if (opts.unknown.length) {
    console.error('Unknown option(s): ' + opts.unknown.join(' ') + '\nRun with --help for usage.');
    process.exitCode = 1;
    return;
  }

  const base = opts.dir
    ? path.resolve(opts.dir)
    : opts.project
      ? path.join(process.cwd(), '.opencode')
      : globalConfigDir();

  const agentDest = path.join(base, 'agents', AGENT_ID + '.md');
  const skillDest = path.join(base, 'skills', SKILL_ID);
  const scopeLabel = opts.dir ? base : opts.project ? 'project (' + base + ')' : 'global (' + base + ')';

  if (!fs.existsSync(SRC_AGENT) || !fs.existsSync(SRC_SKILL)) {
    console.error('Package content is missing (agents/ or skills/ not found next to bin/). Reinstall the package.');
    process.exitCode = 1;
    return;
  }

  if (opts.uninstall) {
    if (opts.dryRun) {
      console.log('[dry-run] would remove:\n  ' + agentDest + '\n  ' + skillDest);
      return;
    }
    fs.rmSync(agentDest, { force: true });
    fs.rmSync(skillDest, { recursive: true, force: true });
    console.log('Uninstalled policy-system-alignment from ' + scopeLabel + '\n  removed ' + agentDest + '\n  removed ' + skillDest);
    console.log('Run /reload in OpenCode to refresh.');
    return;
  }

  if (opts.dryRun) {
    console.log('[dry-run] would install into ' + scopeLabel + ':\n  ' + agentDest + '\n  ' + skillDest);
    return;
  }

  fs.mkdirSync(path.dirname(agentDest), { recursive: true });
  fs.mkdirSync(path.dirname(skillDest), { recursive: true });
  fs.copyFileSync(SRC_AGENT, agentDest);
  fs.rmSync(skillDest, { recursive: true, force: true });
  copyDir(SRC_SKILL, skillDest, false);

  console.log('Installed policy-system-alignment for ' + scopeLabel);
  console.log('  ' + agentDest);
  console.log('  ' + skillDest);
  console.log('');
  console.log('Next step: open OpenCode, choose the agent "policy-system-alignment"');
  console.log('(or tell any agent: "use the policy-system-alignment agent").');
  console.log('If it is not listed yet, run /reload in OpenCode.');
  console.log('');
  console.log('Prerequisites: MCP servers ARL-Source + ARL-MCP connected;');
  console.log('G-Mail / G-Drive optional (email signature, Drive links, sending).');
}

main();
