import { lookupPlace } from '../../lookup/index.mjs';

export const config = { path: '/mcp' };
const versions = ['2026-07-28','2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
const serverInfo = { name: 'aeo-inspector-places', version: '1.1.0' };
const capabilities = { tools: {} };
const instructions = 'Use only a public US place name and optional postal state code. The 2025 Census list cannot verify a business, service area, URL or availability.';
const inputAdvice = 'Provide one public US place name and an optional two-letter state code. Omit everything else.';
const source = 'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2025.html';
const tool = {
  name: 'lookup_us_place',
  title: 'Check a U.S. place name',
  description: 'Compare one US city or place name with the 2025 Census Places Gazetteer. Optionally check a state, DC or PR. Returns official names, place GEOIDs and same-name jurisdictions. Never include an address, business name, client answer, link or personal information.',
  inputSchema: {
    type: 'object', additionalProperties: false, required: ['place'],
    properties: {
      place: { type: 'string', minLength: 1, maxLength: 80, description: 'One public city or Census place name, without the state.' },
      state: { type: 'string', pattern: '^[A-Za-z]{2}$', description: 'Optional two-letter postal abbreviation. Omit to compare all states.' }
    }
  },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
};
const origins = new Set(['https://chatgpt.com','https://platform.openai.com','https://chat.openai.com','https://aeo-inspector-places.netlify.app']);
const plain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const fail = text => ({ isError: true, content: [{ type: 'text', text }] });

function checkPlace(args) {
  if (!plain(args) || Object.keys(args).some(k => !['place','state'].includes(k)) ||
      (Object.hasOwn(args, 'state') && typeof args.state !== 'string')) return fail(inputAdvice);
  let result;
  try { result = lookupPlace(args.place, args.state); } catch { return fail(inputAdvice); }
  const data = { ...result, year: 2025, source, limits: instructions };
  return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data };
}

export default async function places(request) {
  const origin = request.headers.get('origin');
  if (origin && !origins.has(origin)) return new Response(null, {status:403});
  if (request.method !== 'POST') return new Response(null, {status:405,headers:{Allow:'POST'}});
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    return new Response(null, {status:415});
  if (Number(request.headers.get('content-length')) > 32768) return new Response(null, {status:413});
  const raw = await request.text();
  if (raw.length > 32768) return new Response(null, {status:413});
  let id = null;
  const respond = body => Response.json({ jsonrpc:'2.0', id, ...body }, {headers:{'Cache-Control':'no-store'}});
  const error = (code,message,data) => respond({error:{code,message,data}});
  let rpc;
  try { rpc = JSON.parse(raw); } catch { return error(-32700,'Parse error'); }
  if (!plain(rpc) || rpc.jsonrpc !== '2.0' || typeof rpc.method !== 'string') return error(-32600,'Invalid request');
  if (!Object.hasOwn(rpc,'id')) return new Response(null,{ status:202 });
  if (typeof rpc.id !== 'string' && !Number.isInteger(rpc.id)) return error(-32600,'Invalid request');
  id = rpc.id;
  const params = rpc.params ?? {};
  if (!plain(params)) return error(-32602,'Invalid parameters');
  const requested = params._meta?.['io.modelcontextprotocol/protocolVersion'] ?? request.headers.get('mcp-protocol-version');
  if (requested && !versions.includes(requested) && rpc.method !== 'initialize')
    return error(-32022,'Unsupported protocol version',{supported:versions,requested});
  switch (rpc.method) {
    case 'server/discover':
      return respond({result:{supportedVersions:versions,capabilities,instructions,_meta:{'io.modelcontextprotocol/serverInfo':serverInfo}}});
    case 'initialize': {
      const protocolVersion = versions.slice(1).includes(params.protocolVersion) ? params.protocolVersion : '2025-11-25';
      return respond({result:{protocolVersion,serverInfo,capabilities,instructions}});
    }
    case 'ping': return respond({result:{}});
    case 'tools/list': return respond({result:{tools:[tool]}});
    case 'tools/call':
      if (params.name !== tool.name) return error(-32602,'Unknown tool');
      return respond({result:checkPlace(params.arguments)});
    default: return error(-32601,'Method not found');
  }
}
