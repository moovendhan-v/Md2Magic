import { isObj } from "./api.ts";
import { isJson } from "./sample.ts";
import type { Payload, Request } from "./request.ts";

/* The same request in several languages. Each uses only what comes with the language, or what most people have. */

export const LANGUAGES = [["curl", "cURL"], ["js", "JavaScript"], ["python", "Python"], ["go", "Go"], ["java", "Java"], ["php", "PHP"], ["csharp", "C#"], ["ruby", "Ruby"], ["http", "HTTP"]] as const;
export type Language = (typeof LANGUAGES)[number][0];

const q = (s: string) => JSON.stringify(s).replace(/[\u007f-\u009f\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
const shell = (s: string) => `'${s.replaceAll("'", `'\\''`)}'`;
const php = (s: string) => `'${s.replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`;
/** In PHP and Ruby, "$" and "#{" have a meaning inside double quotes. */
const ruby = (s: string) => q(s).replaceAll("#", "\\#");
const jsonIn = (b?: Payload): unknown => { if (b?.as !== "text" || !isJson(b.type) || /jsonl|ndjson|json-seq/i.test(b.type)) return undefined; try { return JSON.parse(b.text); } catch { return undefined; } };
function literal(v: unknown, pad: string, words: { t: string; f: string; n: string; key: (k: string) => string; step: string }): string {
  const next = pad + words.step;
  if (v === null) return words.n;
  if (typeof v === "boolean") return v ? words.t : words.f;
  if (typeof v === "string") return q(v);
  if (Array.isArray(v)) return v.length ? `[\n${v.map((x) => next + literal(x, next, words)).join(",\n")},\n${pad}]` : "[]";
  if (isObj(v)) { const all = Object.entries(v); return all.length ? `{\n${all.map(([k, x]) => `${next}${words.key(k)}: ${literal(x, next, words)}`).join(",\n")},\n${pad}}` : "{}"; }
  return String(v);
}
const python = (v: unknown, pad = "") => literal(v, pad, { t: "True", f: "False", n: "None", key: q, step: "    " });
const js = (v: unknown, pad = "") => literal(v, pad, { t: "true", f: "false", n: "null", key: (k) => (/^[A-Za-z_$][\w$]*$/.test(k) && k !== "__proto__" ? k : q(k)), step: "  " });
const form = (b: [string, string][]) => b.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
const text = (b?: Payload) => (b?.as === "text" ? b.text : b?.as === "form" ? form(b.fields) : undefined);

export function code(r: Request, lang: Language): string {
  const b = r.body;
  // What sends a form in parts writes the "Content-Type" itself, because it has to say where a part ends.
  const h = r.headers;
  const json = jsonIn(b);
  const t = text(b);
  switch (lang) {
    case "curl": {
      const parts = [`curl ${r.method === "GET" && !b ? "" : `-X ${r.method} `}${shell(r.url)}`, ...h.map(([k, v]) => `-H ${shell(`${k}: ${v}`)}`)];
      if (b?.as === "form") parts.push(...b.fields.map(([k, v]) => `--data-urlencode ${shell(`${k}=${v}`)}`));
      else if (b?.as === "parts") parts.push(...b.parts.map((p) => ("file" in p ? `-F ${shell(`${p.name}=@${p.file}${p.type ? `;type=${p.type}` : ""}`)}` : p.type ? `-F ${shell(`${p.name}=${p.value};type=${p.type}`)}` : `--form-string ${shell(`${p.name}=${p.value}`)}`)));
      else if (b?.as === "file") parts.push(`--data-binary ${shell(`@${b.name}`)}`);
      else if (b) parts.push(`--data-raw ${shell(b.text)}`);
      return parts.join(" \\\n  ");
    }
    case "js": {
      const before = b?.as === "parts" ? `const form = new FormData();\n${b.parts.map((p) => `form.append(${q(p.name)}, ${"file" in p ? "fileInput.files[0]" : p.type ? `new Blob([${q(p.value)}], { type: ${q(p.type)} })` : q(p.value)});`).join("\n")}\n\n` : "";
      const own = h.filter(([k]) => k !== "Cookie");
      const cookie = own.length < h.length ? "// In a browser, cookies are sent by the browser itself.\n" : "";
      const body = json !== undefined ? `JSON.stringify(${js(json, "  ")})` : b?.as === "form" ? `new URLSearchParams([\n${b.fields.map(([k, v]) => `    [${q(k)}, ${q(v)}],`).join("\n")}\n  ])` : b?.as === "parts" ? "form" : b?.as === "file" ? "fileInput.files[0]" : t !== undefined ? q(t) : undefined;
      const options = [r.method !== "GET" && `method: ${q(r.method)}`, own.length > 0 && `headers: {\n${own.map(([k, v]) => `    ${q(k)}: ${q(v)},`).join("\n")}\n  }`, body && `body: ${body}`].filter(Boolean);
      const jsonBack = own.some(([k, v]) => k === "Accept" && isJson(v));
      return `${cookie}${before}const response = await fetch(${q(r.url)}${options.length ? `, {\n${options.map((o) => `  ${o},`).join("\n")}\n}` : ""});\nif (!response.ok) throw new Error(\`The API answered \${response.status}\`);\nconst data = await response.${jsonBack ? "json" : "text"}();`;
    }
    case "python": {
      const args = [q(r.url), h.length > 0 && `headers=${python(Object.fromEntries(h), "    ")}`, json !== undefined ? `json=${python(json, "    ")}` : b?.as === "form" ? `data=[\n${b.fields.map(([k, v]) => `        (${q(k)}, ${q(v)}),`).join("\n")}\n    ]` : b?.as === "parts" ? `files=[\n${b.parts.map((p) => ("file" in p ? `        (${q(p.name)}, open(${q(p.file)}, "rb")),` : `        (${q(p.name)}, (None, ${q(p.value)}${p.type ? `, ${q(p.type)}` : ""})),`)).join("\n")}\n    ]` : b?.as === "file" ? `data=open(${q(b.name)}, "rb")` : t !== undefined && `data=${q(t)}.encode()`].filter(Boolean);
      const known = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].includes(r.method);
      return `import requests\n\nresponse = requests.${known ? `${r.method.toLowerCase()}(` : `request(\n    ${q(r.method)},`}\n${args.map((a) => `    ${a},`).join("\n")}\n)\nresponse.raise_for_status()\nprint(response.text)`;
    }
    case "go": {
      const raw = t !== undefined ? (t.includes("`") || t.includes("\r") ? q(t) : `\`${t}\``) : "";
      const make = b?.as === "parts" ? `\tvar body bytes.Buffer\n\tform := multipart.NewWriter(&body)\n${b.parts.map((p, i) => ("file" in p ? `\tpart${i}, _ := form.CreateFormFile(${q(p.name)}, ${q(p.file)})\n\tfile${i}, err := os.Open(${q(p.file)})\n\tif err != nil {\n\t\tpanic(err)\n\t}\n\tio.Copy(part${i}, file${i})` : `\tform.WriteField(${q(p.name)}, ${q(p.value)})`)).join("\n")}\n\tform.Close()\n` : b?.as === "file" ? `\tbody, err := os.Open(${q(b.name)})\n\tif err != nil {\n\t\tpanic(err)\n\t}\n` : t !== undefined ? `\tbody := strings.NewReader(${raw})\n` : "";
      const imports = ["fmt", "io", "net/http", ...(b?.as === "parts" ? ["bytes", "mime/multipart", ...(b.parts.some((p) => "file" in p) ? ["os"] : [])] : b?.as === "file" ? ["os"] : t !== undefined ? ["strings"] : [])].sort();
      return `package main\n\nimport (\n${imports.map((i) => `\t"${i}"`).join("\n")}\n)\n\nfunc main() {\n${make}\treq, err := http.NewRequest(${q(r.method)}, ${q(r.url)}, ${b?.as === "parts" ? "&body" : b ? "body" : "nil"})\n\tif err != nil {\n\t\tpanic(err)\n\t}\n${h.map(([k, v]) => `\treq.Header.Set(${q(k)}, ${q(v)})\n`).join("")}${b?.as === "parts" ? `\treq.Header.Set("Content-Type", form.FormDataContentType())\n` : ""}\tres, err := http.DefaultClient.Do(req)\n\tif err != nil {\n\t\tpanic(err)\n\t}\n\tdefer res.Body.Close()\n\tdata, _ := io.ReadAll(res.Body)\n\tfmt.Println(res.Status, string(data))\n}`;
    }
    case "java": {
      const body = b?.as === "file" ? `HttpRequest.BodyPublishers.ofFile(Path.of(${q(b.name)}))` : b?.as === "parts" ? "HttpRequest.BodyPublishers.ofString(form)" : t !== undefined ? `HttpRequest.BodyPublishers.ofString(${q(json !== undefined ? JSON.stringify(json) : t)})` : "HttpRequest.BodyPublishers.noBody()";
      const parts = b?.as === "parts" ? `String form = ${b.parts.map((p) => q(`--part\r\nContent-Disposition: form-data; name="${p.name}"${"file" in p ? `; filename="${p.file}"` : ""}\r\n${p.type ? `Content-Type: ${p.type}\r\n` : ""}\r\n${"file" in p ? "(what is in the file)" : p.value}\r\n`)).join("\n    + ")}\n    + "--part--\\r\\n";\n\n` : "";
      return `import java.net.URI;\nimport java.net.http.*;\n${b?.as === "file" ? "import java.nio.file.Path;\n" : ""}\n${parts}HttpRequest request = HttpRequest.newBuilder(URI.create(${q(r.url)}))\n${h.map(([k, v]) => `    .header(${q(k)}, ${q(v)})\n`).join("")}${b?.as === "parts" ? `    .header("Content-Type", "multipart/form-data; boundary=part")\n` : ""}    .method(${q(r.method)}, ${body})\n    .build();\nHttpResponse<String> response = HttpClient.newHttpClient()\n    .send(request, HttpResponse.BodyHandlers.ofString());\nSystem.out.println(response.statusCode() + " " + response.body());`;
    }
    case "php": {
      const body = b?.as === "parts" ? `[\n${b.parts.map((p) => `        ${php(p.name)} => ${"file" in p ? `new CURLFile(${php(p.file)})` : php(p.value)},`).join("\n")}\n    ]` : b?.as === "file" ? `file_get_contents(${php(b.name)})` : t !== undefined ? php(t) : undefined;
      return `<?php\n$ch = curl_init(${php(r.url)});\ncurl_setopt_array($ch, [\n    CURLOPT_RETURNTRANSFER => true,\n    CURLOPT_CUSTOMREQUEST => ${php(r.method)},\n${h.length ? `    CURLOPT_HTTPHEADER => [\n${h.map(([k, v]) => `        ${php(`${k}: ${v}`)},`).join("\n")}\n    ],\n` : ""}${body !== undefined ? `    CURLOPT_POSTFIELDS => ${body},\n` : ""}]);\n$body = curl_exec($ch);\necho curl_getinfo($ch, CURLINFO_RESPONSE_CODE), ' ', $body;`;
    }
    case "csharp": {
      const type = b && b.as !== "form" && b.as !== "parts" ? b.type : undefined;
      const content = b?.as === "form" ? `new FormUrlEncodedContent(new[]\n{\n${b.fields.map(([k, v]) => `    KeyValuePair.Create(${q(k)}, ${q(v)}),`).join("\n")}\n})` : b?.as === "parts" ? `new MultipartFormDataContent\n{\n${b.parts.map((p) => ("file" in p ? `    { new StreamContent(File.OpenRead(${q(p.file)})), ${q(p.name)}, ${q(p.file)} },` : `    { new StringContent(${q(p.value)}), ${q(p.name)} },`)).join("\n")}\n}` : b?.as === "file" ? `new StreamContent(File.OpenRead(${q(b.name)}))` : t !== undefined ? `new StringContent(${q(json !== undefined ? JSON.stringify(json) : t)})` : undefined;
      return `using System.Net.Http;\n${type ? "using System.Net.Http.Headers;\n" : ""}\nusing var client = new HttpClient();\nvar request = new HttpRequestMessage(new HttpMethod(${q(r.method)}), ${q(r.url)});\n${h.filter(([k]) => k !== "Content-Type").map(([k, v]) => `request.Headers.TryAddWithoutValidation(${q(k)}, ${q(v)});\n`).join("")}${content ? `request.Content = ${content};\n` : ""}${type ? `request.Content.Headers.ContentType = MediaTypeHeaderValue.Parse(${q(type)});\n` : ""}\nvar response = await client.SendAsync(request);\nConsole.WriteLine($"{(int)response.StatusCode} {await response.Content.ReadAsStringAsync()}");`;
    }
    case "ruby": {
      const known = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].includes(r.method);
      const body = b?.as === "form" ? `request.set_form_data([\n${b.fields.map(([k, v]) => `  [${ruby(k)}, ${ruby(v)}],`).join("\n")}\n])\n` : b?.as === "parts" ? `request.set_form([\n${b.parts.map((p) => `  [${ruby(p.name)}, ${"file" in p ? `File.open(${ruby(p.file)})` : ruby(p.value)}],`).join("\n")}\n], "multipart/form-data")\n` : b?.as === "file" ? `request.body = File.binread(${ruby(b.name)})\n` : t !== undefined ? `request.body = ${ruby(t)}\n` : "";
      return `require "net/http"\n\nuri = URI(${ruby(r.url)})\nrequest = ${known ? `Net::HTTP::${r.method.charAt(0)}${r.method.slice(1).toLowerCase()}.new(uri)` : `Net::HTTPGenericRequest.new(${ruby(r.method)}, true, true, uri)`}\n${h.map(([k, v]) => `request[${ruby(k)}] = ${ruby(v)}\n`).join("")}${body}\nresponse = Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == "https") { |http| http.request(request) }\nputs response.code, response.body`;
    }
    case "http": {
      let [host, path] = ["", r.url];
      try { const u = new URL(r.url); host = u.host; path = u.pathname + u.search; } catch { /* There is no host. */ }
      const parts = b?.as === "parts" ? `${b.parts.map((p) => `--part\nContent-Disposition: form-data; name="${p.name}"${"file" in p ? `; filename="${p.file}"` : ""}\n${p.type ? `Content-Type: ${p.type}\n` : ""}\n${"file" in p ? "(what is in the file)" : p.value}`).join("\n")}\n--part--` : b?.as === "file" ? "(what is in the file)" : t;
      return `${r.method} ${path} HTTP/1.1\n${host ? `Host: ${host}\n` : ""}${h.map(([k, v]) => `${k}: ${v}\n`).join("")}${b?.as === "parts" ? "Content-Type: multipart/form-data; boundary=part\n" : ""}${parts !== undefined ? `\n${parts}` : ""}`.trimEnd();
    }
  }
}
