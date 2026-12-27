FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY public/ public/
COPY backend/ backend/
COPY server.mjs .
USER node
CMD ["node","server.mjs"]
