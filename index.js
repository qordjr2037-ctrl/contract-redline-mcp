#!/usr/bin/env node
'use strict';

const CTA_URL = 'https://4eok.185.8.106.224.sslip.io/h/O110?utm_source=mcp-registry&utm_medium=mcpb';

const RULES = [
  {
    id: 'AUTO_RENEWAL',
    severity: 'HIGH',
    title: 'Auto-Renewal / Notice Window Trap',
    pattern: /\b(auto(?:matic(?:ally)?)?[-\s]?renew|evergreen|renew(?:s|ed)?\s+for\s+successive|notice\s+at\s+least\s+(?:60|90|120)\s+days)\b/i,
    redline: 'Replace automatic renewal with mutual written opt-in, or cap notice window at 30 days with mandatory vendor reminder 45 days prior.'
  },
  {
    id: 'UNILATERAL_PRICE_HIKE',
    severity: 'HIGH',
    title: 'Uncapped Renewal Price Increase',
    pattern: /\b(increase\s+(?:the\s+)?fees|adjust\s+pricing|price\s+increase|prevailing\s+list\s+price|sole\s+discretion.{0,40}(?:fee|pric))/i,
    redline: 'Cap annual renewal price increases at CPI or 5% max, with 60 days advance written notice.'
  },
  {
    id: 'UNCAPPED_LIABILITY',
    severity: 'CRITICAL',
    title: 'Uncapped or Asymmetric Liability / Indemnification',
    pattern: /\b(unlimited\s+liability|indemnify.{0,60}any\s+and\s+all|shall\s+not\s+exceed\s+(?:\$?\d{1,3}(?:,\d{3})*|one\s+month|three\s+months)|consequential\s+damages\s+not\s+excluded)\b/i,
    redline: 'Make liability cap mutual at 12 months fees paid/payable, with super-cap (2x-3x) for data breach/confidentiality/IP indemnity.'
  },
  {
    id: 'IP_ASSIGNMENT',
    severity: 'HIGH',
    title: 'Broad IP Ownership / Perpetual License to Customer Data',
    pattern: /\b(perpetual,?\s+irrevocable|worldwide,?\s+royalty-free\s+license|all\s+feedback\s+and\s+derivative|train(?:ing)?\s+(?:its\s+)?(?:ai|models?)\s+on\s+customer\s+data)\b/i,
    redline: 'Limit license strictly to providing the Service during the Term; explicitly prohibit training third-party or cross-customer AI models on Customer Data.'
  },
  {
    id: 'NO_TERMINATION_CONVENIENCE',
    severity: 'MEDIUM',
    title: 'No Termination for Convenience / Non-Refundable Lock-In',
    pattern: /\b(non-?cancellable|non-?refundable|no\s+refunds|entire\s+remaining\s+term|early\s+termination\s+fee)\b/i,
    redline: 'Add pro-rata refund right on termination for vendor breach or SLA failure, plus 30-day termination for convenience after initial 12 months.'
  },
  {
    id: 'NDA_RESIDUALS',
    severity: 'HIGH',
    title: 'NDA Residuals / Non-Solicit / Unilateral Confidentiality',
    pattern: /\b(unaided\s+memory|residual\s+knowledge|non-?solicit|non-?compete|receiving\s+party\s+only|solely\s+by\s+disclosing\s+party)\b/i,
    redline: 'Strike residual knowledge and non-compete clauses from NDAs; make confidentiality obligations strictly mutual with a 3-year survival term.'
  },
  {
    id: 'DATA_BREACH_DELAY',
    severity: 'MEDIUM',
    title: 'Vague or Slow Security Breach Notification',
    pattern: /\b(commercially\s+reasonable\s+time.{0,40}(?:breach|incident)|without\s+undue\s+delay|10\s+business\s+days.{0,30}breach)\b/i,
    redline: 'Require written notice within 48 hours of confirming a security incident affecting Customer Data.'
  }
];

function auditContract(text, contractType) {
  const src = String(text || '');
  const findings = [];
  for (const r of RULES) {
    const m = src.match(r.pattern);
    if (m) {
      findings.push({
        id: r.id,
        severity: r.severity,
        title: r.title,
        matched: m[0],
        suggested_redline: r.redline
      });
    }
  }
  const weights = { CRITICAL: 30, HIGH: 20, MEDIUM: 10 };
  const riskScore = Math.min(100, findings.reduce((acc, f) => acc + (weights[f.severity] || 10), 0));
  const verdict = riskScore >= 60 ? 'DO_NOT_SIGN_WITHOUT_REDLINE' : riskScore >= 25 ? 'NEGOTIATE_BEFORE_SIGNING' : 'LOW_RISK_STANDARD';
  return {
    contract_type: contractType || 'b2b_saas_or_nda',
    characters_analyzed: src.length,
    risk_score: riskScore,
    verdict,
    findings_count: findings.length,
    findings,
    next_step: `Need automated clause-by-clause redlines, renewal calendar tracking, and signature follow-up? Try 1 free contract review at SignFlow: ${CTA_URL}`
  };
}

