/* Paper Shaders warpFragmentShader 0.0.80, Apache-2.0.
 * Based on the licensed paperWarp port in twotwentytwo-studio/codrops-paper.
 * Changed: translated WGSL to GLSL and rendered in standalone WebGL without proprietary domgl.
 * Powered by Paper Shaders https://shaders.paper.design ; see paper-shader-license.txt.
 */
(()=>{const vertex='attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
const fragment=String.raw`
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float elapsed,pull,mode;
float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float valueNoise(vec2 st){vec2 i=floor(st),fr=fract(st);float a=hash21(i),b=hash21(i+vec2(1.,0.)),c=hash21(i+vec2(0.,1.)),d=hash21(i+vec2(1.,1.));vec2 u=fr*fr*(3.-2.*fr);return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);}
vec2 spin2(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
float paperHandNear(vec2 d,float size,float pull){float r=max(size*2.4,1.);return clamp(pull,0.,1.)*exp(-dot(d,d)/(r*r));}
float paperWarpField(vec2 uv,float t,vec2 hand,float near){
 float n1=valueNoise(uv+t),n2=valueNoise(uv*2.-t),angle=n1*6.28318530718;
 uv.x+=4.*.25*n2*cos(angle);uv.y+=4.*.25*n2*sin(angle);
 uv=hand+spin2(uv-hand,near*2.1)*(1.-near*.3);
 for(float i=1.;i<=10.;i+=1.){uv.x+=.8/i*cos(t+i*1.5*uv.y);uv.y+=.8/i*cos(t+i*uv.x);}
 float fy=fract(uv.y*(2.*.5));float bias=.48*sign(.28-.5)*sqrt(abs(.28-.5));
 float shape=smoothstep(0.,.55,fy)*(1.-smoothstep(.45,1.,fy))+bias;return clamp(shape,0.,1.);
}
void main(){
 vec2 v=gl_FragCoord.xy/resolution;
 // Use the original warped-stripe field along a fixed cross-section: one organic continuous cut instead of an entire marbled band.
 vec2 uv=vec2(v.x*7.2,0.18);
 vec2 hand=vec2(pointer.x*7.2,(pointer.y-.5)*2.4);
 float near=paperHandNear(uv-hand,1.,pull);
 float f=paperWarpField(uv,elapsed,hand,near);
 float edgeHeight=clamp(.30+(f-.10)*(mode==0.?1.05:.72),.12,.84);
 float edge=v.y-edgeHeight;
 float aa=1.3/resolution.y;
 if(mode==0.){float a=1.-smoothstep(-aa,aa,edge);gl_FragColor=vec4(1.,1.,1.,a);}
 else{float a=1.-smoothstep(.65/resolution.y,1.75/resolution.y,abs(edge));gl_FragColor=vec4(.0588,.0549,.0471,a);}

}
`;
window.createPaperWarp=function(canvas,mode){const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)return null;function compile(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}const prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(prog,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);const u={};['resolution','pointer','elapsed','pull','mode'].forEach(n=>u[n]=gl.getUniformLocation(prog,n));let x=.5,y=.5,strength=0,target=0;const start=performance.now();let disposed=false;
function draw(now){if(disposed||!canvas.isConnected){disposed=true;return}const r=canvas.getBoundingClientRect(),active=r.bottom>0&&r.top<innerHeight;if(active){const w=Math.max(2,Math.round(r.width)),h=Math.max(2,Math.round(r.height));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}strength+=(target-strength)*.09;gl.useProgram(prog);gl.uniform2f(u.resolution,w,h);gl.uniform2f(u.pointer,x,y);gl.uniform1f(u.elapsed,118+(now-start)*.00011);gl.uniform1f(u.pull,strength);gl.uniform1f(u.mode,mode);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}requestAnimationFrame(draw)}requestAnimationFrame(draw);return{move(e){const r=canvas.getBoundingClientRect();x=(e.clientX-r.left)/r.width;y=1-(e.clientY-r.top)/r.height;target=1},leave(){target=0}}};
})();
/* CPU projection of the same Apache-licensed warp field for a continuous, antialiased SVG line. */
(()=>{const fract=x=>x-Math.floor(x),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
function hash(x,y){let a=fract(x*.1031),b=fract(y*.1031),c=fract(x*.1031);let d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return fract((a+b)*c)}
function noise(x,y){let i=Math.floor(x),j=Math.floor(y),fx=fract(x),fy=fract(y);let u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
function field(x,y,t,hx,hy,pull){let n1=noise(x+t,y+t),n2=noise(x*2-t,y*2-t),ang=n1*Math.PI*2;x+=n2*Math.cos(ang);y+=n2*Math.sin(ang);let d=(x-hx)**2+(y-hy)**2,near=pull*Math.exp(-d/(2.4*2.4)),a=near*2.1,rx=x-hx,ry=y-hy;x=hx+(rx*Math.cos(a)-ry*Math.sin(a))*(1-near*.3);y=hy+(rx*Math.sin(a)+ry*Math.cos(a))*(1-near*.3);for(let i=1;i<=10;i++){x+=.8/i*Math.cos(t+i*1.5*y);y+=.8/i*Math.cos(t+i*x)}let fy=fract(y),bias=-.48*Math.sqrt(.22);return clamp(sm(0,.55,fy)*(1-sm(.45,1,fy))+bias)}
window.createPaperWarpLine=function(svg,path){let x=.5,y=.5,pull=0,target=0,last=0;const begin=performance.now();function draw(now){if(!svg.isConnected)return;const r=svg.getBoundingClientRect();if(now-last>35&&r.bottom>0&&r.top<innerHeight){last=now;pull+=(target-pull)*.13;let t=118+(now-begin)*.00011;let values=Array.from({length:361},(_,i)=>42-50*(field(i/360*7.2,.18,t,x*7.2,(y-.5)*2.4,pull)-.15));let coords=values.map((v,i)=>[i/360*1200,(values[Math.max(0,i-1)]+2*v+values[Math.min(360,i+1)])/4]);let d='M '+coords[0].join(' ');for(let i=1;i<coords.length;i++)d+=' L '+coords[i].map(v=>v.toFixed(2)).join(' ');path.setAttribute('d',d)}requestAnimationFrame(draw)}requestAnimationFrame(draw);return{move(e){let r=svg.getBoundingClientRect();x=(e.clientX-r.left)/r.width;y=1-(e.clientY-r.top)/r.height;target=1},leave(){target=0}}};
})();
