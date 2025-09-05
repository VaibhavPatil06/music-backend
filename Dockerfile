# Multi-stage Dockerfile
FROM node:20-alpine AS build
WORKDIR /usr/src/app
COPY package.json package-lock.json* ./
RUN npm ci --production
COPY . .
RUN npm run build || true

FROM node:20-alpine
WORKDIR /usr/src/app
ENV NODE_ENV=production
COPY --from=build /usr/src/app ./
RUN addgroup -S app && adduser -S app -G app
USER app
EXPOSE 4000
CMD ["node", "src/index.js"]
