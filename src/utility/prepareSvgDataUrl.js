export const prepareSvgDataUrl = (svgText = '') => {

  if (typeof svgText !== 'string' || !/<svg[\s>]/i.test(svgText)) {
    return false;
  };

  const parser = new DOMParser();
  const svgDocument = parser.parseFromString(svgText, 'image/svg+xml');
  const svg = svgDocument.documentElement;

  if (!svg || svg.nodeName.toLowerCase() !== 'svg' || svgDocument.querySelector('parsererror')) {
    return false;
  };

  if (!svg.getAttribute('xmlns')) {
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  };

  svgDocument.querySelectorAll('script, foreignObject').forEach((item) => {
    item.remove();
  });

  svgDocument.querySelectorAll('*').forEach((item) => {
    Array.from(item.attributes).forEach((attribute) => {
      if (/^on/i.test(attribute.name)) {
        item.removeAttribute(attribute.name);
      };

      if ((attribute.name === 'href' || attribute.name === 'xlink:href') && /^\s*javascript:/i.test(attribute.value)) {
        item.removeAttribute(attribute.name);
      };
    });
  });

  const sanitized = new XMLSerializer().serializeToString(svg);

  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sanitized);

};
