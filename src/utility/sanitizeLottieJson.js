import { isLottieJson } from './isLottieJson';

const getStaticValue = (value = false) => {

  if (typeof value === 'number' || Array.isArray(value)) {
    return value;
  };

  if (value && typeof value === 'object' && value.a === 0) {
    return value.k;
  };

  return false;

};

const isFullFrameRectangleLayer = ({
  layer = false,
  width = 0,
  height = 0
} = {}) => {

  if (!layer || layer.ty !== 4 || !Array.isArray(layer.shapes) || !width || !height) {
    return false;
  };

  if (layer.shapes.some((item) => !['rc', 'fl', 'tr'].includes(item.ty))) {
    return false;
  };

  const rectangle = layer.shapes.find((item) => item.ty === 'rc');
  const fill = layer.shapes.find((item) => item.ty === 'fl');

  if (!rectangle || !fill) {
    return false;
  };

  const size = getStaticValue(rectangle.s);
  const position = getStaticValue(rectangle.p);
  const opacity = getStaticValue(fill.o);

  if (!Array.isArray(size) || size.length < 2 || !Array.isArray(position) || position.length < 2 || typeof opacity !== 'number') {
    return false;
  };

  if (opacity < 90) {
    return false;
  };

  const tolerance = 2;
  const widthMatch = size[0] >= width * 0.95 && size[0] <= width * 1.05;
  const heightMatch = size[1] >= height * 0.95 && size[1] <= height * 1.05;
  const horizontalCenter = Math.abs(position[0] - (width / 2)) <= tolerance;
  const verticalCenter = Math.abs(position[1] - (height / 2)) <= tolerance;

  return widthMatch && heightMatch && horizontalCenter && verticalCenter;

};

export const sanitizeLottieJson = (data) => {

  if (!isLottieJson(data)) {
    return data;
  };

  const sanitized = JSON.parse(JSON.stringify(data));

  if (!Array.isArray(sanitized.layers)) {
    return sanitized;
  };

  // Jitter can export a full-frame background plate that reads like a solid square inside bookmark tiles.
  sanitized.layers = sanitized.layers.filter((layer) => !isFullFrameRectangleLayer({
    layer: layer,
    width: sanitized.w,
    height: sanitized.h
  }));

  return sanitized;

};
