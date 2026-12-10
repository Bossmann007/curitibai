/**
 * MCP Apps card for weather_forecast (extension io.modelcontextprotocol/ui, spec 2026-01-26). A host that supports MCP
 * Apps reads this one fixed resource and renders it in a sandboxed iframe; other hosts only see the tool's text output,
 * which this card never changes. The HTML is a constant: no source data or argument is ever put into it, and
 * resources/read returns the same bytes every time. Source data reaches it only at run time, through the host's
 * ui/notifications/tool-result message, and is written with textContent alone.
 *
 * The card is a third output channel of this server (after content and structuredContent). It has no network: the CSP
 * below allows no fetch, image, frame or form, and the tool declares no `_meta.ui.csp`. Any future `_meta.ui.csp`
 * domain must be an exact member of ALLOWED_HOSTS in src/config.ts (no wildcard, no CDN), with an ADR.
 *
 * postMessage targetOrigin is "*": the View runs inside the host's sandbox proxy, whose origin the View cannot know,
 * and the spec gives no target origin for Views. The card only sends its own handshake and its size, never data.
 * Incoming messages are accepted only from window.parent.
 */

export const WEATHER_CARD_URI = "ui://curitibai/weather-forecast";
export const WEATHER_CARD_MIME = "text/html;profile=mcp-app";

const SCRIPT = String.raw`(function(){
var P=window.parent,D=document,ready=0;
function send(m,p,id){var o={jsonrpc:"2.0",method:m,params:p};if(id)o.id=id;P.postMessage(o,"*")}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function str(v){return v===null||typeof v==="string"}
function num(v){return v===null||(typeof v==="number"&&isFinite(v))}
function obj(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
var PER={morning:["Manh\u00e3","pl m"],afternoon:["Tarde","pl a"],night:["Noite","pl n"],whole_day:["Dia todo","pl w"]};
function okP(p){return obj(p)&&typeof p.period==="string"&&str(p.summary)&&num(p.temp_min_c)&&num(p.temp_max_c)&&num(p.humidity_min_pct)&&num(p.humidity_max_pct)&&str(p.wind_direction)&&str(p.wind_intensity)&&str(p.sunrise)&&str(p.sunset)}
function okD(d){return obj(d)&&typeof d.date==="string"&&str(d.weekday)&&Array.isArray(d.periods)&&d.periods.every(okP)}
function size(){var w=D.getElementById("w");send("ui/notifications/size-changed",{width:w.offsetWidth,height:w.offsetHeight})}
function txt(e,v){if(v!==null)e.appendChild(el("bdi","",v));return e}
function deg(v){return v===null?"\u2013":v+"\u00b0"}
function part(row,label,a,sep,b,unit){if(a===null&&b===null)return;var s=el("span","");if(row.childNodes.length)row.appendChild(D.createTextNode(" \u00b7 "));s.appendChild(D.createTextNode(label));txt(s,a===null?null:String(a));if(b!==null){if(a!==null)s.appendChild(D.createTextNode(sep));txt(s,String(b))}if(unit)s.appendChild(D.createTextNode(unit));row.appendChild(s)}
function period(p){var r=el("div","p"),k=Object.prototype.hasOwnProperty.call(PER,p.period)?PER[p.period]:null;
r.appendChild(k?el("span",k[1],k[0]):txt(el("span","pl"),p.period));
r.appendChild(txt(el("div","sm"),p.summary));
var t=el("div","tp");t.appendChild(el("b","",deg(p.temp_max_c)));t.appendChild(el("i","",deg(p.temp_min_c)));r.appendChild(t);
var m=el("div","mt");part(m,"Umidade ",p.humidity_min_pct,"\u2013",p.humidity_max_pct,"%");part(m,"Vento ",p.wind_direction,", ",p.wind_intensity,"");part(m,"Sol ",p.sunrise,"\u2013",p.sunset,"");
if(m.childNodes.length)r.appendChild(m);return r}
function day(d){var c=el("section","day"),h=el("h2",""),q=d.date.split("-");txt(h,d.weekday);h.appendChild(el("span","dt",q.length===3?q[2]+"/"+q[1]:d.date));c.appendChild(h);
for(var i=0;i<d.periods.length;i++)c.appendChild(period(d.periods[i]));return c}
function show(nodes){var b=D.getElementById("d");b.textContent="";for(var i=0;i<nodes.length;i++)b.appendChild(nodes[i]);size()}
addEventListener("message",function(ev){
if(ev.source!==P)return;var m=ev.data;if(!obj(m)||m.jsonrpc!=="2.0")return;
if(!ready){if(m.id===1&&!("method" in m)&&obj(m.result)){ready=1;var h=m.result.hostContext;if(obj(h)&&h.theme==="dark")D.documentElement.className="dk";send("ui/notifications/initialized",{});size()}return}
if(m.method!=="ui/notifications/tool-result"||"id" in m||!obj(m.params))return;
var p=m.params;if(p.isError===true)return show([el("p","e","Previs\u00e3o indispon\u00edvel agora. Tente de novo mais tarde.")]);
var s=p.structuredContent;if(!obj(s)||!obj(s.data)||typeof s.fetched_at!=="string"||typeof s.source_url!=="string")return;
var ds=s.data.days;if(!Array.isArray(ds)||!ds.every(okD))return;
D.getElementById("f").textContent=s.fetched_at;D.getElementById("u").textContent=s.source_url;
var out=[];for(var i=0;i<ds.length;i++)out.push(day(ds[i]));show(out)});
send("ui/initialize",{protocolVersion:"2026-01-26",appInfo:{name:"curitibai-weather-card",version:"1.0.0"},appCapabilities:{}},1)})()`;

