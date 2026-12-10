/**
 * postMessage targetOrigin is "*": the View runs inside the host's sandbox proxy, whose origin the View cannot know,
 * and the spec gives no target origin for Views. The card only sends its own handshake and its size, never data.
 * Incoming messages are accepted only from window.parent.
 */

export const CARD_URI = "ui://curitibai/card";
export const CARD_MIME = "text/html;profile=mcp-app";

const SCRIPT = String.raw`(function(){
var P=window.parent,D=document,ready=0;
function send(m,p,id){var o={jsonrpc:"2.0",method:m,params:p};if(id)o.id=id;P.postMessage(o,"*")}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function cap(v,n){return typeof v==="string"&&v.length<=n}
function str(v){return v===null||cap(v,2000)}
function num(v){return v===null||(typeof v==="number"&&isFinite(v))}
function all(l,f,n){if(!Array.isArray(l)||l.length>n)return false;for(var i=0;i<l.length;i++)if(!f(l[i]))return false;return true}
function obj(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
var PER={morning:"MANH\u00c3",afternoon:"TARDE",night:"NOITE",whole_day:"DIA TODO"};
function okP(p){return obj(p)&&cap(p.period,40)&&str(p.summary)&&num(p.temp_min_c)&&num(p.temp_max_c)&&num(p.humidity_min_pct)&&num(p.humidity_max_pct)&&str(p.wind_direction)&&str(p.wind_intensity)&&str(p.sunrise)&&str(p.sunset)}
function okD(d){return obj(d)&&cap(d.date,40)&&str(d.weekday)&&all(d.periods,okP,4)}
function size(){var w=D.getElementById("w");send("ui/notifications/size-changed",{width:w.offsetWidth,height:w.offsetHeight})}
function txt(e,v){if(v!==null)e.appendChild(el("bdi","",v));return e}
function has(t,w){for(var i=0;i<w.length;i++)if(t.indexOf(w[i])>=0)return true;return false}
function icon(v){var t=v===null?"":v.toLowerCase(),sun=has(" "+t,[" sol","ensol","claro","abert","limpo"]);
if(has(t,["trovoad","tempestade"]))return "\u26c8\ufe0f";if(has(t,["chuva","pancada","garoa","chuvisco"]))return sun?"\ud83c\udf26\ufe0f":"\ud83c\udf27\ufe0f";
if(has(t,["nublado","nuvens","encoberto"]))return sun?"\ud83c\udf25\ufe0f":"\u2601\ufe0f";return sun?"\u2600\ufe0f":"\u2601\ufe0f"}
function first(d){return d.periods.length?d.periods[0].summary:null}
function dm(d){var q=d.date.split("-");return q.length===3?q[2]+"/"+q[1]:d.date}
function range(d){var lo=null,hi=null;for(var i=0;i<d.periods.length;i++){var p=d.periods[i];if(p.temp_min_c!==null&&(lo===null||p.temp_min_c<lo))lo=p.temp_min_c;if(p.temp_max_c!==null&&(hi===null||p.temp_max_c>hi))hi=p.temp_max_c}
return (lo===null?"\u2013":lo+"\u00b0")+" a "+(hi===null?"\u2013":hi+"\u00b0")+"C"}
function now(f){var t=Date.parse(f);if(!isFinite(t))return null;var c=new Date(t-108e5),h=c.getUTCHours();return [c.toISOString().slice(0,10),h<12?"morning":h<18?"afternoon":"night"]}
function tile(p,on){var k=Object.prototype.hasOwnProperty.call(PER,p.period)?PER[p.period]:null,t=el("div",on?"t on":"t");
t.appendChild(k?el("span","pn",k):txt(el("span","pn"),p.period));t.appendChild(el("span","ic",icon(p.summary)));txt(t,p.summary);return t}
function render(ds,f){var d=ds[0],out=[],h=el("div","h"),l=el("div",""),s=el("p","s"),n=now(f),cur=!n?null:n[0]===d.date?n[1]:n[0]<d.date?"morning":null,r=el("div","r");
l.appendChild(el("p","k","CURITIBAI \u00b7 PREVIS\u00c3O"));l.appendChild(el("h2","","Curitiba"));txt(s,d.weekday);s.appendChild(D.createTextNode((d.weekday===null?"":" \u00b7 ")+dm(d)));l.appendChild(s);
h.appendChild(l);h.appendChild(el("span","i",icon(first(d))));out.push(h);
if(first(d)!==null)out.push(txt(el("p","hl"),first(d)));
for(var i=0;i<d.periods.length;i++){var p=d.periods[i];r.appendChild(tile(p,p.period===cur||(p.period==="whole_day"&&cur!==null)))}out.push(r);
for(i=1;i<ds.length;i++){var e=ds[i],w=el("div","dr"),a=el("span","dn");txt(a,e.weekday);a.appendChild(D.createTextNode(" "+dm(e)));w.appendChild(a);w.appendChild(el("span","ic",icon(first(e))));w.appendChild(txt(el("span","sm"),first(e)));w.appendChild(el("span","tp",range(e)));out.push(w)}
var b=el("div","b");b.appendChild(el("span","","\ud83c\udf21\ufe0f "+range(d)));b.appendChild(el("span","","Fonte: INMET \u00b7 n\u00e3o oficial"));out.push(b);return out}
function show(nodes){var b=D.getElementById("d");b.textContent="";for(var i=0;i<nodes.length;i++)b.appendChild(nodes[i]);size()}
addEventListener("message",function(ev){
if(ev.source!==P)return;var m=ev.data;if(!obj(m)||m.jsonrpc!=="2.0")return;
if(!ready){if(m.id===1&&!("method" in m)&&obj(m.result)){ready=1;var h=m.result.hostContext;if(obj(h)&&h.theme==="dark")D.documentElement.className="dk";send("ui/notifications/initialized",{});size()}return}
if(m.method!=="ui/notifications/tool-result"||"id" in m||!obj(m.params))return;
var p=m.params;if(p.isError===true)return show([el("p","e","Previs\u00e3o indispon\u00edvel agora. Tente de novo mais tarde.")]);
var s=p.structuredContent;if(!obj(s)||!obj(s.data)||!cap(s.fetched_at,40)||!cap(s.source_url,200)||!cap(s.license_note,800))return;
var ds=s.data.days;if(!all(ds,okD,5)||!ds.length)return;
var out=render(ds,s.fetched_at);
D.getElementById("f").textContent=s.fetched_at;D.getElementById("u").textContent=s.license_note;show(out)});
send("ui/initialize",{protocolVersion:"2026-01-26",appInfo:{name:"curitibai-weather-card",version:"1.0.0"},appCapabilities:{}},1)})()`;

