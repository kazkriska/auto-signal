FROM timbru31/java-node:21-jre-krypton

WORKDIR /usr/src/signal-sdk

COPY ./.signal-sdk/ .

RUN npm install && npm run build

CMD ["/bin/bash"]
