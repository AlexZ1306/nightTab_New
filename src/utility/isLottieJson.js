export const isLottieJson = (data) => {

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return false;
  };

  if (!Array.isArray(data.layers)) {
    return false;
  };

  if (typeof data.v !== 'string') {
    return false;
  };

  if (typeof data.fr !== 'number') {
    return false;
  };

  return true;

};
