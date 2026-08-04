(function(){
  const canvas = document.getElementById('experienceCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w, h, dots = [];
  const spacing = 34;
  let pointer = { x: -9999, y: -9999 };

  // Quiet, one-line truths — scattered through the field instead of a repeated brand name.
  // Move through it and a few surface; the rest stay unsaid, like the newsletter itself.
  const WORDS = [
    'breathe', 'unlearn', 'become', 'arrive', 'soften', 'witness', 'return',
    'linger', 'notice', 'enough', 'unseen', 'release', 'attune', 'begin',
    'mend', 'stay', 'grow', 'listen', 'stillness', 'forgive', 'belong'
  ];

  function shuffle(arr){
    for (let i = arr.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function resize(){
    const rect = canvas.parentElement.getBoundingClientRect();
    w = canvas.width = rect.width * devicePixelRatio;
    h = canvas.height = rect.height * devicePixelRatio;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
    buildDots(rect.width, rect.height);
  }

  function buildDots(cw, ch){
    dots = [];
    const cols = Math.floor(cw / spacing);
    const rows = Math.floor(ch / spacing);
    if (cols < 1 || rows < 1) return;

    const grid = [];
    for (let r = 0; r < rows; r++){
      const row = [];
      for (let c = 0; c < cols; c++){
        const x = spacing/2 + c * spacing;
        const y = spacing/2 + r * spacing;
        const dot = { ox:x, oy:y, x, y, char: null };
        row.push(dot);
        dots.push(dot);
      }
      grid.push(row);
    }

    const pool = shuffle(WORDS.filter(word => word.length + 2 <= cols));
    const maxWords = Math.min(pool.length, Math.max(3, Math.floor((rows * cols) / 90)));
    let placed = 0, attempts = 0;
    while (placed < maxWords && attempts < maxWords * 15 && pool.length){
      attempts++;
      const word = pool[placed % pool.length];
      const r = Math.floor(Math.random() * rows);
      const startC = Math.floor(Math.random() * (cols - word.length + 1));
      let free = true;
      for (let k = -1; k <= word.length; k++){
        const cc = startC + k;
        if (cc < 0 || cc >= cols) continue;
        if (grid[r][cc].char) { free = false; break; }
      }
      if (!free) continue;
      for (let k = 0; k < word.length; k++){
        grid[r][startC + k].char = word[k];
      }
      placed++;
    }
  }

  function draw(){
    const cw = canvas.width / devicePixelRatio;
    const ch = canvas.height / devicePixelRatio;
    ctx.clearRect(0,0,cw,ch);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const d of dots){
      const dx = d.ox - pointer.x;
      const dy = d.oy - pointer.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const radius = 140;

      let targetX = d.ox, targetY = d.oy, size = 1.6, fontSize = 11;

      if (dist < radius){
        const force = (1 - dist/radius);
        const angle = Math.atan2(dy, dx);
        targetX = d.ox + Math.cos(angle) * force * 26;
        targetY = d.oy + Math.sin(angle) * force * 26;
        size = 1.6 + force * 3.2;
        fontSize = 11 + force * 13;
      }

      d.x += (targetX - d.x) * 0.18;
      d.y += (targetY - d.y) * 0.18;

      const distNow = Math.sqrt((d.ox-pointer.x)**2 + (d.oy-pointer.y)**2);
      const nearFactor = Math.max(0, 1 - distNow/radius);
      ctx.fillStyle = nearFactor > 0.05
        ? `rgba(196,112,63,${0.35 + nearFactor*0.55})`
        : 'rgba(27,27,24,0.16)';

      if (d.char){
        ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;
        ctx.fillText(d.char, d.x, d.y);
      } else {
        ctx.beginPath();
        ctx.arc(d.x, d.y, size, 0, Math.PI*2);
        ctx.fill();
      }
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  function setPointer(x, y){
    const rect = canvas.getBoundingClientRect();
    pointer.x = x - rect.left;
    pointer.y = y - rect.top;
  }

  canvas.addEventListener('mousemove', (e) => setPointer(e.clientX, e.clientY));
  canvas.addEventListener('mouseleave', () => { pointer.x = -9999; pointer.y = -9999; });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches[0]) setPointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive:true });
  canvas.addEventListener('touchend', () => { pointer.x = -9999; pointer.y = -9999; });

  window.addEventListener('resize', resize);
  resize();
  draw();
  if (reduceMotion && document.fonts) document.fonts.ready.then(draw);
})();
