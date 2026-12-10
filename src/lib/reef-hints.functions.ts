import { createServerFn } from '@tanstack/react-start';
import { hintRequestSchema } from './reef-hints';

export const requestMissionHint = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => hintRequestSchema.parse(input))
  .handler(async ({ data }) => {
    const { generateMissionHint } = await import('./reef-hints.server');
    return generateMissionHint(data.region);
  });