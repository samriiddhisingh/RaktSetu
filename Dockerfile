# RaktSetu: static site served by nginx
FROM nginx:1.27-alpine
COPY index.html app.html /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/ >/dev/null || exit 1
