// Each plot uses an orthographic projection and its own vertical scale.
(() => {
  const figure = document.getElementById('surfaces');
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const caption = figure.querySelector('figcaption span');
  const [previous, next] = figure.querySelectorAll('button');
  const blue = '#2449bd';
  const orange = '#e66229';
  const gaussian = (x, y) => Math.exp(-0.5 * (x*x + y*y));
  const entropyTerm = x => x > 0 ? -x * Math.log(x) : 0;
  const plots = [
    {
      name: 'Gaussian mixture',
      alt: 'Two peaks in a bivariate Gaussian mixture. The orange curve traces a cross section through their centers.',
      height: (x, y) => 136 * gaussian((x-.27)/.152, (y-.73)/.19)
          + 190 * gaussian((x-.69)/.153, (y-.31)/.172),
      point: (x,y,z) => [222 + 315*x - 202*y, 126 + 72*x + 104*y - z],
      track: x => 1-x
    },
    {
      name: 'Beta divergence',
      alt: 'Beta divergence at beta one. The trough marks equality between the two positive inputs. The orange curve shows a fixed second input.',
      height: (u,v) => {
        const x = .18 + u, y = .18 + v;
        return 140 * (x * Math.log(x/y) - x + y);
      },
      point: (x,y,z) => [222 + 315*x - 202*y, 135 + 74*x + 97*y - z],
      track: () => .75
    },
    {
      name: 'Ternary entropy',
      alt: 'Shannon entropy on the probability simplex for three outcomes. The orange median passes through the uniform distribution at the maximum.',
      height: (x, y) => 181 * (entropyTerm(x) + entropyTerm(y) + entropyTerm(1-x-y)),
      point: (x,y,z) => [280 + 256*x - 256*y, 171 + 124*x + 124*y - z],
      triangle: true,
      track: x => (1-x)/2
    }
  ];
  ctx.scale(2,2);
  function stroke(points, color, width, close=false) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    if (close) ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function dot([x,y]) {
    ctx.beginPath();
    ctx.arc(x, y, 4.1, 0, Math.PI*2);
    ctx.fillStyle = orange;
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  function draw(index) {
    const plot = plots[index];
    const {point, height, triangle} = plot;
    const project = (x,y) => point(x,y,height(x,y));
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.clearRect(0,0,560,320);
    // Faint reference grid and vertical guidelines behind the surface.
    ctx.setLineDash([3,5]);
    for (let i=0; i<=8; i++) {
      const t = i/8, end = triangle ? 1-t : 1;
      stroke([point(t,0,0),point(t,end,0)],'#abb8d2',.8);
      stroke([point(0,t,0),point(end,t,0)],'#abb8d2',.8);
    }
    for (const [x,y] of [[1,0],[0,1],[0,0]]) {
      stroke([point(x,y,0),point(x,y,120)],'#b6c3dc',1);
    }
    ctx.setLineDash([]);
    // Paint the mesh from back to front so nearer cells hide farther ones.
    const n = 48;
    const points = Array.from({length:n+1}, (_,i) =>
      Array.from({length:n+1}, (_,j) => project(i/n,j/n)));
    const tint = ctx.createLinearGradient(0,24,0,296);
    tint.addColorStop(0,'#a8bdfb');
    tint.addColorStop(.52,'#dbe6ff');
    tint.addColorStop(1,'#fbfbf8');
    for (let i=0; i<n; i++) {
      for (let j=0; j<(triangle ? n-i : n); j++) {
        const polygon = [points[i][j], points[i+1][j]];
        if (!triangle || i+j<n-1) polygon.push(points[i+1][j+1]);
        polygon.push(points[i][j+1]);
        ctx.beginPath();
        for (const [x,y] of polygon) ctx.lineTo(x,y);
        ctx.closePath();
        ctx.fillStyle = tint;
        ctx.fill();
        ctx.strokeStyle = blue;
        ctx.lineWidth = .82;
        ctx.stroke();
      }
    }
    const section = Array.from({length:201}, (_,i) => {
      const u = i/200;
      return project(u,plot.track(u));
    });
    stroke(section,'#fff9ef',3.6);
    stroke(section,orange,2.4);
    if (!index) {
      dot(section[54]);
      dot(section[138]);
    } else {
      dot(index === 1 ? section[150] : project(1/3,1/3));
    }
    canvas.setAttribute('aria-label', plot.alt);
    caption.innerHTML = '<b>Fig. 0' + (index + 1) + '</b>' + plot.name;
  }
  let active = 0;
  function change(step) {
    active = (active + step + plots.length) % plots.length;
    draw(active);
  }
  previous.addEventListener('click', () => change(-1));
  next.addEventListener('click', () => change(1));
  draw(active);
  figure.hidden = false;
})();
