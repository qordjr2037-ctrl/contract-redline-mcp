FROM node:20-alpine
WORKDIR /app
COPY package.json index.js ./
ENTRYPOINT ["node", "/app/index.js"]
