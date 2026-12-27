/* Integer rectangles with a top-left origin. Coordinates are half-open. */
const Panels = (() => {
  const modes = ['rows', 'cover', 'proof'];
  function tracks(start, span, count, gap) {
    const room = span - gap * (count - 1);
    if (room < count) throw new RangeError('Reduce the gap or margin to fit the panels.');
    const edge = i => Math.round(i * room / count);
    return Array.from({length: count}, (_,i) => [start + edge(i) + i*gap, edge(i+1)-edge(i)]);
  }

  function build({width, height, gap, margin, mode}) {
    if (!modes.includes(mode)) throw new RangeError('Choose one of the three layouts.');
    if (![width,height,gap,margin].every(Number.isSafeInteger) ||
        Math.min(width,height) < 240 || Math.max(width,height) > 16384 ||
        Math.min(margin,gap) < 0 || Math.max(margin,gap) > 4096) {
      throw new RangeError('Use whole pixels. Sides must be 240–16,384 and spacing 0–4,096.');
    }
    const innerW = width - margin * 2, innerH = height - margin * 2;
    const panels = [];
    function row([y,h], count) {
      for (const [x,w] of tracks(margin,innerW,count,gap)) {
        panels.push({id:panels.length+1,x,y,w,h});
      }
    }
    if (mode === 'cover') {
      // The first area spans two of four rows and the gutter between them.
      const r = tracks(margin,innerH,4,gap);
      row([margin,r[1][0]+r[1][1]-margin],1);
      row(r[2],3);
      row(r[3],3);
    } else {
      const counts = mode === 'rows' ? [3,2,2] : [2,2];
      tracks(margin,innerH,counts.length,gap).forEach((r,i)=>row(r,counts[i]));
    }
    return {width,height,gap,margin,mode,panels};
  }

  function fit({x,y,w,h}, sourceW=9, sourceH=16) {
    const k = Math.min(w/sourceW,h/sourceH);
    const fw = Math.max(1,Math.round(sourceW*k)), fh = Math.max(1,Math.round(sourceH*k));
    return {x:x+Math.floor((w-fw)/2), y:y+Math.floor((h-fh)/2), w:fw, h:fh};
  }

  function csv({panels}) {
    const cells = p=>[p.x,p.y,p.w,p.h];
    return ['panel,x,y,width,height,fit_x,fit_y,fit_width,fit_height',
      ...panels.map(p=>[p.id,...cells(p),...cells(fit(p))].join(','))].join('\r\n')+'\r\n';
  }

  function guide({panels,width,height},inset) {
    function line({x,y,w,h},id) {
      return '  <rect id="'+id+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
    }
    const outlines = panels.map(p=>line(p,'panel-'+p.id));
    const inner = inset ? ['<g stroke="#e24825" stroke-dasharray="5 4">',
      ...panels.map(p=>line(fit(p),'fit-'+p.id)),'</g>'] : [];
    return ['<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+
      '" viewBox="0 0 '+width+' '+height+'">','<title>Contact sheet guides in pixels</title>',
      '<g fill="none" stroke="#182d2c" stroke-width="1">', ...outlines,...inner,'</g>','</svg>'].join('\n');
  }
  return {build,fit,guide,csv,modes};
})();
if (typeof module === 'object') module.exports = Panels;
