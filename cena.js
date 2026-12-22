// O mar de listras: um único shader desenha céu, sol, serra, mar, festa e o nome atrás dos morros.
window.Cena = (() => {
  const cv = document.getElementById('cena'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const frag = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 R; uniform float T,H,Alt,Via,Luz,Nome,Sobe; uniform vec3 C[7]; uniform vec4 Sol; uniform sampler2D N;
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float serra(float x,float s){return n1(x*1.3+s)*.55+n1(x*2.9+s*2.)*.28+n1(x*7.+s*3.)*.1+n1(x*46.+s)*.018+n1(x*110.)*.009;}
float nome(vec2 u){return texture(N,vec2(u.x,1.-u.y)).a;}
void main(){
  vec2 u=gl_FragCoord.xy/R, p=(gl_FragCoord.xy-.5*R)/R.y; float px=1.2/R.y, asp=R.x/R.y, y=p.y-H; vec3 c;
  float raio=Sol.z*min(1.,.45+asp*.45); vec2 sp=vec2(Sol.x*min(asp,1.7)/1.7,H+Sol.y);
  // espelho: abaixo do horizonte, olhamos para o céu refletido
  if(y>0.){
    c=mix(C[1],C[0],smoothstep(0.,.62,y));
    float d=length(p-sp); for(int i=1;i<4;i++) c=mix(c,C[6],.075*(1.-Luz*.5)*(1.-smoothstep(-px,px,d-raio*(1.+float(i)*.42+.03*sin(T*.5+float(i))))));
    if(Luz>.01){vec2 g=p*46.;vec2 id=floor(g);float s=step(.93,h2(id))*smoothstep(.12,.02,length(fract(g)-.5));c+=s*Luz*(.5+.5*sin(T*1.4+h2(id+3.)*40.))*smoothstep(.1,.3,y);}
    c=mix(c,C[6],1.-smoothstep(-px,px,d-raio));
    if(Nome>.001) c=mix(c,vec3(1),nome(u+vec2(0.,Sobe))*Nome);
    // holofotes da festa
    if(Luz>.02) for(int i=0;i<4;i++){float f=float(i);vec2 b=p-vec2(asp*(-.34+.05*f),H+.012);float a=(f-1.5)*.32+.28*sin(T*.42+f*1.7);b=mat2(cos(a),sin(a),-sin(a),cos(a))*b;
      float k=smoothstep(.02+b.y*.09,.0+b.y*.07,abs(b.x))*step(0.,b.y)*smoothstep(.62,.0,b.y);c+=k*Luz*.42*mix(vec3(.9,.15,.17),vec3(.25,.5,1.),step(.5,fract(f*.5)));}
    if(y<.31*Alt) for(int i=0;i<4;i++){float f=float(i);float q=serra(p.x*(1.1+f*.22)+Via*(.12+f*.16),f*13.7+2.);float a=(.30-f*.055)*Alt*q+ (f>2.?-.012:.004);
      vec3 m=mix(C[4],C[5],f/3.);float s=1.-smoothstep(-px,px,y-a);c=mix(c,m,s);}
    // areia e luzes da orla
    float a=.010+.004*n1(p.x*5.+Via*.7); c=mix(c,mix(vec3(.98,.9,.72),vec3(.35,.28,.36),Luz),1.-smoothstep(-px,px,y-a));
    if(Luz>.01) for(int i=0;i<2;i++){float f=float(i),w=70.-f*28.,X=p.x*w+Via*.7*w*.14;float id=floor(X);vec2 g=vec2((fract(X)-.5)/w,y-.014-.022*h1(id+f*9.)-f*.012);
      float L=.000022*(1.+f*2.)/(dot(g,g)+.000006);vec3 k=mix(vec3(1.,.72,.25),vec3(1.,.3,.25),step(.8,h1(id+7.)));c+=k*min(L,1.6)*Luz*(.65+.35*sin(T*2.2+id*2.3))*step(.3,h1(id+f));}
  } else {
    float z=1./(-y+.018), l=log(z), on=n2(vec2(p.x*z*.34+Via*1.6,l*3.4+T*.16))*.9+n2(vec2(p.x*z*.9-Via*2.,l*6.-T*.22))*.35;
    float s=l*6.2+on*1.15+T*.09, w=max(fwidth(s)*1.1,.02), e=abs(fract(s)-.5)*2.; float faixa=smoothstep(.5-w,.5+w,e);
    faixa=mix(faixa,.45,smoothstep(.55,1.1,w)); 
    vec3 lis=mix(C[2],C[3],mix(.72,1.,smoothstep(0.,.3,-y)));
    c=mix(C[2],lis,faixa);
    float o1=(on-.6)*.09*(1.+-y*3.); // brilho do sol nas listras
    float larg=raio*(.92-.25*smoothstep(0.,.5,-y)); float b=1.-smoothstep(-.004,.004,abs(p.x-sp.x+o1)-larg*(sp.y-H<raio*3.?1.:.35));
    c=mix(c,C[6],b*(1.-faixa)*.92*(1.-smoothstep(.1,.42,-y)));
    if(Luz>.01){float X=(p.x+o1*.7)*42.+Via*.7*42.*.14,id=floor(X);float k=step(.45,h1(id))*smoothstep(.5,.1,abs(fract(X)-.5));c+=mix(vec3(1.,.7,.25),vec3(1.,.25,.25),step(.8,h1(id+7.)))*k*Luz*.55*faixa*smoothstep(.26,.0,-y);}
  }
  c+=(h2(gl_FragCoord.xy+fract(T)*0.)-.5)*.022; o=vec4(c,1);
}`;
  const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(h)); return null; } return h; };
  const v = mk(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'), f = mk(gl.FRAGMENT_SHADER, frag);
  if (!v || !f) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  const U = Object.fromEntries(['R', 'T', 'H', 'Alt', 'Via', 'Luz', 'Nome', 'Sobe', 'C', 'Sol'].map(k => [k, gl.getUniformLocation(pr, k)]));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
  let escala = Math.min(devicePixelRatio || 1, 1.5);
  const nome = document.createElement('canvas'), g = nome.getContext('2d');
  function tamanho() {
    const L = innerWidth, A = cv.clientHeight; cv.width = Math.round(L * escala); cv.height = Math.round(A * escala); gl.viewport(0, 0, cv.width, cv.height);
    nome.width = cv.width; nome.height = cv.height; g.setTransform(escala, 0, 0, escala, 0, 0); g.fillStyle = '#fff'; g.textAlign = 'center';
    const cel = L <= 800, linhas = cel ? ['Anderson', 'Paiva'] : ['Anderson Paiva']; g.font = '900 200px Titulo';
    const larg = Math.max(...linhas.map(s => g.measureText(s).width)); let t = 200 * (L * (cel ? .9 : .93)) / larg; t = Math.min(t, A * (cel ? .27 : .4)); g.font = `900 ${t}px Titulo`;
    const base = A * (.5 - Cena_H()) - A * (cel ? .165 : .1); linhas.forEach((s, i) => g.fillText(s, L / 2, base - (linhas.length - 1 - i) * t * .84));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nome);
  }
  const Cena_H = () => innerWidth <= 800 ? -.2 : -.16;
  return { tamanho, H: Cena_H, baixar() { if (escala > .62) { escala *= .8; tamanho(); } },
    desenhar(e) { gl.uniform2f(U.R, cv.width, cv.height); for (const k of ['T', 'Alt', 'Via', 'Luz', 'Nome', 'Sobe']) gl.uniform1f(U[k], e[k]); gl.uniform1f(U.H, Cena_H()); gl.uniform3fv(U.C, e.C); gl.uniform4fv(U.Sol, e.Sol); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
})();