const SCRIPT_SHA256 = "6o3+clgCy05aN+nhoceZ8a6qaYPjJftrV3LBcuAFSKk=";

const CSP =
  `default-src 'none'; script-src 'sha256-${SCRIPT_SHA256}'; style-src 'unsafe-inline'; img-src 'none'; ` +
  "connect-src 'none'; form-action 'none'; base-uri 'none'";

const STYLE =
  ":root{color-scheme:light}.dk{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:transparent;font:15px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
  "#w{max-width:588px;padding:14px}.c{color:#fff;border-radius:20px;box-shadow:0 10px 30px rgba(15,40,80,.25);overflow:hidden;" +
  "background:linear-gradient(160deg,#0f2747 0%,#1d4e89 55%,#3a7bd5 100%)}#d{padding:20px 20px 0}.h{display:flex;justify-content:space-between;gap:12px}" +
  ".k,.pn{font-size:11px;letter-spacing:.12em;opacity:.8}.k,.s{margin:0}h2{margin:2px 0;font-size:28px}.i{font-size:46px;line-height:1}" +
  ".hl{margin:14px 0;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.14);font-size:17px;font-weight:600}" +
  ".r{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px}.t{flex:1 1 0;min-width:96px;padding:10px;border-radius:14px;text-align:center;" +
  "background:rgba(255,255,255,.1);border:1px solid transparent}.on{background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.35)}" +
  ".ic{font-size:22px}.t .ic{display:block;font-size:30px;margin:4px 0}.dr{display:flex;align-items:center;gap:10px;padding:8px 0;" +
  "border-top:1px solid rgba(255,255,255,.15);font-size:14px}.dr .sm{flex:1}.tp,.dn{white-space:nowrap}" +
  ".b{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin:4px -20px 0;padding:10px 20px;background:rgba(0,0,0,.22);font-size:13px}" +
  ".n{padding:8px 20px 14px;font-size:11px;opacity:.75}.n p{margin:0 0 4px}.e{margin:0;padding-bottom:20px}" +
  "bdi{unicode-bidi:isolate;overflow-wrap:anywhere;white-space:pre-wrap}.sm,.hl,.s,.n p,.pn{max-height:9em;overflow:auto}";

export const CARD_HTML =
  `<!doctype html><html lang="pt-BR"><head><meta http-equiv="Content-Security-Policy" content="${CSP}">` +
  '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  `<title>Previsão do tempo, Curitiba</title><style>${STYLE}</style></head><body><div id="w"><div class="c"><div id="d">` +
  '<p class="e">Aguardando a previsão…</p></div><div class="n">' +
  '<p>CuritibAI, não oficial. Texto do INMET, sem alteração. Buscado em <bdi id="f">–</bdi>. Confirme no canal oficial.</p>' +
  '<p>Fonte: Instituto Nacional de Meteorologia (INMET). <bdi id="u"></bdi></p></div></div></div>' +
  `<script>${SCRIPT}</script></body></html>`;
