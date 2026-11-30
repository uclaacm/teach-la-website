FROM node:22-alpine
WORKDIR /usr/src/app

COPY next-frontend/package*.json ./
RUN npm install

COPY next-frontend .
COPY shared /usr/src/shared

EXPOSE 3000
CMD ["npm", "run", "dev"]
