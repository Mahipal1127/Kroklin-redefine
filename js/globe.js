(() => {
  const map = document.querySelector('.profile-map');
  const canvas = map.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Natural Earth 1:110m land. Latitude followed by west/east longitude pairs.
  const land = [
    [-89,-180.0,180.0],
    [-87,-180.0,180.0],
    [-85,-180.0,-162.9,-143.1,180.0],
    [-83,-153.2,-58.5,-57.5,166.5],
    [-81,-148.7,-70.0,-60.2,-60.2,-51.5,-50.2,-35.2,160.0],
    [-79,-162.9,-159.6,-155.4,-78.0,-50.1,-43.6,-35.9,164.5],
    [-77,-158.3,-157.8,-149.2,-77.0,-29.6,163.5],
    [-75,-139.3,-108.3,-105.2,-103.3,-100.3,-63.9,-17.2,165.2],
    [-73,-103.5,-98.8,-89.7,-88.4,-68.9,-60.8,-14.7,170.0],
    [-71,-72.0,-68.4,-67.8,-61.6,-7.0,-6.1,2.9,69.0,72.5,168.6],
    [-69,-71.0,-70.1,-68.0,-63.8,33.1,35.3,40.6,69.7,78.2,155.6],
    [-67,-67.4,-64.6,50.3,58.1,87.1,89.0,100.2,117.8,121.3,145.7],
    [-65,-63.8,-62.4],
    [-55,-71.1,-67.0,-66.8,-65.3],
    [-53,-74.5,-74.0,-73.4,-70.9,-70.3,-68.3],
    [-51,-75.0,-69.1],
    [-49,-75.6,-67.3,68.8,70.0],
    [-47,-74.2,-66.6],
    [-45,-74.5,-65.5,167.2,171.1],
    [-43,-74.3,-73.6,-72.9,-64.5,145.7,147.5,147.6,147.9,170.6,173.2],
    [-41,-73.9,-65.0,-64.2,-62.7,144.7,146.0,146.9,148.3,172.1,173.1,173.8,174.0,174.8,176.2],
    [-39,-73.3,-62.3,146.3,146.4,174.2,178.1],
    [-37,-73.1,-56.9,139.9,150.0,174.5,175.2,175.3,175.8],
    [-35,-72.3,-57.7,116.6,118.1,137.1,137.8,138.4,150.8,172.9,173.5],
    [-33,-71.6,-52.6,18.1,27.8,115.7,124.2,134.3,137.7,137.8,151.8],
    [-31,-71.7,-50.7,17.8,30.2,115.4,153.1],
    [-29,-71.5,-49.3,16.6,31.9,114.8,153.5],
    [-27,-70.8,-48.5,15.2,32.7,113.8,153.1],
    [-25,-70.6,-47.7,14.7,33.8,44.1,46.9,113.7,152.6],
    [-23,-70.3,-43.2,14.4,35.5,43.4,47.8,113.8,150.8],
    [-21,-70.1,-40.8,13.4,35.0,43.9,48.4,116.1,149.1,164.7,165.7],
    [-19,-70.3,-39.7,12.6,35.7,44.3,49.1,121.5,146.5],
    [-17,-72.2,-39.1,11.7,38.8,44.2,49.6,122.5,123.3,123.8,139.0,141.0,145.9,178.7,178.8],
    [-15,-75.6,-38.9,12.1,40.6,47.2,50.4,125.0,135.5,141.7,145.4,166.6,167.1],
    [-13,-76.6,-38.4,12.9,40.6,48.8,49.8,130.3,136.6,141.6,143.5],
    [-11,-77.8,-37.0,13.7,40.5,142.2,142.7],
    [-9,-78.7,-35.1,12.9,39.5,116.8,117.5,124.7,126.2,140.9,143.4,146.6,148.7,160.9,161.2],
    [-7,-80.0,-34.8,12.8,39.5,106.3,112.6,138.6,147.1,156.7,157.1],
    [-5,-81.3,-36.7,11.9,39.1,103.8,105.8,119.5,120.4,122.4,123.2,137.0,145.9,151.3,152.2],
    [-3,-80.0,-39.8,10.1,40.2,101.6,106.1,110.7,111.6,111.7,116.4,118.9,120.3,120.9,122.3,128.1,130.1,132.3,134.8,135.7,142.0,151.3,151.8],
    [-1,-80.8,-48.6,-48.3,-46.4,8.8,42.0,100.3,103.9,109.4,117.2,119.4,120.5,121.4,122.8,123.0,123.3,130.6,134.1],
    [1,-79.5,-50.0,9.5,44.0,99.0,102.8,109.0,118.9,120.5,121.8,124.2,124.9,127.4,128.7],
    [3,-77.7,-50.9,9.8,46.7,97.4,99.8,101.3,103.5,112.4,117.5],
    [5,-77.4,-52.4,-9.2,-5.8,-3.4,-1.1,5.3,48.3,95.4,97.7,100.4,103.3,114.8,118.9],
    [7,-77.7,-58.5,-12.0,49.5,79.8,81.7,99.6,100.9,122.0,122.2,124.0,125.6,125.9,126.5],
    [9,-83.6,-82.2,-81.8,-81.7,-80.7,-77.8,-76.4,-60.8,-13.3,50.5,76.6,78.5,79.9,81.0,98.3,100.0,104.9,105.7,117.6,118.1,125.5,126.3],
    [11,-85.8,-83.7,-75.0,-71.6,-71.3,-68.4,-15.1,43.6,47.2,51.0,75.9,79.9,98.6,99.5,103.2,108.4,119.3,119.6,122.0,122.9,123.9,124.1,124.4,125.0],
    [13,-87.6,-87.5,-87.3,-83.5,-16.8,42.6,43.3,45.3,74.8,80.3,98.5,100.1,100.9,109.3,120.6,121.5,123.3,124.2],
    [15,-92.7,-83.2,-17.1,40.4,42.8,50.6,74.2,80.0,97.8,108.9,120.1,121.5],
    [17,-100.4,-88.2,-16.4,38.9,42.4,54.1,54.5,54.9,73.3,82.2,94.5,107.1,120.4,122.5],
    [19,-155.8,-155.6,-104.4,-96.0,-91.2,-87.6,-72.7,-69.1,-16.2,37.4,41.1,57.7,72.9,84.6,93.8,105.7,108.6,110.5],
    [21,-156.6,-156.6,-105.3,-97.3,-90.3,-86.8,-78.4,-75.6,-17.1,37.2,39.3,58.8,70.3,71.8,72.7,87.0,92.2,107.2,109.6,110.7],
    [23,-110.1,-109.6,-106.2,-97.8,-83.1,-80.3,-16.3,35.7,38.8,59.2,69.1,116.2,120.2,121.3],
    [25,-112.2,-110.8,-108.3,-97.5,-78.3,-77.8,-14.9,34.8,37.2,50.7,50.8,51.5,54.9,56.4,66.8,119.0,121.2,121.9],
    [27,-114.1,-112.0,-110.2,-97.4,-82.4,-80.1,-77.8,-77.7,-13.5,33.7,35.9,49.6,53.2,55.9,56.9,120.4],
    [29,-114.6,-113.5,-112.2,-95.3,-82.9,-80.9,-10.6,32.6,32.8,34.6,34.8,48.2,50.8,121.9],
    [31,-116.4,-114.8,-113.2,-81.4,-9.8,17.2,20.0,28.5,29.2,31.9,32.0,33.3,33.8,121.9],
    [33,-117.3,-79.5,-8.9,12.0,35.1,120.9,129.6,131.9,132.4,133.1],
    [35,-120.7,-76.2,-6.3,10.8,24.7,26.1,32.3,34.0,36.0,119.2,126.4,128.7,132.2,139.9],
    [37,-122.2,-76.3,-8.9,-7.6,-6.9,-1.8,6.0,7.5,8.6,10.2,10.8,11.1,14.3,15.3,21.6,22.9,27.4,50.7,53.8,122.5,126.8,129.4,136.5,137.1,137.6,140.9],
    [39,-123.7,-76.4,-76.3,-75.3,-74.9,-74.8,-9.5,-0.1,8.7,8.9,16.1,17.1,20.5,23.0,26.8,49.1,53.8,117.8,121.2,121.5,125.2,127.8,139.8,141.7],
    [41,-124.2,-73.5,-73.2,-72.1,-8.8,0.8,8.9,9.4,13.8,17.2,19.4,27.6,29.1,38.2,38.7,49.3,54.7,129.7,140.2,141.5],
    [43,-124.4,-70.7,-9.4,3.1,9.4,9.4,10.5,13.9,17.3,27.9,40.9,47.5,51.8,131.8,132.6,134.0,140.1,144.1],
    [45,-124.0,-67.1,-65.0,-62.0,-1.3,12.4,13.8,14.1,14.9,29.5,33.5,35.6,37.0,47.1,51.3,136.7,141.8,142.6],
    [47,-124.1,-70.9,-70.2,-64.8,-64.1,-64.0,-60.5,-60.5,-55.9,-55.2,-54.1,-52.9,-2.2,37.4,39.0,51.1,51.4,138.6,141.9,143.4],
    [49,-125.8,-123.9,-122.8,-68.6,-66.9,-64.6,-58.6,-53.6,-1.7,140.2,141.9,143.0,144.5,144.6],
    [51,-127.5,-58.9,-57.1,-55.9,-4.6,1.0,1.9,140.6,142.2,143.5],
    [53,-132.5,-132.0,-129.2,-81.9,-78.7,-55.7,-9.2,-6.2,-4.7,0.4,4.7,141.3,141.7,143.2,156.0,158.8],
    [55,-163.9,-162.3,-130.8,-82.3,-78.7,-58.3,-7.8,-6.4,-5.0,-1.4,8.5,9.9,11.7,12.2,20.5,135.6,155.5,162.0],
    [57,-158.7,-156.5,-154.5,-153.3,-133.3,-89.7,-76.6,-61.4,-6.1,-2.2,8.4,10.3,12.1,16.4,21.3,138.8,156.2,163.1],
    [59,-162.0,-160.5,-160.3,-153.5,-138.8,-94.7,-78.3,-69.3,-66.0,-63.4,5.5,9.6,10.9,17.9,23.4,142.1,151.3,153.8,159.7,163.0],
    [61,-165.4,-151.3,-150.5,-94.1,-77.8,-69.6,-48.5,-42.9,5.1,17.5,21.4,156.1,159.8,161.2,163.4,172.3],
    [63,-169.6,-169.4,-164.7,-90.8,-71.2,-67.6,-66.4,-64.9,-50.8,-42.2,7.1,18.4,21.4,179.3],
    [65,-180.0,-180.0,-176.0,-172.5,-166.8,-87.2,-86.2,-83.5,-78.2,-66.8,-63.9,-63.9,-52.2,-40.4,-23.0,-13.8,11.2,21.2,25.0,34.9,36.9,37.7,40.2,180.0],
    [67,-180.0,-175.0,-174.6,-173.4,-163.3,-81.7,-73.0,-63.5,-53.6,-33.8,13.8,41.1,44.2,45.6,47.9,72.2,74.0,180.0],
    [69,-164.2,-137.6,-136.3,-117.5,-113.8,-107.8,-104.8,-102.2,-98.6,-98.1,-97.4,-95.8,-94.3,-90.5,-89.7,-88.7,-85.6,-81.3,-76.6,-67.7,-51.2,-25.9,17.4,36.7,61.0,65.6,68.4,72.6,74.8,169.0,170.8,179.9],
    [71,-180.0,-178.2,-157.6,-154.8,-123.2,-122.6,-117.9,-104.5,-96.4,-92.5,-89.0,-71.3,-52.6,-25.3,-24.6,-21.9,24.5,25.8,26.5,29.0,53.5,56.9,66.7,72.5,73.8,130.5,131.5,152.4,156.3,157.4,178.8,180.0],
    [73,-124.8,-117.5,-116.6,-114.3,-108.3,-106.3,-105.9,-105.1,-100.9,-98.0,-96.0,-91.9,-89.5,-86.4,-85.2,-81.1,-80.2,-76.3,-55.4,-23.0,53.0,56.4,69.8,70.3,80.6,122.4,123.2,128.6],
    [75,-112.6,-106.4,-100.5,-98.2,-96.7,-93.6,-92.5,-79.9,-58.3,-20.4,55.7,60.7,87.0,112.6,137.8,144.5,146.9,150.5],
    [77,-120.7,-116.3,-96.9,-94.3,-89.2,-79.6,-78.9,-77.9,-71.4,-18.5,15.1,17.2,101.3,106.6],
    [79,-105.4,-102.3,-93.9,-87.3,-85.4,-76.2,-68.7,-19.4,11.1,21.4,95.4,100.0,100.9,104.1],
    [81,-94.3,-91.8,-89.7,-67.5,-64.8,-13.9,93.7,96.9],
    [83,-81.3,-65.4,-44.7,-23.0]
  ];

  const world = map.querySelector('.world');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rad = Math.PI / 180;
  const radius = 202;
  const home = { lon: 34 * rad, lat: 22 * rad };
  let { lon, lat } = home;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

  function xyz(latitude, longitude) {
    const ring = Math.cos(latitude * rad);
    return [ring * Math.sin(longitude * rad), Math.sin(latitude * rad), ring * Math.cos(longitude * rad)];
  }

  // Precompute the surface and route geometry in the same unit sphere.
  const dots = [];
  for (const [latitude, ...edges] of land) {
    const step = 2 / Math.cos(latitude * rad);
    for (let i = 0; i < edges.length; i += 2) {
      for (let x = Math.ceil(edges[i] / step) * step; x < edges[i + 1]; x += step) {
        dots.push(xyz(latitude, x));
      }
    }
  }
  const grid = [];
  for (let x = -180; x < 180; x += 20) {
    grid.push(Array.from({ length: 61 }, (_, i) => xyz(i * 3 - 90, x)));
  }
  for (let y = -60; y <= 60; y += 20) {
    grid.push(Array.from({ length: 121 }, (_, i) => xyz(y, i * 3 - 180)));
  }

  const origin = xyz(23, 78);
  // Spherical interpolation keeps the endpoints on Earth while the middle
  // of each route rises above the surface, even when viewed edge-on.
  function arc(end, height) {
    const angle = Math.acos(origin.reduce((sum, v, i) => sum + v * end[i], 0));
    return Array.from({ length: 81 }, (_, i) => {
      const t = i / 80;
      const r = (1 + height * Math.sin(Math.PI * t)) / Math.sin(angle);
      const a = r * Math.sin((1 - t) * angle);
      const b = r * Math.sin(t * angle);
      return origin.map((v, j) => a * v + b * end[j]);
    });
  }

  function label(name, anchor) {
    const tag = document.createElement('span');
    tag.className = name === 'India' ? 'map-pin origin-pin' : 'map-pin';
    tag.textContent = name;
    world.append(tag);
    return { tag, anchor };
  }
  const india = label('India', origin);
  const routes = [
    ['Canada', 51, -92, .23], ['USA', 34, -81, .16],
    ['UK', 56, -4, .20], ['Germany', 49, 12, .11],
    ['Brazil', -12, -42, .21], ['UAE', 25, 55, .075],
    ['South Africa', -26, 28, .12], ['Australia', -30, 130, .21],
    ['Singapore', 1, 104, .095], ['Japan', 36, 139, .17]
  ].map(([name, y, x, height]) => {
    const end = xyz(y, x);
    return { ...label(name, end), points: arc(end, height) };
  });
  const labels = [india, ...routes];

  const surface = document.createElement('canvas');
  const base = surface.getContext('2d');
  let width, stroke, dirty = true;
  function layoutLabels(project, samples) {
    const placed = [];
    const gap = 7 * stroke;
    for (const item of labels) {
      const [x, y, z] = project(item.anchor);
      const { tag, w, h } = item;
      // Avoid drawing labels across a curve or another label. Slightly prefer
      // the previous side to keep names stable as the globe turns.
      const dx = (x < 320 ? -1 : 1) * (w / 2 + gap);
      const dy = (y < 260 ? -1 : 1) * (h / 2 + gap);
      const offsets = [[dx, 0], [0, dy], [0, -dy], [-dx, 0],
        [dx, dy], [dx, -dy], [-dx, dy], [-dx, -dy]];
      let best, cost = Infinity;
      if (z > -.42) {
        for (const [u, v] of offsets) {
          const left = x + u - w / 2, top = y + v - h / 2;
          if (left < 1 || left + w > 639 || top < 1 || top + h > 519) continue;
          if (placed.some(b => left < b.right && left + w > b.left && top < b.bottom && top + h > b.top)) continue;
          let score = u && v ? 2 : 0;
          if (item.u === u && item.v === v) score -= 3;
          for (const [px, py] of samples) {
            if (px > left - 3 && px < left + w + 3 && py > top - 3 && py < top + h + 3) score++;
          }
          if (score < cost) {
            best = { left, top, u, v };
            cost = score;
          }
        }
      }
      if (best) {
        const { left, top, u, v } = best;
        item.u = u;
        item.v = v;
        placed.push({ left: left - 5, right: left + w + 5, top: top - 4, bottom: top + h + 4 });
        tag.style.transform = 'translate(' + left * width / 640 + 'px,' + top * width / 640 + 'px)';
      }
      tag.style.opacity = best ? clamp((z + .42) / .17, 0, 1) : 0;
    }
  }

  // Only the light on each route moves while the camera is at rest.
  function rotateScene() {
    const cy = Math.cos(lon), sy = Math.sin(lon);
    const cp = Math.cos(lat), sp = Math.sin(lat);
    function project([x, y, z]) {
      const d = x * sy + z * cy;
      return [320 + radius * (x * cy - z * sy), 260 - radius * (y * cp - d * sp), y * sp + d * cp];
    }

    base.clearRect(0, 0, 640, 520);
    const ocean = base.createRadialGradient(236, 169, 10, 320, 260, radius);
    ocean.addColorStop(0, '#fff');
    ocean.addColorStop(.75, '#fbf1ed');
    ocean.addColorStop(.95, '#f2deda');
    ocean.addColorStop(1, '#eacac7');
    base.beginPath();
    base.arc(320, 260, radius, 0, Math.PI * 2);
    base.fillStyle = ocean;
    base.fill();
    base.strokeStyle = '#d8182050';
    base.lineWidth = 1.1;
    base.stroke();
    base.beginPath();
    for (const line of grid) {
      let visible = false;
      for (const point of line) {
        const [x, y, depth] = project(point);
        if (depth > 0) {
          if (visible) base.lineTo(x, y);
          else base.moveTo(x, y);
        }
        visible = depth > 0;
      }
    }
    base.strokeStyle = '#d8182026';
    base.stroke();
    base.beginPath();
    for (const dot of dots) {
      const [x, y, depth] = project(dot);
      if (depth <= 0) continue;
      const r = .7 + 1.48 * Math.sqrt(depth);
      base.moveTo(x + r, y);
      base.arc(x, y, r, 0, Math.PI * 2);
    }
    base.fillStyle = '#d81820bb';
    base.fill();

    // Split arcs at the silhouette. The far side shows faintly through the globe.
    const samples = [];
    for (const route of routes) {
      route.parts = [];
      let prev, part;
      for (const [i, point] of route.points.entries()) {
        const [x, y, z] = project(point);
        const behind = z < 0 && (x - 320) ** 2 + (y - 260) ** 2 < radius ** 2;
        if (!behind && i % 2 === 0) samples.push([x, y]);
        if (!part || part.behind !== behind) {
          part = { behind, path: new Path2D(), start: prev?.t || 0, length: 0 };
          part.path.moveTo(prev?.x ?? x, prev?.y ?? y);
          route.parts.push(part);
        }
        part.path.lineTo(x, y);
        if (prev) part.length += Math.hypot(x - prev.x, y - prev.y);
        prev = { x, y, t: part.start + part.length };
      }
      route.length = prev.t;
    }
    layoutLabels(project, samples);
    dirty = false;
  }
  const intro = 2100;
  let elapsed = reduced.matches ? intro : 0;
  function paint() {
    if (dirty) rotateScene();
    ctx.clearRect(0, 0, 640, 520);
    ctx.drawImage(surface, 0, 0, 640, 520);
    const t = Math.min(1, elapsed / intro);
    const reveal = t * t * (3 - 2 * t);

    // A continuous base stays in place after the one-time reveal. Only the
    // short highlight travels along it. Its phase is shared across arc parts.
    for (const behind of [true, false]) {
      ctx.globalAlpha = behind ? .22 : 1;
      for (const route of routes) {
        const length = route.length;
        const period = Math.max(85, length * .68);
        const phase = (elapsed - intro) * .08;
        for (const part of route.parts) {
          const visible = length * reveal - part.start;
          if (part.behind !== behind || visible <= 0) continue;
          ctx.lineDashOffset = 0;
          ctx.setLineDash(t < 1 && visible < part.length ? [visible, length] : []);
          ctx.strokeStyle = '#fff9';
          ctx.lineWidth = 5 * stroke;
          ctx.stroke(part.path);
          ctx.strokeStyle = '#191919';
          ctx.lineWidth = 2.2 * stroke;
          ctx.stroke(part.path);
          if (t === 1 && !reduced.matches) {
            ctx.lineDashOffset = part.start - phase;
            ctx.setLineDash([period * .21, period * .79]);
            ctx.strokeStyle = '#f43632';
            ctx.lineWidth = 2.7 * stroke;
            ctx.stroke(part.path);
          }
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  let frame, last, inView = false, drag;
  let speedX = 0, speedY = 0;
  function turn(dx, dy) {
    lon -= dx;
    lat = clamp(lat + dy, -1.36, 1.36);
    dirty = true;
  }
  function tick(now) {
    const delta = clamp(now - last, 0, 80);
    const spinning = Math.abs(speedX) + Math.abs(speedY) > .000025;
    if (drag || spinning || dirty || delta >= 30) {
      last = now;
      elapsed += delta;
      if (!drag && spinning) {
        turn(speedX * delta, speedY * delta);
        const decay = Math.exp(-delta / 220);
        speedX *= decay;
        speedY *= decay;
      }
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!inView || document.hidden) return;
    if (reduced.matches) {
      speedX = speedY = 0;
      elapsed = Math.max(elapsed, intro);
    }
    paint();
    last = performance.now();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }

  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || drag) return;
    canvas.setPointerCapture(e.pointerId);
    speedX = speedY = 0;
    drag = e;
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.pointerId !== e.pointerId) return;
    const dx = (e.clientX - drag.clientX) * 3.7 / width;
    const dy = (e.clientY - drag.clientY) * 3.7 / width;
    const dt = Math.max(8, e.timeStamp - drag.timeStamp);
    speedX = clamp(dx / dt, -.004, .004);
    speedY = clamp(dy / dt, -.004, .004);
    drag = e;
    turn(dx, dy);
    if (reduced.matches) paint();
  });
  function release(e) {
    if (drag?.pointerId !== e.pointerId) return;
    if (e.type !== 'pointerup' || reduced.matches || e.timeStamp - drag.timeStamp > 75) {
      speedX = speedY = 0;
    }
    drag = null;
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, release);
  }
  canvas.addEventListener('keydown', e => {
    const steps = { ArrowLeft: [-.23, 0], ArrowRight: [.23, 0], ArrowUp: [0, -.18], ArrowDown: [0, .18] };
    if (e.key === 'Home') turn(lon - home.lon, home.lat - lat);
    else if (Array.isArray(steps[e.key])) turn(...steps[e.key]);
    else return;
    e.preventDefault();
    speedX = speedY = 0;
    if (reduced.matches) paint();
  });

  function resize() {
    width = world.getBoundingClientRect().width;
    if (!width) return;
    const scale = Math.min(2, devicePixelRatio || 1) * width / 640;
    stroke = clamp(485 / width, 1, 1.45);
    canvas.width = surface.width = Math.round(640 * scale);
    canvas.height = surface.height = Math.round(520 * scale);
    for (const context of [ctx, base]) context.setTransform(scale, 0, 0, scale, 0, 0);
    for (const item of labels) {
      item.w = item.tag.offsetWidth * 640 / width;
      item.h = item.tag.offsetHeight * 640 / width;
    }
    dirty = true;
    sync();
  }
  map.querySelector('img').remove();
  canvas.hidden = false;
  resize();
  document.fonts.ready.then(resize);
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(canvas);
})();
