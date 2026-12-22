(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChessWagerTableMoney = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  // The sprite already has a tilted face and baked sides. Use only its face;
  // new sides share the board's real camera instead of flattening the sprite.
  const SOURCE_FACE = Object.freeze([[5, 337], [171, 2], [357, 20], [250, 374]].map(Object.freeze));
  const SIZE_SCALE = 1.6, BASE_HEIGHT = -.24;
  const WORLD_FACE = Object.freeze([[-1.25, -.71875], [1.25, -.71875], [1.25, .71875], [-1.25, .71875]]
    .map(([x, z]) => Object.freeze([6.5 + x * SIZE_SCALE, -7.65 + z * SIZE_SCALE])));
  function geometry(model, camera, layers) {
    const count = Number.isSafeInteger(layers) && layers > 0 ? Math.min(12, layers) : 0;
    const height = count ? .08 + (count - 1) * .045 : 0;
    const quad = y => WORLD_FACE.map(([x, z]) => model.project3D(camera, [x, y, z]).slice(0, 2));
    return { count, height, ground: quad(BASE_HEIGHT), top: quad(BASE_HEIGHT + height),
      layers: Array.from({ length: count }, (_, i) => quad(BASE_HEIGHT + .08 + i * .045)) };
  }
  function createController({ document: doc, nodes }) {
    const win = doc.defaultView, model = win.ChessPortraitBoard3D, projection = win.ChessPortraitBoard;
    if (!nodes.cameraEnabled || !model || !projection || !doc.createElementNS) return null;
    const root = nodes.opponentStack, camera = model.createCamera(projection.SCENE_LAYOUT.normalBoardCorners),
      originalStyles = new Map(), ns = 'http://www.w3.org/2000/svg';
    let plane = null, previous = [], shape = null, dead = false;
    function svgNode(tag, attributes) {
      const node = doc.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attributes || {})) node.setAttribute(key, String(value));
      return node;
    }
    function sync() {
      if (dead) return;
      const images = [...root.querySelectorAll('.wager-loss-bundle')];
      if (plane?.parentElement === root && images.length === previous.length && images.every((image, i) => image === previous[i])) return;
      for (const image of originalStyles.keys()) if (!images.includes(image)) originalStyles.delete(image);
      shape = geometry(model, camera, images.length);
      if (!images.length) { plane?.remove(); previous = []; plane = null; return; }
      const points = [...shape.ground, ...shape.top],
        origin = [Math.min(...points.map(p => p[0])) - 4, Math.min(...points.map(p => p[1])) - 4],
        width = Math.max(...points.map(p => p[0])) - origin[0] + 4,
        height = Math.max(...points.map(p => p[1])) - origin[1] + 4,
        local = point => [point[0] - origin[0], point[1] - origin[1]],
        polygon = points => points.map(point => local(point).join(',')).join(' ');
      root.dataset.tableProjection = '1';
      for (const [key, value] of Object.entries({ x: (origin[0] - 500) / 1000, y: (origin[1] - 832 * .4) / 1000, width: width / 1000, height: height / 1000 })) {
        root.style.setProperty('--wager-history-' + key, String(value));
      }
      if (plane?.parentElement === root) for (const image of images) root.appendChild(image);
      plane?.remove();
      plane = doc.createElement('div'); plane.className = 'wager-history-plane';
      plane.style.width = width + 'px'; plane.style.height = height + 'px';
      root.appendChild(plane);
      const svg = svgNode('svg', { width, height, viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' });
      svg.classList.add('wager-history-edges');
      const ground = shape.ground, top = shape.top;
      svg.appendChild(svgNode('polygon', { points: polygon(ground.map(p => [p[0] + 1.5, p[1] + 1.5])), fill: '#21140f35' }));
      svg.appendChild(svgNode('polygon', { points: polygon([top[1], top[2], ground[2], ground[1]]), fill: '#a58f73' }));
      svg.appendChild(svgNode('polygon', { points: polygon([top[2], top[3], ground[3], ground[2]]), fill: '#d8c6a9' }));
      const lineCount = Math.min(52, 5 + images.length * 3);
      for (let i = 1; i < lineCount; i++) {
        const at = BASE_HEIGHT + shape.height * i / lineCount,
          edge = WORLD_FACE.map(([x, z]) => model.project3D(camera, [x, at, z]).slice(0, 2));
        svg.appendChild(svgNode('polyline', { points: polygon([edge[1], edge[2], edge[3]]), fill: 'none', stroke: '#79664b70', 'stroke-width': .42 }));
      }
      plane.appendChild(svg);
      images.forEach((image, index) => {
        if (!originalStyles.has(image)) originalStyles.set(image, image.getAttribute('style'));
        image.style.width = '382px'; image.style.height = '410px'; image.style.left = '0'; image.style.top = '0'; image.style.bottom = 'auto';
        image.style.transformOrigin = '0 0';
        image.style.clipPath = 'polygon(' + SOURCE_FACE.map(([x, y]) => (x / 382 * 100) + '% ' + (y / 410 * 100) + '%').join(',') + ')';
        image.style.transform = projection.matrix3d(projection.homography(SOURCE_FACE, shape.layers[index].map(local)));
        plane.appendChild(image);
      });
      previous = images;
      shape.origin = origin; shape.width = width; shape.boundsHeight = height;
    }
    return Object.freeze({ sync,
      snapshot: () => shape ? { count: shape.count, height: shape.height, top: shape.top, ground: shape.ground, width: shape.width, sizeScale: SIZE_SCALE } : null,
      destroy() {
        if (dead) return;
        dead = true;
        for (const image of previous) {
          root.appendChild(image);
          const style = originalStyles.get(image);
          if (style === null) image.removeAttribute('style'); else image.setAttribute('style', style);
        }
        plane?.remove(); originalStyles.clear(); previous = [];
        delete root.dataset.tableProjection;
        for (const key of ['x', 'y', 'width', 'height']) root.style.removeProperty('--wager-history-' + key);
      }
    });
  }
  return Object.freeze({ SOURCE_FACE, WORLD_FACE, SIZE_SCALE, geometry, createController });
});
