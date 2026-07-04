FROM node:20-alpine

WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json package-lock.json* ./
RUN npm install

# Copy the rest of the source
COPY . .

ENV NODE_ENV=development
ENV PORT=3000

EXPOSE 3000

# Healthcheck hits the Vite dev server root to confirm it is responding
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- http://localhost:3000/ || exit 1

CMD ["npm", "run", "dev"]
