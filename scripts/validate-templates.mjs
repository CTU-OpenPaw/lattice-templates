/**
 * @file LatticeDX — Community Templates & Blueprints Validator
 * @author CTU-OpenPaw
 * @copyright (C) 2026 CTU-OpenPaw
 * @license Apache-2.0
 * @see https://github.com/CTU-OpenPaw/lattice-templates
 * SPDX-License-Identifier: Apache-2.0
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EXPECTED_PLATFORM_VERSION = '0.4.2';

const REQUIRED_GOVERNANCE_FILES = [
  'LICENSE',
  'NOTICE',
  'COPYRIGHT.txt',
  'CODE_OF_CONDUCT.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'README.md',
  'README.en.md',
  '.gitignore',
];

const REQUIRED_CATEGORIES = [
  'latticeflow-blueprints',
  'n8n-workflows',
  'dmn-tables',
  'business-packs',
  'public-forms',
  'solution-bundles',
];

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const UNSAFE_CODE_KEY_RE = /^(?:jsCode|script|customScript|customCode|evalCode|runJs|renderScript|dangerouslySetInnerHTML|innerHTML|outerHTML|srcdoc|jsSettings|scriptSettings)$/i;

const UNSAFE_XSS_VALUE_RE = /(?:<\s*\/?\s*(?:script|iframe|object|embed|svg)\b|\bjavascript\s*:|\bvbscript\s*:|\bdata\s*:\s*text\/html|\bon(?:error|load|click|dblclick|auxclick|mouseover|mouseenter|mouseleave|mouseout|mousedown|mouseup|pointerenter|pointerover|pointerdown|focus|focusin|blur|submit|reset|toggle|input|change|keydown|keyup|keypress|animationstart|animationend|transitionend|wheel|scroll|drag|drop|copy|paste|contextmenu)\s*=)/i;

const CREDENTIAL_SECRET_KEY_RE = /^(?:apiKey|api_key|token|accessToken|refreshToken|password|secret|privateKey|private_key|encryptedSecretsJson)$/i;

// Construct restricted-token patterns dynamically so the validator never self-matches.
const VERSION_LOCK_RE = new RegExp(
  [
    '(?:(?:^|[^0-9.])', ['1', '0', '0'].join('\\.'), '(?:[^0-9.]|$))',
    '|\\b', ['v1', '0'].join('\\.'), '\\b',
    '|\\b', ['V', '100'].join(''), '\\b',
  ].join(''),
  'gi',
);

const NON_OSI_RE = new RegExp(
  [
    ['BSL', '1\\.1'].join('-?'),
    ['Things', 'Board'].join(''),
    ['EM', 'QX'].join(''),
  ].join('|'),
  'gi',
);

const SECRET_PATTERNS = [
  { label: 'openai-style-key', re: new RegExp(['sk', '-[A-Za-z0-9]{16,}'].join(''), 'g') },
  { label: 'github-classic-pat', re: new RegExp(['ghp', '_[A-Za-z0-9]{20,}'].join(''), 'g') },
  { label: 'github-fine-pat', re: new RegExp(['github_pat', '_[A-Za-z0-9_]{20,}'].join(''), 'g') },
  { label: 'latticedx-pat', re: new RegExp(['ldx_pat', '_[A-Za-z0-9]{16,}'].join(''), 'g') },
  { label: 'webhook-secret', re: new RegExp(['whsec', '_[A-Za-z0-9+/=_-]{16,}'].join(''), 'g') },
  { label: 'aws-access-key', re: new RegExp(['AKIA', '[0-9A-Z]{16}'].join(''), 'g') },
  {
    label: 'pem-private-key',
    re: new RegExp(['-----BEGIN [A-Z ]*PRIVATE', ' KEY-----'].join(''), 'g'),
  },
];

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const SAFE_EMAIL_DOMAIN_RE = /\.(?:example\.com|example\.org|example\.net|example|local)$/i;

const DMN_HIT_POLICIES = new Set(['FIRST', 'UNIQUE', 'COLLECT', 'PRIORITY']);
const DMN_TABLE_KEY_RE = /^[a-zA-Z0-9_-]{2,80}$/;
const DMN_ALLOWED_OPERATORS = new Set([
  'eq', '==', '===',
  'neq', '!=', '!==',
  'gt', '>',
  'gte', '>=',
  'lt', '<',
  'lte', '<=',
  'between',
  'in',
  'not_in',
  'contains',
  'any', '*',
]);

const FORM_SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/;
const FORM_FIELD_NAME_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/;
const FORM_HONEYPOT_RE = /^[a-zA-Z_][a-zA-Z0-9_]{1,63}$/;
const FORM_CUSTOM_COLLECTION_RE = /^latticeCustom[A-Z][A-Za-z0-9]{1,40}$/;
const FORM_RESERVED_SLUGS = new Set([
  'admin', 'api', 'signin', 'signup', 'mobile', 'track', 'form', 'v', 'p',
  'static', 'storage', 'files', 'lattice', 'health', 'settings',
]);
const FORM_ALLOWLIST_COLLECTIONS = new Set([
  'latticeRequests',
  'latticeOrders',
  'latticeServiceTickets',
  'latticeParaDocuments',
  'latticeIncidentCases',
  'latticeLocations',
  'latticeAssets',
  'latticeAgentProposals',
]);
const FORM_BLOCKED_TARGET_FIELDS = new Set([
  'id', 'organizationId', 'createdAt', 'updatedAt', 'createdById', 'updatedById',
  'status', 'version', 'amendedFromId', 'amendmentNo', 'requesterId', 'assigneeId',
  'submittedBy', 'cancelledBy', 'cancelReason', 'cancelledAt', 'submittedAt',
  'userId', 'identitySubject', 'password', 'secret', 'token', 'apiKey',
  'privateKey', 'accessTokenHash', 'statusTokenHash',
  '__proto__', 'constructor', 'prototype',
]);
const FORM_SENSITIVE_FIELD_RE = /password|secret|token|apikey|api_key|privatekey|private_key|hash|salt/i;
const FORM_ALLOWED_FIELD_TYPES = new Set([
  'string', 'text', 'number', 'integer', 'boolean', 'date', 'email', 'select', 'file',
]);

const BUNDLE_FORBIDDEN_ROLES = new Set(['root', 'admin', 'ldx_admin']);
const BUNDLE_SAFE_ROLE_RE = /^ldx_[a-z0-9_]{2,48}$/;
const BUNDLE_SAFE_PORTAL_UID_RE = /^ldx-portal-[a-z0-9-]+$/;
const BUNDLE_SAFE_ROUTE_PATH_RE = /^\/p\/[a-z0-9-]+$/;

function isPlainObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function toRel(absPath) {
  return path.relative(REPO_ROOT, absPath).replace(/\\/g, '/');
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out.sort();
}

function scanPrototypePollution(value, pathStr, errors, depth = 0) {
  if (value === null || value === undefined || typeof value !== 'object') return;
  if (depth > 32) {
    errors.push(`${pathStr}: maximum nesting depth exceeded`);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanPrototypePollution(value[i], `${pathStr}[${i}]`, errors, depth + 1);
    }
    return;
  }
  for (const key of Object.getOwnPropertyNames(value)) {
    if (FORBIDDEN_PROTO_KEYS.has(key)) {
      errors.push(`${pathStr}: forbidden prototype key "${key}"`);
      continue;
    }
    scanPrototypePollution(value[key], `${pathStr}.${key}`, errors, depth + 1);
  }
}

function scanUnsafeCodeOrXss(value, pathStr, errors, depth = 0) {
  if (value === null || value === undefined) return;
  if (typeof value === 'string') {
    if (UNSAFE_XSS_VALUE_RE.test(value)) {
      errors.push(`${pathStr}: unsafe script or XSS payload detected`);
    }
    return;
  }
  if (typeof value !== 'object') return;
  if (depth > 30) {
    errors.push(`${pathStr}: maximum XSS scan depth exceeded`);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanUnsafeCodeOrXss(value[i], `${pathStr}[${i}]`, errors, depth + 1);
    }
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    if (UNSAFE_CODE_KEY_RE.test(key)) {
      errors.push(`${pathStr}: forbidden custom code key "${key}"`);
      continue;
    }
    scanUnsafeCodeOrXss(child, `${pathStr}.${key}`, errors, depth + 1);
  }
}

function scanJsonEmails(value, rel, errors, depth = 0) {
  if (value === null || value === undefined || depth > 32) return;
  if (typeof value === 'string') {
    const matches = value.match(EMAIL_RE) || [];
    for (const email of matches) {
      if (!SAFE_EMAIL_DOMAIN_RE.test(email)) {
        errors.push(`${rel}: non-example email address detected (${email})`);
      }
    }
    return;
  }
  if (typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) scanJsonEmails(item, rel, errors, depth + 1);
    return;
  }
  for (const child of Object.values(value)) {
    scanJsonEmails(child, rel, errors, depth + 1);
  }
}

function validateLatticeflowBlueprint(doc, rel, errors) {
  if (!isPlainObject(doc)) {
    errors.push(`${rel}: blueprint must be a JSON object`);
    return;
  }
  scanPrototypePollution(doc, rel, errors);
  scanUnsafeCodeOrXss(doc, rel, errors);

  const key = typeof doc.key === 'string' ? doc.key.trim() : typeof doc.ruleKey === 'string' ? doc.ruleKey.trim() : '';
  if (!key) {
    errors.push(`${rel}: missing non-empty blueprint key`);
  }

  const graph = isPlainObject(doc.graphJson) ? doc.graphJson : doc;
  const schemaVersion = graph.schemaVersion ?? doc.schemaVersion;
  if (schemaVersion !== undefined && schemaVersion !== 2) {
    errors.push(`${rel}: LatticeFlow blueprint schemaVersion must be 2`);
  }

  if (!Array.isArray(graph.nodes) || graph.nodes.length === 0) {
    errors.push(`${rel}: blueprint must include non-empty nodes array`);
    return;
  }
  if (!Array.isArray(graph.edges) || graph.edges.length === 0) {
    errors.push(`${rel}: blueprint must include non-empty edges array`);
    return;
  }

  const nodeIds = new Set();
  for (let i = 0; i < graph.nodes.length; i += 1) {
    const node = graph.nodes[i];
    if (!isPlainObject(node)) {
      errors.push(`${rel}: nodes[${i}] must be an object`);
      continue;
    }
    const id = typeof node.id === 'string' ? node.id.trim() : '';
    const type = typeof node.type === 'string' ? node.type.trim() : '';
    if (!id) {
      errors.push(`${rel}: nodes[${i}] missing non-empty id`);
    } else if (nodeIds.has(id)) {
      errors.push(`${rel}: duplicate node id "${id}"`);
    } else {
      nodeIds.add(id);
    }
    if (!type) {
      errors.push(`${rel}: node "${id || i}" missing non-empty type`);
    }
  }

  for (let i = 0; i < graph.edges.length; i += 1) {
    const edge = graph.edges[i];
    if (!isPlainObject(edge)) {
      errors.push(`${rel}: edges[${i}] must be an object`);
      continue;
    }
    const src = String(edge.source ?? edge.from ?? '').trim();
    const tgt = String(edge.target ?? edge.to ?? '').trim();
    if (!src || !nodeIds.has(src)) {
      errors.push(`${rel}: edges[${i}] source "${src}" does not reference an existing node`);
    }
    if (!tgt || !nodeIds.has(tgt)) {
      errors.push(`${rel}: edges[${i}] target "${tgt}" does not reference an existing node`);
    }
  }
}

function validateN8nWorkflow(doc, rel, errors) {
  if (Array.isArray(doc) || !isPlainObject(doc)) {
    errors.push(`${rel}: n8n workflow must be a single top-level JSON object (arrays are rejected by dxosN8n:createWorkflow)`);
    return;
  }
  scanPrototypePollution(doc, rel, errors);

  if (typeof doc.name !== 'string' || !doc.name.trim()) {
    errors.push(`${rel}: workflow must include non-empty name`);
  }
  if (doc.active !== false) {
    errors.push(`${rel}: workflow template must set active: false`);
  }
  if (!isPlainObject(doc.meta) || doc.meta.license !== 'Apache-2.0' || doc.meta.spdx !== 'SPDX-License-Identifier: Apache-2.0') {
    errors.push(`${rel}: workflow meta must include license: "Apache-2.0" and spdx: "SPDX-License-Identifier: Apache-2.0"`);
  }

  if (!Array.isArray(doc.nodes) || doc.nodes.length === 0) {
    errors.push(`${rel}: workflow must include non-empty nodes array`);
    return;
  }
  if (!isPlainObject(doc.connections)) {
    errors.push(`${rel}: workflow must include connections object`);
    return;
  }

  const nodeNames = new Set();
  for (let i = 0; i < doc.nodes.length; i += 1) {
    const node = doc.nodes[i];
    if (!isPlainObject(node)) {
      errors.push(`${rel}: nodes[${i}] must be an object`);
      continue;
    }
    const name = typeof node.name === 'string' ? node.name.trim() : '';
    const type = typeof node.type === 'string' ? node.type.trim() : '';
    if (!name) {
      errors.push(`${rel}: nodes[${i}] missing non-empty name`);
    } else if (nodeNames.has(name)) {
      errors.push(`${rel}: duplicate node name "${name}"`);
    } else {
      nodeNames.add(name);
    }
    if (!type) {
      errors.push(`${rel}: node "${name || i}" missing non-empty type`);
    }
    if (isPlainObject(node.credentials)) {
      for (const [credType, credVal] of Object.entries(node.credentials)) {
        if (credVal && typeof credVal === 'object' && credVal.id !== undefined) {
          errors.push(`${rel}: node "${node.name}" credential "${credType}" must not embed exported credential id`);
        }
        if (isPlainObject(credVal)) {
          for (const [k, v] of Object.entries(credVal)) {
            if (CREDENTIAL_SECRET_KEY_RE.test(k) && v !== undefined && v !== null && String(v).trim() !== '') {
              errors.push(`${rel}: node "${node.name}" credential "${credType}" must not embed secret field "${k}"`);
            }
          }
        }
      }
    }
  }

  for (const [sourceName, outputsByType] of Object.entries(doc.connections)) {
    if (!nodeNames.has(sourceName)) {
      errors.push(`${rel}: connection source "${sourceName}" does not match any node name`);
    }
    if (!isPlainObject(outputsByType)) continue;
    for (const branches of Object.values(outputsByType)) {
      if (!Array.isArray(branches)) continue;
      for (const branch of branches) {
        if (!Array.isArray(branch)) continue;
        for (const hop of branch) {
          if (isPlainObject(hop) && typeof hop.node === 'string' && !nodeNames.has(hop.node)) {
            errors.push(`${rel}: connection target "${hop.node}" from "${sourceName}" does not match any node name`);
          }
        }
      }
    }
  }
}

function validateDmnFile(doc, rel, errors) {
  if (!isPlainObject(doc)) {
    errors.push(`${rel}: DMN file must be a JSON object`);
    return;
  }
  scanPrototypePollution(doc, rel, errors);

  if (path.basename(rel) === 'sample-evaluations.json') {
    if (!Array.isArray(doc.evaluations) || doc.evaluations.length === 0) {
      errors.push(`${rel}: sample-evaluations.json must include non-empty evaluations array`);
      return;
    }
    for (let i = 0; i < doc.evaluations.length; i += 1) {
      const grp = doc.evaluations[i];
      if (!isPlainObject(grp) || typeof grp.file !== 'string' || !Array.isArray(grp.cases) || grp.cases.length === 0) {
        errors.push(`${rel}: evaluations[${i}] must specify file and non-empty cases array`);
      }
    }
    return;
  }

  if (typeof doc.tableKey !== 'string' || !DMN_TABLE_KEY_RE.test(doc.tableKey)) {
    errors.push(`${rel}: invalid or missing DMN tableKey`);
  }
  if (typeof doc.name !== 'string' || !doc.name.trim()) {
    errors.push(`${rel}: DMN table must include non-empty name`);
  }
  if (!DMN_HIT_POLICIES.has(doc.hitPolicy)) {
    errors.push(`${rel}: unsupported DMN hitPolicy "${String(doc.hitPolicy)}"`);
  }

  const inputs = doc.inputsJson ?? doc.inputs;
  const outputs = doc.outputsJson ?? doc.outputs;
  const rules = doc.rulesJson ?? doc.rules;
  if (!Array.isArray(inputs) || inputs.length === 0) {
    errors.push(`${rel}: DMN table must include non-empty inputsJson/inputs array`);
  }
  if (!Array.isArray(outputs) || outputs.length === 0) {
    errors.push(`${rel}: DMN table must include non-empty outputsJson/outputs array`);
  }
  if (!Array.isArray(rules) || rules.length === 0) {
    errors.push(`${rel}: DMN table must include non-empty rulesJson/rules array`);
    return;
  }

  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i];
    if (!isPlainObject(rule)) {
      errors.push(`${rel}: rule[${i}] must be an object`);
      continue;
    }
    const when = rule.when ?? rule.conditions;
    if (isPlainObject(when)) {
      for (const cond of Object.values(when)) {
        if (isPlainObject(cond)) {
          const op = cond.op ?? cond.operator;
          if (op !== undefined && !DMN_ALLOWED_OPERATORS.has(String(op))) {
            errors.push(`${rel}: rule[${i}] uses unsupported DMN operator "${String(op)}"`);
          }
        }
      }
    }
  }
}

function validateBusinessPackJson(doc, rel, errors) {
  if (!isPlainObject(doc)) {
    errors.push(`${rel}: business pack artifact must be a JSON object`);
    return;
  }
  scanPrototypePollution(doc, rel, errors);
  scanUnsafeCodeOrXss(doc, rel, errors);

  if (doc.version !== undefined && String(doc.version) !== EXPECTED_PLATFORM_VERSION) {
    errors.push(`${rel}: version must be "${EXPECTED_PLATFORM_VERSION}" (got "${String(doc.version)}")`);
  }

  const hasIdentifier = Boolean(
    doc.key
      || doc.packKey
      || doc.slug
      || doc.id
      || doc.name
      || doc.schemaVersion
      || doc.format
      || doc.definitions
      || doc.collections
      || doc.workflow,
  );
  if (!hasIdentifier) {
    errors.push(`${rel}: missing identifying metadata or manifest structure`);
  }
}

function validatePublicForm(doc, rel, errors) {
  if (!isPlainObject(doc)) {
    errors.push(`${rel}: public form must be a JSON object`);
    return;
  }
  scanPrototypePollution(doc, rel, errors);
  scanUnsafeCodeOrXss(doc, rel, errors);

  const slug = typeof doc.slug === 'string' ? doc.slug.trim().toLowerCase() : '';
  if (!FORM_SLUG_RE.test(slug) || FORM_RESERVED_SLUGS.has(slug)) {
    errors.push(`${rel}: invalid or reserved public form slug "${slug}"`);
  }
  if (typeof doc.title !== 'string' || !doc.title.trim() || doc.title.trim().length > 180) {
    errors.push(`${rel}: public form title must be 1..180 characters`);
  }
  const target = typeof doc.targetCollection === 'string' ? doc.targetCollection.trim() : '';
  if (!FORM_ALLOWLIST_COLLECTIONS.has(target) && !FORM_CUSTOM_COLLECTION_RE.test(target)) {
    errors.push(`${rel}: targetCollection "${target}" is not allowlisted for public forms`);
  }

  const fields = doc.allowedFieldsJson ?? doc.fields;
  if (!Array.isArray(fields) || fields.length === 0) {
    errors.push(`${rel}: public form must define non-empty allowedFieldsJson/fields array`);
  } else {
    for (let i = 0; i < fields.length; i += 1) {
      const f = fields[i];
      if (!isPlainObject(f)) {
        errors.push(`${rel}: fields[${i}] must be an object`);
        continue;
      }
      const fname = typeof f.name === 'string' ? f.name.trim() : '';
      if (!FORM_FIELD_NAME_RE.test(fname) || FORM_BLOCKED_TARGET_FIELDS.has(fname) || FORM_SENSITIVE_FIELD_RE.test(fname)) {
        errors.push(`${rel}: blocked or invalid field name "${fname}"`);
      }
      const ftype = typeof f.type === 'string' ? f.type.trim() : '';
      if (!FORM_ALLOWED_FIELD_TYPES.has(ftype)) {
        errors.push(`${rel}: unsupported field type "${ftype}" on "${fname}"`);
      }
    }
  }

  if (doc.honeypotField !== undefined && !FORM_HONEYPOT_RE.test(String(doc.honeypotField))) {
    errors.push(`${rel}: invalid honeypotField "${String(doc.honeypotField)}"`);
  }
  const rl = Number(doc.rateLimitPerMinute ?? doc.rateLimitPerMin);
  if (!Number.isFinite(rl) || rl < 1 || rl > 300) {
    errors.push(`${rel}: rateLimitPerMinute/rateLimitPerMin must be between 1 and 300`);
  }
}

function validateSolutionBundleV3(doc, rel, errors) {
  if (!isPlainObject(doc)) {
    errors.push(`${rel}: solution bundle must be a JSON object`);
    return;
  }
  scanPrototypePollution(doc, rel, errors);

  if (!isPlainObject(doc.metadata)) {
    errors.push(`${rel}: missing metadata object`);
    return;
  }
  if (doc.metadata.schemaVersion !== 'latticedx.solution-bundle/v3') {
    errors.push(`${rel}: metadata.schemaVersion must be "latticedx.solution-bundle/v3"`);
  }
  if (doc.metadata.platformVersion !== EXPECTED_PLATFORM_VERSION) {
    errors.push(`${rel}: metadata.platformVersion must be "${EXPECTED_PLATFORM_VERSION}"`);
  }

  const canonicalPayload = {
    roles: doc.roles,
    portals: doc.portals,
    workflows: doc.workflows,
    aiProfiles: doc.aiProfiles,
    customCollections: doc.customCollections,
    connectors: doc.connectors,
    routesAndBlocks: doc.routesAndBlocks,
    governance: doc.governance,
  };
  const expectedSha256 = createHash('sha256').update(JSON.stringify(canonicalPayload)).digest('hex');
  if (doc.metadata.contentSha256 !== expectedSha256) {
    errors.push(
      `${rel}: metadata.contentSha256 mismatch (expected ${expectedSha256}, got ${String(doc.metadata.contentSha256 || '(empty)')})`,
    );
  }

  if (Array.isArray(doc.roles)) {
    for (const r of doc.roles) {
      const rname = String(r?.name || '');
      if (BUNDLE_FORBIDDEN_ROLES.has(rname) || !BUNDLE_SAFE_ROLE_RE.test(rname)) {
        errors.push(`${rel}: forbidden or invalid role "${rname}"`);
      }
      if (r?.allowAll === true || r?.allowConfigure === true) {
        errors.push(`${rel}: privilege escalation flags allowAll/allowConfigure forbidden on role "${rname}"`);
      }
      if (Array.isArray(r?.snippets) && r.snippets.some((s) => String(s).includes('*'))) {
        errors.push(`${rel}: wildcard snippet forbidden on role "${rname}"`);
      }
      if (Array.isArray(r?.strategy?.actions) && r.strategy.actions.some((a) => String(a?.name ?? a).includes('*'))) {
        errors.push(`${rel}: wildcard strategy action forbidden on role "${rname}"`);
      }
    }
  }

  if (Array.isArray(doc.portals)) {
    for (const p of doc.portals) {
      const uid = String(p?.uid || '');
      if (!BUNDLE_SAFE_PORTAL_UID_RE.test(uid)) {
        errors.push(`${rel}: invalid portal uid "${uid}"`);
      }
      if (p?.authCheck === false) {
        errors.push(`${rel}: portal "${uid}" must not disable authCheck`);
      }
      if (p?.routePath !== undefined && !BUNDLE_SAFE_ROUTE_PATH_RE.test(String(p.routePath))) {
        errors.push(`${rel}: invalid portal routePath "${String(p.routePath)}"`);
      }
    }
  }

  if (Array.isArray(doc.customCollections)) {
    for (const c of doc.customCollections) {
      const cname = String(c?.name || '');
      if (!FORM_CUSTOM_COLLECTION_RE.test(cname)) {
        errors.push(`${rel}: invalid custom collection name "${cname}"`);
      }
    }
  }

  if (Array.isArray(doc.connectors)) {
    for (let i = 0; i < doc.connectors.length; i += 1) {
      const conn = doc.connectors[i];
      if (!isPlainObject(conn)) {
        errors.push(`${rel}: connectors[${i}] must be an object`);
        continue;
      }
      for (const [k, v] of Object.entries(conn)) {
        if (CREDENTIAL_SECRET_KEY_RE.test(k) && v !== undefined && v !== null && String(v).trim() !== '') {
          errors.push(`${rel}: connectors[${i}] must not embed secret field "${k}"`);
        }
      }
    }
  }

  if (doc.routesAndBlocks !== undefined && !isPlainObject(doc.routesAndBlocks)) {
    errors.push(`${rel}: routesAndBlocks must be an object`);
  }

  scanUnsafeCodeOrXss(doc, rel, errors);
}

function main() {
  const errors = [];
  const stats = {
    governanceFilesChecked: 0,
    spdxFilesChecked: 0,
    jsonFilesParsed: 0,
    scannedTextFiles: 0,
    categoryCounts: {},
  };

  for (const rel of REQUIRED_GOVERNANCE_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing required governance file: ${rel}`);
      continue;
    }
    const content = fs.readFileSync(abs, 'utf8');
    if (!content.trim()) {
      errors.push(`Governance file is empty: ${rel}`);
      continue;
    }
    if (rel === 'LICENSE' && (!content.includes('Apache License') || !content.includes('Version 2.0'))) {
      errors.push('LICENSE must contain full Apache License Version 2.0 text');
    }
    if (rel === 'NOTICE' && (!content.includes('CTU-OpenPaw') || !content.includes('Apache'))) {
      errors.push('NOTICE must contain CTU-OpenPaw Apache-2.0 attribution');
    }
    if (rel === 'COPYRIGHT.txt' && (!content.includes('CTU-OpenPaw') || !content.includes('Apache'))) {
      errors.push('COPYRIGHT.txt must contain CTU-OpenPaw Apache-2.0 copyright notice');
    }
    if (rel === 'CODE_OF_CONDUCT.md' && !content.includes('Contributor Covenant')) {
      errors.push('CODE_OF_CONDUCT.md must contain Contributor Covenant v2.1');
    }
    stats.governanceFilesChecked += 1;
  }

  const pkgPath = path.join(REPO_ROOT, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    errors.push('Missing package.json');
  } else {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (pkg.name !== '@ctu-openpaw/lattice-templates') {
        errors.push(`package.json name must be "@ctu-openpaw/lattice-templates" (got "${String(pkg.name)}")`);
      }
      if (pkg.version !== EXPECTED_PLATFORM_VERSION) {
        errors.push(`package.json version must be "${EXPECTED_PLATFORM_VERSION}" (got "${String(pkg.version)}")`);
      }
      if (pkg.license !== 'Apache-2.0') {
        errors.push(`package.json license must be "Apache-2.0" (got "${String(pkg.license)}")`);
      }
      const depCount = Object.keys(pkg.dependencies || {}).length + Object.keys(pkg.devDependencies || {}).length;
      if (depCount > 0) {
        errors.push(`package.json must have zero external dependencies (found ${depCount})`);
      }
    } catch (err) {
      errors.push(`package.json invalid JSON: ${err.message}`);
    }
  }

  for (const cat of REQUIRED_CATEGORIES) {
    const catDir = path.join(REPO_ROOT, cat);
    if (!fs.existsSync(catDir) || !fs.statSync(catDir).isDirectory()) {
      errors.push(`Missing required category directory: ${cat}/`);
      stats.categoryCounts[cat] = 0;
      continue;
    }
    for (const docName of ['README.md', 'README.en.md']) {
      const docPath = path.join(catDir, docName);
      if (!fs.existsSync(docPath) || !fs.readFileSync(docPath, 'utf8').trim()) {
        errors.push(`Missing or empty category documentation: ${cat}/${docName}`);
      }
    }
    const jsonFiles = walkFiles(catDir).filter((f) => f.endsWith('.json'));
    stats.categoryCounts[cat] = jsonFiles.length;
    if (jsonFiles.length === 0) {
      errors.push(`Category directory contains zero JSON templates: ${cat}/`);
    }
  }

  const allFiles = walkFiles(REPO_ROOT);
  for (const abs of allFiles) {
    const rel = toRel(abs);
    const ext = path.extname(abs).toLowerCase();

    if (ext === '.mjs' || ext === '.yml' || ext === '.yaml') {
      const head = fs.readFileSync(abs, 'utf8').split(/\r?\n/).slice(0, 20).join('\n');
      if (!head.includes('SPDX-License-Identifier: Apache-2.0') || !head.includes('CTU-OpenPaw')) {
        errors.push(`${rel}: missing CTU-OpenPaw Apache-2.0 SPDX header`);
      }
      stats.spdxFilesChecked += 1;
    }

    if (['.json', '.md', '.mjs', '.yml', '.yaml'].includes(ext)) {
      const raw = fs.readFileSync(abs, 'utf8');
      stats.scannedTextFiles += 1;

      const versionMatches = raw.match(VERSION_LOCK_RE);
      if (versionMatches) {
        errors.push(`${rel}: pre-major version lock violation (${versionMatches[0].trim()})`);
      }

      const nonOsiMatches = raw.match(NON_OSI_RE);
      if (nonOsiMatches) {
        errors.push(`${rel}: forbidden non-OSI / restricted reference (${nonOsiMatches[0]})`);
      }

      for (const { label, re } of SECRET_PATTERNS) {
        re.lastIndex = 0;
        if (re.test(raw)) {
          errors.push(`${rel}: secret pattern detected (${label})`);
        }
      }
    }

    if (ext === '.json') {
      let doc;
      try {
        doc = JSON.parse(fs.readFileSync(abs, 'utf8'));
        stats.jsonFilesParsed += 1;
      } catch (err) {
        errors.push(`${rel}: invalid JSON (${err.message})`);
        continue;
      }

      scanJsonEmails(doc, rel, errors);

      if (rel.startsWith('latticeflow-blueprints/')) {
        validateLatticeflowBlueprint(doc, rel, errors);
      } else if (rel.startsWith('n8n-workflows/')) {
        validateN8nWorkflow(doc, rel, errors);
      } else if (rel.startsWith('dmn-tables/')) {
        validateDmnFile(doc, rel, errors);
      } else if (rel.startsWith('business-packs/')) {
        validateBusinessPackJson(doc, rel, errors);
      } else if (rel.startsWith('public-forms/')) {
        validatePublicForm(doc, rel, errors);
      } else if (rel.startsWith('solution-bundles/')) {
        validateSolutionBundleV3(doc, rel, errors);
      }
    }
  }

  const output = {
    result: errors.length === 0 ? 'PASS' : 'FAIL',
    platformVersion: EXPECTED_PLATFORM_VERSION,
    stats,
    errorCount: errors.length,
    errors,
  };

  console.log(JSON.stringify(output, null, 2));
  process.exit(errors.length === 0 ? 0 : 1);
}

main();
