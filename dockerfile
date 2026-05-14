FROM node:22-alpine3.22

WORKDIR /P_FE

COPY ./package.json /P_FE

RUN npm install --force

COPY . /P_FE

# Expose custom port
EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "--port", "3000"]