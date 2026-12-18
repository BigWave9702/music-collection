FROM node:22-bookworm-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /workspace
COPY package.json pnpm-workspace.yaml turbo.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/mobile/package.json apps/mobile/package.json
COPY packages/contracts/package.json packages/contracts/package.json
RUN pnpm install --no-frozen-lockfile
COPY apps/api ./apps/api
COPY tsconfig.base.json ./tsconfig.base.json
RUN pnpm --filter @music/api db:generate && pnpm --filter @music/api build
ENV NODE_ENV=production
EXPOSE 3001
CMD ["pnpm", "--filter", "@music/api", "start"]
