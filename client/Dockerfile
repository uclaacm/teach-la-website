FROM node:22-alpine
WORKDIR /usr/src/app

COPY client/package*.json ./
RUN npm install

COPY client .
COPY shared /usr/src/shared

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
