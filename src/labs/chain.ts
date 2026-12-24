/** An agent that needs every step to work. */
/** With a check after each step, a failure is noticed and the step gets one more try. */
export const step = (p: number, check: boolean) => (check ? 1 - (1 - p) ** 2 : p)
export const whole = (p: number, steps: number, check: boolean) => step(p, check) ** steps
