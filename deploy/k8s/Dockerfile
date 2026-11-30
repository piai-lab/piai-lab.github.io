FROM 10.16.4.31:30010/piailab/nginx:1.27.5-alpine

COPY deploy/k8s/nginx.conf /etc/nginx/nginx.conf
COPY docs/ /usr/share/nginx/html/

RUN chmod -R a+rX /usr/share/nginx/html

EXPOSE 8080
