import { ProjectConfig } from '../../types';
import * as fs from 'fs-extra';
import * as path from 'path';

export async function generateTRPCBackend(config: ProjectConfig, backendPath: string): Promise<void> {
  // TODO: Implement tRPC backend generator
  throw new Error('tRPC backend generator is not yet implemented. Please use Express for now.');
}

