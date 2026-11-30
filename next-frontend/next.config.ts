import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const nextFrontendRoot = path.dirname(fileURLToPath(import.meta.url));
const sharedDir = path.resolve(nextFrontendRoot, "../shared");

const nextConfig: NextConfig = {
    basePath: '/app',
    turbopack: {
        resolveAlias: {
            "@shared": sharedDir,
        },
    },
};

export default nextConfig;
