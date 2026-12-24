/** Three layers that each call the next one, and try again when it fails. */
export const LAYERS = 3
/** Calls that arrive at each layer for one click, if every call fails. */
export const calls = (tries: number, all: boolean) => Array.from({ length: LAYERS }, (_, i) => (all ? tries ** (i + 1) : tries))
