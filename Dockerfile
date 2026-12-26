FROM node:22-alpine
WORKDIR /app
COPY public/ public/
COPY server.mjs .
USER node
CMD ["node","server.mjs"]
