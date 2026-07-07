# 🏥 Telemedicine API (Medgram Healthcare Platform)



A scalable and secure backend API for a telemedicine platform built with **Fastify**, designed to support healthcare operations such as user management, appointments, prescriptions, insurance, and real-time communication.



---



## 📌 Table of Contents



- [Overview](#-overview)

- [Features](#-features)

- [Tech Stack](#-tech-stack)

- [Project Structure](#-project-structure)

- [Installation](#-installation)

- [Environment Variables](#-environment-variables)

- [Running the App](#-running-the-app)

- [API Documentation](#-api-documentation)

- [Authentication](#-authentication)

- [Nginx Integration](#-nginx-integration)

- [Rate Limiting & Security](#-rate-limiting--security)

- [Audit Logging](#-audit-logging)

- [Scripts](#-scripts)

- [Dependencies](#-dependencies)

- [License](#-license)



---



## 🚀 Overview



This project is a **Telemedicine Backend API** that powers a healthcare platform enabling:



- Patient-doctor interactions  

- Appointment scheduling  

- Prescription and medication management  

- Insurance processing  

- Secure authentication and communication  



Built with performance and modularity in mind using **Fastify**.



---



## ✨ Features



- 🔐 JWT Authentication (Cookies-based)

- 👥 Multi-role system:

  - Doctor

  - Patient

  - Nurse

  - Pharmacist

  - Counselor

  - Admin

  - Social Worker

- 🏥 Organization & Department Management

- 📅 Appointment Scheduling

- 💊 Prescription & Medication Management

- 🛒 Cart & Order System (Pharmacy)

- 🚚 Delivery Tracking

- 🧾 Insurance & Claims Handling

- 📧 Email Notifications (Nodemailer)

- 📱 SMS Integration (Twilio)

- ☁️ File Uploads (Cloudinary)

- ⚡ Redis-based Rate Limiting

- 📊 Audit Logging & Compliance Tracking

- 📚 Swagger API Documentation

- 🔒 Security with Helmet & CORS



---



## 🧰 Tech Stack



- **Backend Framework:** Fastify  

- **Database:** MongoDB (Mongoose)  

- **Authentication:** JWT + Cookies, OAuth (Google, Apple)

- **Caching & Rate Limiting:** Redis (ioredis)  

- **Realtime:** Socket.IO  

- **File Storage:** Cloudinary  

- **Messaging:** Twilio (SMS), Nodemailer (Email)  

- **Reverse Proxy:** Nginx

- **Documentation:** Swagger  



---

## ⚙️ Installation



```bash

# Clone the repository

git clone https://github.com/Medgram/Telemedicine-nodejs-backend.git



# Navigate into project

cd Telemedicine-nodejs-backend



# Install dependencies

npm install

```



---



## 🔐 Environment Variables



Create a `.env` file in the root directory:



```env

PORT=
API_BASE_URL=
LOG_LEVEL=

SESSION_SECRET=
JWT_SECRET=
NODE_ENV=

APP_URL=
FRONTEND_URL=
MOBILE_APP_URL=
CORS_ALLOWED_ORIGINS=

MONGODB_USER=
MONGODB_USER_PASSWORD=
MONGODB_CON_STRING=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_SECRET_KEY=

EMAIL_HOST=
EMAIL_PORT=
EMAIL_HOST_SECURE=
EMAIL_SERVICE=
EMAIL_HOST_PASSWORD=
EMAIL_HOST_USERNAME=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
TWILIO_VERIFY_SERVICE=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CLIENT_PASSWORD=

REDIS_URL=

APPLE_CLIENT_PASSWORD=

```



---



## ▶️ Running the App



### Development



```bash

npm run dev

```



### Production



```bash

npm start

```



---



## 📚 API Documentation



Swagger UI is available at:



```

http://localhost:3000/api/v1/docs

```



## 🔑 Authentication



- Uses **JWT stored in cookies**

- Custom Fastify decorator:



```js

app.authenticate(request, reply)

```



- Protect routes by calling the decorator inside route handlers



---

## 🌐 Nginx Integration

Nginx is used as a reverse proxy in front of Fastify:

- Routes traffic from `http://127.0.0.1:8080` → Fastify backend (`http://localhost:3000`), though integration is not required during development, but useful for testing purposes  
- Handles WebSocket upgrades for real-time communication  
- Provides rate limiting and request filtering  
- Can be extended with TLS for production deployments 
- ⚠️ **Note:** This setup is **not required for development**, but is useful for **testing purposes**   

### 📺 Installation Guide

To install Nginx on Windows, you can follow this step‑by‑step YouTube tutorial:  
[Watch here](https://youtu.be/4539ULMhY_I?si=Pu_cl4_rpKwQIZCj)

---

### 🔧 External Config File (`medgram.dev.conf`)

Create a new file named `medgram.dev.conf` inside your Nginx `conf` directory (e.g., `C:\nginx-1.28.3\conf\medgram.dev.conf`) with the following content:

```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

server {
    listen 8080;
    server_name localhost 127.0.0.1;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;

        # WebSocket support
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        # Forward client info
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Rate limiting
        limit_req zone=api_limit burst=20 nodelay;
    }

    # Deny access to sensitive files
    location ~ /\. {
        deny all;
    }
}


```

### 🔗 Linking External Config in nginx.conf

Open your main `nginx.conf` file (located in `C:\nginx-1.28.3\conf\nginx.conf`) and add an `include` directive inside the `http {}` block:

```nginx

#user  nobody;
worker_processes  1;

#error_log  logs/error.log;
#error_log  logs/error.log  notice;
#error_log  logs/error.log  info;

#pid        logs/nginx.pid;


events {
    worker_connections  1024;
}


http {
    include       mime.types;
    default_type  application/octet-stream;

    #log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
    #                  '$status $body_bytes_sent "$http_referer" '
    #                  '"$http_user_agent" "$http_x_forwarded_for"';

    #access_log  logs/access.log  main;

    sendfile        on;
    #tcp_nopush     on;

    #keepalive_timeout  0;
    keepalive_timeout  65;

    #gzip  on;

    # Include your project config
    include medgram.dev.conf;

    server {
        listen       80;
        server_name  localhost;

        #charset koi8-r;

        #access_log  logs/host.access.log  main;

        location / {
            root   html;
            index  index.html index.htm;
        }

        #error_page  404              /404.html;

        # redirect server error pages to the static page /50x.html
        #
        error_page   500 502 503 504  /50x.html;
        location = /50x.html {
            root   html;
        }

        

        # proxy the PHP scripts to Apache listening on 127.0.0.1:80
        #
        #location ~ \.php$ {
        #    proxy_pass   http://127.0.0.1;
        #}

        # pass the PHP scripts to FastCGI server listening on 127.0.0.1:9000
        #
        #location ~ \.php$ {
        #    root           html;
        #    fastcgi_pass   127.0.0.1:9000;
        #    fastcgi_index  index.php;
        #    fastcgi_param  SCRIPT_FILENAME  /scripts$fastcgi_script_name;
        #    include        fastcgi_params;
        #}

        # deny access to .htaccess files, if Apache's document root
        # concurs with nginx's one
        #
        #location ~ /\.ht {
        #    deny  all;
        #}
    }


    # another virtual host using mix of IP-, name-, and port-based configuration
    #
    #server {
    #    listen       8000;
    #    listen       somename:8080;
    #    server_name  somename  alias  another.alias;

    #    location / {
    #        root   html;
    #        index  index.html index.htm;
    #    }
    #}


    # HTTPS server
    #
    #server {
    #    listen       443 ssl;
    #    server_name  localhost;

    #    ssl_certificate      cert.pem;
    #    ssl_certificate_key  cert.key;

    #    ssl_session_cache    shared:SSL:1m;
    #    ssl_session_timeout  5m;

    #    ssl_ciphers  HIGH:!aNULL:!MD5;
    #    ssl_prefer_server_ciphers  on;

    #    location / {
    #        root   html;
    #        index  index.html index.htm;
    #    }
    #}

}
```

### ✅ Usage

Save both `nginx.conf` and `medgram.dev.conf`.

### Test the configuration:
```cmd
  nginx.exe -t
```
### Reload Nginx:
```cmd
  nginx -s reload
```

### Visit your API docs at:
```cmd
  http://127.0.0.1:8080/api/v1/docs
```

### To stop Nginx:
```cmd
  nginx -s stop
```

---



## 🛡️ Rate Limiting & Security



- **Rate Limiting:**  

  10 requests per minute per user/IP using Redis  



- **Security Features:**

  - Helmet (secure headers)

  - CORS configuration

  - JWT verification

  - Cookie parsing



---



## 📊 Audit Logging



Every request is logged with:



- User ID  

- HTTP method  

- Endpoint accessed  

- IP address  

- User agent  

- Success/failure status  



Stored in MongoDB via `AuditLog` model.



---



## 📜 Scripts



```json

"scripts": {

  "test": "echo \"Error: no test specified\" && exit 1",

  "start": "node server.js",

  "dev": "nodemon server.js"

}

```



---



## 📦 Dependencies



### Core

- fastify

- mongoose

- dotenv



### Security & Auth

- @fastify/jwt

- jsonwebtoken

- bcrypt

- fastify-bcrypt

- @fastify/cookie

- @fastify/helmet



### API & Docs

- @fastify/swagger

- @fastify/swagger-ui



### File Handling

- @fastify/multipart

- cloudinary



### Communication

- nodemailer

- twilio



### Performance

- ioredis

- rate-limiter-flexible



### Others

- uuid

- socket.io"# Telemedicine-Nodejs-Backend" 
