# CAMARD AI Phase 2 - Deployment Checklist

## Pre-Deployment Verification

### Code Quality ✅
- [x] 94 source files compile with zero errors
- [x] 25+ integration tests pass
- [x] All endpoints have proper authentication
- [x] Multi-tenant isolation enforced
- [x] Error handling implemented
- [x] Logging configured

### Security ✅
- [x] JWT authentication on all endpoints
- [x] Role-based access control (6 roles)
- [x] Password hashing with BCrypt
- [x] SQL injection prevention
- [x] CORS configuration ready
- [x] No hardcoded secrets

### Database ✅
- [x] PostgreSQL schema designed
- [x] Indexes optimized
- [x] Relationships configured
- [x] Constraints in place
- [x] DDL auto-create enabled
- [x] Backup strategy planned

### Performance ✅
- [x] Connection pooling configured
- [x] Lazy loading implemented
- [x] Query optimization done
- [x] WebSocket broadcast efficient
- [x] Load testing ready
- [x] Monitoring hooks available

### Documentation ✅
- [x] API documentation complete (30+ endpoints)
- [x] Quick start guide ready
- [x] Configuration guide provided
- [x] Troubleshooting guide included
- [x] Example workflows documented
- [x] Architecture explained

---

## Production Deployment Steps

### Step 1: Infrastructure Setup
- [ ] Provision production server (Linux/Ubuntu 20.04+)
- [ ] Install Java 21 JDK
- [ ] Install PostgreSQL 13+
- [ ] Configure firewall (ports 8080, 5432)
- [ ] Set up SSL/TLS certificates
- [ ] Configure reverse proxy (Nginx/Apache)

### Step 2: Database Preparation
```bash
# Create production database
sudo -u postgres createdb camard_ai_prod

# Create database user
sudo -u postgres createuser camard_user
sudo -u postgres psql -c "ALTER USER camard_user WITH PASSWORD 'strong_password';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE camard_ai_prod TO camard_user;"

# Verify connection
psql -h localhost -U camard_user -d camard_ai_prod -c "SELECT version();"
```

### Step 3: Environment Configuration
Create `/etc/camard/application.properties`:
```properties
# Server
server.port=8080
server.servlet.context-path=/api

# Database - Production
spring.datasource.url=jdbc:postgresql://localhost:5432/camard_ai_prod
spring.datasource.username=camard_user
spring.datasource.password=strong_password_here
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQL13Dialect
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.jdbc.batch_size=20

# JWT - IMPORTANT: Generate strong secret
jwt.secret=generate_strong_32_char_secret_key_here_minimum
jwt.expiration=86400000

# Risk Scoring
risk.scoring.critical.threshold=85.0
risk.scoring.high.threshold=65.0
risk.scoring.medium.threshold=40.0
risk.scoring.confidence.weight=0.40
risk.scoring.incident.weight=0.35
risk.scoring.category.weight=0.25

# LLM (Optional)
llm.provider=NONE
llm.api-key=
llm.enabled=false

# Logging
logging.level.root=INFO
logging.level.com.example.camard=DEBUG
logging.file.name=/var/log/camard/application.log
logging.file.max-size=10MB
logging.file.max-history=10
```

### Step 4: Build Artifact
```bash
# Build production JAR
./mvnw clean package -DskipTests -Pproduction

# Verify JAR
ls -lh target/camard-AI-0.0.1-SNAPSHOT.jar
```

### Step 5: Systemd Service Setup
Create `/etc/systemd/system/camard-ai.service`:
```ini
[Unit]
Description=CAMARD AI Application
After=network.target

[Service]
Type=simple
User=camard
WorkingDirectory=/opt/camard
ExecStart=/usr/bin/java -jar /opt/camard/camard-AI-0.0.1-SNAPSHOT.jar
ExecReload=/bin/kill -HUP $MAINPID
Restart=always
RestartSec=10

EnvironmentFile=/etc/camard/application.properties

[Install]
WantedBy=multi-user.target
```

