FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production
COPY . .

FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app ./
RUN chown -R node:node /app
USER node
EXPOSE 5000
CMD ["node", "server.js"]