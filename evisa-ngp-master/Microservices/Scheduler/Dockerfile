FROM node:12-alpine
ENV NODE_ENV=production
ENV PHANTOMJS_VERSION 2.1.1
RUN apk add --update --no-cache curl && \
    curl -Ls "https://raw.githubusercontent.com/votw/pdflib/Master/dockerized-phantomjs.tar.gz" | tar xz -C / && \
    curl -k -Ls https://bitbucket.org/ariya/phantomjs/downloads/phantomjs-${PHANTOMJS_VERSION}-linux-x86_64.tar.bz2  | tar -jxvf - -C / && \
    cp phantomjs-${PHANTOMJS_VERSION}-linux-x86_64/bin/phantomjs /usr/local/bin/phantomjs && \
    rm -fR phantomjs-${PHANTOMJS_VERSION}-linux-x86_64 && \
    apk del curl  
    
# Tell Puppeteer to skip installing Chrome. We'll be using the installed package.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
# Install fonts
#RUN apk add --no-cache --virtual .build-deps msttcorefonts-installer \
#&& update-ms-fonts \
#&& fc-cache -f \
#&& apk del .build-deps
RUN mkdir /app
WORKDIR /app
COPY package.json ./
RUN npm set strict-ssl false
RUN npm install phantomjs-prebuilt
RUN npm install html-pdf@3.0.1
RUN npm install
COPY . .
<<<<<<< HEAD
=======
#RUN cp -r ./es5/* /app/node_modules/@adyen/api-library/dist/
#RUN rm -r ./es5
>>>>>>> 64d90fff213256cfd116f255f9d9ad31eb7fffad
CMD ["npm", "start"]
