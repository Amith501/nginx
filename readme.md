Ngnix is a loadbalancer,reverseproxy used to manage traffic between users and backend servers,
ngnix features are 
1.reverse proxy
2.routing
3.ssl
4.loadbalancing


users  ==>   ngnix  ==> backend server1, backend server2








Without Nginx, users might access your application directly through different ports.

With Nginx, users access one domain:

https://example.com

Nginx receives requests and forwards them to the correct application.








medium.com


2. Why do we use Nginx?
Feature	Purpose
Web Server	Serves HTML, CSS, JS, images
Reverse Proxy	Forwards requests to backend servers
Load Balancer	Distributes requests across servers
SSL Termination	Handles HTTPS certificates
Caching	Stores frequently requested responses
Compression	Reduces response size using Gzip
Rate Limiting	Limits excessive requests
Static File Serving	Serves React production build

3. Nginx architecture in MERN




Example:
                 Users
                   |
                   v
              NGINX SERVER
                   |
          ---------------------
          |                   |
          v                   v
    React Frontend       Node.js Backend
       Port 80              Port 3000
                              |
                              v
                           MongoDB


4. Install Nginx
For Ubuntu:
sudo apt update
sudo apt install nginx


Start Nginx:
sudo systemctl start nginx


Enable on system startup:
sudo systemctl enable nginx


Check status:
sudo systemctl status nginx


Open your server IP in the browser. You should see the Nginx welcome page.
5. Important Nginx configuration
Main configuration file:
/etc/nginx/nginx.conf


Site configuration:
/etc/nginx/sites-available/default


Example reverse proxy configuration:
server {
    listen 80;

    server_name example.com;

    location / {
        proxy_pass http://localhost:5173;
    }

    location /api/ {
        proxy_pass http://localhost:3000;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}


Here:
- / forwards requests to React.
- /api/ forwards requests to Node.js.
- Nginx acts as a reverse proxy.
Test configuration:
sudo nginx -t


Reload:
sudo systemctl reload nginx

 