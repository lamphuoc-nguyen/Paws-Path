#!/bin/bash
# Script to configure Certbot deploy-hook for Nginx in Docker

DOMAIN="pawsandpath.tech"
RENEWAL_CONF="/etc/letsencrypt/renewal/${DOMAIN}.conf"
HOOK_CMD="docker exec pawspath-nginx nginx -s reload"

if [ -f "$RENEWAL_CONF" ]; then
    echo "Found renewal config for $DOMAIN at $RENEWAL_CONF"
    
    # Check if renew_hook is already configured
    if grep -q "renew_hook" "$RENEWAL_CONF"; then
        echo "A renew_hook is already configured in $RENEWAL_CONF. Please check it manually."
    else
        echo "Adding renew_hook to $RENEWAL_CONF..."
        echo "renew_hook = $HOOK_CMD" | sudo tee -a "$RENEWAL_CONF" > /dev/null
        echo "Deploy hook added successfully!"
        
        echo "Running a dry-run to test the hook..."
        sudo certbot renew --dry-run
    fi
else
    echo "Error: Could not find $RENEWAL_CONF."
    echo "Please ensure Certbot is installed on the host and certificates exist for $DOMAIN."
fi
