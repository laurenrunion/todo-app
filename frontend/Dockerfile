FROM node:20-slim

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json .
RUN npm ci

COPY . .

EXPOSE 3000
EXPOSE 9229

CMD ["node", "--inspect=0.0.0.0:9229","server.js"]