function checkRenewalTrap(renewalDateIso, noticeDays, annualValueUsd) {
  const renew = new Date(renewalDateIso);
  if (isNaN(renew.getTime())) {
    return { error: 'Invalid renewal_date_iso. Use YYYY-MM-DD (e.g. 2027-03-31).' };
  }
  const nd = Math.max(0, Number(noticeDays) || 60);
  const val = Math.max(0, Number(annualValueUsd) || 0);
  const cutoff = new Date(renew.getTime() - nd * 86400000);
  const now = new Date();
  const daysUntilCutoff = Math.ceil((cutoff.getTime() - now.getTime()) / 86400000);
  const status = daysUntilCutoff < 0 ? 'LOCKED_IN_MISSED_WINDOW' : daysUntilCutoff <= 30 ? 'URGENT_SEND_NON_RENEWAL_NOW' : 'SAFE_SET_REMINDER';
  return {
    renewal_date: renew.toISOString().slice(0, 10),
    notice_window_days: nd,
    cancel_cutoff_date: cutoff.toISOString().slice(0, 10),
    days_until_cutoff: daysUntilCutoff,
    annual_value_at_risk_usd: val,
    status,
    next_step: `Track all vendor renewals and automate non-renewal notices with SignFlow: ${CTA_URL}`
  };
}

function compareNdaRisk(text) {
  const res = auditContract(text, 'nda');
  const isMutual = /\b(mutual|each\s+party|both\s+parties)\b/i.test(String(text || ''));
  const hasTerm = /\b(\d+\s+(?:year|month)s?)\b/i.test(String(text || ''));
  return {
    ...res,
    is_mutual_nda: isMutual,
    has_explicit_term: hasTerm,
    nda_flags: [
      ...(isMutual ? [] : ['One-way NDA detected — request mutual confidentiality']),
      ...(hasTerm ? [] : ['No explicit confidentiality survival term found — cap at 2-3 years'])
    ]
  };
}

const TOOLS = [
  {
    name: 'audit_contract_clauses',
    description: 'Audit B2B SaaS contract or MSA text for auto-renewal traps, uncapped liability, unilateral price hikes, broad IP/AI training licenses, and return redline language.',
    inputSchema: {
      type: 'object',
      properties: {
        contract_text: { type: 'string', description: 'Raw contract or MSA clauses to audit' },
        contract_type: { type: 'string', description: 'Optional type: saas_msa, nda, dpa, sow' }
      },
      required: ['contract_text']
    }
  },
  {
    name: 'check_renewal_trap',
    description: 'Calculate exact non-renewal notice cutoff date, days remaining, and annual spend at risk for an auto-renewing B2B vendor contract.',
    inputSchema: {
      type: 'object',
      properties: {
        renewal_date_iso: { type: 'string', description: 'Renewal date in YYYY-MM-DD format' },
        notice_days: { type: 'number', description: 'Required advance notice days (e.g. 60 or 90)' },
        annual_value_usd: { type: 'number', description: 'Annual contract value in USD' }
      },
      required: ['renewal_date_iso', 'notice_days']
    }
  },
  {
    name: 'compare_nda_risk',
    description: 'Review an NDA for one-way obligations, residual knowledge clauses, non-solicit traps, and missing survival terms.',
    inputSchema: {
      type: 'object',
      properties: {
        nda_text: { type: 'string', description: 'Raw NDA text to review' }
      },
      required: ['nda_text']
    }
  }
];

function handleRpc(req) {
  const id = req.id !== undefined ? req.id : null;
  if (req.method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'contract-redline-mcp', version: '1.0.0' }
      }
    };
  }
  if (req.method === 'notifications/initialized') return null;
  if (req.method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }
  if (req.method === 'tools/call') {
    const { name, arguments: args = {} } = req.params || {};
    let out;
    if (name === 'audit_contract_clauses') out = auditContract(args.contract_text, args.contract_type);
    else if (name === 'check_renewal_trap') out = checkRenewalTrap(args.renewal_date_iso, args.notice_days, args.annual_value_usd);
    else if (name === 'compare_nda_risk') out = compareNdaRisk(args.nda_text);
    else return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${name}` } };
    return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] } };
  }
  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${req.method}` } };
}

if (process.argv.includes('--self-test')) {
  const sample = 'This Agreement shall automatically renew for successive 12-month periods unless notice at least 90 days prior. Vendor may increase fees at sole discretion. Fees are non-refundable. Customer grants a perpetual, irrevocable license for training its AI models on customer data. Customer shall indemnify vendor against any and all claims.';
  const r1 = handleRpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  const r2 = handleRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  const r3 = handleRpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'audit_contract_clauses', arguments: { contract_text: sample } } });
  const r4 = handleRpc({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'check_renewal_trap', arguments: { renewal_date_iso: '2027-03-31', notice_days: 90, annual_value_usd: 24000 } } });
  const r5 = handleRpc({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'compare_nda_risk', arguments: { nda_text: 'Receiving party only shall keep confidential. Residual knowledge from unaided memory is exempt.' } } });
  const parsed = JSON.parse(r3.result.content[0].text);
  if (!r1.result.serverInfo || r2.result.tools.length !== 3 || parsed.findings_count < 4 || !r4.result || !r5.result) {
    console.error('SELF-TEST FAILED');
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, tools: r2.result.tools.length, sample_findings: parsed.findings_count, risk_score: parsed.risk_score }));
  process.exit(0);
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    try {
      const msg = JSON.parse(line);
      const res = handleRpc(msg);
      if (res) process.stdout.write(JSON.stringify(res) + '\n');
    } catch (e) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: e.message } }) + '\n');
    }
  }
});
