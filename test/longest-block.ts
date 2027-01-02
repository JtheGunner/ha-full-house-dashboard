/** What the compiler and the memory of the tests add at times does not count. */
const RUNS = 3;

/** How long this thread has worked, in milliseconds. Other programs do not add to it. */
function worked(): number {
  const { user, system } = process.threadCpuUsage();
  return (user + system) / 1000;
}

/** How many milliseconds at most nothing else could run meanwhile, such as the display. */
export async function longestBlock(run: () => Promise<unknown>): Promise<number> {
  const longest: number[] = [];
  for (let index = 0; index < RUNS; index += 1) longest.push(await blockOf(run));
  return Math.min(...longest);
}

async function blockOf(run: () => Promise<unknown>): Promise<number> {
  let last = worked();
  let longest = 0;
  const look = (): void => {
    const now = worked();
    longest = Math.max(longest, now - last);
    last = now;
  };
  const timer = setInterval(look, 0);
  await run();
  look();
  clearInterval(timer);
  return longest;
}