/** sha256 of SCRIPT, base64, for the CSP; test/weatherForecastCard.test.ts recomputes it. */
const SCRIPT_SHA256 = "O1qen4Qf6xvqN+liux59hrStkSv7W3g+Onlj8CIg1p0=";

const CSP =
  `default-src 'none'; script-src 'sha256-${SCRIPT_SHA256}'; style-src 'unsafe-inline'; img-src 'none'; ` +
  "connect-src 'none'; form-action 'none'; base-uri 'none'";

const STYLE =
  ":root{color-scheme:light;--bg:#fff;--fg:#1d2228;--mu:#5d6873;--ln:#e2e6ea;--cd:#f6f8fa;--m:#fdebc0;--mf:#734600;--a:#ffdcc8;--af:#8a2f00;" +
  "--n:#dfdff8;--nf:#33338a;--w:#d5ecf5;--wf:#0b5470;--x:#e7e9ec;--xf:#3a424a}" +
  ":root.dk{color-scheme:dark;--bg:#16181b;--fg:#e8eaed;--mu:#9ba5af;--ln:#2d3136;--cd:#1f2226;--m:#4a3912;--mf:#ffd98a;--a:#4f2918;--af:#ffc0a0;" +
  "--n:#2b2b57;--nf:#c8c8ff;--w:#143948;--wf:#a2dbf0;--x:#2d3136;--xf:#c9cfd5}" +
  "*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
  "#w{max-width:600px;padding:12px}.day{background:var(--cd);border:1px solid var(--ln);border-radius:12px;padding:10px 14px;margin:0 0 10px}" +
  "h2{margin:0 0 2px;font-size:15px;display:flex;gap:8px;align-items:baseline}.dt{color:var(--mu);font-weight:400;font-size:13px}" +
  ".p{display:grid;grid-template-columns:5.6em 1fr auto;gap:2px 10px;padding:8px 0;border-top:1px solid var(--ln)}h2+.p{border-top:0}" +
  ".pl{justify-self:start;align-self:start;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:600;background:var(--x);color:var(--xf)}" +
  ".m{background:var(--m);color:var(--mf)}.a{background:var(--a);color:var(--af)}.n{background:var(--n);color:var(--nf)}.w{background:var(--w);color:var(--wf)}" +
  ".sm{max-height:9em;overflow:auto}.tp{white-space:nowrap;text-align:right}.tp b{font-size:16px}.tp i{font-style:normal;color:var(--mu);margin-left:6px}" +
  ".mt{grid-column:2/-1;color:var(--mu);font-size:12.5px}bdi{unicode-bidi:isolate;overflow-wrap:anywhere;white-space:pre-wrap}" +
  ".e{color:var(--mu)}footer{color:var(--mu);font-size:12px;padding:2px 2px 0}footer p{margin:0 0 4px}";

/** The whole card. Exported for the tests and the resource; never built from data. */
export const WEATHER_CARD_HTML =
  `<!doctype html><html lang="pt-BR"><head><meta http-equiv="Content-Security-Policy" content="${CSP}">` +
  '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  `<title>Previsão do tempo, Curitiba</title><style>${STYLE}</style></head><body><div id="w"><div id="d">` +
  '<p class="e">Aguardando a previsão…</p></div><footer>' +
  '<p>CuritibAI, não oficial. Texto do INMET, sem alteração. Buscado em <bdi id="f">–</bdi>. Confirme no canal oficial.</p>' +
  '<p>Fonte: Instituto Nacional de Meteorologia (INMET), <bdi id="u"></bdi></p></footer></div>' +
  `<script>${SCRIPT}</script></body></html>`;
