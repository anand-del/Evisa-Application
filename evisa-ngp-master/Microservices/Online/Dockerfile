FROM node:16-alpine
ENV NODE_ENV=uat
ENV PHANTOMJS_VERSION 2.1.1
RUN apk add --update --no-cache curl
RUN curl -k -L "https://raw.githubusercontent.com/votw/pdflib/Master/dockerized-phantomjs.tar.gz" | tar xz -C / 
RUN curl -k -L https://bitbucket.org/ariya/phantomjs/downloads/phantomjs-${PHANTOMJS_VERSION}-linux-x86_64.tar.bz2  | tar -jxvf - -C /
RUN cp phantomjs-${PHANTOMJS_VERSION}-linux-x86_64/bin/phantomjs /usr/local/bin/phantomjs 
RUN rm -fR phantomjs-${PHANTOMJS_VERSION}-linux-x86_64
RUN apk del curl
# Installs latest Chromium (77) package.
RUN apk add --no-cache \
      chromium \
      nss \
      freetype \
      freetype-dev \
      harfbuzz \
      ca-certificates \
      ttf-freefont \
      bash \
      nano
# Tell Puppeteer to skip installing Chrome. We'll be using the installed package.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
# Install fonts
RUN apk add --no-cache --virtual .build-deps msttcorefonts-installer \
&& update-ms-fonts \
&& fc-cache -f \
&& apk del .build-deps
RUN mkdir /app
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
#RUN cp -r ./es5/* /app/node_modules/@adyen/api-library/dist/
#RUN rm -r ./es5
CMD ["npm", "start"]