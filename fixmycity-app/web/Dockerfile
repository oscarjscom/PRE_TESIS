FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Next.js incrusta las variables NEXT_PUBLIC_* en el bundle durante el build,
# no al arrancar el contenedor: por eso se recibe como ARG y no como env_file.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
