// Ana sayfa sahnesi: buzda duran, suruklenebilen 3B logolar.
// Tek WebGL2 shader; derleme yok, bagimlilik yok. WebGL2 yoksa serit gorunmez.
(function () {
  var tuval = document.querySelector("canvas.su");
  var ada = document.querySelector(".akdenizos-ada");
  if (!tuval) return;
  var gl = tuval.getContext("webgl2", { antialias: false });
  if (!gl) { tuval.style.display = "none"; return; }

  // logo.svg'nin kose noktalari (yuvarlatmalar shader'da geri geliyor).
  var KOSELER = [
    [357.5, 6.12], [154.38, 5.25], [143.25, 19.12], [142.75, 77.88], [19.75, 80.25],
    [17.25, 161.62], [142.75, 165.75], [143.25, 216], [19, 219.75], [16.5, 296.62],
    [142.25, 302.38], [149.5, 368.12], [228.38, 368.87], [235.88, 249.75], [352.5, 248.87],
    [365.88, 234.25], [358.88, 165.75], [235.5, 163], [235.37, 90.62], [358.88, 87.62],
    [365.88, 19.88]
  ];
  var POLY = KOSELER.map(function (k) {
    return "vec2(" + ((k[0] - 187.5) / 375).toFixed(4) + "," + (-(k[1] - 187.5) / 375).toFixed(4) + ")";
  }).join(",");

  // Kamera: sudan 1 birim yukarida, hafif asagi bakiyor; ufuk seridin ust ucte birinde.
  var EGIM = -0.09, TAN = 0.22, KAM = [0, 1, 0];
  var ILERI = [0, Math.sin(EGIM), Math.cos(EGIM)], YUKARI = [0, Math.cos(EGIM), -Math.sin(EGIM)];

  var LOGOLAR = [
    { x: 1.17, z: 4.0, aci: -.27, hediye: true },
    { x: .61, z: 6.0, aci: .38 },
    { x: -.18, z: 8.7, aci: -.17 },
    { x: -1.45, z: 10.6, aci: .31 }
  ];
  var N = LOGOLAR.length;
  var KOSE = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var PARCA = "#version 300 es\n" +
"precision highp float;\n" +
"out vec4 renk;\n" +
"uniform vec2 coz;\n" +
"uniform float tanY;\n" +
"uniform vec3 kam,ileri,yukari;\n" +
"uniform vec4 lpos[" + N + "];\n" +
"uniform mat3 lrot[" + N + "];\n" +
"const int N=" + N + ";\n" +
"const vec2 POLY[" + KOSELER.length + "]=vec2[](" + POLY + ");\n" +
"const int V=" + KOSELER.length + ";\n" +
`
const float KAL=.075, YUV=.02;          // yari kalinlik, kenar yuvarlatma
const vec3 KAGIT=vec3(1.);
const vec3 ISIK=vec3(-.55,.62,-.56);

float karma(float n){ return fract(sin(n*127.1)*43758.5453); }

// Logonun 2B isaretli uzakligi: kenarlara en yakin mesafe, ici negatif.
float sdLogo2(vec2 p){
  float d=1e9,s=1.;
  for(int i=0;i<V;i++){
    vec2 a=POLY[i],b=POLY[i==0?V-1:i-1],e=b-a,w=p-a;
    vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    d=min(d,dot(q,q));
    bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);
    if(all(c)||all(not(c))) s=-s;
  }
  return s*sqrt(d);
}
// 2B sekli z boyunca kalinlastir, butun kenarlari yuvarlat.
float buzLogosu(vec3 q){
  vec2 w=vec2(sdLogo2(q.xy)+YUV,abs(q.z)-KAL+YUV);
  return min(max(w.x,w.y),0.)+length(max(w,0.))-YUV;
}
float kutu(vec3 p,vec3 boy){
  vec3 b=abs(p)-boy;
  return length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.);
}
float karBirintisi(vec3 q){
  q.y-=.016*sin(q.x*22.)+.009*sin(q.z*48.+q.x*12.);
  float ust=kutu(q-vec3(.182,.486,0.),vec3(.257,.017,.047));
  float sol=kutu(q-vec3(-.284,.287,0.),vec3(.133,.012,.043));
  float sag=kutu(q-vec3(.317,.057,0.),vec3(.112,.008,.041));
  return min(ust,min(sol,sag))-.040;
}
float hediyeKutusu(vec3 q){
  q.x-=.22;
  float sandik=kutu(q-vec3(0.,.578,0.),vec3(.101,.070,.073));
  float kapak=kutu(q-vec3(0.,.646,0.),vec3(.111,.021,.080));
  vec2 fiyonk=vec2(abs(q.x)-.038,q.y-.700-.34*abs(q.x));
  float halka=length(vec2((length(fiyonk*vec2(.83,1.25))-.031)*.8,q.z))-.012;
  return min(min(sandik,kapak)-.003,halka);
}
float logo(vec3 q,bool hediye){
  float buz=min(buzLogosu(q),karBirintisi(q));
  return hediye ? min(buz,hediyeKutusu(q)) : buz;
}
vec3 normal(vec3 q,bool hediye){
  vec2 e=vec2(.0012,-.0012);
  return normalize(e.xyy*logo(q+e.xyy,hediye)+e.yyx*logo(q+e.yyx,hediye)+e.yxy*logo(q+e.yxy,hediye)+e.xxx*logo(q+e.xxx,hediye));
}

float buzCatlagi(vec2 p){
  vec2 taban=floor(p), yer=fract(p);
  float yakin=4.,ikinci=4.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec2 ofset=vec2(x,y), hucre=taban+ofset;
    float tohum=dot(hucre,vec2(31.37,67.21));
    vec2 nokta=ofset+.5+.7*(vec2(karma(tohum),karma(tohum+19.))-.5)-yer;
    float aralik=dot(nokta,nokta);
    ikinci=min(ikinci,max(yakin,aralik));
    yakin=min(yakin,aralik);
  }
  return ikinci-yakin;
}

struct Vurus{ float t; int i; vec3 q; };
Vurus izle(vec3 ro,vec3 rd,float tmax){
  Vurus h; h.t=tmax; h.i=-1; h.q=vec3(0);
  for(int i=0;i<N;i++){
    mat3 R=lrot[i],Ri=transpose(R);
    vec3 c=lpos[i].xyz,o=Ri*(ro-c),d=Ri*rd;
    // Logonun kutusuyla kesisim: isin sadece kutunun icinde yurur.
    bool hediye=lpos[i].w>0.;
    vec3 b=vec3(.53,hediye?.76:.57,.10),inv=1./d,t0=(-b-o)*inv,t1=(b-o)*inv;
    vec3 tk=min(t0,t1),tb=max(t0,t1);
    float ta=max(max(tk.x,tk.y),max(tk.z,0.)),tz=min(min(tb.x,tb.y),min(tb.z,h.t));
    if(ta>tz) continue;
    float t=ta;
    for(int k=0;k<64;k++){
      vec3 p=o+d*t; float s=logo(p,hediye);
      if(s<.0006){ h.t=t; h.i=i; h.q=p; break; }
      t+=s*.9;
      if(t>tz) break;
    }
  }
  return h;
}

void main(){
  vec2 uv=(2.*gl_FragCoord.xy-coz)/coz.y;
  vec3 ro=kam;
  vec3 rd=normalize(ileri+vec3(uv.x*tanY,0.,0.)+uv.y*tanY*yukari);
  float tp=rd.y<-1e-4?-ro.y/rd.y:1e4;

  // Buzdaki temas golgesi hareket eden su halkalari olusturmaz.
  vec2 zemin=(ro+rd*tp).xz;
  vec3 ton=vec3(.22,.39,.55);
  float saydamlik=0.;
  for(int i=0;i<N;i++){
    vec2 uzaklik=(zemin-lpos[i].xz)*vec2(1.4,2.4);
    float golge=exp(-dot(uzaklik,uzaklik)*3.)*.22;
    saydamlik=max(saydamlik,golge);
  }

  Vurus P=izle(ro,rd,tp);
  if(P.i>=0){
    bool hediye=lpos[P.i].w>0.;
    vec3 nw=lrot[P.i]*normal(P.q,hediye);
    float buzParlakligi=clamp(.5+.5*dot(nw,normalize(ISIK)),0.,1.);
    float kenar=pow(1.-abs(dot(nw,rd)),3.);
    vec3 buz=mix(vec3(.24,.37,.49),vec3(.58,.72,.83),buzParlakligi);
    float damar=buzCatlagi((P.q.xy+P.q.z*vec2(1.1,-.8))*7.);
    buz=mix(buz,vec3(.81,.90,.97),(1.-smoothstep(.018,.075,damar))*.35+kenar*.16);
    float kar=1.-smoothstep(.0,.009,karBirintisi(P.q)-buzLogosu(P.q));
    vec3 yuzey=mix(buz,mix(vec3(.84,.91,.96),KAGIT,buzParlakligi),kar);
    vec3 l=yuzey;
    if(hediye&&hediyeKutusu(P.q)<min(buzLogosu(P.q),karBirintisi(P.q))){
      float bant=min(abs(P.q.x-.22),abs(P.q.z));
      vec3 paket=mix(vec3(.52,.10,.10),vec3(.96,.39,.25),buzParlakligi);
      vec3 kurdele=mix(vec3(.71,.51,.27),vec3(1.,.88,.63),buzParlakligi);
      l=mix(kurdele,paket,max(smoothstep(.013,.021,bant),step(.670,P.q.y)));
    }
    ton=l;
    saydamlik=mix(.88,.985,kar);
  }

  renk=vec4(ton*saydamlik,saydamlik);
}
`;

  function derle(tur, kaynak) {
    var s = gl.createShader(tur);
    gl.shaderSource(s, kaynak);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var prog = gl.createProgram();
  try {
    gl.attachShader(prog, derle(gl.VERTEX_SHADER, KOSE));
    gl.attachShader(prog, derle(gl.FRAGMENT_SHADER, PARCA));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.error(e);
    tuval.style.display = "none";
    return;
  }
  gl.useProgram(prog);

  var tampon = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var ap = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(ap);
  gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ["coz", "tanY", "kam", "ileri", "yukari", "lpos", "lrot"].forEach(function (a) {
    U[a] = gl.getUniformLocation(prog, a);
  });
  gl.uniform1f(U.tanY, TAN);
  gl.uniform3fv(U.kam, KAM);
  gl.uniform3fv(U.ileri, ILERI);
  gl.uniform3fv(U.yukari, YUKARI);

  var pos = new Float32Array(N * 4), rot = new Float32Array(N * 9), en = 1, boy = 1;
  var onceki = null;
  var adaDeniz = [0, 0, 0];

  function guncelle(dt) {
    if (ada) {
      var kutu = ada.getBoundingClientRect();
      var yer = suyaIndir({ clientX: kutu.left + kutu.width / 2, clientY: kutu.top + kutu.height * 0.8 });
      if (yer) adaDeniz = [yer[0], yer[1], kutu.width / tuval.clientHeight * TAN * yer[1] * 0.7];
    }
    LOGOLAR.forEach(function (L, i) {
      var hareket = L === tutulan && hedef;
      var gecis = sabit ? 1 : 1 - Math.exp(-dt * 12);
      if (hareket) {
        L.x += (hedef[0] - L.x) * gecis;
        L.z += (Math.min(Math.max(hedef[1], 3.8), 20) - L.z) * gecis;
        var dx = L.x - adaDeniz[0], dz = L.z - adaDeniz[1];
        var uzaklik = Math.hypot(dx, dz), sinir = adaDeniz[2] + .65;
        if (uzaklik > 0 && uzaklik < sinir) {
          L.x = adaDeniz[0] + dx / uzaklik * sinir;
          L.z = adaDeniz[1] + dz / uzaklik * sinir;
        }
      }
      var kaldirma = L === tutulan && !sabit ? .23 : 0;
      L.dy = (L.dy || 0) + (kaldirma - (L.dy || 0)) * gecis;
      if (L.dy < .001) L.dy = 0;
      var c = Math.cos(L.aci), s = Math.sin(L.aci);
      pos.set([L.x, .39 + L.dy, L.z, L.hediye ? 1 : 0], i * 4);
      rot.set([c, 0, -s, 0, 1, 0, s, 0, c], i * 9);
    });
  }

  function ciz(dt) {
    guncelle(dt);
    gl.uniform4fv(U.lpos, pos);
    gl.uniformMatrix3fv(U.lrot, false, rot);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function olc() {
    var oran = Math.min(window.devicePixelRatio || 1, 2), k = tuval.getBoundingClientRect();
    en = Math.round(k.width * oran); boy = Math.round(k.height * oran);
    tuval.width = en; tuval.height = boy;
    gl.viewport(0, 0, en, boy);
    gl.uniform2f(U.coz, en, boy);
  }

  // Imlec konumu, shader'in uv uzayinda (dikey -1..1).
  function ekranUv(e) {
    var k = tuval.getBoundingClientRect(), oran = en / k.width;
    return [(2 * (e.clientX - k.left) * oran - en) / boy, (2 * (k.bottom - e.clientY) * oran - boy) / boy];
  }

  // Ekrandaki noktayi su duzlemine indir; ufkun ustundeyse null.
  function suyaIndir(e) {
    var uv = ekranUv(e), ux = uv[0], uy = uv[1];
    var dx = ux * TAN, dy = ILERI[1] + uy * TAN * YUKARI[1], dz = ILERI[2] + uy * TAN * YUKARI[2];
    if (dy >= -1e-3) return null;
    var t = -KAM[1] / dy;
    return [dx * t, dz * t];
  }

  // Imlecin altindaki en yakin logo. Merkezin izdusumu ve yaricapi yeter; isin izlemeye gerek yok.
  function logoBul(e) {
    var uv = ekranUv(e), bulunan = null, enYakin = 1e9;
    LOGOLAR.forEach(function (L, i) {
      var vy = pos[i * 4 + 1] - KAM[1], vz = L.z - KAM[2];
      var derin = vy * ILERI[1] + vz * ILERI[2];
      var sx = (L.x - KAM[0]) / derin / TAN, sy = (vy * YUKARI[1] + vz * YUKARI[2]) / derin / TAN;
      if (Math.hypot(uv[0] - sx, uv[1] - sy) < 0.5 / derin / TAN && derin < enYakin) { bulunan = L; enYakin = derin; }
    });
    return bulunan;
  }

  var tutulan = null, hedef = null, inen = null;
  var sabit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var istek = null;

  function dongu(an) {
    istek = null;
    var dt = onceki === null ? 0 : Math.min((an - onceki) / 1000, .1);
    onceki = an;
    ciz(dt);
    if (tutulan || (inen && inen.dy > 0)) {
      istek = requestAnimationFrame(dongu);
    } else {
      inen = null;
      onceki = null;
    }
  }

  tuval.addEventListener("pointermove", function (e) {
    if (tutulan) {
      hedef = suyaIndir(e) || hedef;
      if (sabit) ciz(0);
    } else {
      tuval.style.cursor = logoBul(e) ? "grab" : "";
    }
  });
  tuval.addEventListener("pointerdown", function (e) {
    var L = logoBul(e);
    if (!L) return;
    tutulan = L;
    hedef = null;
    tuval.setPointerCapture(e.pointerId);
    tuval.style.cursor = "grabbing";
    if (!sabit && istek === null) istek = requestAnimationFrame(dongu);
  });
  function birak() {
    if (!tutulan) return;
    inen = sabit ? null : tutulan;
    tutulan = null;
    hedef = null;
    tuval.style.cursor = "";
  }
  tuval.addEventListener("pointerup", birak);
  tuval.addEventListener("pointercancel", birak);

  new ResizeObserver(function () { olc(); ciz(0); }).observe(tuval);
})();