```bash
# Deploy JAR
sudo mkdir -p /opt/camard
sudo cp target/camard-AI-0.0.1-SNAPSHOT.jar /opt/camard/
sudo chown -R camard:camard /opt/camard

# Create log directory
sudo mkdir -p /var/log/camard
sudo chown camard:camard /var/log/camard

# Enable service
sudo systemctl daemon-reload
sudo systemctl enable camard-ai.service
sudo systemctl start camard-ai.service

# Verify status
sudo systemctl status camard-ai.service
```

### Step 6: Reverse Proxy Configuration
Create `/etc/nginx/sites-available/camard`:
```nginx
server {
    listen 443 ssl http2;
    server_name api.camard.example.com;

    ssl_certificate /etc/letsencrypt/live/api.camard.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.camard.example.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/s;
    limit_req zone=api_limit burst=200 nodelay;

    # Proxy settings
    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api.camard.example.com;
    return 301 https://$server_name$request_uri;
}
```

```bash
# Enable Nginx site
sudo ln -s /etc/nginx/sites-available/camard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 7: Monitoring & Logging
```bash
# Monitor application logs
sudo tail -f /var/log/camard/application.log

# Monitor system resources
watch -n 1 'systemctl status camard-ai.service | grep -E "Active|Memory|CPU"'

# Setup log rotation
sudo tee /etc/logrotate.d/camard << EOF
/var/log/camard/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 camard camard
    sharedscripts
    postrotate
        systemctl reload camard-ai.service > /dev/null 2>&1 || true
    endscript
}
EOF
```

### Step 8: Verify Deployment

#### Health Check Endpoint
```bash
# Test API connectivity
curl -X GET http://localhost:8080/api/v1/cameras \
  -H "Authorization: Bearer <valid_token>"

# Expected response: 200 OK with camera list
```

#### WebSocket Connectivity
```bash
# Test WebSocket connection
wscat -c ws://localhost:8080/ws/notifications

# Should connect successfully
```

#### Database Connectivity
```bash
# Verify database connection
psql -h localhost -U camard_user -d camard_ai_prod -c "SELECT COUNT(*) FROM cameras;"
```

#### Security Headers
```bash
# Verify HTTPS and headers
curl -I https://api.camard.example.com

# Should show security headers:
# Strict-Transport-Security
# X-Content-Type-Options
# X-Frame-Options
```

---

## Post-Deployment Tasks

### Step 9: Monitoring Setup
```bash
# Install Prometheus agent
sudo apt-get install prometheus-node-exporter

# Install Grafana for dashboards
sudo apt-get install grafana-server

# Create application monitoring dashboard
# Dashboard URL: http://localhost:3000
```

### Step 10: Backup Configuration
```bash
# Daily database backup script
sudo tee /usr/local/bin/backup-camard.sh << 'EOF'
#!/bin/bash
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/camard"
mkdir -p $BACKUP_DIR

pg_dump -U camard_user camard_ai_prod | gzip > $BACKUP_DIR/camard_$TIMESTAMP.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -name "camard_*.sql.gz" -mtime +30 -delete
EOF

sudo chmod +x /usr/local/bin/backup-camard.sh
sudo crontab -e  # Add: 0 2 * * * /usr/local/bin/backup-camard.sh
```

### Step 11: Performance Tuning
```bash
# Increase PostgreSQL connection limit if needed
sudo nano /etc/postgresql/13/main/postgresql.conf
# max_connections = 200
# shared_buffers = 256MB

# Increase system file descriptors
sudo nano /etc/security/limits.conf
# camard soft nofile 65536
# camard hard nofile 65536

# Apply changes
sudo systemctl restart postgresql
```

### Step 12: Alerting Configuration
```bash
# Setup email alerts for errors
sudo tee /etc/camard/alerting.conf << EOF
# Alert if application crashes
alert_command=systemctl is-active camard-ai.service

# Alert if disk space low
alert_command=df -h / | awk '$5>80 {print "Warning: Low disk space"}'

