export interface BuildInfo {
  version: string
  commit: string
  builtAt: string
}

/** Picks the public fields, so nothing else added to runtimeConfig.build gets out. */
export function toBuildInfo({ version, commit, builtAt }: BuildInfo): BuildInfo {
  return { version, commit, builtAt }
}
