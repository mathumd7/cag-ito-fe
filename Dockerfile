FROM nginx:1.27-alpine-slim

RUN touch /var/run/nginx.pid
RUN chmod 777 /var/run/nginx.pid

COPY dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