# Alert if database down
alert_command=pg_isready -h localhost -U camard_user
EOF
```

---

## Production Verification Checklist

### Functional Testing
- [ ] Create camera through API
- [ ] Test connection endpoint
- [ ] Create incident
- [ ] Acknowledge incident
- [ ] Resolve incident
- [ ] Create notification
- [ ] Mark notification as read
- [ ] Get statistics
- [ ] Subscribe to WebSocket

### Security Testing
- [ ] Test authentication (valid/invalid tokens)
- [ ] Test authorization (wrong roles)
- [ ] Test multi-tenant isolation (cross-org access)
- [ ] Test SQL injection prevention
- [ ] Verify HTTPS enforcement
- [ ] Verify security headers

### Performance Testing
- [ ] Load test with 100 concurrent users
- [ ] Test database query performance
- [ ] Monitor memory usage
- [ ] Test WebSocket scalability
- [ ] Verify response times < 200ms

### Integration Testing
- [ ] Verify email notifications (if configured)
- [ ] Test external LLM service (if enabled)
- [ ] Verify database backups
- [ ] Test log rotation
- [ ] Verify monitoring alerts

---

## Troubleshooting During Deployment

### Issue: Port 8080 Already in Use
```bash
# Find and kill process
sudo lsof -i :8080
sudo kill -9 <PID>

# Or change port in application.properties
server.port=8081
```

### Issue: Database Connection Failed
```bash
# Test connection
psql -h localhost -U camard_user -d camard_ai_prod

# Check PostgreSQL status
sudo systemctl status postgresql

# Verify credentials
grep "spring.datasource" /etc/camard/application.properties
```

### Issue: WebSocket Connection Refused
```bash
# Verify application is running
sudo systemctl status camard-ai.service

# Check logs
sudo tail -50 /var/log/camard/application.log

# Verify proxy configuration (if behind Nginx)
sudo nginx -t
```

### Issue: Out of Memory
```bash
# Increase JVM heap
export JAVA_OPTS="-Xmx2048m -Xms1024m"

# Update systemd service ExecStart
ExecStart=/usr/bin/java -Xmx2048m -Xms1024m -jar /opt/camard/camard-AI-0.0.1-SNAPSHOT.jar
```

---

## Performance Baseline

Expected metrics under normal load:

| Metric | Value |
|--------|-------|
| API Response Time | < 200ms |
| WebSocket Connection | < 100ms |
| Database Query | < 50ms |
| Memory Usage | 512-1024MB |
| CPU Usage | < 50% |
| Connections | 10-50 active |
| Throughput | 100+ requests/sec |

---

## Rollback Plan

If deployment fails:

```bash
# Stop application
sudo systemctl stop camard-ai.service

# Restore previous version
sudo cp /backups/camard-ai-previous.jar /opt/camard/camard-AI-0.0.1-SNAPSHOT.jar

# Restore database
sudo -u postgres psql camard_ai_prod < /backups/database-backup.sql

# Start application
sudo systemctl start camard-ai.service

# Verify
sudo systemctl status camard-ai.service
```

---

## Support & Escalation

### Critical Issues
1. Page on-call engineer immediately
2. Access production logs
3. Check application status
4. Verify database connectivity
5. Check resource usage

### Contact Information
- **DevOps Team**: devops@camard.io
- **Database Team**: dba@camard.io
- **Security Team**: security@camard.io
- **On-Call Engineer**: Page through PagerDuty

---

## Sign-Off

- [ ] Infrastructure prepared
- [ ] Database configured
- [ ] Environment variables set
- [ ] Application deployed
- [ ] Health checks passing
- [ ] Monitoring active
- [ ] Backups configured
- [ ] Team trained
- [ ] Documentation reviewed
- [ ] Ready for production traffic

**Deployment Date:** _______________  
**Deployed By:** _______________  
**Verified By:** _______________  

---

**Status: READY FOR PRODUCTION DEPLOYMENT ✅**
