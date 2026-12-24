// A bevelled six-arm mark. Render only while the pointer is moving.
(() => {
  const canvas = document.querySelector('.mark-canvas');
  const stage = canvas.closest('.brand-object');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  // Keep the still image until a mouse actually moves over the mark.
  stage.addEventListener('pointermove', function start(event) {
    if (event.pointerType !== 'mouse' || motion.matches || !pointer.matches || document.getElementById('intro')) return;
    stage.removeEventListener('pointermove', start);
    init(event);
  });

  function init(firstMove) {
    const gl = canvas.getContext('webgl2', {
      alpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true
    });
    if (!gl) return;
    const program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, '#version 300 es\n' + source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return false;
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
      return true;
    }
    if (!attach(gl.VERTEX_SHADER, `
      void main() {
        vec2 uv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
        gl_Position = vec4(uv * 2. - 1., 0., 1.);
      }`)) return;
    if (!attach(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform vec2 tilt;
      uniform float size;
      out vec4 pixel;
      mat2 rot(float a) {
        return mat2(cos(a), sin(a), -sin(a), cos(a));
      }
      float arm(vec3 p) {
        vec3 d = abs(p) - vec3(.864, .138, .127);
        return length(max(d, 0.)) + min(max(d.x, max(d.y,d.z)),0.) - .112;
      }
      float joinArms(float a, float b) {
        float h = max(.085 - abs(a-b), 0.);
        return min(a,b) - h*h / .34;
      }
      float shape(vec3 p) {
        p.xz = rot(.43 + tilt.x) * p.xz;
        p.yz = rot(.39 + tilt.y) * p.yz;
        p.xy = rot(-.29) * p.xy;
        p.z *= 1. + .14 * dot(p.xy,p.xy);
        float d = arm(p);
        p.xy = rot(1.047198) * p.xy;
        d = joinArms(d,arm(p));
        p.xy = rot(1.047198) * p.xy;
        return joinArms(d,arm(p));
      }
      vec3 normal(vec3 p) {
        vec2 e = vec2(.0012,0);
        return normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),
                              shape(p+e.yxy)-shape(p-e.yxy),
                              shape(p+e.yyx)-shape(p-e.yyx)));
      }
      float softbox(vec3 r,vec3 axis,float width,float height,float blur) {
        vec3 z = normalize(axis), x = normalize(cross(z,vec3(0,1,0)));
        vec2 q = vec2(dot(r,x),dot(r,cross(x,z)));
        return step(0.,dot(r,z)) * (1.-smoothstep(-blur,blur,
          max(abs(q.x)-width,abs(q.y)-height)));
      }
      void main() {
        vec2 uv = (gl_FragCoord.xy / size - .5) * 2.22;
        vec3 eye = vec3(0.,0.,5.4);
        vec3 ray = normalize(vec3(uv,-5.4));
        float t = 4.32;
        float d;
        for(int i=0;i<60;i++){
          d = shape(eye+t*ray);
          if(d < .00045 || t > 6.5) break;
          t += .89*d;
        }
        if(t>6.5 || d>.0015) {pixel=vec4(0.);return;}
        vec3 p=eye+t*ray,n=normal(p),r=reflect(ray,n);
        float facing = clamp(dot(n,-ray),0.,1.);
        float fres = pow(1.-facing,3.);
        vec3 key = normalize(vec3(-.55,.8,.55));
        float diff = clamp(.46+.57*dot(n,key)+.14*n.z,0.,1.);
        float ao = clamp(shape(p+n*.26)/.26,.28,1.);
        float shadow = clamp(shape(p+key*.32)*4.,0.,1.);
        vec3 red = mix(vec3(.24,.002,.012),vec3(1.,.074,.038),smoothstep(.15,.89,diff));
        red += vec3(.09,.09,.05)*max(0.,n.y);
        red *= (.52+.48*ao)*(.6+.4*shadow)*(.91+.1*p.y+.075*p.z);
        red += vec3(.13,.012,.012)*max(0.,-n.y);
        float spec = softbox(r,vec3(-.44,.76,.55),.64,.085,.045)*.78
                   + softbox(r,vec3(.9,.1,.42),.043,.69,.045)*.48
                   + softbox(r,vec3(-.82,.4,-.32),.13,.76,.055)*.64
                   + softbox(r,vec3(.18,.86,-.55),.84,.1,.044)*.68
                   + softbox(r,vec3(-.3,.5,.84),.7,.38,.23)*.11
                   + softbox(r,vec3(.42,-.86,-.32),.6,.055,.025)*.38;
        red += vec3(1.,.93,.88)*spec*ao + fres*vec3(.58,.24,.2);
        pixel=vec4(red,1.);
      }`)) return;
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const tilt = gl.getUniformLocation(program, 'tilt');
    const size = gl.getUniformLocation(program, 'size');
    let x = 0, y = 0, dx = 0, dy = 0, frame = 0, last = 0;
    let limit = 520;
    function reset() {
      cancelAnimationFrame(frame);
      frame = last = x = y = dx = dy = 0;
      canvas.classList.remove('rendered');
      canvas.parentElement.classList.remove('active');
    }
    function draw(now) {
      frame = 0;
      if (motion.matches || document.hidden || gl.isContextLost()) return reset();
      const elapsed = last ? now - last : 16;
      last = now;
      if (elapsed > 40) limit = Math.max(280, limit - 80);
      const ease = 1 - Math.exp(-elapsed / 92);
      x += (dx - x) * ease;
      y += (dy - y) * ease;
      const moving = Math.abs(dx-x) + Math.abs(dy-y) > .001;
      if (!moving && !dx && !dy) return reset();
      const res = moving ? Math.min(limit, stage.clientWidth) :
        Math.min(1024, limit * 2, Math.round(stage.clientWidth * devicePixelRatio));
      if (canvas.width !== res) canvas.width = canvas.height = res;
      gl.viewport(0,0,res,res);
      gl.uniform1f(size,res);
      gl.uniform2f(tilt,x,y);
      gl.drawArrays(gl.TRIANGLES,0,3);
      canvas.classList.add('rendered');
      canvas.parentElement.classList.add('active');
      if (moving) frame = requestAnimationFrame(draw);
      else last = 0;
    }
    function aim(a, b) {
      dx = a;
      dy = b;
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function track(e) {
      if (motion.matches || e.pointerType !== 'mouse') return;
      const b = stage.getBoundingClientRect();
      aim(((e.clientX - b.left) / b.width - .5) * .62, ((e.clientY - b.top) / b.height - .5) * .53);
    }
    canvas.addEventListener('webglcontextlost', reset);
    if (motion.addEventListener) motion.addEventListener('change', reset);
    document.addEventListener('visibilitychange', reset);
    window.addEventListener('resize', reset);
    stage.addEventListener('pointermove', track);
    stage.addEventListener('pointerleave', () => aim(0,0));
    track(firstMove);
  }
})();
