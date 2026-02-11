import path from 'path';
import dotenv from 'dotenv';
import { defineConfig } from '@prisma/config';

// Carrega o .env explicitamente da raiz do projeto
dotenv.config({ path: path.join(__dirname, '.env') });

export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL,
  },
});