FROM hsldevcom/infodevops-docker-base-images:1.1.0-24-node AS production

ENV WORK=/opt/mappoc
ENV NODE_ENV=production

RUN mkdir -p ${WORK} && chown node:node ${WORK}
WORKDIR ${WORK}
USER node

# Install production dependencies only
COPY --chown=node:node package.json package-lock.json ${WORK}/
RUN npm ci --omit=dev && npm cache clean --force

# Copy app source
COPY --chown=node:node . ${WORK}

# Bake one env file in as .env (read by dotenv). Values already set in the
# container environment win over it. The shared CI passes no build args, so
# published images use .env.production.
ARG BUILD_ENV=production
COPY --chown=node:node .env.${BUILD_ENV} ${WORK}/.env

EXPOSE 3000

CMD ["node", "-r", "dotenv/config", "server.js"]
