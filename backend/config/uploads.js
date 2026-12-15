import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const defaultUploadRoot = fileURLToPath(new URL('../uploads/', import.meta.url));
export const uploadRoot = path.resolve(process.env.UPLOAD_DIR || defaultUploadRoot);
export const uploadPath = (...parts) => path.join(uploadRoot, ...parts);
