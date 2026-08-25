export const extractJsonObjectFromString = <T = any>(str: string): T | null => {
  const start = str.indexOf("{");
  const end = str.lastIndexOf("}") + 1;

  if (start === -1 || end === 0) return null;

  const jsonStr = str.substring(start, end);
  return JSON.parse(jsonStr);
};
