FROM timbru31/java-node:21-jre-krypton

WORKDIR /usr/src/

COPY ./.signal-sdk/ ./signal-sdk/

COPY ./controllers/ ./controllers-4-sig/ 

VOLUME [ "/usr/src/controllers-4-sig" ]

# run the below commands in the /usr/src/signal-sdk directory
WORKDIR /usr/src/signal-sdk/
RUN npm install && npm run build

CMD ["/bin/bash"]

