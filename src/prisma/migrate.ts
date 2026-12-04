import { spawn } from "node:child_process";

const PRISMA_CLI = './node_modules/prisma/build/index.js';

export async function applyMigrations(): Promise<void> {
    return new Promise((resolve, reject) => {
        const child = spawn('node', [PRISMA_CLI, 'migrate', 'deploy'], {
            stdio: 'inherit',
            env: process.env
        });

        child.on('error', (error) => {
            reject(new Error(`Error on run "prisma migrate deploy": ${error.message}`));
        });

        child.on('exit', (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`"prisma migrate deploy" ended with code: ${code ?? null}`));
            }
        });
    });
}