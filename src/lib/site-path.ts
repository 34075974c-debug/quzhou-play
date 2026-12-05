/** Native browser URLs and public assets need the Pages project prefix. */
export function sitePath(path: string) {
  return (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
}
