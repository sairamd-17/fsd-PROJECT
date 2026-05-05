FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
COPY prisma ./prisma/
RUN npm install

# Copy source and generate Prisma client
COPY . .
RUN npx prisma generate

# Final stage
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/src ./src
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/generated ./generated

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

# Start server
CMD ["npm", "start"]
