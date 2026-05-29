# Dockerfile

FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --no-audit --no-fund

COPY . .

RUN npx vite build

EXPOSE 6790

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:6790/').then((res) => { if (!res.ok) process.exit(1); }).catch(() => process.exit(1))"

CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "6790"]
