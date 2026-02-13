# WebUI for OpenClaw Gateway Status
FROM nginx:alpine

# Copy default config (nginx will serve from /usr/share/nginx/html)
# No custom config needed - default nginx.conf works fine

# Create the html directory (will be mounted from host)
RUN mkdir -p /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Default command (runs nginx)
CMD ["nginx", "-g", "daemon off;"]
